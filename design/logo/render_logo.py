"""3D app-icon render of the R monogram (Blender 4.3, run headless).

  blender -b -P render_logo.py -- <concept: monogram|hole> <out.png> [size] [samples] [tile: dark|amber|silver] [frames]

With frames > 0 it renders a seamless loop instead, as <out>/f0000.png ... (out is then a folder):
the tile sways in a slow circle so the gloss travels, the orbit ring swings, and a spark runs
round the ring twice per loop.

The tile and the R come from logo.svg, the same outlines as public/assets/icons/r-logo.svg,
so the 3D icon keeps the brand's letterform. Everything else (materials, light, camera) is
built here; there are no external assets.
"""
import bpy, sys, math, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
concept = argv[0] if argv else "monogram"
out = os.path.abspath(argv[1] if len(argv) > 1 else f"{concept}.png")
size = int(argv[2]) if len(argv) > 2 else 1024
samples = int(argv[3]) if len(argv) > 3 else 128
palette = argv[4] if len(argv) > 4 else ("dark" if concept == "hole" else "amber")
frames = int(argv[5]) if len(argv) > 5 else 0
# Tile colours, bottom to top: dark obsidian lit from below, or glossy amber like the CTA buttons.
TILE = {
    "dark": [(0.0, (0.36, 0.075, 0.01)), (0.28, (0.08, 0.02, 0.005)), (0.58, (0.006, 0.005, 0.005))],
    "amber": [(0.0, (0.16, 0.022, 0.003)), (0.45, (0.62, 0.13, 0.014)), (1.0, (0.95, 0.34, 0.06))],
    # Quiet Silver: graphite, lit from below by cool white light.
    "silver": [(0.0, (0.2, 0.2, 0.21)), (0.28, (0.035, 0.035, 0.037)), (0.58, (0.006, 0.006, 0.006))],
}[palette]
SILVER = palette == "silver"
# Light colours: warm like the disk, or neutral for Quiet Silver.
def hue(warm, neutral=(1.0, 1.0, 1.0)):
    return neutral if SILVER else warm
here = os.path.dirname(os.path.abspath(__file__))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- shapes from the SVG ----------
bpy.ops.import_curve.svg(filepath=os.path.join(here, "logo.svg"))
curves = [o for o in scene.objects if o.type == "CURVE"]
# The importer names objects after path ids.
tile = next(o for o in curves if "tile" in o.name.lower())
mark = next(o for o in curves if "mark" in o.name.lower())

