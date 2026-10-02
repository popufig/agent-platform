#!/bin/sh
# Restore a backup into an EMPTY state directory, after verifying every checksum.
#
#   deploy/restore.sh ~/agent-platform-backups/<timestamp> ~/.agent-platform-mvp
#
# Stop the platform first. Restore never merges into existing state: it refuses a
# non-empty target. Start the platform with AGENT_PLATFORM_STATE_DIR=<target>; every
# Session comes back asleep and wakes on its existing workspace and transcript.
set -eu
SRC=${1:?backup directory}
DST=${2:?empty target state directory}
[ -f "$SRC/MANIFEST" ] || { echo "$SRC has no MANIFEST" >&2; exit 1; }
if [ -e "$DST" ] && [ -n "$(ls -A "$DST" 2>/dev/null)" ]; then
  echo "$DST is not empty; restore only into an empty directory" >&2
  exit 1
fi
(cd "$SRC" && sha256sum --quiet -c MANIFEST) || { echo "checksum mismatch in $SRC; nothing restored" >&2; exit 1; }

umask 077
mkdir -p "$DST/transcripts"
chmod 700 "$DST" "$DST/transcripts"
for f in sessions.json agents.json users.json access-token token-seed; do
  [ -f "$SRC/$f" ] && cp --reflink=auto -p "$SRC/$f" "$DST/$f"
done
for t in "$SRC"/transcripts/*.jsonl; do
  [ -e "$t" ] && cp --reflink=auto -p "$t" "$DST/transcripts/"
done
for w in "$SRC"/workspaces/*.ext4; do
  [ -e "$w" ] || continue
  id=$(basename "$w" .ext4)
  mkdir -p "$DST/sandboxes/$id"
  chmod 700 "$DST/sandboxes" "$DST/sandboxes/$id"
  cp --reflink=auto --sparse=always "$w" "$DST/sandboxes/$id/workspace.ext4"
done
echo "restored $SRC -> $DST"
