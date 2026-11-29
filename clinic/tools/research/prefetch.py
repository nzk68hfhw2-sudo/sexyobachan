#!/usr/bin/env python3
"""Prefetch package-insert extracts for every drug in drug_list.json (no LLM involved).

For each drug and each originator brand:
  KEGG MEDICUS (JAPIC 添付文書 mirror) -> sections 1,2,4,5,6,7,8,9,10,11,16 as plain text
  PMDA product list -> newest 添付文書 PDF id/date + インタビューフォーム URL; the PDF's own revision line is
  compared with KEGG's; when they differ the full PMDA text (minus §13) is saved next to the extract.

Output: $LABEL_OUT/<batch>/<id>__<n>.txt (+ .pmda.txt) and $LABEL_OUT/index.json
Env: PI_CACHE (download cache), LABEL_OUT (output dir). Section 13 (過量投与) is never written (project rule).
Usage: prefetch.py [batch ...]     (no args = all batches)
"""
import json
import os
import re
import sys
import unicodedata
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import pi  # noqa: E402

OUT = os.environ.get("LABEL_OUT")
if not OUT:
    sys.exit("set LABEL_OUT")
KEEP = ["1", "2", "4", "5", "6", "7", "8", "9", "10", "11", "16"]


def nk(s):
    return unicodedata.normalize("NFKC", s or "").replace(" ", "").replace("　", "")


def soft_fetch(url, binary=False):
    try:
        return pi.fetch(url, binary=binary)
    except SystemExit as e:  # pi.fetch exits on HTTP errors
        return None


def kegg_rows(keyword):
    import urllib.parse
    t = soft_fetch("https://www.kegg.jp/medicus-bin/search_drug?search_keyword=" + urllib.parse.quote(keyword))
    if not t:
        return []
    rows = re.findall(r"japic_code=(\d+)[^>]*>(.*?)</a>(.*?)</tr>", t, flags=re.S)
    out, seen = [], set()
    for code, name, rest in rows:
        if code in seen:
            continue
        seen.add(code)
        out.append((code, pi.strip_tags(name).replace("\n", " / "), pi.strip_tags(rest).replace("\n", " ")))
    return out


def pick(rows, brand):
    b = nk(brand)
    for code, names, rest in rows:
        if b in nk(names):
            return code, names
    return None


def ym(text):
    m = re.search(r"(\d{4})\s*年\s*(\d{1,2})\s*月", text or "")
    return (int(m.group(1)), int(m.group(2))) if m else None


def kegg_extract(code):
    url = f"https://www.kegg.jp/medicus-bin/japic_med?japic_code={code}"
    t = soft_fetch(url)
    if not t:
        return None
    head = re.search(r"<h1>(.*?)</h1>", t, flags=re.S)
    rev = re.search(r"(\d{4}年\d{1,2}月\s*改訂[^<]{0,20})", t)
    yj = sorted(set(re.findall(r"\b(\d{7}[A-Z]\d{4})\b", t)))
    parts = re.split(r'(<h4 class="contents-title" id="par-(\d+)">)', t)
    secs = {}
    i = 1
    while i < len(parts) - 2:
        num, body = parts[i + 1], parts[i + 2]
        i += 3
        if num == "13" or num not in KEEP:
            continue
        txt = pi.strip_tags(body)
        if num == "11" and len(txt) > 3500:
            txt = txt[:3500] + "\n[…§11 truncated…]"
        secs[num] = txt
    return {"url": url, "title": pi.strip_tags(head.group(1)) if head else "", "rev": rev.group(1).strip() if rev else "",
            "yj": yj, "secs": secs}


def pmda_rows(yj7):
    t = soft_fetch(f"https://www.pmda.go.jp/PmdaSearch/iyakuDetail/GeneralList/{yj7}")
    if not t:
        return []
    import html as _h
    rows = re.split(r"<!--START:([0-9A-Za-z_]+)-->", t)
    out = []
    for j in range(1, len(rows) - 1, 2):
        body = rows[j + 1]
        name = re.search(r'popUp\("(.*?)"\)', body)
        pdf = re.search(r"ResultDataSetPDF/([0-9A-Za-z_]+)'>PDF\((.*?)\)", body)
        iform = re.findall(r"href='(https://www\.info\.pmda\.go\.jp/go/interview/[^']+)'", body)
        out.append({"name": _h.unescape(name.group(1)) if name else "", "pdf": pdf.group(1) if pdf else None,
                    "pdfDate": pdf.group(2) if pdf else None, "if": iform[0] if iform else None})
    return out


