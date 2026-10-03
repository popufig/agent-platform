"""fetch.py <https-url>: readable text of a page or PDF; full text saved under /workspace/pages/."""
import io
import os
import re
import sys

import requests
from bs4 import BeautifulSoup
from readability import Document

MAX_PRINT = 20_000
if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
    sys.exit("usage: fetch.py <https://...>  (only https is reachable from this sandbox)")
url = sys.argv[1]
try:
    r = requests.get(url, timeout=45, headers={"User-Agent": "Mozilla/5.0 (compatible; research-agent)"})
except requests.RequestException as e:
    sys.exit(f"fetch failed: {e}")
if r.status_code >= 400:
    sys.exit(f"HTTP {r.status_code} for {url}")

ctype = r.headers.get("content-type", "")
if "pdf" in ctype or url.lower().endswith(".pdf"):
    from pdfminer.high_level import extract_text

    title, text = os.path.basename(url), extract_text(io.BytesIO(r.content))
else:
    # Without a charset in Content-Type, requests assumes ISO-8859-1 and UTF-8 pages turn into
    # mojibake ("Whatâs new"). Statistical detection is no better (measured: it chose Mac Roman
    # for docs.python.org). Most of the web is UTF-8: use it whenever the bytes decode as UTF-8.
    if "charset" not in ctype.lower():
        try:
            r.content.decode("utf-8")
            r.encoding = "utf-8"
        except UnicodeDecodeError:
            r.encoding = r.apparent_encoding or "utf-8"
    doc = Document(r.text)
    title = doc.short_title() or url
    soup = BeautifulSoup(doc.summary(html_partial=True), "lxml")
    blocks = [el.get_text(" ", strip=True) for el in soup.find_all(["h1", "h2", "h3", "h4", "p", "li", "pre", "td"])]
    text = "\n\n".join(b for b in blocks if b)
    if len(text) < 200:  # readability found little; fall back to the whole page text
        text = BeautifulSoup(r.text, "lxml").get_text("\n", strip=True)

os.makedirs("/workspace/pages", exist_ok=True)
name = re.sub(r"[^A-Za-z0-9._-]+", "_", url.split("://", 1)[1])[:120].strip("_") or "page"
path = f"/workspace/pages/{name}.md"
with open(path, "w", encoding="utf-8") as f:
    f.write(f"# {title}\n\nSource: {url}\n\n{text}\n")
print(f"# {title}\nSource: {url}\nSaved: {path} ({len(text)} chars)\n")
print(text[:MAX_PRINT] + ("\n\n... truncated; read the saved file for the rest" if len(text) > MAX_PRINT else ""))
