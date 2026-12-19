"""Barred grand-design spiral for the footer: bulge and bar, four tightly wound arms from
the bar ends (two major, two minor) that reach the rim all the way round, an outer ring
that closes the circle (as in NGC 1291 or M95), dust lanes on the inner edge of the arms,
star-forming knots, young clusters and a fine grain of stars, then rendered in Quiet
Silver greys.

  python3 make_galaxy.py [out.webp] [preview.png] [size]
  python3 make_galaxy.py out.webp preview.png --band X0 X1 Y0 Y1 WIDTH

The first form writes the whole galaxy, face-on, as a square RGBA image. The second (what
the site ships) renders only a window of it, in units of the galaxy's radius (centre 0,
rim 0.9, y down): a band across the top of the rim, WIDTH px wide, which the footer shows
as a horizon. Transparent outside the galaxy; seeded, so the same galaxy every run.
"""
import sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image

args = sys.argv[1:]
BAND = None
if "--band" in args:
    i = args.index("--band")
    BAND = [float(v) for v in args[i + 1 : i + 5]] + [int(args[i + 5])]
    args = args[:i] + args[i + 6 :]
OUT = args[0] if len(args) > 0 else "galaxy.webp"
PREVIEW = args[1] if len(args) > 1 else None
rng = np.random.default_rng(11)

if BAND:
    X0, X1, Y0, Y1, W = BAND
    H = round(W * (Y1 - Y0) / (X1 - X0))
    N = W * 2 / (X1 - X0)  # the whole galaxy's width at this scale, in px
    SIZE = None
else:
    SIZE = int(args[2]) if len(args) > 2 else 1200
    W = H = N = max(1400, SIZE)  # working size
    X0, X1, Y0, Y1 = -1.0, 1.0, -1.0, 1.0

x = (X0 + (np.arange(W, dtype=np.float32) + 0.5) / W * (X1 - X0))[None, :].repeat(H, 0)
y = (Y0 + (np.arange(H, dtype=np.float32) + 0.5) / H * (Y1 - Y0))[:, None].repeat(W, 1)
r = np.hypot(x, y) + 1e-6
th = np.arctan2(y, x)


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def fbm(shape, octaves, base, gain=0.55):
    """Value noise in [0, 1] on a grid of `shape`, from random grids upsampled smoothly."""
    out = np.zeros(shape, np.float32)
    amp, total = 1.0, 0.0
    for o in range(octaves):
        cells = (max(2, int(base[0] * 2**o)), max(2, int(base[1] * 2**o)))
        g = rng.random(cells).astype(np.float32)
        z = nd.zoom(g, (shape[0] / cells[0], shape[1] / cells[1]), order=3, mode="grid-wrap", grid_mode=True)
        out += amp * z[: shape[0], : shape[1]]
        total += amp
        amp *= gain
    out /= total
    return (out - out.min()) / (out.max() - out.min())


# ---------- spiral coordinates ----------
PITCH = np.radians(13)  # tighter winding: the arms go round further and fill the circle
K = 1 / np.tan(PITCH)
BAR = np.radians(28)
lnr = np.log(np.maximum(r, 0.02))
s = th - K * lnr                       # constant along an arm
wrap = lambda a: (a + np.pi) % (2 * np.pi) - np.pi

# Noise that streaks along the arms: fine across them (s), slow along them (ln r).
NS, NT = 720, 260
streak_grid = fbm((NS, NT), 5, (24, 3))
dust_grid = fbm((NS, NT), 5, (40, 5))
si = ((s % (2 * np.pi)) / (2 * np.pi)) * NS
ti = np.clip((lnr - np.log(0.02)) / (0 - np.log(0.02)), 0, 1) * (NT - 1)
sample = lambda g: nd.map_coordinates(g, [si, ti], order=1, mode="grid-wrap")
streak = sample(streak_grid)
dustn = sample(dust_grid)
grain = fbm((H, W), 6, (max(2, 3 * (Y1 - Y0)), max(2, 3 * (X1 - X0))))

