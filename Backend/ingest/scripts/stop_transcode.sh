#!/bin/bash
set -euo pipefail

key="$1"
log_file="/tmp/transcode.log"
pid_file="/tmp/transcode-${key}.pid"

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" >> "$log_file"
}

log "=== Stopping transcoding for key=$key ==="

if [[ -f "$pid_file" ]]; then
    pid=$(cat "$pid_file")
    if kill -0 "$pid" >/dev/null 2>&1; then
        # start_transcode.sh stops FFmpeg and removes the video files on exit
        log "Stopping transcoder PID $pid"
        kill "$pid" || true
    else
        log "PID $pid not found running"
    fi
else
    log "PID file $pid_file not found"
fi
