#!/usr/bin/env python3
"""Research helper: read Japanese package inserts (添付文書) from primary sources.

Sources
  * KEGG MEDICUS (JAPIC 添付文書 mirror, HTML, easy to read)   https://www.kegg.jp/medicus-bin/
  * PMDA 医療用医薬品 情報検索 (authoritative; newest PDF + インタビューフォーム)  https://www.pmda.go.jp/PmdaSearch/

Usage
  pi.py search <keyword>              KEGG search by generic or brand name -> japic codes + product names
  pi.py show <japic_code> [sections]  print the package insert split by section. sections e.g. "2,4,6,7,9,10,16"
                                      (default: all except 13). Section 13 (過量投与) is NEVER printed.
  pi.py pmda <yj7>                    list PMDA products for a 7-digit generic code (e.g. 1179038 = リスペリドン):
                                      product, company, newest PDF id + date, インタビューフォーム URL
  pi.py pmdapdf <pdf_id> [grep]       download a PMDA 添付文書 PDF (id like 800155_1179038F1028_1_31) -> text.
                                      Optional regex: print only matching lines with 2 lines of context.
  pi.py pdf <url> [grep]              any PDF on an allowed host (e.g. インタビューフォーム) -> text / grep
  pi.py get <url>                     fetch an HTML page on an allowed host and print visible text

Notes
  * Project rule (docs/SPEC.md ch.11): do not record overdose amounts / toxic doses anywhere. This tool drops
    section 13 from package inserts for that reason. Do not go looking for it elsewhere.
  * Downloads are cached under the scratch directory given by $PI_CACHE (default: a temp dir).
"""
import hashlib
import html
import os
import re
import subprocess
import sys
import tempfile
import urllib.parse

CACHE = os.environ.get("PI_CACHE") or os.path.join(tempfile.gettempdir(), "pi_cache")
os.makedirs(CACHE, exist_ok=True)


def fetch(url, binary=False):
    key = hashlib.sha1(url.encode()).hexdigest()[:20]
    path = os.path.join(CACHE, key + (".bin" if binary else ".html"))
    if not os.path.exists(path) or os.path.getsize(path) == 0:
        r = subprocess.run(["curl", "-s", "-L", "-m", "90", "--retry", "2", "-o", path, "-w", "%{http_code}", url],
                           capture_output=True, text=True)
        code = r.stdout.strip()
        if code != "200":
            try:
                os.remove(path)
            except OSError:
                pass
            sys.exit(f"[pi.py] fetch failed: HTTP {code} for {url}")
    if binary:
        return path
    with open(path, encoding="utf-8", errors="ignore") as f:
        return f.read()


def strip_tags(t):
    t = re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S | re.I)
    t = re.sub(r"<br\s*/?>|</p>|</div>|</tr>|</li>|</h[1-6]>", "\n", t, flags=re.I)
    t = re.sub(r"</t[dh]>", " | ", t, flags=re.I)
    t = re.sub(r"<[^>]+>", "", t)
    t = html.unescape(t)
    t = re.sub(r"[ \t　]+", " ", t)
    t = re.sub(r"\n\s*\n+", "\n", t)
    return t.strip()


def cmd_search(keyword):
    url = "https://www.kegg.jp/medicus-bin/search_drug?search_keyword=" + urllib.parse.quote(keyword)
    t = fetch(url)
    rows = re.findall(r"japic_code=(\d+)[^>]*>(.*?)</a>(.*?)</tr>", t, flags=re.S)
    seen = set()
    for code, name, rest in rows:
        if code in seen:
            continue
        seen.add(code)
        print(code, "|", strip_tags(name), "|", strip_tags(rest)[:160].replace("\n", " "))
    if not seen:
        codes = sorted(set(re.findall(r"japic_code=(\d+)", t)))
        print("codes:", " ".join(codes) if codes else "(none found)")
    print(f"[source] {url}")


