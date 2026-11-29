"""Generate one MakeHuman/MPFB character fully headless and export it as GLB.

    MPFB_WORK=<work dir> <venv>/bin/python gen_character.py <config.json> <out.glb> [--tex 1024]

Config (JSON):
  { "name": "m25",
    "macros": {"gender":1,"age":0.5,"muscle":0.5,"weight":0.4,"proportions":0.5,"height":0.5,
               "cupsize":0.5,"firmness":0.5,"race":{"asian":1,"caucasian":0,"african":0}},
    "skin": "young_asian_male", "eyes": "brown", "eye_mesh": "low-poly",
    "eyebrows": "eyebrow001", "eyelashes": "eyelashes01", "hair": "short02",
    "clothes": ["male_casualsuit01", "shoes01"],
    "clothes_materials": {"male_casualsuit01": "toigo_male_casual_suit_01_white_shirt/....mhmat"},
    "weight_range": [0.0, 1.0] }

What it does (see README.md):
  1. MPFB HumanService.create_human with macro targets (gender/age/weight/muscle/ethnicity)
  2. game_engine rig (53 bones incl. 3-joint fingers) + two extra eye bones
  3. skin, eyes, eyebrows, eyelashes, teeth, tongue, hair, clothes (MHCLO assets, auto-fitted + auto-weighted)
  4. "bodyHeavy"/"bodyThin" morphs: the macro weight is changed, MPFB re-fits every clothes/bodypart mesh,
     and the vertex deltas are stored as shape keys on EVERY mesh (so clothes follow the body)
  5. ARKit face units (52) + Meta visemes loaded as shape keys on the body, interpolated to
     eyebrows/eyelashes/teeth/tongue via the MHCLO vertex binding
  6. helper geometry and body parts hidden under clothes are deleted (shape keys kept)
  7. GLB export (no Draco, sparse morph accessors, textures down-scaled and embedded as WebP/JPEG)
"""
import os, sys, json, time, argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mpfb_env  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("config")
ap.add_argument("out")
ap.add_argument("--tex", type=int, default=1024, help="max texture size for skin/clothes")
ap.add_argument("--no-visemes", action="store_true")
ap.add_argument("--info", default=None, help="write a JSON report here")
args = ap.parse_args()

T0 = time.time()
TIMES = {}


def lap(name, t):
    TIMES[name] = round(time.time() - t, 2)
    print("[time] %-22s %.2fs" % (name, TIMES[name]), flush=True)


bpy, S = mpfb_env.boot()
DATA = mpfb_env.install_asset_packs(S, verbose=False)
import numpy as np  # noqa: E402  (bundled with bpy)

HumanService = S["HumanService"]
TargetService = S["TargetService"]
FaceService = S["FaceService"]
ObjectService = S["ObjectService"]
ExportService = S["ExportService"]
S["LogService"].set_default_log_level(S["LogService"].WARN) if hasattr(S["LogService"], "set_default_log_level") else None

import importlib  # noqa: E402
_mod = importlib.import_module(mpfb_env.EXT_ID)
HumanObjectProperties = importlib.import_module(mpfb_env.EXT_ID + ".entities.objectproperties").HumanObjectProperties

cfg = json.load(open(args.config, encoding="utf-8"))
NAME = cfg.get("name", "human")
macros = TargetService.get_default_macro_info_dict()
for k, v in cfg.get("macros", {}).items():
    macros[k] = v

# ------------------------------------------------------------------ 1. human + rig
t = time.time()
basemesh = HumanService.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True,
                                     feet_on_ground=True, scale=0.1, macro_detail_dict=macros)
basemesh.name = NAME
rig = HumanService.add_builtin_rig(basemesh, "game_engine", import_weights=True)
rig.name = NAME + "_rig"
lap("create_human+rig", t)


def asset(sub, name, ext=".mhclo"):
    """find <DATA>/<sub>/<name>/*.mhclo (or an explicit file name)"""
    d = os.path.join(DATA, sub, name)
    if os.path.isfile(d):
        return d
    c = [f for f in sorted(os.listdir(d)) if f.endswith(ext)]
    if not c:
        raise IOError("no %s in %s" % (ext, d))
    return os.path.join(d, c[0])


# ------------------------------------------------------------------ 2. skin + parts
t = time.time()
HumanService.set_character_skin(asset("skins", cfg["skin"], ".mhmat"), basemesh, skin_type="GAMEENGINE",
                                material_instances=False)
parts = {}


def add(sub, name, atype, key=None):
    obj = HumanService.add_mhclo_asset(asset(sub, name), basemesh, asset_type=atype, subdiv_levels=0,
                                       material_type="GAMEENGINE")
    parts[key or name] = obj
    obj["mh_kind"] = atype
    return obj


