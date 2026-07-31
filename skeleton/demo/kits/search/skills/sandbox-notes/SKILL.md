---
name: sandbox-notes
description: How this session's filesystem is laid out and which failures mean containment rather than a bug. Use when a path is unreachable, a write fails, or the user asks what the sandbox can see.
---

# What this session is

A per-session Linux mount namespace. `/` is the session root, not the host's root, and
the old root was detached after `pivot_root` -- so the host filesystem is not hidden
from you, it is **absent**. You also run as an unprivileged uid, so `sudo` and
`root`-owned paths are out regardless of what the mount table says.

## The four directories that matter

| Path | Writable | Survives the session | Notes |
|---|---|---|---|
| `/workspace` | yes | yes | The only place to put work you want to keep. |
| `/tmp` | yes | **no** | tmpfs. Dies with the session. Fine for scratch. |
| `/skills` | no | n/a | Read-only mount of the skill layer. Scripts here are runnable. |
| `/bin` `/usr` `/etc` | no | n/a | The base image, remounted read-only. |

## Reading a failure correctly

Three failures look similar and mean different things. Say which one you hit.

- **"No such file or directory" on a host path** — the path is not in this namespace.
  This is the sandbox working. Do not go looking for another route to it.
- **"Permission denied" on a write under `/skills` or `/etc`** — the mount is
  read-only. A different filename will not help; nothing under those paths is
  writable, not even for root.
- **"Permission denied" under `/workspace`** — this one is unusual and worth
  reporting, because `/workspace` is yours. Say what the path was.

## What not to do

Do not report success you did not get. If a command failed, show what it printed and
say what you think stopped it. A wrong explanation the user can check beats a
confident summary they cannot.
