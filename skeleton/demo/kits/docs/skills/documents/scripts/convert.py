"""convert.py <input> <output>: convert by extension (pandoc, pdftotext, pandas)."""
import os
import subprocess
import sys

PANDOC = {".docx", ".md", ".markdown", ".html", ".htm", ".txt", ".odt", ".rtf", ".epub", ".rst"}

if len(sys.argv) != 3:
    sys.exit("usage: convert.py <input> <output>")
src, dst = sys.argv[1], sys.argv[2]
if not os.path.isfile(src):
    sys.exit(f"not a file: {src}")
if not dst.startswith("/workspace/"):
    sys.exit("the output must be under /workspace/")
si, so = os.path.splitext(src)[1].lower(), os.path.splitext(dst)[1].lower()
os.makedirs(os.path.dirname(dst), exist_ok=True)


def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode != 0:
        sys.exit(f"{cmd[0]} failed: {p.stderr.strip()[:500]}")


if si == ".pdf" and so in (".md", ".txt"):
    run(["pdftotext", "-layout", "-enc", "UTF-8", src, dst])
elif si in (".xlsx", ".xlsm") and so in (".csv", ".md"):
    import pandas as pd

    df = pd.read_excel(src)
    if so == ".csv":
        df.to_csv(dst, index=False)
    else:
        with open(dst, "w", encoding="utf-8") as f:
            f.write(df.to_markdown(index=False))
elif si == ".csv" and so == ".xlsx":
    import pandas as pd

    pd.read_csv(src).to_excel(dst, index=False)
elif si in PANDOC and so in PANDOC:
    fmt = {".txt": "plain", ".htm": "html", ".markdown": "markdown", ".md": "gfm"}.get(so, so[1:])
    run(["pandoc", src, "-t", fmt, "-o", dst, "--standalone" if so in (".html", ".htm") else "--wrap=none"])
else:
    sys.exit(f"cannot convert {si} to {so}")

size = os.path.getsize(dst)
print(f"wrote {dst} ({size} bytes)")
if so in (".md", ".txt", ".csv", ".html", ".htm"):
    with open(dst, encoding="utf-8", errors="replace") as f:
        preview = f.read(1500)
    print("\npreview:\n" + preview + ("\n..." if size > 1500 else ""))
