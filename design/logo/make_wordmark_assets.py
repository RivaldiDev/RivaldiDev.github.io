"""The nav wordmark (R + small-caps IVALDI) from shader renders.

Render with r-shaders.html solo mode, word=caps, clear=1, lift=0.9 (evens out the light, so the
small letters, which sit in the darker lower half, stay legible in the nav):
  still/f0000.png  size 560, t = 0
  loop/            223 frames, size 224, t from 0 to 9.2857 s
Run: python3 -I design/logo/make_wordmark_assets.py <render dir> <out dir>
Output height is 96 px: three times the nav's 32 px.
"""
import sys
from pathlib import Path
from PIL import Image

src, out = Path(sys.argv[1]), Path(sys.argv[2])
H = 96


def crop(im, box):
    """Crop to the box with one pixel of air, then scale to H tall (width even, for the video)."""
    x0, y0, x1, y1 = box
    im = im.crop((x0 - 1, y0 - 1, x1 + 1, y1 + 1))
    w = round(im.width * H / im.height / 2) * 2
    return im.resize((w, H), Image.LANCZOS)


out.mkdir(parents=True, exist_ok=True)
frames = sorted((src / "loop").glob("*.png"))
first = Image.open(frames[0])
box = first.getbbox()
(out / "frames").mkdir(exist_ok=True)
for f in frames:
    crop(Image.open(f), box).save(out / "frames" / f.name)
# The still comes from a sharper render, sized to match the video exactly, so the swap from
# one to the other does not shift.
size = Image.open(out / "frames" / frames[0].name).size
still = Image.open(src / "still" / "f0000.png")
crop(still, still.getbbox()).resize(size, Image.LANCZOS).save(out / "rivaldi-foil.png", optimize=True)
print(Image.open(out / "rivaldi-foil.png").size)
