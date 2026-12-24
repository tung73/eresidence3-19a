#!/usr/bin/env bash
set -euo pipefail

# One-command macOS (Apple Silicon Metal GPU) render runner for Flat 19A
# Renders all 5 turn-free forward-flow shots on Metal GPU, then stitches them with
# 0.6s smooth cross-dissolves + ambient felt-piano soundtrack into a web-ready MP4!
#
# Examples:
#   ./blender/render-mac.sh                              # Full ~61s Cycles Metal GPU walkthrough (720p, 64 samples)
#   ./blender/render-mac.sh --engine eevee --res 1920x1080  # Fast ~4 min EEVEE Next walkthrough (1080p)
#   ./blender/render-mac.sh --mode stills --res 1920x1080 --samples 128
#   ./blender/render-mac.sh --shot Shot_01_FoyerLivingBalcony --samples 48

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
    echo "Blender not found. Install Apple Silicon Blender with:"
    echo "  brew install --cask blender"
    exit 1
  fi
fi

echo "Using Blender: $BLENDER_BIN"
"$BLENDER_BIN" --version | head -n 1

"$BLENDER_BIN" -b "$BLEND_FILE" --python-exit-code 1 -P "$PY_SCRIPT" -- "$@"

# Stitch the 5 forward-flow shots with 0.6s cross-dissolves + soft-piano soundtrack
if [[ "$*" == *"--mode stills"* ]] || [[ "$*" == *"--shot "* ]]; then
  exit 0
fi

SHOTS_DIR="$REPO_DIR/blender/output/shots"
OUT_MP4="$REPO_DIR/video/eResidence3_Flat19A_Blender_Walkthrough.mp4"

if command -v ffmpeg >/dev/null 2>&1 && [[ -d "$SHOTS_DIR" ]]; then
  S1="$SHOTS_DIR/Shot_01_FoyerLivingBalcony.mp4"
  S2="$SHOTS_DIR/Shot_02_Kitchen.mp4"
  S3="$SHOTS_DIR/Shot_03_Bathroom.mp4"
  S4="$SHOTS_DIR/Shot_04_KidRoom.mp4"
  S5="$SHOTS_DIR/Shot_05_MasterBedroom.mp4"

  if [[ -f "$S1" && -f "$S2" && -f "$S3" && -f "$S4" && -f "$S5" ]]; then
    echo "Stitching 5 forward-flow shots with 0.6s cross-dissolves & felt-piano soundtrack..."
    D1="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$S1")"
    D2="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$S2")"
    D3="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$S3")"
    D4="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$S4")"
    D5="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$S5")"
    XF="0.6"
    O1="$(awk -v d1="$D1" -v xf="$XF" 'BEGIN{printf "%.3f", d1 - xf}')"
    O2="$(awk -v o1="$O1" -v d2="$D2" -v xf="$XF" 'BEGIN{printf "%.3f", o1 + d2 - xf}')"
    O3="$(awk -v o2="$O2" -v d3="$D3" -v xf="$XF" 'BEGIN{printf "%.3f", o2 + d3 - xf}')"
    O4="$(awk -v o3="$O3" -v d4="$D4" -v xf="$XF" 'BEGIN{printf "%.3f", o3 + d4 - xf}')"
    TOT="$(awk -v o4="$O4" -v d5="$D5" 'BEGIN{printf "%.3f", o4 + d5}')"
    FADE_OUT="$(awk -v tot="$TOT" 'BEGIN{printf "%.3f", tot - 1.2}')"
    AFADE_OUT="$(awk -v tot="$TOT" 'BEGIN{printf "%.3f", tot - 2.0}')"
    MUSIC_DUR="$(awk -v tot="$TOT" 'BEGIN{printf "%d", tot + 2}')"

    AUDIO_ARGS=()
    AUDIO_MAP=()
    if command -v node >/dev/null 2>&1; then
      (cd "$REPO_DIR" && node generate-music.mjs "$MUSIC_DUR")
      AUDIO_ARGS=(-i "$REPO_DIR/video/soundtrack.wav")
      AUDIO_MAP=(-map "5:a" -c:a aac -b:a 192k -af "afade=t=in:st=0:d=1.2,afade=t=out:st=${AFADE_OUT}:d=2.0" -shortest)
    fi

    ffmpeg -y -loglevel warning \
      -i "$S1" -i "$S2" -i "$S3" -i "$S4" -i "$S5" "${AUDIO_ARGS[@]}" \
      -filter_complex "\
        [0:v]settb=AVTB,fps=30,format=yuv420p[v0]; \
        [1:v]settb=AVTB,fps=30,format=yuv420p[v1]; \
        [2:v]settb=AVTB,fps=30,format=yuv420p[v2]; \
        [3:v]settb=AVTB,fps=30,format=yuv420p[v3]; \
        [4:v]settb=AVTB,fps=30,format=yuv420p[v4]; \
        [v0][v1]xfade=transition=fade:duration=${XF}:offset=${O1}[x1]; \
        [x1][v2]xfade=transition=fade:duration=${XF}:offset=${O2}[x2]; \
        [x2][v3]xfade=transition=fade:duration=${XF}:offset=${O3}[x3]; \
        [x3][v4]xfade=transition=fade:duration=${XF}:offset=${O4},fade=t=in:st=0:d=0.6,fade=t=out:st=${FADE_OUT}:d=1.2,format=yuv420p[vout]" \
      -map "[vout]" "${AUDIO_MAP[@]}" \
      -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -movflags +faststart \
      "$OUT_MP4"

    rm -f "$REPO_DIR/video/soundtrack.wav"
    echo "Done! Final web-ready 61s walkthrough MP4: $OUT_MP4"
  fi
fi