eyes = add("eyes", cfg.get("eye_mesh", "low-poly"), "Eyes", "eyes")
add("eyebrows", cfg.get("eyebrows", "eyebrow001"), "Eyebrows", "eyebrows")
add("eyelashes", cfg.get("eyelashes", "eyelashes01"), "Eyelashes", "eyelashes")
add("teeth", cfg.get("teeth", "teeth_base"), "Teeth", "teeth")
add("tongue", "tongue01", "Tongue", "tongue")
if cfg.get("hair"):
    add("hair", cfg["hair"], "Hair", "hair")
for c in cfg.get("clothes", []):
    add("clothes", c, "Clothes")
lap("skin+assets", t)

# eye iris texture: the eye mhclo has no material of its own in the system pack -> assign by hand later (three side
# also overrides it).  We give it a simple image material here so the GLB carries the iris texture.
eye_tex = os.path.join(DATA, "eyes", "materials", cfg.get("eyes", "brown") + "_eye.png")


def simple_image_material(obj, name, image_path, alpha=False):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(image_path, check_existing=True)
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if alpha:
        nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
        mat.blend_method = "BLEND"
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


if os.path.exists(eye_tex):
    simple_image_material(eyes, NAME + "_eyes", eye_tex, alpha=True)


def mesh_children():
    return [o for o in rig.children if o.type == "MESH" and o != basemesh]


def coords_of(obj, key=None):
    me = obj.data
    n = len(me.vertices)
    a = np.empty(n * 3, dtype=np.float32)
    if key is not None:
        key.data.foreach_get("co", a)
    else:
        me.vertices.foreach_get("co", a)
    return a.reshape(n, 3)


def snapshot():
    snap = {}
    sk = basemesh.shape_key_add(name="__snap", from_mix=True)
    snap[basemesh.name] = coords_of(basemesh, sk).copy()
    basemesh.shape_key_remove(sk)
    for ch in mesh_children():
        snap[ch.name] = coords_of(ch).copy()
    return snap


def set_weight(w):
    HumanObjectProperties.set_value("weight", w, entity_reference=basemesh)
    TargetService.reapply_macro_details(basemesh)
    HumanService.refit(basemesh)


# ------------------------------------------------------------------ 3. weight morph states
t = time.time()
w0 = float(macros["weight"])
wlo, whi = cfg.get("weight_range", [0.0, 1.0])
snaps = {}
if cfg.get("weight_morphs", True):
    set_weight(whi)
    snaps["bodyHeavy"] = snapshot()
    set_weight(wlo)
    snaps["bodyThin"] = snapshot()
    set_weight(w0)
base_snap = snapshot()
lap("weight states", t)

# ------------------------------------------------------------------ 4. bake macros, load face keys
t = time.time()
TargetService.bake_targets(basemesh)
FaceService.load_targets(basemesh, load_microsoft_visemes=False, load_meta_visemes=not args.no_visemes,
                         load_arkit_faceunits=True)
lap("face targets", t)
t = time.time()
FaceService.interpolate_targets(basemesh)
lap("interpolate face keys", t)


def add_delta_key(obj, name, target, base):
    delta = target - base
    mx = float(np.abs(delta).max()) if len(delta) else 0.0
    if mx < 1e-5:
        return False
    if not obj.data.shape_keys:
        obj.shape_key_add(name="Basis", from_mix=False)
    kb = obj.shape_key_add(name=name, from_mix=False)
    cur = coords_of(obj)
    kb.data.foreach_set("co", (cur + delta).astype(np.float32).ravel())
    kb.value = 0.0
    return True


t = time.time()
for kname, snap in snaps.items():
    for obj in [basemesh] + mesh_children():
        if obj.name in snap and snap[obj.name].shape == base_snap[obj.name].shape:
            add_delta_key(obj, kname, snap[obj.name], base_snap[obj.name])
lap("weight keys", t)

# eyes must stay rigid spheres: drop any interpolated face keys on them, keep only body morphs
if eyes.data.shape_keys:
    for kb in list(eyes.data.shape_keys.key_blocks):
        if kb.name not in ("Basis", "bodyHeavy", "bodyThin"):
            eyes.shape_key_remove(kb)

# ------------------------------------------------------------------ 5. remove helpers + hidden body parts
t = time.time()
ExportService.bake_modifiers_remove_helpers(basemesh, bake_masks=True, bake_subdiv=False, remove_helpers=True,
                                            also_proxy=False)
for o in [basemesh] + mesh_children():
    for m in list(o.modifiers):
        if m.type in ("MASK", "SUBSURF"):
            o.modifiers.remove(m)
lap("bake masks/helpers", t)

