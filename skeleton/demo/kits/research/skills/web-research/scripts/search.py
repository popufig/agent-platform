"""search.py <query>: Brave Search API, top 8 results.

The API key is never in this script. Either the platform's egress proxy injects it for
api.search.brave.com (host-side injection: the key never enters this sandbox), or this
Agent's environment projects SEARCH_API_KEY.
"""
import os
import sys

import requests

if len(sys.argv) != 2 or not sys.argv[1].strip():
    sys.exit("usage: search.py <query>")
headers = {"Accept": "application/json"}
key = os.environ.get("SEARCH_API_KEY")
if key:
    headers["X-Subscription-Token"] = key
try:
    r = requests.get(
        "https://api.search.brave.com/res/v1/web/search",
        params={"q": sys.argv[1], "count": 8},
        headers=headers,
        timeout=30,
    )
except requests.RequestException as e:
    sys.exit(f"search failed: {e}")
if r.status_code == 401 or r.status_code == 422:
    sys.exit("search is not configured for this Agent (no Brave Search API key); ask an admin to add one")
if r.status_code >= 400:
    sys.exit(f"search failed: HTTP {r.status_code}: {r.text[:300]}")
results = r.json().get("web", {}).get("results", [])
if not results:
    print("no results")
for i, item in enumerate(results, 1):
    print(f"[{i}] {item.get('title', '')}\n    {item.get('url', '')}\n    {item.get('description', '')}\n")
