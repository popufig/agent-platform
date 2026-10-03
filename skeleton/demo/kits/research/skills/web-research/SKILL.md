---
name: web-research
description: Research a topic on the web — search, read pages and PDFs, and write a sourced summary. Use when the user asks about anything that needs current or external information.
---

# Web research in this sandbox

The sandbox has no direct internet access. HTTPS goes through the platform's proxy, which only
allows the destinations this Agent is configured for; a refused site returns HTTP 403 — say so,
do not try to work around it.

## Tools

- `web_search <query>` — top results with title, URL and snippet.
- `fetch_page <url>` — readable text of a page or PDF; the full text is also saved to
  `/workspace/pages/<name>.md` so you can grep or re-read it without fetching again.

## Method

1. Search with 1–3 specific queries; prefer primary sources (official sites, papers, filings).
2. Fetch the 2–5 most relevant results and read them; do not answer from snippets alone.
3. Write the answer with inline citations `[1]` and a numbered source list of URLs.
4. Separate what the sources say from your own inference, and note dates — pages go stale.

Python `requests`, `beautifulsoup4`, `lxml` and `readability-lxml` are installed if you need a custom
scraper; they honour the proxy settings already in the environment.