# ---------- components ----------
xb = x * np.cos(BAR) + y * np.sin(BAR)
yb = -x * np.sin(BAR) + y * np.cos(BAR)
bulge = np.exp(-r / 0.035) * 1.1 + np.exp(-(r / 0.1) ** 2) * 0.32 + np.exp(-r / 0.2) * 0.12
bar = np.exp(-(np.abs(xb) / 0.25) ** 2.8 - (yb / 0.06) ** 2) * 1.25
# A faint, even disk that fills the whole circle out to a soft but clear rim: this is what
# makes the outline read as a round galaxy, and on the page as a half circle.
RIM = 0.9
disk = (0.035 + 0.1 * np.exp(-r / 0.3)) * (1 - smooth(RIM - 0.08, RIM + 0.05, r))

ARMS = [  # phase offset from the bar, strength, width (rad of s)
    (0.0, 1.0, 0.25), (np.pi, 1.0, 0.25),               # two major arms from the bar ends
    (np.pi / 2, 0.7, 0.2), (3 * np.pi / 2, 0.7, 0.2),   # two minor arms between them
]
inner_fade = smooth(0.14, 0.26, r)
outer_fade = 1 - smooth(RIM - 0.06, RIM + 0.04, r)
arms = np.zeros_like(r)
lanes = np.zeros_like(r)
for off, amp, w in ARMS:
    d = wrap(s - (BAR + off))
    arms += amp * np.exp(-(d / w) ** 2)
    # A sharp dust lane on the inner (concave) side of each arm.
    lanes += amp * np.exp(-((d - 0.75 * w) / (0.22 * w + 0.035)) ** 2)
arms *= inner_fade * outer_fade
lanes *= inner_fade * outer_fade
# An outer ring where the arms end, as in NGC 1291 or M95: it closes the circle.
ring = np.exp(-((r - (RIM - 0.05)) / 0.03) ** 2) * (0.35 + 0.65 * streak)

clump = 0.35 + 1.5 * streak**2
L_arm = arms * clump * (0.8 + 0.4 * grain)
# Arms keep their light out to the rim, so the outline is as bright on every side.
L = bulge + bar + disk * (0.6 + 0.8 * grain) + (L_arm + 0.5 * ring) * 1.8 * np.exp(-r / 1.4)
# The limb: a thin bright line where the disc ends, and a faint glow over it, like a planet's
# edge seen from orbit. Seen as a horizon, it is the line the headline sits on.
LIMB = RIM + 0.015
limb_line = np.exp(-(((r - LIMB) / 0.0035) ** 2)) * 0.55
limb_glow = np.where(r > LIMB, np.exp(-(r - LIMB) / 0.025), 0) * 0.12
L += (limb_line + limb_glow) * (0.75 + 0.5 * streak)

# Dust: lanes along the arms, and thin dark filaments across the inner disk.
dust = np.clip(lanes * (0.6 + 0.8 * dustn), 0, 1)
filaments = np.clip((dustn - 0.55) * 3.0, 0, 1) * smooth(0.06, 0.2, r) * (1 - smooth(0.5, 0.8, r))
absorb = np.clip(0.8 * dust + 0.3 * filaments, 0, 0.9)
L *= 1 - absorb

# ---------- colour ----------
cream = np.array([1.0, 0.80, 0.52], np.float32)
warm = np.array([1.0, 0.90, 0.78], np.float32)
silver = np.array([0.86, 0.88, 0.95], np.float32)
core_mix = np.clip(np.exp(-r / 0.11), 0, 1)[..., None]
out_mix = smooth(0.2, 0.85, r)[..., None]
col = warm * (1 - out_mix) + silver * out_mix
col = cream * core_mix + col * (1 - core_mix)
rgb = L[..., None] * col
rgb *= (1 - absorb[..., None] * np.array([0.0, 0.18, 0.34], np.float32))  # dust reddens