# Place both so the tile is 2 units wide, centred on the origin, facing +Z.
bpy.context.view_layer.update()
def bounds(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return Vector((min(p.x for p in pts), min(p.y for p in pts), 0)), Vector((max(p.x for p in pts), max(p.y for p in pts), 0))
lo, hi = bounds(tile)
k = 2.0 / (hi.x - lo.x)
centre = (lo + hi) / 2
for o in (tile, mark):
    o.location = (o.location - centre) * k
    o.scale = o.scale * k
bpy.context.view_layer.update()

def solid(o, depth, bevel, res=10):
    c = o.data
    c.materials.clear()  # the importer gives each path a flat material from its SVG fill
    c.dimensions = "2D"
    c.fill_mode = "BOTH"
    c.extrude = depth / o.scale.x
    c.bevel_depth = bevel / o.scale.x
    c.bevel_resolution = res
    c.resolution_u = 48
    for s in c.splines:
        s.resolution_u = 48

T_DEPTH, T_BEVEL = 0.10, 0.11      # thick, soft-edged tile like a glossy app icon
solid(tile, T_DEPTH, T_BEVEL, 12)
tile.location.z = 0
front = T_DEPTH + T_BEVEL

M_DEPTH, M_BEVEL = 0.07, 0.035
solid(mark, M_DEPTH, M_BEVEL, 8)
mark.location.z = front + M_DEPTH * 0.6

# ---------- materials ----------
def principled(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes["Principled BSDF"]

def tile_material():
    """Deep glossy obsidian lit from within by the disk's amber, with fine glitter."""
    m, n, l, p = principled("Tile")
    p.inputs["Roughness"].default_value = 0.22
    p.inputs["Coat Weight"].default_value = 1.0
    p.inputs["Coat Roughness"].default_value = 0.04
    # Vertical glow: warm at the bottom, near black at the top (object space).
    tc = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ"); l.new(tc.outputs["Object"], sep.inputs[0])
    grad = n.new("ShaderNodeMapRange")  # 0 at the bottom edge of the tile, 1 at the top (local units)
    ys = [c[1] for c in tile.bound_box]
    grad.inputs["From Min"].default_value = min(ys); grad.inputs["From Max"].default_value = max(ys)
    l.new(sep.outputs["Y"], grad.inputs["Value"])
    ramp = n.new("ShaderNodeValToRGB")
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = TILE[0][0], (*TILE[0][1], 1)
    e[1].position, e[1].color = TILE[2][0], (*TILE[2][1], 1)
    e.new(TILE[1][0]).color = (*TILE[1][1], 1)
    l.new(grad.outputs["Result"], ramp.inputs["Fac"])
    l.new(ramp.outputs["Color"], p.inputs["Base Color"])
    # Glitter: tiny bright cells, more of them where the glow is.
    vor = n.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 140 / (max(ys) - min(ys))
    l.new(tc.outputs["Object"], vor.inputs["Vector"])
    th = n.new("ShaderNodeMapRange")
    th.inputs["From Min"].default_value = 0.06; th.inputs["From Max"].default_value = 0.0
    l.new(vor.outputs["Distance"], th.inputs["Value"])
    amt = n.new("ShaderNodeMath"); amt.operation = "MULTIPLY"
    l.new(th.outputs["Result"], amt.inputs[0])
    inv = n.new("ShaderNodeMapRange")
    inv.inputs["From Min"].default_value = 0.75 if palette in ("dark", "silver") else 1.4; inv.inputs["From Max"].default_value = 0.0
    l.new(grad.outputs["Result"], inv.inputs["Value"])
    l.new(inv.outputs["Result"], amt.inputs[1])
    l.new(amt.outputs[0], p.inputs["Emission Strength"])
    p.inputs["Emission Color"].default_value = (*hue((1.0, 0.62, 0.3), (0.9, 0.92, 0.96)), 1)
    return m

def ceramic(name, color):
    m, n, l, p = principled(name)
    p.inputs["Base Color"].default_value = color
    p.inputs["Roughness"].default_value = 0.32
    p.inputs["Subsurface Weight"].default_value = 0.15
    p.inputs["Subsurface Radius"].default_value = (0.4, 0.2, 0.1)
    p.inputs["Coat Weight"].default_value = 0.6
    p.inputs["Coat Roughness"].default_value = 0.08
    return m

def emissive(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; n.clear()
    em = n.new("ShaderNodeEmission"); em.inputs["Color"].default_value = color; em.inputs["Strength"].default_value = strength
    o = n.new("ShaderNodeOutputMaterial"); m.node_tree.links.new(em.outputs[0], o.inputs[0])
    return m

tile.data.materials.append(tile_material())

if concept == "monogram":
    mark.data.materials.append(ceramic("R", (*hue((1.0, 0.86, 0.66), (0.8, 0.8, 0.82)), 1)))
    # The orbital accent of the flat logo, as a thin lit ring passing behind the R.
    bpy.ops.mesh.primitive_torus_add(major_radius=0.78, minor_radius=0.012, major_segments=160, minor_segments=12)
    ring = bpy.context.object
    ring.location = (0.0, 0.0, front + 0.02)
    ring.rotation_euler = (math.radians(72), 0, math.radians(-28))
    ring.data.materials.append(emissive("Ring", (*hue((1.0, 0.62, 0.28), (0.88, 0.9, 0.95)), 1), 6))
    RING_TILT = ring.rotation_euler.copy()
    # A spark on the orbit (seen only when animating): hidden by the tile and the R for part of each turn.
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.03, segments=24, ring_count=12)
    spark = bpy.context.object
    spark.data.materials.append(emissive("Spark", (*hue((1.0, 0.85, 0.65)), 1), 40))
    spark.hide_render = frames == 0
else:
    # The hole: the R is replaced by a black sphere with a lit, tilted accretion disk.
    bpy.data.objects.remove(mark)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.34, segments=96, ring_count=48)
    hole = bpy.context.object; bpy.ops.object.shade_smooth()
    hole.location = (0, 0.02, front + 0.36)
    hm, hn, hl, hp = principled("Hole")
    hp.inputs["Base Color"].default_value = (0.004, 0.003, 0.003, 1)
    hp.inputs["Roughness"].default_value = 0.08
    hp.inputs["Coat Weight"].default_value = 1
    hole.data.materials.append(hm)
    # Photon ring and the lensed far side of the disk: a lit halo round the silhouette,
    # facing the camera, brightest at its inner edge.
    bpy.ops.mesh.primitive_torus_add(major_radius=0.355, minor_radius=0.008, major_segments=160, minor_segments=12)
    pr = bpy.context.object; pr.location = hole.location
    pr.data.materials.append(emissive("Photon", (1.0, 0.8, 0.6, 1), 9))
    bpy.ops.mesh.primitive_circle_add(vertices=192, radius=0.62, fill_type="NGON")
    halo = bpy.context.object; halo.location = hole.location - Vector((0, 0, 0.05))
    hm2 = bpy.data.materials.new("Halo"); hm2.use_nodes = True; hm2.blend_method = "BLEND"
    n = hm2.node_tree.nodes; l = hm2.node_tree.links; n.clear()
    tc = n.new("ShaderNodeTexCoord")
    ln = n.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; l.new(tc.outputs["Object"], ln.inputs[0])
    mr = n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.34; mr.inputs["From Max"].default_value = 0.6
    mr.inputs["To Min"].default_value = 1.0; mr.inputs["To Max"].default_value = 0.0; mr.interpolation_type = "SMOOTHSTEP"
    l.new(ln.outputs["Value"], mr.inputs["Value"])
    sq = n.new("ShaderNodeMath"); sq.operation = "POWER"; sq.inputs[1].default_value = 2.2; l.new(mr.outputs["Result"], sq.inputs[0])
    st = n.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = 4.0; l.new(sq.outputs[0], st.inputs[0])
    em = n.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (1.0, 0.58, 0.26, 1); l.new(st.outputs[0], em.inputs["Strength"])
    tr = n.new("ShaderNodeBsdfTransparent")
    mix = n.new("ShaderNodeAddShader"); l.new(em.outputs[0], mix.inputs[0]); l.new(tr.outputs[0], mix.inputs[1])
    o = n.new("ShaderNodeOutputMaterial"); l.new(mix.outputs[0], o.inputs[0])
    halo.data.materials.append(hm2)
    # Disk: a flat annulus with a hot inner edge.
    bpy.ops.mesh.primitive_circle_add(vertices=192, radius=0.78, fill_type="NOTHING")
    disk = bpy.context.object
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.extrude_region_shrink_fatten(TRANSFORM_OT_shrink_fatten={"value": 0.38})
    bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.edge_face_add()
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.data.objects.remove(disk)
    # Simpler and robust: a thin torus squashed into a disk.
    bpy.ops.mesh.primitive_torus_add(major_radius=0.6, minor_radius=0.22, major_segments=192, minor_segments=24)
    disk = bpy.context.object
    disk.scale = (1.12, 1.12, 0.012)
    disk.location = hole.location
    disk.rotation_euler = (math.radians(83), 0, math.radians(-9))
    dm = bpy.data.materials.new("Disk"); dm.use_nodes = True
    n = dm.node_tree.nodes; l = dm.node_tree.links; n.clear()
    tc = n.new("ShaderNodeTexCoord")
    ln = n.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; l.new(tc.outputs["Object"], ln.inputs[0])
    mr = n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.4; mr.inputs["From Max"].default_value = 0.84
    l.new(ln.outputs["Value"], mr.inputs["Value"])
    ramp = n.new("ShaderNodeValToRGB"); e = ramp.color_ramp.elements
    e[0].color = (1.0, 0.92, 0.8, 1); e[1].color = (0.6, 0.16, 0.03, 1); e.new(0.35).color = (1.0, 0.55, 0.2, 1)
    l.new(mr.outputs["Result"], ramp.inputs["Fac"])
    st = n.new("ShaderNodeMapRange"); st.inputs["From Min"].default_value = 0.0; st.inputs["From Max"].default_value = 1.0
    st.inputs["To Min"].default_value = 7.0; st.inputs["To Max"].default_value = 0.0
    l.new(mr.outputs["Result"], st.inputs["Value"])
    em = n.new("ShaderNodeEmission"); l.new(ramp.outputs["Color"], em.inputs["Color"]); l.new(st.outputs["Result"], em.inputs["Strength"])
    o = n.new("ShaderNodeOutputMaterial"); l.new(em.outputs[0], o.inputs[0])
    disk.data.materials.append(dm)
    bpy.ops.object.shade_smooth()

# ---------- motion ----------
# Everything that makes up the icon turns about one pivot a little in front of the tile.
pivot = bpy.data.objects.new("Pivot", None); scene.collection.objects.link(pivot)
pivot.location = (0, 0, 0.15)
bpy.context.view_layer.update()
for o in list(scene.objects):
    if o is pivot or o.type in {"LIGHT", "CAMERA"} or o.name.startswith("Spark") or o.parent:
        continue
    mw = o.matrix_world.copy()
    o.parent = pivot
    o.matrix_world = mw

def pose(t):
    """The icon at time t in [0, 1); every motion is periodic in t, so the loop is seamless."""
    a = 2 * math.pi * t
    pivot.rotation_euler = (math.radians(7) * math.sin(a), math.radians(9) * math.cos(a), math.radians(1.5) * math.sin(2 * a))
    if concept == "monogram":
        ring.rotation_euler = (RING_TILT.x + math.radians(6) * math.sin(a + 1.0), RING_TILT.y, RING_TILT.z + math.radians(14) * math.sin(a))
        bpy.context.view_layer.update()
        th = -2 * a * 2  # two turns per loop
        spark.location = ring.matrix_world @ Vector((0.78 * math.cos(th), 0.78 * math.sin(th), 0))
    bpy.context.view_layer.update()

# ---------- light and camera ----------
world = bpy.data.worlds.new("W"); scene.world = world; world.use_nodes = True
bg = world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (0.011, 0.011, 0.011, 1) if SILVER else (0.012, 0.010, 0.010, 1); bg.inputs["Strength"].default_value = 1

def area(name, loc, size, energy, color, target=(0, 0, 0.2)):
    d = bpy.data.lights.new(name, "AREA"); d.size = size; d.energy = energy; d.color = color
    o = bpy.data.objects.new(name, d); scene.collection.objects.link(o)
    o.location = loc
    direction = Vector(target) - Vector(loc)
    o.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return o

area("Key", (-2.6, 3.4, 3.4), 1.4, 1100, hue((1.0, 0.96, 0.92)))      # top-left: lights the bevel, a streak on the rim
area("Fill", (3.2, -0.4, 2.2), 1.6, 160, hue((1.0, 0.85, 0.7)))
area("Rim", (0.6, -3.2, 1.2), 2.0, 1300, hue((1.0, 0.55, 0.25), (0.92, 0.94, 1.0)))  # light from below, as from the disk
area("Top", (0.0, 3.4, 0.9), 2.0, 300, hue((1.0, 0.9, 0.8)))

cam_d = bpy.data.cameras.new("Cam"); cam_d.lens = 105
cam = bpy.data.objects.new("Cam", cam_d); scene.collection.objects.link(cam); scene.camera = cam
cam.location = (0.0, -1.15, 9.2)
cam.rotation_euler = (Vector((0, 0, 0.12)) - cam.location).to_track_quat("-Z", "Y").to_euler()

# ---------- render ----------
r = scene.render
r.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = samples
scene.cycles.use_denoising = False  # this Blender build has no OpenImageDenoise: more samples instead
scene.cycles.max_bounces = 8
r.resolution_x = r.resolution_y = size
r.film_transparent = True
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Punchy"
if frames > 0:
    os.makedirs(out, exist_ok=True)
    r.use_persistent_data = True  # keep the scene built between frames
    only = [int(x) for x in os.environ.get("LOGO_FRAMES", "").split(",") if x]  # test a few frames
    for f in only or range(frames):
        pose(f / frames)
        r.filepath = os.path.join(out, f"f{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print("WROTE", r.filepath, flush=True)
else:
    pose(0.0)
    r.filepath = out
    bpy.ops.render.render(write_still=True)
    print("WROTE", out)
