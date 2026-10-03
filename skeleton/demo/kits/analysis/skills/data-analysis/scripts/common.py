"""Load a data file into a pandas DataFrame by its extension."""
import os
import sys

import pandas as pd


def load(path: str) -> pd.DataFrame:
    if not os.path.isfile(path):
        sys.exit(f"not a file: {path}")
    ext = os.path.splitext(path)[1].lower()
    if ext in (".csv", ".txt"):
        return pd.read_csv(path, sep=None, engine="python")
    if ext == ".tsv":
        return pd.read_csv(path, sep="\t")
    if ext in (".xlsx", ".xlsm"):
        return pd.read_excel(path)
    if ext == ".parquet":
        return pd.read_parquet(path)
    if ext in (".json", ".jsonl", ".ndjson"):
        try:
            return pd.read_json(path, lines=True)
        except ValueError:
            return pd.read_json(path)
    sys.exit(f"unsupported file type {ext!r}; use csv, tsv, xlsx, parquet or json")
