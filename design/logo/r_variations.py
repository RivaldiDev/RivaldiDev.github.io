"""R monogram explorations: 16 constructions of one R, drawn as SVG.

Run: python3 -I design/logo/r_variations.py  ->  design/logo/r-variations.svg
Each mark sits in a 200 x 200 cell; the letter spans about x 46..154, y 28..172.
"""
from pathlib import Path

INK = "#111"
PAPER = "#fff"
CELL = 200
GAP = 40

# The skeleton every stroke-built mark follows: stem, a round bowl, a diagonal leg.
TOP, BASE, LEFT, RIGHT = 30, 170, 50, 150


def skeleton(w, mid=102, leg_from=None, leg_to=None):
    """Centre line of an R drawn with a pen of width w (butt caps)."""
    x0 = LEFT + w / 2
    y0 = TOP + w / 2
    ym = mid
    r = (ym - y0) / 2
    bx = RIGHT - w / 2 - r
    lx = leg_from if leg_from is not None else bx - 6
    ex = leg_to if leg_to is not None else RIGHT - w / 2
    return (
        f"M{x0},{BASE} V{y0} H{bx} A{r},{r} 0 0 1 {bx},{ym} H{x0} "
        f"M{lx},{ym} L{ex},{BASE}"
    )


def stroke(d, w, color=INK, cap="butt", join="miter", extra=""):
    return (
        f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" '
        f'stroke-linecap="{cap}" stroke-linejoin="{join}" {extra}/>'
    )


def solid_r():
    """A heavy geometric R as one filled shape (with its counter)."""
    return (
        "M48,28 H112 A38,38 0 0 1 128,100 L156,172 H120 L96,106 H84 V172 H48 Z "
        "M84,58 H108 A13,13 0 0 1 108,84 H84 Z"
    )


marks = []

# 1. Modular: squares on a 4 x 5 grid.
grid = ["XXX.", "X..X", "XXX.", "X.X.", "X..X"]
s, g = 22, 8
sq = []
for row, line in enumerate(grid):
    for col, ch in enumerate(line):
        if ch == "X":
            sq.append(f'<rect x="{52 + col * (s + g)}" y="{28 + row * (s + g)}" width="{s}" height="{s}" fill="{INK}"/>')
marks.append(("Modular", "".join(sq)))

# 2. Slanted, with a blade-like bowl and a tapered leg.
marks.append(("Blade", (
    f'<g transform="translate(18 0) skewX(-12)">'
    f'<path d="M58,28 H118 C156,28 158,96 120,102 L152,172 H118 L88,106 H84 V172 H58 Z '
    f'M84,52 H112 C130,52 130,80 110,80 H84 Z" fill="{INK}" fill-rule="evenodd"/>'
    f"</g>"
)))

# 3. Monoline with the leg passing through the bowl.
marks.append(("Monoline", stroke(skeleton(10, leg_from=78), 10, cap="butt")))

# 4. Heavy block.
marks.append(("Block", f'<path d="{solid_r()}" fill="{INK}" fill-rule="evenodd"/>'))

# 5. Loop: the leg starts with a small loop at the stem.
marks.append(("Loop", stroke(
    "M55,172 V34 H104 A34,34 0 0 1 104,102 H55 "
    "M74,102 C100,102 112,112 112,126 C112,142 90,144 88,128 C86,112 108,104 124,128 L146,172",
    8, cap="round", join="round",
)))

# 6. Inline: one cut runs through every stroke.
d6 = skeleton(34)
marks.append(("Inline", stroke(d6, 34) + stroke(d6, 8, PAPER)))

# 7. Track: the R as parallel lanes.
d7 = skeleton(44)
marks.append(("Track", stroke(d7, 44) + stroke(d7, 30, PAPER) + stroke(d7, 16) + stroke(d7, 4, PAPER)))

# 8. Striped: the block R cut into horizontal lines.
stripes = "".join(f'<rect x="40" y="{28 + i * 12}" width="130" height="7" fill="{INK}"/>' for i in range(13))
marks.append(("Striped", (
    f'<clipPath id="c8"><path d="{solid_r()}" clip-rule="evenodd"/></clipPath>'
    f'<g clip-path="url(#c8)">{stripes}</g>'
)))

# 9. Slashed: the block R with one diagonal cut through the leg.
marks.append(("Slashed", (
    f'<path d="{solid_r()}" fill="{INK}" fill-rule="evenodd"/>'
    f'<line x1="70" y1="190" x2="176" y2="96" stroke="{PAPER}" stroke-width="8"/>'
)))

