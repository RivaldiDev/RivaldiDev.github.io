"""Turns renders of the Graphite foil R (r-shaders.html, solo mode) into the site's logo files.

Render these with the shader page's solo mode (?solo=8&shape=1...), into one folder:
  big.png       1024 px, clear=1, t = 0            the letter on a transparent background
  small.png     192 px, clear=1, litR=0.5, t = 0   gaps closed, for the small favicons
  tile-big.png  1024 px, clear=0, t = 0            on its dark tile, for icons that cannot be clear
  loop/         223 frames, 352 px, clear=1, t from 0 to 9.2857 s (one sweep)
Run: python3 -I design/logo/make_foil_assets.py <render dir> <out dir>
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)


def square_box(bbox, margin):
    """A square around bbox, with margin as a share of its side."""
    x0, y0, x1, y1 = bbox
    side = max(x1 - x0, y1 - y0) * (1 + 2 * margin)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    return (round(cx - side / 2), round(cy - side / 2), round(cx + side / 2), round(cy + side / 2))


def fit(im, size, box):
    """Crop to the square box (shared by every frame, so the loop does not shift) and resize."""
    return im.crop(box).resize((size, size), Image.LANCZOS)


def tile(im, size, radius=0.22):
    """An opaque version on its rounded dark tile, for the link preview."""
    im = im.convert("RGB").resize((size, size), Image.LANCZOS)
    k = 4
    m = Image.new("L", (size * k, size * k), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size * k - 1, size * k - 1), radius=int(size * k * radius), fill=255)
    rgba = im.convert("RGBA")
    rgba.putalpha(m.resize((size, size), Image.LANCZOS))
    return rgba


big = Image.open(src / "big.png")
box = square_box(big.getbbox(), 0.03)
fit(big, 176, box).save(out / "r-foil.png", optimize=True)
fit(big, 512, box).save(out / "favicon-f-512.png", optimize=True)
fit(big, 192, box).save(out / "favicon-f-192.png", optimize=True)

small = Image.open(src / "small.png")
sbox = square_box(small.getbbox(), 0.02)
fit(small, 48, sbox).save(out / "favicon-f-48.png", optimize=True)
fit(small, 32, sbox).save(out / "favicon-f-32.png", optimize=True)

tb = Image.open(src / "tile-big.png")
# iOS rounds the icon itself and does not allow transparency.
tb.convert("RGB").resize((180, 180), Image.LANCZOS).save(out / "apple-touch-icon-f.png", optimize=True)
# Link previews (Telegram, X) show transparency unevenly: the tile version.
tile(tb, 512).save(out / "og-r-foil.png", optimize=True)

frames = out / "frames"
frames.mkdir(exist_ok=True)
loop = sorted((src / "loop").glob("*.png"))
lbox = square_box(Image.open(loop[0]).getbbox(), 0.03)
for f in loop:
    fit(Image.open(f), 176, lbox).save(frames / f.name)
print("ok")