# ---------- points: knots, young clusters, stars ----------
# The share of the galaxy's disc this window holds: a window gets that share of each kind.
SHARE = min(1.0, float((r < 0.95).sum()) * ((X1 - X0) / W) ** 2 / (np.pi * 0.95**2))

def scatter(count, weight, colour, sigma, amp, power=None):
    count = max(1, round(count * SHARE))
    p = weight.ravel() / weight.sum()
    idx = rng.choice(weight.size, size=count, p=p)
    img = np.zeros(weight.shape, np.float32)
    level = np.minimum(rng.pareto(power, count) + 0.15, 12) if power else 0.4 + rng.random(count)
    np.add.at(img.ravel(), idx, amp * level)
    img = nd.gaussian_filter(img, sigma)
    return img[..., None] * np.array(colour, np.float32)

arm_w = np.clip(arms * clump + 0.4 * ring, 0, None) * (r > 0.22)
k = N / 1400  # point sizes scale with the galaxy's size in px
ks = min(k, 1.5)  # ...but single stars stay pin-sharp however close the view
rgb += scatter(320, arm_w**2, (1.0, 0.42, 0.62), 1.1 * k, 30, 1.8)   # star-forming knots
rgb += scatter(90, arm_w**2, (1.0, 0.55, 0.72), 2.4 * k, 45, 2.2)    # larger nebulae
rgb += scatter(1400, arm_w**1.5, (0.82, 0.88, 1.0), 0.75 * k, 14, 1.6)  # young clusters
stars_w = (0.5 * disk + arms + 0.6 * ring) * (1 - smooth(RIM, RIM + 0.06, r))
rgb += scatter(int(30000 * k * k), stars_w, (1.0, 0.96, 0.9), 0.5 * ks, 0.9, 2.4)  # fine grain of stars

# ---------- tone and bloom ----------
EXPO = 1.0
rgb = 1 - np.exp(-rgb * EXPO)
halo = nd.gaussian_filter(rgb, (N * 0.015, N * 0.015, 0))
rgb = 1 - (1 - rgb) * (1 - 0.25 * halo)
bloom = nd.gaussian_filter(np.clip(rgb - 0.55, 0, None), (14 * N / 2048, 14 * N / 2048, 0))
rgb = 1 - (1 - rgb) * (1 - 0.65 * bloom)
rgb = np.clip(rgb, 0, 1) ** (1 / 1.08)

# Quiet Silver: keep the light, drop the hue. A trace of the warm tint is left in so the
# bulge still reads as older, warmer stars than the arms.
lum = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)
rgb = lum[..., None] * 0.94 + rgb * 0.06

# Transparent outside: alpha from brightness, colour un-premultiplied.
edge = 1 - smooth(LIMB, LIMB + 0.1, r)
a = np.clip(rgb.max(axis=2) * 1.15, 0, 1) * edge
pre = rgb * edge[..., None]  # premultiplied light
# Inside the rim the disc is solid, filled with the page's own dark (#101010): the sky's
# stars stop at the galaxy's edge instead of showing through the gaps between the arms.
BG = 16 / 255
disc = 1 - smooth(LIMB - 0.003, LIMB + 0.003, r)  # a crisp edge, at the limb
pre = pre + ((1 - a) * disc)[..., None] * BG
a = a + (1 - a) * disc
rgb_u = np.where(a[..., None] > 1e-3, np.clip(pre / np.maximum(a[..., None], 1e-3), 0, 1), 0)
img = Image.fromarray((np.dstack([rgb_u, a]) * 255).astype(np.uint8), "RGBA")
if SIZE:
    img = img.resize((SIZE, SIZE), Image.LANCZOS)
img.save(OUT, quality=74, alpha_quality=80, method=6)
print("wrote", OUT)
if PREVIEW:
    bg = Image.new("RGBA", img.size, (5, 5, 7, 255))
    bg.alpha_composite(img)
    bg.convert("RGB").save(PREVIEW)