def one(drug):
    res = []
    rows = kegg_rows(drug["ja"])
    for n, brand in enumerate(drug.get("brands", [])):
        entry = {"id": drug["id"], "brand": brand, "ok": False}
        hit = pick(rows, brand) or pick(kegg_rows(brand), brand)
        if not hit:
            entry["error"] = "KEGG: no product matching brand"
            res.append(entry)
            continue
        code, names = hit
        ex = kegg_extract(code)
        if not ex:
            entry["error"] = "KEGG: fetch failed"
            res.append(entry)
            continue
        lines = [f"# id: {drug['id']} | brand: {brand}",
                 f"# KEGG: {ex['title']} | 改訂: {ex['rev']} | {ex['url']}",
                 f"# products: {names}",
                 f"# YJ: {' '.join(ex['yj'][:8])}"]
        entry.update(keggCode=code, keggRev=ex["rev"], keggUrl=ex["url"], products=names)
        # PMDA newest
        pm = None
        for yj7 in sorted(set(y[:7] for y in ex["yj"])):
            for r in pmda_rows(yj7):
                if nk(brand) in nk(r["name"]) or (ex["title"] and nk(ex["title"].split(":")[-1]) and nk(ex["title"].split(":")[-1]) in nk(r["name"])):
                    pm = dict(r, yj7=yj7)
                    break
            if pm:
                break
        differs = None
        pmda_txt_path = None
        if pm and pm.get("pdf"):
            pdf_url = f"https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/{pm['pdf']}"
            path = soft_fetch(pdf_url, binary=True)
            pm_rev = ""
            if path:
                text = pi.drop_overdose(pi.pdf_text(path))
                cands = re.findall(r"(\d{4}\s*年\s*\d{1,2}\s*月\s*改訂[^\n]{0,24})", text[:4000])
                cands = sorted(cands, key=lambda c: ym(c) or (0, 0))
                pm_rev = re.sub(r"\s+", "", cands[-1]) if cands else ""
                a, b = ym(pm_rev), ym(ex["rev"])
                differs = (a is not None and b is not None and a != b)
                if differs or a is None:
                    os.makedirs(os.path.join(OUT, drug["batch"]), exist_ok=True)
                    pmda_txt_path = os.path.join(OUT, drug["batch"], f"{drug['id']}__{n}.pmda.txt")
                    with open(pmda_txt_path, "w", encoding="utf-8") as f:
                        f.write(f"# PMDA 添付文書 PDF text (§13 omitted) | {pm['name']} | {pdf_url} | PDF date {pm['pdfDate']} | {pm_rev}\n")
                        f.write(text)
            lines.append(f"# PMDA: {pm['name']} | PDF {pm['pdf']} ({pm['pdfDate']}) | revision line: {pm_rev} | {pdf_url}")
            lines.append(f"# PMDA_REVISION_DIFFERS_FROM_KEGG: {'YES -> read ' + pmda_txt_path if differs else ('unknown -> see ' + pmda_txt_path if pmda_txt_path else 'no')}")
            lines.append(f"# IF: {pm.get('if') or '-'}")
            entry.update(pmdaPdf=pm["pdf"], pmdaPdfDate=pm["pdfDate"], pmdaRev=pm_rev, pmdaUrl=pdf_url,
                         ifUrl=pm.get("if"), differs=differs, yj7=pm["yj7"])
        else:
            lines.append("# PMDA: (no matching product row found — check manually with pi.py pmda <YJ7>)")
        for num in KEEP:
            if num in ex["secs"]:
                lines.append(f"\n===== §{num} =====")
                lines.append(ex["secs"][num])
        os.makedirs(os.path.join(OUT, drug["batch"]), exist_ok=True)
        p = os.path.join(OUT, drug["batch"], f"{drug['id']}__{n}.txt")
        with open(p, "w", encoding="utf-8") as f:
            f.write("\n".join(lines) + "\n")
        entry.update(ok=True, file=p, chars=sum(len(x) for x in lines))
        res.append(entry)
    return res


def main():
    with open(os.path.join(HERE, "drug_list.json"), encoding="utf-8") as f:
        dl = json.load(f)
    drugs = dl["psych"] + dl["nonpsych"]
    want = set(sys.argv[1:])
    if want:
        drugs = [d for d in drugs if d["batch"] in want]
    os.makedirs(OUT, exist_ok=True)
    index = []
    with ThreadPoolExecutor(max_workers=4) as ex:
        for res in ex.map(one, drugs):
            index.extend(res)
            for e in res:
                print(("OK  " if e["ok"] else "MISS"), e["id"], e["brand"], e.get("keggRev", ""), "| PMDA", e.get("pmdaRev", ""),
                      "| differs" if e.get("differs") else "", e.get("error", ""), flush=True)
    ip = os.path.join(OUT, "index.json")
    old = []
    if want and os.path.exists(ip):
        old = [e for e in json.load(open(ip, encoding="utf-8")) if not any(e["id"] == d["id"] for d in drugs)]
    with open(ip, "w", encoding="utf-8") as f:
        json.dump(old + index, f, ensure_ascii=False, indent=1)
    miss = [e for e in index if not e["ok"]]
    print(f"done: {len(index) - len(miss)} ok, {len(miss)} missing")


if __name__ == "__main__":
    main()
