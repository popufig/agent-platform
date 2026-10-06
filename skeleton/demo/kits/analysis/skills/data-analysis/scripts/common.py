"""Load a data file into a pandas DataFrame by its extension."""
import csv
import os
import sys

import pandas as pd


def delimiter(path: str) -> str:
    """The CSV delimiter, chosen among the usual ones only.

    pandas' sep=None lets csv.Sniffer pick ANY character, and on a one-column file it picked
    a digit, turning "x,1,2,3" into two garbage columns. Default to a comma when unsure.
    """
    with open(path, newline="", encoding="utf-8", errors="replace") as f:
        sample = f.read(64 * 1024)
    try:
        return csv.Sniffer().sniff(sample, delimiters=",\t;|").delimiter
    except csv.Error:
        return ","


def load(path: str) -> pd.DataFrame:
    if not os.path.isfile(path):
        sys.exit(f"not a file: {path}")
    ext = os.path.splitext(path)[1].lower()
    if ext in (".csv", ".txt"):
        return pd.read_csv(path, sep=delimiter(path))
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
