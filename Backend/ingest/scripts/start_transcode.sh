#!/bin/bash
set -euo pipefail

key="$1"

log_file="/tmp/transcode.log"
input_hls="/tmp/hls_raw/$key/index.m3u8"

pid_file="/tmp/transcode-${key}.pid"

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" >> "$log_file"
}

log "=== Starting transcoding for key=$key ==="

# If the previous broadcast on this key is still cleaning up, let it finish so
# it can't delete the files this one is about to write.
for _ in {1..20}; do
    [[ -f "$pid_file" ]] || break
    kill -0 "$(cat "$pid_file")" 2>/dev/null || break
    sleep 0.5
done

echo "$$" > "$pid_file"

ffmpeg_pid=""
output_dir=""

# Runs however this script ends, including when stop_transcode.sh terminates it
cleanup() {
    trap - EXIT
    if [[ -n "$ffmpeg_pid" ]]; then
        kill "$ffmpeg_pid" 2>/dev/null || true
        wait "$ffmpeg_pid" 2>/dev/null || true
    fi
    if [[ -n "$output_dir" ]]; then
        rm -rf "$output_dir"
    fi
    # Otherwise the next broadcast on this key would start from this playlist
    rm -f "$input_hls" "$pid_file"
    log "Cleaned up transcoding for key=$key"
}
trap cleanup EXIT
trap 'exit 0' TERM INT

# Get playbackKey from API
BACKEND_HOST="${BACKEND_HOST:-host.docker.internal}"
playback_key_url="http://$BACKEND_HOST:8000/streams/key/$key"
# Using curl to fetch JSON and jq to extract the playbackKey
# Retry logic for fetching playback key as the app might be slow or key might not be ready
MAX_RETRIES=5
RETRY_COUNT=0
playback_key=""

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    response=$(curl -s "$playback_key_url")
    playback_key=$(echo "$response" | jq -r '.playbackKey')
    
    if [ "$playback_key" != "null" ] && [ -n "$playback_key" ]; then
        log "Fetched playbackKey: $playback_key"
        break
    fi
    
    log "Failed to fetch playbackKey. Retrying in 2 seconds... ($((RETRY_COUNT+1))/$MAX_RETRIES)"
    sleep 2
    RETRY_COUNT=$((RETRY_COUNT+1))
done

if [ -z "$playback_key" ] || [ "$playback_key" == "null" ]; then
    log "ERROR: Could not fetch playbackKey for stream $key after $MAX_RETRIES attempts."
    exit 1
fi

output_dir="/var/www/html/hls/$playback_key"

# Left over if the container was killed during an earlier broadcast
rm -rf "$output_dir"

# Wait for raw HLS playlist
for i in {1..10}; do
    if [[ -f "$input_hls" ]]; then
        log "Found raw HLS input at $input_hls"
        break
    fi
    log "Waiting for HLS input... attempt $i"
    sleep 2
done

if [[ ! -f "$input_hls" ]]; then
    log "ERROR: HLS input $input_hls not found after 10 attempts."
    exit 1
fi

mkdir -p "$output_dir"

# Detect input resolution
# Use ffprobe to get the height of the first video stream
# We wait a bit more strictly here or retry to ensure the file is readable
source_height=""
for i in {1..5}; do
    # HLS input lists the stream twice (once per program), so keep one line
    source_height=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=s=x:p=0 "$input_hls" | head -n 1 || true)
    if [[ -n "$source_height" ]]; then
        break
    fi
    log "Waiting for stream info... attempt $i"
    sleep 2
done

if [[ -z "$source_height" ]]; then
    log "WARNING: Could not detect source height. Defaulting to 1080p behavior."
    source_height=1080
fi

log "Detected source height: $source_height"

mkdir -p "$output_dir"

# Build Master Playlist and FFmpeg command based on source height
echo "#EXTM3U" > "$output_dir/master.m3u8"
echo "#EXT-X-VERSION:3" >> "$output_dir/master.m3u8"

ffmpeg_cmd="ffmpeg -y -re -i \"$input_hls\""

# Helper to add a variant
add_variant() {
    local name="$1"
    local res="$2"
    local bitrate="$3"
    local maxrate="$4"
    local bufsize="$5"
    local bandwidth="$6"
    
    # Update Master Playlist
    echo "#EXT-X-STREAM-INF:BANDWIDTH=$bandwidth,RESOLUTION=$res" >> "$output_dir/master.m3u8"
    echo "$name.m3u8" >> "$output_dir/master.m3u8"
    
    # Append to ffmpeg command
    # Scale filter: scale=-2:HEIGHT ensures width is divisible by 2 and maintains aspect ratio
    local height
    height=$(echo "$res" | cut -d'x' -f2)
    
    ffmpeg_cmd+=" -c:v libx264 -profile:v main -pix_fmt yuv420p -preset veryfast -g 50 -sc_threshold 0"
    ffmpeg_cmd+=" -b:v $bitrate -maxrate $maxrate -bufsize $bufsize"
    ffmpeg_cmd+=" -vf \"scale=-2:$height\" -c:a aac -ar 44100 -b:a 128k"
    ffmpeg_cmd+=" -f hls -hls_time 4 -hls_list_size 10 -hls_flags delete_segments"
    ffmpeg_cmd+=" \"$output_dir/$name.m3u8\""
}

# Logic to determine variants
# 1080p
if [ "$source_height" -ge 1080 ]; then
    add_variant "1080p" "1920x1080" "4500k" "4815k" "6750k" "5000000"
fi

# 720p
if [ "$source_height" -ge 720 ]; then
    add_variant "720p" "1280x720" "2500k" "2675k" "3750k" "3000000"
fi

# 480p
if [ "$source_height" -ge 480 ]; then
    add_variant "480p" "854x480" "1400k" "1498k" "2100k" "1600000"
fi

# 360p (Always included as base)
add_variant "360p" "640x360" "800k" "856k" "1200k" "900000"

# Output for debugging
log "Generated master playlist at $output_dir/master.m3u8"

# Transcoding (backgrounded)
(
    # exec so that ffmpeg_pid is ffmpeg itself rather than a wrapping shell
    eval "exec $ffmpeg_cmd" >> "$log_file" 2>&1
) &

ffmpeg_pid=$!
log "FFmpeg started with PID $ffmpeg_pid"

wait "$ffmpeg_pid" || log "FFmpeg exited with status $?"
log "Transcoding process for $key completed"
