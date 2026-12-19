# Flat 19A — Blender Scene & Mac mini Metal GPU Render Kit

Ready-to-render Blender package exported directly from our millimeter-accurate Three.js model (`src/flat-spec.js`, `src/architecture.js`, `src/furniture.js`, `src/materials.js`).

## Included Files
- `eResidence3_Flat19A.blend` — Self-contained Blender 4.0+ scene with **all procedural oak/tile/linen textures packed inside**, physical Nishita afternoon sunlight, transparent architectural glass shaders, warm interior LED & ceiling area lights, **12 named room cameras** (`Cam_01_Foyer` .. `Cam_12_Exterior19F`), and the **animated 1:32 first-person `Walkthrough_Camera`** (2,765 frames @ 30 fps).
- `eResidence3_Flat19A.glb` — Universal glTF binary (also directly importable into **D5 Render**, SketchUp, Unreal, or Blender).
- `render-mac.sh` / `render-mac.py` — One-command headless renderer that automatically enables **Apple Silicon Metal GPU + OpenImageDenoise** and muxes the ambient felt-piano soundtrack into a phone-ready MP4.
- `export-glb.mjs` & `build-blend.py` — Reproducible pipeline to re-export `.glb` and rebuild `.blend` whenever you change furniture or dimensions in `src/`.

## Quick Start on Your Mac mini (Apple Silicon)

### 1. Install Blender (4.2 LTS or newer recommended)
```bash
brew install --cask blender
```
*(Or download the Apple Silicon build from https://www.blender.org/download/.)*

### 2. Render the Walkthrough Video
```bash
# Fast EEVEE Next preview (~3–10 min on M-series Mac mini, 1080p)
./blender/render-mac.sh --engine eevee --res 1920x1080

# Photorealistic Cycles Metal GPU walkthrough (720p, 64 samples + OIDN)
./blender/render-mac.sh --engine cycles --samples 64 --res 1280x720

# Quick 6-second test clip first (frames 1..180)
./blender/render-mac.sh --engine cycles --samples 48 --start 1 --end 180

# Render all 12 room hero stills in Full HD (1920x1080, 128 samples)
./blender/render-mac.sh --mode stills --engine cycles --samples 128 --res 1920x1080
```

### 3. Or Hand Off to Your Local Antigravity on Mac mini
Open a local Antigravity session on your Mac mini and paste:

> Clone or pull `https://github.com/tung73/eresidence3-19a`. Ensure Apple Silicon Blender and ffmpeg are installed, then run `./blender/render-mac.sh --engine cycles --samples 64 --res 1280x720` (or `--engine eevee --res 1920x1080` if Cycles ETA > 2 hours). Verify `video/eResidence3_Flat19A_Blender_Walkthrough.mp4`, add it as a tab in `video.html` (and copy to `dist/video.html`), commit, and push to `main`.

## Rebuilding After Layout Changes
If you edit `src/furniture.js` or `src/materials.js`:
```bash
node blender/export-glb.mjs
blender --background --python blender/build-blend.py
```
