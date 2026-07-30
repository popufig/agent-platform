#!/usr/bin/env python3
"""Summarize a CSV: row count, columns, per-column inferred type and range.

Standard library only, on purpose. A skill's scripts run inside the session, and a
session has whatever the base image has and nothing else -- a skill that needs pandas
is a skill that works on the author's laptop and fails for every tenant.
"""
import csv
import sys


def infer(values):
    """Return (type_name, extra) for a column's non-empty values."""
    vals = [v for v in values if v.strip() != ""]
    if not vals:
        return "empty", ""
    try:
        nums = [float(v) for v in vals]
    except ValueError:
        widths = {len(v) for v in vals}
        return "text", f"len {min(widths)}-{max(widths)}"
    if all(float(v).is_integer() for v in vals):
        return "integer", f"range {int(min(nums))}..{int(max(nums))}"
    return "number", f"range {min(nums):g}..{max(nums):g}"


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: summarize.py <file.csv>", file=sys.stderr)
        return 2
    path = sys.argv[1]
    try:
        with open(path, newline="", encoding="utf-8") as fh:
            rows = list(csv.reader(fh))
    except FileNotFoundError:
        print(f"{path}: no such file in this session", file=sys.stderr)
        return 1
    except OSError as exc:
        print(f"{path}: {exc}", file=sys.stderr)
        return 1

    if not rows:
        print(f"{path}: empty file")
        return 0

    header, body = rows[0], rows[1:]
    print(f"{path}: {len(body)} data rows, {len(header)} columns")
    for i, name in enumerate(header):
        column = [r[i] if i < len(r) else "" for r in body]
        kind, extra = infer(column)
        blank = sum(1 for v in column if v.strip() == "")
        bits = [kind]
        if extra:
            bits.append(extra)
        if blank:
            bits.append(f"{blank} blank")
        print(f"  {name}: {', '.join(bits)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
