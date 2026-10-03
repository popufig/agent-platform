"""sql.py <query> <comma-separated files>: SQLite over data files, one table per file."""
import os
import re
import sqlite3
import sys

import pandas as pd

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from common import load  # noqa: E402

if len(sys.argv) != 3:
    sys.exit("usage: sql.py <query> <file[,file...]>")
query, files = sys.argv[1], [f.strip() for f in sys.argv[2].split(",") if f.strip()]
con = sqlite3.connect(":memory:")
for f in files:
    name = re.sub(r"\W+", "_", os.path.splitext(os.path.basename(f))[0]).strip("_") or "t"
    load(f).to_sql(name, con, index=False)
    print(f"table {name} <- {f}")
try:
    out = pd.read_sql_query(query, con)
except Exception as e:  # noqa: BLE001 - report SQL errors to the model verbatim
    sys.exit(f"SQL error: {e}")
print(f"\n{len(out)} row(s)")
print(out.head(200).to_markdown(index=False))
if len(out) > 200:
    print(f"... {len(out) - 200} more rows (add LIMIT or aggregate)")
