#!/usr/bin/env bash
set -euo pipefail

# One-command macOS (Apple Silicon Metal GPU) render runner for Flat 19A
# Examples:
#   ./blender/render-mac.sh                          # Full 1:32 Cycles Metal GPU walkthrough (720p, 64 samples)
#   ./blender/render-mac.sh --engine eevee           # Fast ~5 min EEVEE Next walkthrough (1080p)
#   ./blender/render-mac.sh --mode stills --res 1920x1080 --samples 128
#   ./blender/render-mac.sh --start 1 --end 180      # Quick 6-second test clip

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BLEND_FILE="$REPO_DIR/blender/eResidence3_Flat19A.blend"
PY_SCRIPT="$REPO_DIR/blender/render-mac.py"

BLENDER_BIN="${BLENDER_BIN:-}"
if [[ -z "$BLENDER_BIN" ]]; then
  if [[ -x "/Applications/Blender.app/Contents/MacOS/Blender" ]]; then
    BLENDER_BIN="/Applications/Blender.app/Contents/MacOS/Blender"
  elif command -v blender >/dev/null 2>&1; then
    BLENDER_BIN="$(command -v blender)"
  else
    echo "Blender not found. Install it on macOS with:"
    echo "  brew install --cask blender"
    echo "or download Apple Silicon build from https://www.blender.org/download/"
    exit 1
  fi
fi

echo "Using Blender: $BLENDER_BIN"
"$BLENDER_BIN" --version | head -n 1

"$BLENDER_BIN" -b "$BLEND_FILE" --python-exit-code 1 -P "$PY_SCRIPT" -- "$@"

# If rendering full video and ffmpeg + node are available, mux soft-piano soundtrack & +faststart
OUT_MP4="$REPO_DIR/video/eResidence3_Flat19A_Blender_Walkthrough.mp4"
if [[ -f "$OUT_MP4" ]] && command -v ffmpeg >/dev/null 2>&1 && command -v node >/dev/null 2>&1; then
  if [[ "$*" != *"--mode stills"* ]]; then
    echo "Adding ambient felt-piano soundtrack & +faststart web optimization..."
    DUR="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$OUT_MP4" | awk '{printf "%d", $1 + 2}')"
    (cd "$REPO_DIR" && node generate-music.mjs "$DUR")
    TMP_MP4="${OUT_MP4%.mp4}.tmp.mp4"
    ffmpeg -y -loglevel warning -i "$OUT_MP4" -i "$REPO_DIR/video/soundtrack.wav" \
      -c:v copy -c:a aac -b:a 192k -af "afade=t=in:st=0:d=1.5" \
      -movflags +faststart -shortest "$TMP_MP4"
    mv "$TMP_MP4" "$OUT_MP4"
    rm -f "$REPO_DIR/video/soundtrack.wav"
    echo "Done! Final web-ready MP4: $OUT_MP4"
  fi
fi
