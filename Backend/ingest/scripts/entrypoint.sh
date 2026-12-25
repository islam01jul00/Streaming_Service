#!/bin/bash
set -euo pipefail

# Must match HOOKS_SECRET on the backend. The character check keeps the value
# safe to place in nginx.conf and in a URL.
if [[ ! "${HOOKS_SECRET:-}" =~ ^[A-Za-z0-9_-]+$ ]]; then
    echo "HOOKS_SECRET must be set, using only letters, numbers, '-' and '_'." >&2
    exit 1
fi

conf_dir="/usr/local/nginx/conf"
sed "s/__HOOKS_SECRET__/$HOOKS_SECRET/g" "$conf_dir/nginx.conf.template" > "$conf_dir/nginx.conf"

# Video left behind if the server was killed during a broadcast would play at
# the start of the next one.
find /var/www/html/hls -mindepth 1 -maxdepth 1 -exec rm -rf {} +

exec /usr/local/nginx/sbin/nginx -g "daemon off;"
