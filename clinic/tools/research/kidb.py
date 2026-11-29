#!/usr/bin/env python3
"""Query a local copy of the NIMH PDSP Ki database.

The full database was exported from https://pdsp.unc.edu/kidb2/kidb/web/kis-results/download-all
(xlsx -> csv). Path of the csv: $KIDB_CSV (required).

Usage
  kidb.py ligands <substring>            list test-ligand names containing the substring (case-insensitive)
  kidb.py ki <ligand> [receptor-regex]   summarize Ki values (nM) per receptor for an exact ligand name
                                         (case-insensitive). Human values are summarized separately from other
                                         species. Shows n, median, geometric mean, min-max and the citations.
  kidb.py rows <ligand> <receptor-regex> print the raw rows (species, source, hot ligand, Ki, citation)

Receptor names in the DB look like: D2, D3, 5-HT1A, 5-HT2A, 5-HT2C, 5-HT7, H1, M1, alpha1A, alpha2A, SERT, NET,
DAT, BZP (benzodiazepine site), sigma 1 ... Use a regex such as '^(D2|5-HT2A|H1|M1|alpha1|alpha2|SERT|NET|DAT)'.
Citation = the PDSP 'Citations' column ('PDSP certified' rows are assays run by PDSP itself).
"""
import csv
import math
import os
import re
import statistics
import sys


def load():
    path = os.environ.get("KIDB_CSV")
    if not path or not os.path.exists(path):
        sys.exit("[kidb.py] set KIDB_CSV to the csv export of the PDSP Ki database")
    with open(path, encoding="utf-8", newline="") as f:
        rows = list(csv.reader(f))
    head, rows = rows[0], rows[1:]
    idx = {h: i for i, h in enumerate(head)}
    return idx, rows


def num(v):
    try:
        x = float(str(v).replace(">", "").replace("<", "").replace(",", "").strip())
        return x if x > 0 else None
    except ValueError:
        return None


def summarize(vals):
    vals = sorted(vals)
    gm = math.exp(sum(math.log(v) for v in vals) / len(vals))
    return f"n={len(vals)} median={statistics.median(vals):.4g} geomean={gm:.4g} range={vals[0]:.4g}-{vals[-1]:.4g}"


def main(argv):
    if len(argv) < 3:
        sys.exit(__doc__)
    idx, rows = load()
    L, R, S, SRC, HOT, KI, CIT = (idx["Test Ligands"], idx["Receptor"], idx["Species"], idx["Sources"],
                                  idx["Hot Ligands"], idx["Ki Value"], idx["Citations"])
    cmd = argv[1]
    if cmd == "ligands":
        sub = argv[2].lower()
        names = {}
        for r in rows:
            if sub in r[L].lower():
                names[r[L]] = names.get(r[L], 0) + 1
        for n, c in sorted(names.items(), key=lambda x: -x[1])[:80]:
            print(f"{c:5d}  {n}")
        return
    lig = argv[2].lower()
    rx = re.compile(argv[3], re.I) if len(argv) > 3 else None
    sel = [r for r in rows if r[L].lower() == lig and (rx is None or rx.search(r[R]))]
    if not sel:
        sys.exit(f"[kidb.py] no rows for ligand '{argv[2]}' — try: kidb.py ligands {argv[2][:5]}")
    if cmd == "rows":
        for r in sorted(sel, key=lambda r: (r[R], r[S])):
            print(" | ".join([r[R], r[S], r[SRC], r[HOT], r[KI], r[CIT]]))
        return
    if cmd == "ki":
        by = {}
        for r in sel:
            v = num(r[KI])
            if v is None:
                continue
            human = r[S].strip().upper() == "HUMAN"
            by.setdefault(r[R], {True: [], False: []})[human].append((v, r[CIT], r[S], r[KI]))
        for rec in sorted(by):
            for human in (True, False):
                items = by[rec][human]
                if not items:
                    continue
                vals = [v for v, *_ in items]
                cits = sorted(set(c for _, c, *_ in items))
                tag = "HUMAN" if human else "other-species"
                print(f"{rec:12s} {tag:13s} {summarize(vals)}  | " + "; ".join(cits)[:300])
        print(f"[source] NIMH PDSP Ki Database, https://pdsp.unc.edu/kidb2/kidb/web/ (full export), ligand='{argv[2]}'")
        return
    sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
