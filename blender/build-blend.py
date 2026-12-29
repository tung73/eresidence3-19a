import json
import math
import os
import bpy
from mathutils import Quaternion, Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
GLB_PATH = os.path.join(SCRIPT_DIR, "eResidence3_Flat19A.glb")
CAM_JSON_PATH = os.path.join(SCRIPT_DIR, "camera-path.json")
BLEND_OUT = os.path.join(SCRIPT_DIR, "eResidence3_Flat19A.blend")

# Exact basis change from Three.js glTF Y-up (x, y, z) to Blender Z-up (x, -z, y): +90 deg around X
Q_GLTF_TO_BLENDER = Quaternion((math.cos(math.pi / 4.0), math.sin(math.pi / 4.0), 0.0, 0.0))


def flat_to_blender(pt):
    """Flat-local Three.js (x, y_up, z) -> Blender glTF imported (x, -z, y_up)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def three_quat_to_blender(q_xyzw):
    """Convert Three.js [x, y, z, w] camera quaternion to Blender (w, x, y, z) world quaternion."""
    q_three = Quaternion((float(q_xyzw[3]), float(q_xyzw[0]), float(q_xyzw[1]), float(q_xyzw[2])))
    return (Q_GLTF_TO_BLENDER @ q_three).normalized()


def look_at_quat(pos, target):
    direction = (target - pos).normalized()
    return direction.to_track_quat("-Z", "Y")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_arch_glass(mat, tint=(0.92, 0.97, 0.99, 1.0), refl_strength=0.12, rough=0.025):
    """Arch-viz noise-free glass: glossy Fresnel reflections + 100% transparent shadows for Cycles sunlight."""
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (600, 0)

    lp = nt.nodes.new("ShaderNodeLightPath")
    lp.location = (0, 320)

    transp_shadow = nt.nodes.new("ShaderNodeBsdfTransparent")
    transp_shadow.inputs["Color"].default_value = (0.97, 0.99, 1.0, 1.0)
    transp_shadow.location = (180, 180)

    transp_base = nt.nodes.new("ShaderNodeBsdfTransparent")
    transp_base.inputs["Color"].default_value = tint
    transp_base.location = (-100, -40)

    glossy = nt.nodes.new("ShaderNodeBsdfGlossy")
    glossy.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    glossy.inputs["Roughness"].default_value = rough
    glossy.location = (-100, -200)

    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = refl_strength
    lw.location = (-100, 100)

    mix_glass = nt.nodes.new("ShaderNodeMixShader")
    mix_glass.location = (180, -80)
    nt.links.new(lw.outputs["Fresnel"], mix_glass.inputs["Fac"])
    nt.links.new(transp_base.outputs["BSDF"], mix_glass.inputs[1])
    nt.links.new(glossy.outputs["BSDF"], mix_glass.inputs[2])

    mix_shadow = nt.nodes.new("ShaderNodeMixShader")
    mix_shadow.location = (400, 40)
    nt.links.new(lp.outputs["Is Shadow Ray"], mix_shadow.inputs["Fac"])
    nt.links.new(mix_glass.outputs["Shader"], mix_shadow.inputs[1])
    nt.links.new(transp_shadow.outputs["BSDF"], mix_shadow.inputs[2])

    nt.links.new(mix_shadow.outputs["Shader"], out.inputs["Surface"])
    if hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    if hasattr(mat, "shadow_method"):
        mat.shadow_method = "NONE"


def make_frosted_glass(mat):
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    lp = nt.nodes.new("ShaderNodeLightPath")
    transp_s = nt.nodes.new("ShaderNodeBsdfTransparent")
    transp_s.inputs["Color"].default_value = (0.94, 0.96, 0.98, 1.0)

    translucent = nt.nodes.new("ShaderNodeBsdfTranslucent")
    translucent.inputs["Color"].default_value = (0.90, 0.94, 0.96, 1.0)
    glossy = nt.nodes.new("ShaderNodeBsdfGlossy")
    glossy.inputs["Color"].default_value = (0.95, 0.97, 0.99, 1.0)
    glossy.inputs["Roughness"].default_value = 0.35

    mix_f = nt.nodes.new("ShaderNodeMixShader")
    mix_f.inputs["Fac"].default_value = 0.25
    nt.links.new(translucent.outputs["BSDF"], mix_f.inputs[1])
    nt.links.new(glossy.outputs["BSDF"], mix_f.inputs[2])

    mix_s = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Shadow Ray"], mix_s.inputs["Fac"])
    nt.links.new(mix_f.outputs["Shader"], mix_s.inputs[1])
    nt.links.new(transp_s.outputs["BSDF"], mix_s.inputs[2])
    nt.links.new(mix_s.outputs["Shader"], out.inputs["Surface"])
    if hasattr(mat, "shadow_method"):
        mat.shadow_method = "NONE"


def make_sheer_curtain(mat):
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    lp = nt.nodes.new("ShaderNodeLightPath")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    transp.inputs["Color"].default_value = (0.98, 0.97, 0.95, 1.0)
    translucent = nt.nodes.new("ShaderNodeBsdfTranslucent")
    translucent.inputs["Color"].default_value = (0.97, 0.96, 0.93, 1.0)
    diffuse = nt.nodes.new("ShaderNodeBsdfDiffuse")
    diffuse.inputs["Color"].default_value = (0.97, 0.96, 0.93, 1.0)
    diffuse.inputs["Roughness"].default_value = 0.9

    mix_fabric = nt.nodes.new("ShaderNodeMixShader")
    mix_fabric.inputs["Fac"].default_value = 0.45
    nt.links.new(diffuse.outputs["BSDF"], mix_fabric.inputs[1])
    nt.links.new(translucent.outputs["BSDF"], mix_fabric.inputs[2])

    mix_sheer = nt.nodes.new("ShaderNodeMixShader")
    mix_sheer.inputs["Fac"].default_value = 0.52
    nt.links.new(mix_fabric.outputs["Shader"], mix_sheer.inputs[1])
    nt.links.new(transp.outputs["BSDF"], mix_sheer.inputs[2])

    mix_shadow = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Shadow Ray"], mix_shadow.inputs["Fac"])
    nt.links.new(mix_sheer.outputs["Shader"], mix_shadow.inputs[1])
    nt.links.new(transp.outputs["BSDF"], mix_shadow.inputs[2])
    nt.links.new(mix_shadow.outputs["Shader"], out.inputs["Surface"])
    if hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    if hasattr(mat, "shadow_method"):
        mat.shadow_method = "NONE"


def get_principled(mat):
    if not mat.use_nodes:
        return None
    for n in mat.node_tree.nodes:
        if n.type == "BSDF_PRINCIPLED":
            return n
    return None


def set_input_safe(node, name, val):
    if name in node.inputs and not node.inputs[name].is_linked:
        node.inputs[name].default_value = val


def upgrade_materials():
    for mat in bpy.data.materials:
        base = mat.name.split(".")[0]

        if base in ("glassClear", "glassShower"):
            make_arch_glass(mat, tint=(0.93, 0.97, 0.99, 1.0), refl_strength=0.12, rough=0.025)
            continue
        if base == "cabinetGlass":
            make_arch_glass(mat, tint=(0.97, 0.98, 0.99, 1.0), refl_strength=0.08, rough=0.02)
            continue
        if base == "bronzeGlass":
            make_arch_glass(mat, tint=(0.82, 0.72, 0.60, 1.0), refl_strength=0.16, rough=0.025)
            continue
        if base == "pendantGlass":
            # Warm frosted opal milk-glass globes (soft self-illuminated creamy spheres)
            set_input_safe(bsdf, "Base Color", (0.99, 0.96, 0.90, 1.0))
            set_input_safe(bsdf, "Roughness", 0.24)
            set_input_safe(bsdf, "Coat Weight", 0.25)
            set_input_safe(bsdf, "Coat Roughness", 0.12)
            set_input_safe(bsdf, "Emission Color", (1.0, 0.93, 0.78, 1.0))
            set_input_safe(bsdf, "Emission Strength", 2.6)
            continue
        if base == "glassBalustrade":
            make_arch_glass(mat, tint=(0.84, 0.94, 0.98, 1.0), refl_strength=0.18, rough=0.03)
            continue
        if base == "glassFrosted":
            make_frosted_glass(mat)
            continue
        if base == "sheerCurtain":
            make_sheer_curtain(mat)
            continue

        bsdf = get_principled(mat)
        if not bsdf:
            continue

        if base == "mirror":
            set_input_safe(bsdf, "Base Color", (0.95, 0.96, 0.97, 1.0))
            set_input_safe(bsdf, "Metallic", 1.0)
            set_input_safe(bsdf, "Roughness", 0.015)
        elif base == "chrome":
            set_input_safe(bsdf, "Base Color", (0.94, 0.96, 0.98, 1.0))
            set_input_safe(bsdf, "Metallic", 1.0)
            set_input_safe(bsdf, "Roughness", 0.06)
        elif base == "brushedSteel":
            set_input_safe(bsdf, "Metallic", 0.95)
            set_input_safe(bsdf, "Roughness", 0.24)
        elif base == "bronzeFrame":
            set_input_safe(bsdf, "Metallic", 0.85)
            set_input_safe(bsdf, "Roughness", 0.28)
        elif base == "brassAccent":
            set_input_safe(bsdf, "Metallic", 0.90)
            set_input_safe(bsdf, "Roughness", 0.24)
        elif base == "walnutWood":
            set_input_safe(bsdf, "Roughness", 0.38)
            set_input_safe(bsdf, "Coat Weight", 0.20)
            set_input_safe(bsdf, "Coat Roughness", 0.24)
        elif base == "travertineTableTop":
            set_input_safe(bsdf, "Roughness", 0.24)
            set_input_safe(bsdf, "Coat Weight", 0.45)
            set_input_safe(bsdf, "Coat Roughness", 0.14)
        elif base == "travertineStone":
            set_input_safe(bsdf, "Roughness", 0.62)
            set_input_safe(bsdf, "Coat Weight", 0.08)
            set_input_safe(bsdf, "Coat Roughness", 0.35)
        elif base == "bevelShadow":
            set_input_safe(bsdf, "Roughness", 0.85)
            set_input_safe(bsdf, "Specular IOR Level", 0.15)
        elif base == "emissiveWarm":
            set_input_safe(bsdf, "Base Color", (1.0, 0.95, 0.85, 1.0))
            set_input_safe(bsdf, "Emission Color", (1.0, 0.84, 0.58, 1.0))
            set_input_safe(bsdf, "Emission Strength", 6.5)
            set_input_safe(bsdf, "Roughness", 0.2)
        elif base == "lampShade":
            set_input_safe(bsdf, "Emission Color", (1.0, 0.84, 0.58, 1.0))
            set_input_safe(bsdf, "Emission Strength", 2.2)
            set_input_safe(bsdf, "Roughness", 0.85)
        elif base == "tvScreen":
            set_input_safe(bsdf, "Base Color", (0.015, 0.017, 0.022, 1.0))
            set_input_safe(bsdf, "Metallic", 0.15)
            set_input_safe(bsdf, "Roughness", 0.07)
            set_input_safe(bsdf, "Coat Weight", 0.8)
            set_input_safe(bsdf, "Coat Roughness", 0.04)
        elif base == "darkGlassHob":
            set_input_safe(bsdf, "Base Color", (0.018, 0.02, 0.024, 1.0))
            set_input_safe(bsdf, "Roughness", 0.05)
            set_input_safe(bsdf, "Coat Weight", 0.9)
        elif base == "kitchenBacksplash":
            # Dark charcoal-bronze tempered glass backsplash behind hob
            set_input_safe(bsdf, "Roughness", 0.08)
            set_input_safe(bsdf, "Metallic", 0.12)
            set_input_safe(bsdf, "Coat Weight", 0.95)
            set_input_safe(bsdf, "Coat Roughness", 0.03)
        elif base == "kitchenCounter":
            set_input_safe(bsdf, "Roughness", 0.18)
            set_input_safe(bsdf, "Coat Weight", 0.45)
            set_input_safe(bsdf, "Coat Roughness", 0.10)
        elif base == "kitchenCabLower":
            set_input_safe(bsdf, "Roughness", 0.30)
            set_input_safe(bsdf, "Coat Weight", 0.18)
            set_input_safe(bsdf, "Coat Roughness", 0.18)
        elif base == "kitchenCabUpper":
            set_input_safe(bsdf, "Roughness", 0.16)
            set_input_safe(bsdf, "Coat Weight", 0.55)
            set_input_safe(bsdf, "Coat Roughness", 0.08)
        elif base == "marbleWhite":
            set_input_safe(bsdf, "Roughness", 0.16)
            set_input_safe(bsdf, "Coat Weight", 0.70)
            set_input_safe(bsdf, "Coat Roughness", 0.06)
        elif base in ("ceramicWhite", "quartzCounter"):
            set_input_safe(bsdf, "Roughness", 0.14)
            set_input_safe(bsdf, "Coat Weight", 0.55)
            set_input_safe(bsdf, "Coat Roughness", 0.08)
        elif base in ("oakFloor", "mujiOak", "mujiOakDark", "doorEntrance", "doorInterior", "vanityWood"):
            set_input_safe(bsdf, "Coat Weight", 0.14 if base == "oakFloor" else 0.08)
            set_input_safe(bsdf, "Coat Roughness", 0.28)
        elif base in ("interiorWall", "ceiling"):
            set_input_safe(bsdf, "Roughness", 0.88)
            set_input_safe(bsdf, "Specular IOR Level", 0.30)
        elif base in ("linenOatmeal", "linenCream", "linenSage", "linenTerracotta", "linenWarmGray", "drapeCurtain", "kidBlue", "kidMustard"):
            set_input_safe(bsdf, "Roughness", 0.92)
            set_input_safe(bsdf, "Sheen Weight", 0.35)
            set_input_safe(bsdf, "Sheen Roughness", 0.6)


def setup_world_sky():
    world = bpy.data.worlds.new("Flat19A_Sky")
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    out.location = (500, 0)

    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 0.85
    bg.location = (250, 0)

    sky = nt.nodes.new("ShaderNodeTexSky")
    for st in ("NISHITA", "MULTIPLE_SCATTERING", "SINGLE_SCATTERING"):
        try:
            sky.sky_type = st
            break
        except TypeError:
            continue
    for attr, val in (
        ("sun_disc", True),
        ("sun_size", math.radians(1.2)),
        ("sun_intensity", 0.85),
        ("sun_elevation", math.radians(34.0)),
        ("sun_rotation", math.radians(-108.0)),
        ("altitude", 65.0),
        ("air_density", 1.25),
        ("dust_density", 1.2),
        ("ozone_density", 1.0),
    ):
        if hasattr(sky, attr):
            setattr(sky, attr, val)
    sky.location = (-50, 0)

    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def add_area_light(coll, name, flat_pos, energy, size_x, size_y=None, color=(1.0, 0.93, 0.82), rot_euler=(0.0, 0.0, 0.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.color = color
    if size_y is not None:
        ld.shape = "RECTANGLE"
        ld.size = size_x
        ld.size_y = size_y
    else:
        ld.shape = "DISK"
        ld.size = size_x
    if hasattr(ld, "spread"):
        ld.spread = math.radians(115.0)
    obj = bpy.data.objects.new(name=name, object_data=ld)
    obj.location = flat_to_blender(flat_pos)
    obj.rotation_euler = rot_euler
    obj.visible_camera = False
    obj.visible_glossy = True
    coll.objects.link(obj)
    return obj


def add_point_light(coll, name, flat_pos, energy, radius=0.12, color=(1.0, 0.86, 0.65)):
    ld = bpy.data.lights.new(name=name, type="POINT")
    ld.energy = energy
    ld.color = color
    ld.shadow_soft_size = radius
    obj = bpy.data.objects.new(name=name, object_data=ld)
    obj.location = flat_to_blender(flat_pos)
    obj.visible_camera = False
    coll.objects.link(obj)
    return obj


def setup_interior_lights():
    coll = bpy.data.collections.new("Lighting")
    bpy.context.scene.collection.children.link(coll)

    warm_muji = (1.0, 0.92, 0.79)
    neutral_w = (1.0, 0.96, 0.90)
    amber_led = (1.0, 0.84, 0.60)

    add_area_light(coll, "Light_Foyer",       (1.10, 2.48, 0.75), energy=22.0, size_x=0.65, color=warm_muji)
    add_area_light(coll, "Light_Dining",      (3.05, 2.40, 2.00), energy=30.0, size_x=0.80, color=warm_muji)
    add_area_light(coll, "Light_DiningPendant", (3.30, 1.50, 2.28), energy=22.0, size_x=0.22, size_y=0.72, color=(1.0, 0.88, 0.68))
    add_area_light(coll, "Light_LivingHall",  (5.55, 2.74, 1.50), energy=55.0, size_x=1.40, size_y=1.10, color=warm_muji)
    # New 1600 mm entry cabinet warm LED wash under smoked-bronze glass cabinet + soft glass-box interior glow
    add_area_light(coll, "Light_EntryCab_WashLED",  (2.95, 1.93, 0.34), energy=18.0, size_x=1.12, size_y=0.10, color=amber_led)
    add_area_light(coll, "Light_EntryCab_GlassLED", (2.95, 2.25, 0.34), energy=9.0,  size_x=1.08, size_y=0.08, color=amber_led)
    add_area_light(coll, "Light_Kitchen",     (1.22, 2.38, 2.55), energy=46.0, size_x=0.85, size_y=1.10, color=neutral_w)
    add_area_light(coll, "Light_KitchenSink", (1.08, 2.38, 3.78), energy=32.0, size_x=0.85, size_y=0.90, color=neutral_w)
    add_area_light(coll, "Light_Bathroom",    (3.05, 2.34, 3.65), energy=45.0, size_x=1.10, size_y=0.90, color=neutral_w)
    add_area_light(coll, "Light_Corridor",    (4.62, 2.38, 3.55), energy=24.0, size_x=0.55, size_y=0.90, color=warm_muji)
    add_area_light(coll, "Light_KidBR1",      (6.15, 2.74, 3.85), energy=52.0, size_x=1.20, size_y=1.00, color=warm_muji)
    add_area_light(coll, "Light_MasterBR",    (5.35, 2.74, 6.15), energy=58.0, size_x=1.30, size_y=1.10, color=warm_muji)

    add_point_light(coll, "Lamp_LivingFloor", (4.58, 1.48, 0.45), energy=16.0, radius=0.16, color=amber_led)
    add_point_light(coll, "Lamp_MasterGlobe", (6.12, 0.74, 5.42), energy=14.0, radius=0.12, color=amber_led)


def create_camera(coll, name, pos_flat, target_flat, fov_deg, quat_three=None):
    cd = bpy.data.cameras.new(name=name)
    cd.sensor_fit = "VERTICAL"
    cd.lens_unit = "FOV"
    cd.angle = math.radians(fov_deg)
    cd.clip_start = 0.05
    cd.clip_end = 250.0
    obj = bpy.data.objects.new(name=name, object_data=cd)
    pos = flat_to_blender(pos_flat)
    obj.location = pos
    obj.rotation_mode = "QUATERNION"
    if quat_three is not None:
        obj.rotation_quaternion = three_quat_to_blender(quat_three)
    else:
        obj.rotation_quaternion = look_at_quat(pos, flat_to_blender(target_flat))
    coll.objects.link(obj)
    return obj


def setup_cameras(cam_data):
    shot_coll = bpy.data.collections.new("Walkthrough_Shots")
    bpy.context.scene.collection.children.link(shot_coll)

    still_coll = bpy.data.collections.new("Room_Cameras")
    bpy.context.scene.collection.children.link(still_coll)

    scene = bpy.context.scene
    scene.render.fps = int(cam_data["fps"])
    scene.frame_start = 1
    scene.frame_end = int(cam_data["totalFrames"])
    scene.timeline_markers.clear()

    # 1. Create 5 forward-flow shot cameras keyframed with Slerp-damped unit quaternions
    #    and bind each shot onto the Timeline via Camera Markers (zero motion-blur across cuts!)
    first_cam = None
    for sh in cam_data["shots"]:
        kfs = sh["keyframes"]
        cam = create_camera(shot_coll, sh["id"], kfs[0]["pos"], kfs[0]["target"], sh["fov"], kfs[0]["quat"])
        if first_cam is None:
            first_cam = cam

        prev_q = None
        for idx, kf in enumerate(kfs):
            fr = int(kf["frame"])
            pos = flat_to_blender(kf["pos"])
            q = three_quat_to_blender(kf["quat"])
            if prev_q is not None and prev_q.dot(q) < 0.0:
                q = -q
            prev_q = q.copy()
            cam.location = pos
            cam.rotation_quaternion = q
            cam.keyframe_insert(data_path="location", frame=fr)
            cam.keyframe_insert(data_path="rotation_quaternion", frame=fr)

        if cam.animation_data and cam.animation_data.action:
            act = cam.animation_data.action
            fcurves = []
            if hasattr(act, "fcurves"):
                fcurves = list(act.fcurves)
            elif hasattr(act, "layers"):
                for layer in act.layers:
                    for strip in layer.strips:
                        for bag in getattr(strip, "channelbags", []):
                            fcurves.extend(bag.fcurves)
            for fc in fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"  # Already smoothly Slerp-damped per 30fps frame!

        marker = scene.timeline_markers.new(sh["id"], frame=int(sh["startFrame"]))
        marker.camera = cam

    scene.camera = first_cam

    # 2. Named Static Room Cameras (for quick hero stills)
    for rc in cam_data["roomCameras"]:
        create_camera(still_coll, rc["name"], rc["pos"], rc["target"], fov_deg=rc["fov"])


def configure_render():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "GPU"
    scene.cycles.samples = 64
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    if hasattr(scene.cycles, "denoiser"):
        try:
            scene.cycles.denoiser = "OPENIMAGEDENOISE"
        except Exception:
            pass
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 8
    scene.cycles.sample_clamp_indirect = 8.0

    vs = scene.view_settings
    try:
        vs.view_transform = "AgX"
        vs.look = "AgX - Medium High Contrast"
    except Exception:
        vs.view_transform = "Filmic"
        vs.look = "Medium High Contrast"
    vs.exposure = 0.15

    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    if hasattr(scene.render.image_settings, "media_type"):
        scene.render.image_settings.media_type = "VIDEO"
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    scene.render.ffmpeg.constant_rate_factor = "HIGH"
    scene.render.ffmpeg.ffmpeg_preset = "GOOD"
    scene.render.filepath = "//output/eResidence3_Flat19A_Blender_Walkthrough.mp4"


def main():
    clear_scene()

    if not os.path.exists(GLB_PATH):
        raise FileNotFoundError(f"Missing GLB: {GLB_PATH}")
    with open(CAM_JSON_PATH, "r", encoding="utf-8") as f:
        cam_data = json.load(f)

    bpy.ops.import_scene.gltf(filepath=GLB_PATH)

    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    mesh_count = 0
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            mesh_count += 1
            for corner in obj.bound_box:
                w = obj.matrix_world @ Vector(corner)
                for i in range(3):
                    mins[i] = min(mins[i], w[i])
                    maxs[i] = max(maxs[i], w[i])
    print(f"Imported {mesh_count} meshes | bounds min={tuple(round(v, 2) for v in mins)} max={tuple(round(v, 2) for v in maxs)}")

    upgrade_materials()
    setup_world_sky()
    setup_interior_lights()
    setup_cameras(cam_data)
    configure_render()

    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT, compress=True)
    print(f"Saved portable Blender scene: {BLEND_OUT} ({os.path.getsize(BLEND_OUT) / 1024 / 1024:.2f} MB)")


if __name__ == "__main__":
    main()