# 10. Soft corner: block R with one rounded shoulder.
marks.append(("Soft corner", (
    f'<path d="M48,172 V66 A38,38 0 0 1 86,28 H112 A38,38 0 0 1 128,100 L156,172 H120 L96,106 H84 V172 Z '
    f'M84,58 H108 A13,13 0 0 1 108,84 H84 Z" fill="{INK}" fill-rule="evenodd"/>'
)))

# 11. Stencil: stem, bowl and leg as separate pieces.
marks.append(("Stencil", (
    f'<rect x="48" y="28" width="32" height="144" fill="{INK}"/>'
    f'<path d="M88,28 H112 A38,38 0 0 1 112,104 H88 V78 H108 A12,12 0 0 0 108,54 H88 Z" fill="{INK}"/>'
    f'<path d="M92,112 H124 L156,172 H124 Z" fill="{INK}"/>'
)))

# 12. Offset blocks: the R from squared, shifted slabs.
marks.append(("Offset", (
    f'<rect x="48" y="28" width="36" height="144" fill="{INK}"/>'
    f'<rect x="84" y="28" width="60" height="30" fill="{INK}"/>'
    f'<rect x="118" y="58" width="36" height="34" fill="{INK}"/>'
    f'<rect x="84" y="92" width="44" height="30" fill="{INK}"/>'
    f'<rect x="100" y="122" width="30" height="25" fill="{INK}"/>'
    f'<rect x="124" y="147" width="30" height="25" fill="{INK}"/>'
)))

# 13. Lines: three bars for the stem, three lanes for the bowl and leg.
lanes = []
for i in range(3):
    lanes.append(f'<rect x="{48 + i * 12}" y="28" width="6" height="144" fill="{INK}"/>')
    off = i * 12
    lanes.append(stroke(
        f"M84,{31 + off} H{110 - off * 0.2} A{35 - off},{35 - off} 0 0 1 {110 - off * 0.2},{101 - off} H84",
        6,
    ))
for i in range(3):
    lanes.append(stroke(f"M{96 + i * 12},{108} L{132 + i * 12},{172}", 6))
marks.append(("Lines", "".join(lanes)))

# 14. Wireframe: the R as outlined planes.
marks.append(("Wireframe", (
    f'<path d="M50,30 H112 A36,36 0 0 1 112,102 H50 Z M50,30 V170 H82 V30 M82,102 L112,102 L150,170 H118 L82,106" '
    f'fill="none" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
    f'<path d="M50,66 H82 M82,30 L112,102" fill="none" stroke="{INK}" stroke-width="4"/>'
)))

# 15. Soft: a rounded, heavy R.
marks.append(("Soft", (
    f'<path d="M66,28 H110 A40,40 0 0 1 122,106 L150,148 A15,15 0 0 1 124,164 L96,112 H90 V152 A20,20 0 0 1 50,152 V44 A16,16 0 0 1 66,28 Z '
    f'M90,60 H106 A12,12 0 0 1 106,84 H90 Z" fill="{INK}" fill-rule="evenodd"/>'
)))

# 16. Rising: the leg becomes a curve that climbs off the letter.
marks.append(("Rising", (
    stroke("M62,172 V44 H100 A28,28 0 0 1 100,100 H62", 24)
    + stroke("M94,100 C108,128 118,160 134,160 C150,160 156,110 160,40", 12, cap="round")
    + f'<circle cx="160" cy="32" r="10" fill="{INK}"/>'
)))

assert len(marks) == 16
cols = 4
W = cols * CELL + (cols + 1) * GAP
H = 4 * (CELL + 28) + 5 * GAP
parts = [
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
    f'<rect width="{W}" height="{H}" fill="{PAPER}"/>',
    # Every mark stops at the baseline (y 172), so slanted stroke ends sit flat on it.
    f'<clipPath id="base"><rect x="-20" y="0" width="{CELL + 40}" height="172"/></clipPath>',
]
for i, (name, body) in enumerate(marks):
    cx = GAP + (i % cols) * (CELL + GAP)
    cy = GAP + (i // cols) * (CELL + 28 + GAP)
    parts.append(f'<g transform="translate({cx} {cy})"><g clip-path="url(#base)">{body}</g></g>')
    parts.append(
        f'<text x="{cx + CELL / 2}" y="{cy + CELL + 22}" text-anchor="middle" '
        f'font-family="Helvetica, Arial, sans-serif" font-size="15" fill="#777">{i + 1}. {name}</text>'
    )
parts.append("</svg>")
out = Path(__file__).with_name("r-variations.svg")
out.write_text("\n".join(parts))
print(out)
