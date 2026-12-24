"""
Headless Blender renderer optimized for Apple Silicon (Mac mini M1/M2/M3/M4 Metal GPU).
Supports Blender 4.0–5.x, EEVEE Next sky calibration, Cycles Metal GPU + OIDN,
the 5 turn-free forward-flow Slerp-damped shots, and all 12 static room hero stills.

Usage (called via render-mac.sh):
  Blender -b blender/eResidence3_Flat19A.blend -P blender/render-mac.py -- \
    --mode video --engine cycles --samples 64 --res 1280x720
"""
import argparse
import json
import math
import os
import sys
import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
parser = argparse.ArgumentParser()
parser.add_argument("--mode", choices=["video", "stills"], default="video")
parser.add_argument("--engine", choices=["cycles", "eevee"], default="cycles")
parser.add_argument("--samples", type=int, default=0)
parser.add_argument("--res", default="1280x720")
parser.add_argument("--shot", default="", help="Optional single shot id (e.g. Shot_01_FoyerLivingBalcony)")
parser.add_argument("--start", type=int, default=0)
parser.add_argument("--end", type=int, default=0)
parser.add_argument("--step", type=int, default=1)
parser.add_argument("--single-timeline", action="store_true", help="Render entire camera-marker timeline as one raw MP4")
parser.add_argument("--out", default="")
args = parser.parse_args(argv)

W, H = (int(x) for x in args.res.lower().split("x"))
scene = bpy.context.scene
scene.render.resolution_x = W
scene.render.resolution_y = H
scene.render.resolution_percentage = 100
scene.render.use_persistent_data = True

if args.engine == "cycles":
    samples = args.samples if args.samples > 0 else 64
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences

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

    scene.cycles.samples = samples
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
    samples = args.samples if args.samples > 0 else 16
    # Blender 4.2-4.5 uses BLENDER_EEVEE_NEXT; Blender 4.0/4.1 and 5.x use BLENDER_EEVEE
    for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
        try:
            scene.render.engine = eng
            print(f"[render-mac] Using engine: {eng}")
            break
        except Exception:
            continue
    if hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = samples
    if hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = True

    # Calibrate Cycles Nishita sky for EEVEE: keep sunny sky + soft 19/F horizon haze for
    # camera/glossy rays while using balanced warm ambient fill + physical Sun light for shading
    if scene.world and scene.world.use_nodes:
        nt = scene.world.node_tree
        sky = next((n for n in nt.nodes if n.type == "TEX_SKY"), None)
        out = next((n for n in nt.nodes if n.type == "OUTPUT_WORLD"), None)
        if sky and out:
            sky.sun_disc = False
            sky.sun_intensity = 0.35

            lp = nt.nodes.new("ShaderNodeLightPath")
            math_or = nt.nodes.new("ShaderNodeMath")
            math_or.operation = "MAXIMUM"
            nt.links.new(lp.outputs["Is Camera Ray"], math_or.inputs[0])
            nt.links.new(lp.outputs["Is Glossy Ray"], math_or.inputs[1])

            tex_coord = nt.nodes.new("ShaderNodeTexCoord")
            sep_xyz = nt.nodes.new("ShaderNodeSeparateXYZ")
            nt.links.new(tex_coord.outputs["Generated"], sep_xyz.inputs["Vector"])
            map_r = nt.nodes.new("ShaderNodeMapRange")
            map_r.inputs["From Min"].default_value = -0.15
            map_r.inputs["From Max"].default_value = 0.08
            map_r.clamp = True
            nt.links.new(sep_xyz.outputs["Z"], map_r.inputs["Value"])

            mix_col = nt.nodes.new("ShaderNodeMix")
            mix_col.data_type = "RGBA"
            mix_col.inputs["A"].default_value = (0.72, 0.78, 0.84, 1.0)
            nt.links.new(map_r.outputs["Result"], mix_col.inputs["Factor"])
            nt.links.new(sky.outputs["Color"], mix_col.inputs["B"])

            bg_cam = nt.nodes.new("ShaderNodeBackground")
            bg_cam.inputs["Strength"].default_value = 0.55
            nt.links.new(mix_col.outputs["Result"], bg_cam.inputs["Color"])

            bg_light = nt.nodes.new("ShaderNodeBackground")
            bg_light.inputs["Color"].default_value = (1.0, 0.96, 0.90, 1.0)
            bg_light.inputs["Strength"].default_value = 0.32

            mix_sh = nt.nodes.new("ShaderNodeMixShader")
            nt.links.new(math_or.outputs["Value"], mix_sh.inputs["Fac"])
            nt.links.new(bg_light.outputs["Background"], mix_sh.inputs[1])
            nt.links.new(bg_cam.outputs["Background"], mix_sh.inputs[2])
            nt.links.new(mix_sh.outputs["Shader"], out.inputs["Surface"])

    if "EEVEE_Sun" not in bpy.data.objects:
        sun_data = bpy.data.lights.new("EEVEE_Sun", type="SUN")
        sun_data.energy = 3.2
        sun_data.color = (1.0, 0.94, 0.84)
        sun_data.angle = math.radians(2.0)
        sun_obj = bpy.data.objects.new("EEVEE_Sun", sun_data)
        sun_obj.rotation_euler = (math.radians(90.0 - 34.0), 0.0, math.radians(-108.0))
        scene.collection.objects.link(sun_obj)
    scene.view_settings.exposure = 0.30

