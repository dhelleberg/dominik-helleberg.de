#!/usr/bin/env bash
# Sync only the verified build. Content checksums avoid unnecessary transfers.
set -euo pipefail

: "${SSH_HOST:?Missing SSH_HOST}" "${SSH_USER:?Missing SSH_USER}"
: "${SSH_PASSWORD:?Missing SSH_PASSWORD}" "${DEPLOY_PATH:?Missing DEPLOY_PATH}"
SSH_PORT=${SSH_PORT:-22}
if [[ ! $SSH_HOST =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ||
      ! $SSH_USER =~ ^[a-zA-Z0-9_][a-zA-Z0-9_.@-]*$ ||
      ! $SSH_PORT =~ ^[1-9][0-9]{0,4}$ || $SSH_PORT -gt 65535 ||
      ! $DEPLOY_PATH =~ ^/?[a-zA-Z0-9_-][a-zA-Z0-9_./-]*$ ||
      /$DEPLOY_PATH/ == */../* ]]; then
  echo 'Check the SSH settings. Use a dedicated directory below the webspace root.' >&2
  exit 1
fi
[[ -s dist/index.html && -d dist/_astro ]] || { echo 'Missing build output.' >&2; exit 1; }
command -v rsync >/dev/null 2>&1 || { echo 'rsync is required for deployment.' >&2; exit 1; }

tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT

# Verify the host against the published IONOS Ed25519 fingerprint before login.
# See README for the provider's fingerprint list.
pin='SHA256:1gx2w8Rtv3wCgi7Jh8myf/KVd72cRQbow03UP8P095Q'
ssh-keyscan -T 10 -p "$SSH_PORT" -t ed25519 "$SSH_HOST" > "$tmp/known_hosts" 2>/dev/null
fingerprints=$(ssh-keygen -E sha256 -lf "$tmp/known_hosts" | awk '{print $2}' | sort -u)
if [[ $fingerprints != "$pin" ]]; then
  echo 'Unexpected SSH host key. Check the current IONOS fingerprint before deploying.' >&2
  exit 1
fi

# OpenSSH requests the password via this helper. The file contains no credentials.
cat > "$tmp/askpass" <<'ASKPASS'
#!/bin/sh
printf '%s\n' "$SSH_PASSWORD"
ASKPASS
chmod 700 "$tmp/askpass"
export SSH_ASKPASS="$tmp/askpass" SSH_ASKPASS_REQUIRE=force

ssh_command="ssh -p $SSH_PORT -o ConnectTimeout=15 -o UserKnownHostsFile=$tmp/known_hosts -o GlobalKnownHostsFile=/dev/null -o StrictHostKeyChecking=yes -o NumberOfPasswordPrompts=1 -o PreferredAuthentications=password,keyboard-interactive"

# Synchronize the complete build. Checksums avoid retransfers when Astro
# rebuilds identical files with new timestamps. Upload the homepage last so
# new assets are available before it references them. No remote deletion.
rsync -a --checksum --itemize-changes \
  -e "$ssh_command" \
  --exclude='/index.html' \
  dist/ "$SSH_USER@$SSH_HOST:${DEPLOY_PATH%/}/"
rsync -a --checksum --itemize-changes \
  -e "$ssh_command" \
  dist/index.html "$SSH_USER@$SSH_HOST:${DEPLOY_PATH%/}/"
