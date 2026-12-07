#!/usr/bin/env bash
# 720p copy for Telegram/WhatsApp (bots cap uploads at 50 MB): tools/preview.sh out/example-2d.mp4
set -euo pipefail
in="$1"; out="${in%.mp4}-720p.mp4"
ffmpeg -v error -y -i "$in" -vf scale=720:-2 -c:v libx264 -crf 26 -preset veryfast -c:a aac -b:a 128k -movflags +faststart "$out"
echo "$out $(du -h "$out" | cut -f1)"
