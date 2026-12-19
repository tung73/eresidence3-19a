"""
Headless Blender renderer optimized for Apple Silicon (Mac mini M1/M2/M3/M4 Metal GPU).
Usage (called via render-mac.sh):
  Blender -b blender/eResidence3_Flat19A.blend -P blender/render-mac.py -- \
    --mode video --engine cycles --samples 64 --res 1280x720
"""
import argparse
import os
import sys
import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
parser = argparse.ArgumentParser()
parser.add_argument("--mode", choices=["video", "stills"], default="video")
parser.add_argument("--engine", choices=["cycles", "eevee"], default="cycles")
parser.add_argument("--samples", type=int, default=64)
parser.add_argument("--res", default="1280x720")
parser.add_argument("--start", type=int, default=0)
parser.add_argument("--end", type=int, default=0)
parser.add_argument("--step", type=int, default=1)
parser.add_argument("--out", default="")
args = parser.parse_args(argv)

W, H = (int(x) for x in args.res.lower().split("x"))
scene = bpy.context.scene
scene.render.resolution_x = W
scene.render.resolution_y = H
scene.render.resolution_percentage = 100

if args.engine == "cycles":
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences

    # Auto-detect best GPU backend: Metal (macOS Apple Silicon) -> OptiX -> CUDA -> CPU
    chosen = "NONE"
    for backend in ("METAL", "OPTIX", "CUDA", "HIP", "ONEAPI"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            gpu_devs = [d for d in prefs.devices if d.type == backend]
            if gpu_devs:
                for d in prefs.devices:
                    d.use = (d.type == backend)
                chosen = backend
                print(f"[render-mac] Enabled Cycles GPU backend: {backend} ({[d.name for d in gpu_devs]})")
                break
        except Exception:
            continue

    scene.cycles.device = "GPU" if chosen != "NONE" else "CPU"
    if chosen == "NONE":
        print("[render-mac] No GPU backend found; falling back to Cycles CPU")

    scene.cycles.samples = args.samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
        if hasattr(scene.cycles, "denoising_input_passes"):
            scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
        if hasattr(scene.cycles, "denoising_use_gpu"):
            scene.cycles.denoising_use_gpu = (chosen != "NONE")
    except Exception as exc:
        print("[render-mac] OIDN notice:", exc)
else:
    # Blender 4.2+ uses BLENDER_EEVEE_NEXT; Blender 4.0/4.1 uses BLENDER_EEVEE
    for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
        try:
            scene.render.engine = eng
            print(f"[render-mac] Using engine: {eng}")
            break
        except Exception:
            continue
    if hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = max(32, args.samples)
    if hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = True

repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

if args.mode == "stills":
    out_dir = args.out or os.path.join(repo_root, "blender", "renders")
    os.makedirs(out_dir, exist_ok=True)
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 94
    cams = sorted(o.name for o in bpy.data.objects if o.type == "CAMERA" and o.name.startswith("Cam_"))
    for name in cams:
        scene.camera = bpy.data.objects[name]
        scene.render.filepath = os.path.join(out_dir, f"{name}.jpg")
        print(f"[render-mac] Rendering still {name} -> {scene.render.filepath}")
        bpy.ops.render.render(write_still=True)
else:
    scene.camera = bpy.data.objects["Walkthrough_Camera"]
    if args.start > 0:
        scene.frame_start = args.start
    if args.end > 0:
        scene.frame_end = args.end
    scene.frame_step = max(1, args.step)

    out_path = args.out or os.path.join(repo_root, "video", "eResidence3_Flat19A_Blender_Walkthrough.mp4")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    # Render PNG frames to resumable folder if out_path ends with / else direct FFmpeg MP4
    if out_path.endswith(os.sep) or os.path.isdir(out_path):
        os.makedirs(out_path, exist_ok=True)
        scene.render.image_settings.file_format = "PNG"
        scene.render.use_overwrite = False
        scene.render.filepath = os.path.join(out_path, "f_")
    else:
        scene.render.image_settings.file_format = "FFMPEG"
        scene.render.ffmpeg.format = "MPEG4"
        scene.render.ffmpeg.codec = "H264"
        scene.render.ffmpeg.constant_rate_factor = "HIGH"
        scene.render.ffmpeg.ffmpeg_preset = "GOOD"
        scene.render.filepath = out_path

    print(
        f"[render-mac] Rendering frames {scene.frame_start}..{scene.frame_end} (step {scene.frame_step}) "
        f"@ {W}x{H} ({scene.render.engine}) -> {scene.render.filepath}"
    )
    bpy.ops.render.render(animation=True)
