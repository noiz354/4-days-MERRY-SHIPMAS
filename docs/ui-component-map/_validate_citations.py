#!/usr/bin/env python3
"""Validate adopt/<repo>/<path>#Lstart-Lend citations in markdown files.

Usage: python3 docs/ui-component-map/_validate_citations.py docs/ui-component-map/*.md
Checks: file exists, range within file length, forbidden hedge words, AS-IS rows
carry a citation in the same block.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CITE = re.compile(r"adopt/[A-Za-z0-9_.\-/]*?[A-Za-z0-9_.\-]+#L(\d+)(?:-L(\d+))?")
HEDGE = re.compile(r"\b(sepertinya|mungkin|biasanya|presumably)\b", re.I)

errors, warnings, total = [], [], 0


def check_block(name, block):
    if not block:
        return
    joined = "\n".join(t for _, t in block)
    if re.search(r"\|\s*Verdict\s*\|\s*(AS-IS \+ CLI|AS-IS)\s*\|", joined) and not CITE.search(joined):
        warnings.append(f"{name}:{block[0][0]}: AS-IS block without adopt citation")


def main(paths):
    global total
    for arg in paths:
        md = Path(arg)
        text = md.read_text(encoding="utf-8")
        lines = text.splitlines()
        block = []
        for i, line in enumerate(lines, 1):
            for m in CITE.finditer(line):
                total += 1
                path_part = m.group(0).split("#L")[0]
                start = int(m.group(1))
                end = int(m.group(2) or m.group(1))
                p = ROOT / path_part
                if not p.is_file():
                    errors.append(f"{md.name}:{i}: missing file {path_part}")
                    continue
                try:
                    n = sum(1 for _ in p.open("rb"))
                except OSError as e:
                    errors.append(f"{md.name}:{i}: cannot read {path_part}: {e}")
                    continue
                if start < 1 or end < start:
                    errors.append(f"{md.name}:{i}: bad range {m.group(0)}")
                elif end > n:
                    errors.append(f"{md.name}:{i}: range beyond EOF ({n} lines): {m.group(0)}")
            h = HEDGE.search(line)
            if h:
                errors.append(f"{md.name}:{i}: hedge word '{h.group(1)}'")
            if line.strip():
                block.append((i, line))
            else:
                check_block(md.name, block)
                block = []
        check_block(md.name, block)

    for w in warnings:
        print("WARN", w)
    for e in errors:
        print("ERROR", e)
    print(f"checked {total} citations in {len(paths)} files: {len(errors)} errors, {len(warnings)} warnings")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
