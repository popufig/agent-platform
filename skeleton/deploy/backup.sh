#!/bin/sh
# Back up a platform state directory: control plane, transcripts and every workspace.
#
#   deploy/backup.sh                      # -> $BACKUP_DIR/<UTC timestamp>/
#
# Workspaces are copied with --reflink (btrfs/xfs): an instant, point-in-time copy of each
# image even while its VM runs -- crash-consistent, which ext4's journal is built for. On a
# filesystem without reflink it falls back to a sparse copy (stop the platform first then).
# The backup contains the access token and the token seed, so the backup directory is 0700
# and BACKUP_RSYNC_DEST must be a place you trust as much as this host.
set -eu
STATE=${AGENT_PLATFORM_STATE_DIR:-$HOME/.agent-platform-mvp}
DEST=${BACKUP_DIR:-$HOME/agent-platform-backups}
KEEP=${BACKUP_KEEP:-14}
TS=$(date -u +%Y%m%dT%H%M%SZ)
OUT="$DEST/$TS"
TMP="$DEST/.partial-$TS"

[ -f "$STATE/sessions.json" ] || { echo "no platform state at $STATE" >&2; exit 1; }
umask 077
mkdir -p "$DEST"
chmod 700 "$DEST"
mkdir "$TMP"
trap 'rm -rf "$TMP"' EXIT

for f in sessions.json agents.json users.json access-token token-seed; do
  [ -f "$STATE/$f" ] && cp --reflink=auto -p "$STATE/$f" "$TMP/$f"
done
mkdir "$TMP/transcripts"
for t in "$STATE"/transcripts/*.jsonl; do
  [ -e "$t" ] && cp --reflink=auto -p "$t" "$TMP/transcripts/"
done
if [ -d "$STATE/sandboxes" ]; then
  for d in "$STATE"/sandboxes/*/; do
    id=$(basename "$d")
    [ -f "$d/workspace.ext4" ] || continue
    mkdir -p "$TMP/workspaces"
    cp --reflink=auto --sparse=always "$d/workspace.ext4" "$TMP/workspaces/$id.ext4"
  done
fi

(cd "$TMP" && find . -type f ! -name MANIFEST | LC_ALL=C sort | xargs -r sha256sum > MANIFEST)
mv "$TMP" "$OUT"
trap - EXIT

# Retention: keep the newest $KEEP complete backups.
ls -1d "$DEST"/2*Z 2>/dev/null | LC_ALL=C sort | head -n -"$KEEP" | xargs -r rm -rf

if [ -n "${BACKUP_RSYNC_DEST:-}" ]; then
  rsync -a --delete --exclude '.partial-*' "$DEST/" "$BACKUP_RSYNC_DEST/"
fi
echo "backup $OUT ($(du -sh "$OUT" | cut -f1) on disk, $(wc -l < "$OUT/MANIFEST") files)"