def cmd_show(code, sections=None):
    url = f"https://www.kegg.jp/medicus-bin/japic_med?japic_code={code}"
    t = fetch(url)
    head = re.search(r"<h1>(.*?)</h1>", t, flags=re.S)
    rev = re.search(r"(\d{4}年\d{1,2}月\s*改訂[^<]{0,20})", t)
    print("#", strip_tags(head.group(1)) if head else "(no title)")
    print("# 改訂:", rev.group(1).strip() if rev else "(not found)")
    print(f"# source: {url}")
    parts = re.split(r'(<h4 class="contents-title" id="par-(\d+)">)', t)
    # parts: [pre, tag, num, body, tag, num, body ...]
    want = None
    if sections:
        want = set(s.strip() for s in sections.split(","))
    i = 1
    while i < len(parts) - 2:
        num, body = parts[i + 1], parts[i + 2]
        i += 3
        if num == "13":
            continue  # 過量投与: never printed (project rule)
        if want and num not in want:
            continue
        print(f"\n===== §{num} =====")
        print(strip_tags(body))


def cmd_pmda(yj7):
    url = f"https://www.pmda.go.jp/PmdaSearch/iyakuDetail/GeneralList/{yj7}"
    t = fetch(url)
    rows = re.split(r"<!--START:([0-9A-Za-z_]+)-->", t)
    n = 0
    for j in range(1, len(rows) - 1, 2):
        pid, body = rows[j], rows[j + 1]
        name = re.search(r'popUp\("(.*?)"\)', body)
        comp = re.search(r"<td>(製造販売[^<]*)</td>", body)
        pdf = re.search(r"ResultDataSetPDF/([0-9A-Za-z_]+)'>PDF\((.*?)\)", body)
        iform = re.findall(r"href='(https://www\.info\.pmda\.go\.jp/go/interview/[^']+)'", body)
        print(f"{pid} | {html.unescape(name.group(1)) if name else '?'} | {comp.group(1) if comp else '?'} | "
              f"PDF {pdf.group(1) if pdf else '-'} ({pdf.group(2) if pdf else '-'}) | IF {iform[0] if iform else '-'}")
        n += 1
    if n == 0:
        print("(no products parsed — check the code; page text follows)")
        print(strip_tags(t)[:1500])
    print(f"[source] {url}")


def pdf_text(path):
    out = path + ".txt"
    if not os.path.exists(out):
        subprocess.run(["pdftotext", "-layout", path, out], check=False)
    with open(out, encoding="utf-8", errors="ignore") as f:
        return f.read()


def drop_overdose(text):
    # best effort: remove "13. 過量投与" up to the next numbered main heading (14.)
    return re.sub(r"\n\s*13[\.．]\s*過量投与.*?(?=\n\s*14[\.．]\s)", "\n[§13 omitted]\n", text, flags=re.S)


def grep_print(text, pattern):
    lines = text.split("\n")
    rx = re.compile(pattern)
    last = -10
    for i, line in enumerate(lines):
        if rx.search(line):
            lo, hi = max(0, i - 2), min(len(lines), i + 3)
            if lo > last:
                print("--")
            for k in range(max(lo, last), hi):
                print(lines[k])
            last = hi


def cmd_pmdapdf(pid, pattern=None):
    url = f"https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/{pid}"
    text = drop_overdose(pdf_text(fetch(url, binary=True)))
    print(f"# source: {url}")
    if pattern:
        grep_print(text, pattern)
    else:
        print(text)


def cmd_pdf(url, pattern=None):
    text = drop_overdose(pdf_text(fetch(url, binary=True)))
    print(f"# source: {url}")
    if pattern:
        grep_print(text, pattern)
    else:
        print(text)


def cmd_get(url):
    print(f"# source: {url}")
    print(strip_tags(fetch(url)))


def main(argv):
    if len(argv) < 3:
        sys.exit(__doc__)
    c, a = argv[1], argv[2:]
    if c == "search":
        cmd_search(a[0])
    elif c == "show":
        cmd_show(a[0], a[1] if len(a) > 1 else None)
    elif c == "pmda":
        cmd_pmda(a[0])
    elif c == "pmdapdf":
        cmd_pmdapdf(a[0], a[1] if len(a) > 1 else None)
    elif c == "pdf":
        cmd_pdf(a[0], a[1] if len(a) > 1 else None)
    elif c == "get":
        cmd_get(a[0])
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