script_dir = os.path.dirname(os.path.abspath(__file__))
repo_root = os.path.dirname(script_dir)
cam_json_path = os.path.join(script_dir, "camera-path.json")
with open(cam_json_path, "r", encoding="utf-8") as f:
    cam_data = json.load(f)


def set_mp4_output(filepath):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    if hasattr(scene.render.image_settings, "media_type"):
        scene.render.image_settings.media_type = "VIDEO"
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    scene.render.ffmpeg.constant_rate_factor = "HIGH"
    scene.render.ffmpeg.ffmpeg_preset = "GOOD"
    scene.render.filepath = filepath


if args.mode == "stills":
    # Unbind timeline camera markers in-memory so Blender honors scene.camera for static stills
    for m in scene.timeline_markers:
        m.camera = None
    out_dir = args.out or os.path.join(repo_root, "blender", "renders")
    os.makedirs(out_dir, exist_ok=True)
    if hasattr(scene.render.image_settings, "media_type"):
        scene.render.image_settings.media_type = "IMAGE"
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 94
    cams = sorted(o.name for o in bpy.data.objects if o.type == "CAMERA" and o.name.startswith("Cam_"))
    for name in cams:
        scene.camera = bpy.data.objects[name]
        scene.render.filepath = os.path.join(out_dir, f"{name}.jpg")
        print(f"[render-mac] Rendering still {name} -> {scene.render.filepath}")
        bpy.ops.render.render(write_still=True)

elif args.single_timeline or args.start > 0 or args.end > 0:
    if args.start > 0:
        scene.frame_start = args.start
    if args.end > 0:
        scene.frame_end = args.end
    scene.frame_step = max(1, args.step)
    out_path = args.out or os.path.join(repo_root, "video", "eResidence3_Flat19A_Blender_Walkthrough.mp4")
    set_mp4_output(out_path)
    print(f"[render-mac] Rendering timeline {scene.frame_start}..{scene.frame_end} ({samples} samples) -> {out_path}")
    bpy.ops.render.render(animation=True)

else:
    # Unbind timeline markers in-memory and render each of the 5 forward-flow shots explicitly
    for m in scene.timeline_markers:
        m.camera = None
    shots_dir = os.path.join(repo_root, "blender", "output", "shots")
    os.makedirs(shots_dir, exist_ok=True)
    shots = cam_data["shots"]
    if args.shot:
        shots = [s for s in shots if s["id"] == args.shot]
        if not shots:
            raise ValueError(f"Unknown --shot {args.shot}")

    scene.frame_step = max(1, args.step)
    for sh in shots:
        shot_mp4 = os.path.join(shots_dir, f"{sh['id']}.mp4")
        if os.path.exists(shot_mp4) and os.path.getsize(shot_mp4) > 50_000 and not args.shot:
            print(f"[render-mac] Reusing existing {shot_mp4}")
            continue
        scene.camera = bpy.data.objects[sh["id"]]
        scene.frame_start = int(sh["startFrame"])
        scene.frame_end = int(sh["endFrame"])
        set_mp4_output(shot_mp4)
        print(
            f"[render-mac] Rendering {sh['id']} (frames {scene.frame_start}..{scene.frame_end}, "
            f"{sh['duration']:.1f}s @ {W}x{H}, {scene.render.engine}, {samples} samples) -> {shot_mp4}"
        )
        bpy.ops.render.render(animation=True)