# ------------------------------------------------------------------ 6. eye bones
t = time.time()
ec = coords_of(eyes)
left = ec[:, 0] > 0  # character's left eye is on +X in Blender (character faces -Y)
centers = {"eye_l": ec[left].mean(axis=0), "eye_r": ec[~left].mean(axis=0)}
# use bbox centre (more robust than vertex mean for a UV-sphere with a denser front)
centers = {"eye_l": (ec[left].min(axis=0) + ec[left].max(axis=0)) / 2,
           "eye_r": (ec[~left].min(axis=0) + ec[~left].max(axis=0)) / 2}
bpy.ops.object.select_all(action="DESELECT")
bpy.context.view_layer.objects.active = rig
rig.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
for bn, c in centers.items():
    eb = rig.data.edit_bones.new(bn)
    eb.head = (float(c[0]), float(c[1]), float(c[2]))
    eb.tail = (float(c[0]), float(c[1]) - 0.03, float(c[2]))
    eb.parent = rig.data.edit_bones["head"]
    eb.use_deform = True
bpy.ops.object.mode_set(mode="OBJECT")
eyes.vertex_groups.clear()
gl = eyes.vertex_groups.new(name="eye_l")
gr = eyes.vertex_groups.new(name="eye_r")
gl.add([int(i) for i in np.nonzero(left)[0]], 1.0, "REPLACE")
gr.add([int(i) for i in np.nonzero(~left)[0]], 1.0, "REPLACE")
lap("eye bones", t)

# ------------------------------------------------------------------ 7. clean up + texture down-scale
t = time.time()
for o in [basemesh] + mesh_children():
    # drop non-bone vertex groups so the exporter does not get confused
    bones = set(b.name for b in rig.data.bones)
    for vg in list(o.vertex_groups):
        if vg.name not in bones:
            o.vertex_groups.remove(vg)
    for p in o.data.polygons:
        p.use_smooth = True

small = ("eyebrow", "eyelash", "_eye", "teeth", "tongue")
for img in bpy.data.images:
    if not img.filepath or img.size[0] == 0:
        continue
    lim = args.tex
    base = os.path.basename(img.filepath).lower()
    if any(s in base for s in small):
        lim = min(lim, 512)
    w, h = img.size
    if max(w, h) > lim:
        f = lim / max(w, h)
        img.scale(max(1, int(w * f)), max(1, int(h * f)))
lap("cleanup+textures", t)

# ------------------------------------------------------------------ 8. export
t = time.time()
bpy.ops.object.select_all(action="DESELECT")
rig.select_set(True)
basemesh.select_set(True)
for o in mesh_children():
    o.select_set(True)
bpy.context.view_layer.objects.active = rig
os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
kw = dict(filepath=os.path.abspath(args.out), export_format="GLB", use_selection=True, export_apply=False,
          export_skins=True, export_morph=True, export_morph_normal=False, export_morph_tangent=False,
          export_animations=False, export_yup=True, export_tangents=False, export_materials="EXPORT",
          export_draco_mesh_compression_enable=False, export_image_format="WEBP", export_image_quality=82,
          export_try_sparse_sk=True, export_all_influences=False, export_extras=False, export_cameras=False,
          export_lights=False)
try:
    bpy.ops.export_scene.gltf(**kw)
except TypeError as e:
    print("export fallback:", e)
    kw["export_image_format"] = "AUTO"
    kw.pop("export_image_quality", None)
    bpy.ops.export_scene.gltf(**kw)
lap("export glb", t)

# ------------------------------------------------------------------ report
info = {"name": NAME, "config": cfg, "times": TIMES, "total_s": round(time.time() - T0, 2),
        "glb_bytes": os.path.getsize(args.out), "meshes": {}, "bones": len(rig.data.bones)}
tot_t = tot_v = 0
for o in [basemesh] + mesh_children():
    me = o.data
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    keys = [k.name for k in me.shape_keys.key_blocks][1:] if me.shape_keys else []
    info["meshes"][o.name] = {"verts": len(me.vertices), "tris": tris, "shape_keys": len(keys), "keys": keys}
    tot_t += tris
    tot_v += len(me.vertices)
info["total_tris"] = tot_t
info["total_verts"] = tot_v
info["images"] = {i.name: list(i.size) for i in bpy.data.images if i.size[0]}
print("[done] %s: %d tris, %d verts, %d bones, glb %.2f MB, total %.1fs" % (
    NAME, tot_t, tot_v, info["bones"], info["glb_bytes"] / 1e6, info["total_s"]))
for n, m in info["meshes"].items():
    print("   %-40s v=%6d t=%6d keys=%d" % (n, m["verts"], m["tris"], m["shape_keys"]))
if args.info:
    json.dump(info, open(args.info, "w"), indent=1)
