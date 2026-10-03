"""table_info <path>: shape, columns, dtypes, missing values and the first rows."""
import sys

import pandas as pd

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from common import load  # noqa: E402

if len(sys.argv) != 2:
    sys.exit("usage: table_info.py <path>")
df = load(sys.argv[1])
pd.set_option("display.width", 160)
pd.set_option("display.max_columns", 50)
print(f"{sys.argv[1]}: {len(df)} rows x {len(df.columns)} columns\n")
info = pd.DataFrame({"dtype": df.dtypes.astype(str), "missing": df.isna().sum(), "unique": df.nunique()})
print(info.to_markdown())
print("\nfirst rows:")
print(df.head(8).to_markdown(index=False))
num = df.select_dtypes("number")
if not num.empty:
    print("\nnumeric summary:")
    print(num.describe().T[["mean", "min", "max"]].to_markdown())
