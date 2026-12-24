# Flat 19A — Blender Scene & Mac mini Metal GPU Render Kit

Ready-to-render Blender package exported directly from our millimeter-accurate Three.js model (`src/flat-spec.js`, `src/architecture.js`, `src/furniture.js`, `src/materials.js`), featuring:
- **New 1600 × 400 × 2850 mm Entry Cabinet** (`reference/entry-cabinet-ref.jpeg`): stepped depths (`400 / 350 / 300 / 250 mm`), warm travertine cave-stone open niche & floating shelf, smoked-bronze glass display doors, concealed `45°` beveled handleless J-pull doors/drawers, warm LED wash, and bottom `150 mm` pull-out shoe tray.
- **5 Turn-Free Forward-Flow Shots (~61 s net)**: zero 180° dead-end U-turns or backtracking — every room is entered smoothly moving forward and stitched with `0.6 s` cross-dissolves.
- **Shortest-Path Quaternion Slerp + Frame-Rate Independent Exponential Damping**: peak angular velocity ≤ `29°/s` across every shot — zero snaps, zero gimbal flip.

## Included Files
- `eResidence3_Flat19A.blend` — Portable Blender 4.0+ scene with **all procedural oak/travertine/tile/linen textures packed inside**, physical Nishita afternoon sunlight, transparent architectural & smoked-bronze glass shaders, warm cabinet wash LEDs & ceiling area lights, **12 named room cameras** (`Cam_01_Foyer` .. `Cam_12_Exterior19F`), and **5 Timeline Camera Marker forward-flow shots** (`Shot_01_FoyerLivingBalcony` .. `Shot_05_MasterBedroom`, 1,896 frames @ 30 fps).
- `eResidence3_Flat19A.glb` — Universal glTF binary (also directly importable into **D5 Render**, SketchUp, Unreal, or Blender).
- `render-mac.sh` / `render-mac.py` — One-command headless renderer that enables **Apple Silicon Metal GPU + OpenImageDenoise**, renders each of the 5 shots resumably, and stitches them with `0.6 s` smooth cross-dissolves + ambient felt-piano soundtrack into `video/eResidence3_Flat19A_Blender_Walkthrough.mp4`.
- `export-glb.mjs` & `build-blend.py` — Reproducible pipeline to re-export `.glb` and rebuild `.blend` after any layout change in `src/`.

## Quick Start on Your Mac mini (Apple Silicon)

### 1. Install Blender (4.2 LTS or newer recommended) & ffmpeg
```bash
brew install --cask blender
brew install ffmpeg
```

### 2. Render the Turn-Free Walkthrough Video
```bash
# Fast EEVEE Next walkthrough (~3–8 min on M-series Mac mini, 1080p)
./blender/render-mac.sh --engine eevee --res 1920x1080

# Photorealistic Cycles Metal GPU walkthrough (720p, 64 samples + OIDN)
./blender/render-mac.sh --engine cycles --samples 64 --res 1280x720

# Quick test of Shot 1 only (Foyer -> Entry Cabinet -> Living -> Balcony)
./blender/render-mac.sh --engine cycles --samples 48 --shot Shot_01_FoyerLivingBalcony

# Render all 12 room hero stills in Full HD (1920x1080, 128 samples)
./blender/render-mac.sh --mode stills --engine cycles --samples 128 --res 1920x1080
```

### 3. Or Hand Off to Your Local Antigravity on Mac mini
Open a local Antigravity session on your Mac mini and paste:

> Pull `https://github.com/tung73/eresidence3-19a`. Ensure Apple Silicon Blender (4.2+) and `ffmpeg` are installed, then run `./blender/render-mac.sh --engine cycles --samples 64 --res 1280x720` (or `--engine eevee --res 1920x1080` if Cycles ETA is over 2 hours). Verify `video/eResidence3_Flat19A_Blender_Walkthrough.mp4`, add it as the featured tab in `video.html` (and copy to `dist/video.html`), commit, and push to `main`.
