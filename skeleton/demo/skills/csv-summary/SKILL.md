---
name: csv-summary
description: Inspect and summarize CSV files in the workspace. Use when the user asks what is in a CSV, how many rows it has, or what its columns look like.
---

# Summarizing a CSV

This skill ships a script. It is mounted read-only at `/skills/csv-summary/` inside
the session, so you can run it but you cannot change it.

## The script

```
python3 /skills/csv-summary/scripts/summarize.py <path-to-csv>
```

It prints the row count, then one line per column with its inferred type and, for
numeric columns, the min and max. It uses only the Python standard library, so it
works in a session with no packages installed.

The `summarize_csv` tool calls exactly this command, so prefer the tool. Run the
script directly only when you need to pass a file the tool rejected, or when you want
to pipe the output into something else.

## What to report back

Lead with the row count and the column list. Mention a column only if something about
it is worth mentioning -- it is empty, it is the only text column, its range looks
wrong for what it is named. Do not restate every number the script printed; the user
can read it.

## When the file is not there

The session is a mount namespace and most of the host filesystem is simply absent
from it. If the path does not exist, say so and say what you checked. Do not guess at
a nearby filename and do not silently summarize a different file.
