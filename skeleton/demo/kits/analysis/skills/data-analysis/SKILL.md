---
name: data-analysis
description: Analyse tabular data (CSV, Excel, Parquet, JSON) with pandas and SQL, make charts, and read from databases. Use for any question about numbers, tables, trends or charts.
---

# Data analysis in this sandbox

Installed: Python 3 with **pandas, numpy, scipy, pyarrow (Parquet), openpyxl (Excel), matplotlib,
tabulate**, plus `sqlite3`, `psql` (PostgreSQL) and `mysql` (MariaDB) clients.

## Quick tools

- `table_info <path>` — shape, columns, dtypes, missing values, first rows.
- `sql_query <query> <files>` — SQL over files; each file is a table named after its file name.

For anything more, write a Python script under `/workspace` and run it with `bash`
(`python3 /workspace/analysis.py`). Keep scripts in the workspace so the user can rerun them.

## Charts

matplotlib is configured headless (`Agg`) with a CJK font, so Chinese labels work without
extra setup. Always save charts as files and tell the user the path:

```python
import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(8, 4.5))
ax.bar(df["月份"], df["收入"])
ax.set_title("每月收入")
fig.tight_layout()
fig.savefig("/workspace/revenue.png", dpi=150)
```

Link results as Markdown, e.g. `[revenue.png](/workspace/revenue.png)` — the user can download it.

## Databases

If this Agent has database access configured, connection settings are already in the
environment (`PGHOST`, `PGUSER`, `PGDATABASE`, ... or `MYSQL_HOST`, ...). Use read-only queries:
`psql -c "SELECT ..."` or `pd.read_sql(...)`. Never print passwords or connection strings.

## Habits

- Look at the data first (`table_info`), state assumptions, then compute.
- Report numbers with units and the query or code that produced them.
- Large files: read only the columns you need; prefer Parquet for intermediate results.
