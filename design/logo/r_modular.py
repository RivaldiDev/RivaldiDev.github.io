"""The modular R, developed: one pixel map drawn nine ways.

Run: python3 -I design/logo/r_modular.py  ->  design/logo/r-modular.svg
The map is 10 x 12 cells with a 2-cell stroke; the bowl steps in at its corners so it reads
round from a distance, and the leg is a 2-cell diagonal.
"""
import math
from pathlib import Path

R_MAP = [
    "XXXXXXX...",
    "XXXXXXXX..",
    "XX....XXX.",
    "XX.....XX.",
    "XX.....XX.",
    "XX....XXX.",
    "XXXXXXXX..",
    "XXXXXXX...",
    "XX..XXX...",
    "XX...XXX..",
    "XX....XXX.",
    "XX.....XXX",
]
COLS, ROWS = len(R_MAP[0]), len(R_MAP)
CELLS = [(c, r) for r, line in enumerate(R_MAP) for c, ch in enumerate(line) if ch == "X"]
ON = set(CELLS)

INK = "#111"
MID = "#8a8a8a"
LIGHT = "#d4d4d4"
PAPER = "#fff"
CELL = 240  # drawing cell on the sheet
U = 14  # one grid unit
OX = (CELL - COLS * U) / 2
OY = (CELL - ROWS * U) / 2


def at(c, r):
    return OX + c * U, OY + r * U


def squares(gap=0.16, rx=0.0):
    g = U * gap
    out = []
    for c, r in CELLS:
        x, y = at(c, r)
        out.append(f'<rect x="{x + g / 2:.2f}" y="{y + g / 2:.2f}" width="{U - g:.2f}" height="{U - g:.2f}" rx="{rx * U:.2f}" fill="{INK}"/>')
    return "".join(out)


def dots(scale=lambda c, r: 1.0, fill=INK):
    out = []
    for c, r in CELLS:
        x, y = at(c, r)
        rad = (U * 0.42) * scale(c, r)
        out.append(f'<circle cx="{x + U / 2:.2f}" cy="{y + U / 2:.2f}" r="{rad:.2f}" fill="{fill}"/>')
    return "".join(out)


marks = []

# 1. Squares: the plain grid.
marks.append(("Grid", squares()))

# 2. Rounded cells.
marks.append(("Rounded", squares(gap=0.14, rx=0.24)))

# 3. Dot matrix, like the site's starfield.
marks.append(("Dot matrix", dots()))

# 4. Graded: dots shrink toward the top right, as if moving.
def graded(c, r):
    t = (c + (ROWS - 1 - r)) / (COLS - 1 + ROWS - 1)
    return 1.12 - 0.62 * t
marks.append(("Graded", dots(graded)))

# 5. Launch: the grid, with cells breaking off the bowl and rising to the top right.
launch = squares()
for i, (dx, dy, s) in enumerate([(9.2, 0.4, 0.8), (10.4, -0.9, 0.62), (11.4, -2.1, 0.46), (12.2, -3.2, 0.32)]):
    x, y = at(dx, dy)
    size = U * s
    launch += f'<rect x="{x:.2f}" y="{y:.2f}" width="{size:.2f}" height="{size:.2f}" fill="{INK}"/>'
marks.append(("Launch", launch))


# 6. Smooth cells: still separate cells, but the bowl's corner cells are quarter discs and the
#    leg's cells lean with it, so the curve and the diagonal read clean.
G = U * 0.16


def quarter(c, r, corner):
    """A quarter disc in the cell, round toward `corner` (tl, tr, br, bl), inset by the gap."""
    x, y = at(c, r)
    sx = 1 if "r" in corner else -1
    sy = -1 if "t" in corner else 1
    # centre: the cell corner opposite the round side, pulled in by half the gap
    ox = (x if sx > 0 else x + U) + sx * G / 2
    oy = (y + U if sy < 0 else y) + sy * G / 2
    rad = U - G
    p1 = (ox, oy + sy * rad)  # straight up or down from the centre
    p2 = (ox + sx * rad, oy)  # straight across
    a1 = math.atan2(p1[1] - oy, p1[0] - ox)
    a2 = math.atan2(p2[1] - oy, p2[0] - ox)
    delta = (a2 - a1 + math.pi) % (2 * math.pi) - math.pi
    sweep = 1 if delta > 0 else 0
    return (
        f'<path d="M{ox:.2f},{oy:.2f} L{p1[0]:.2f},{p1[1]:.2f} '
        f'A{rad:.2f},{rad:.2f} 0 0 {sweep} {p2[0]:.2f},{p2[1]:.2f} Z" fill="{INK}"/>'
    )


round_cells = {(6, 0): "tr", (7, 1): "tr", (8, 2): "tr", (8, 5): "br", (7, 6): "br", (6, 7): "br"}
parts = []
for c, r in CELLS:
    x, y = at(c, r)
    if (c, r) in round_cells:
        parts.append(quarter(c, r, round_cells[(c, r)]))
    elif r >= 8 and c >= 3:
        # leg: each cell leans one cell to the right per row, as the leg does
        lean = U * 0.5
        t, b = y + G / 2, y + U - G / 2
        parts.append(
            f'<polygon points="{x + G / 2 - lean / 2:.2f},{t:.2f} {x + U - G / 2 - lean / 2:.2f},{t:.2f} '
            f'{x + U - G / 2 + lean / 2:.2f},{b:.2f} {x + G / 2 + lean / 2:.2f},{b:.2f}" fill="{INK}"/>'
        )
    else:
        parts.append(f'<rect x="{x + G / 2:.2f}" y="{y + G / 2:.2f}" width="{U - G:.2f}" height="{U - G:.2f}" fill="{INK}"/>')
marks.append(("Smooth cells", "".join(parts)))

# 7. Extruded: each cell is a small block lit from the top left.
d = U * 0.26
ext = []
for c, r in sorted(CELLS, key=lambda t: (t[1], t[0]), reverse=True):
    x, y = at(c, r)
    s = U * 0.74
    ext.append(f'<polygon points="{x + s:.2f},{y:.2f} {x + s + d:.2f},{y + d:.2f} {x + s + d:.2f},{y + s + d:.2f} {x + s:.2f},{y + s:.2f}" fill="#9a9a9a"/>')
    ext.append(f'<polygon points="{x:.2f},{y + s:.2f} {x + s:.2f},{y + s:.2f} {x + s + d:.2f},{y + s + d:.2f} {x + d:.2f},{y + s + d:.2f}" fill="#555"/>')
    ext.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{s:.2f}" height="{s:.2f}" fill="{INK}"/>')
marks.append(("Extruded", "".join(ext)))

# 8. Scanlines: each row's cells joined into one rounded bar.
bars = []
for r, line in enumerate(R_MAP):
    c = 0
    while c < COLS:
        if line[c] == "X":
            start = c
            while c < COLS and line[c] == "X":
                c += 1
            x, y = at(start, r)
            h = U * 0.7
            bars.append(f'<rect x="{x + 1:.2f}" y="{y + (U - h) / 2:.2f}" width="{(c - start) * U - 2:.2f}" height="{h:.2f}" rx="{h / 2:.2f}" fill="{INK}"/>')
        else:
            c += 1
marks.append(("Scanlines", "".join(bars)))

# 9. Lit display: a full field of dots, the R's dots lit.
field = []
for r in range(-1, ROWS + 1):
    for c in range(-1, COLS + 1):
        x, y = at(c, r)
        if (c, r) in ON:
            field.append(f'<circle cx="{x + U / 2:.2f}" cy="{y + U / 2:.2f}" r="{U * 0.42:.2f}" fill="{INK}"/>')
        else:
            field.append(f'<circle cx="{x + U / 2:.2f}" cy="{y + U / 2:.2f}" r="{U * 0.16:.2f}" fill="{LIGHT}"/>')
marks.append(("Lit display", "".join(field)))

cols = 3
GAP = 30
W = cols * CELL + (cols + 1) * GAP
H = 3 * (CELL + 26) + 4 * GAP
out = [
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
    f'<rect width="{W}" height="{H}" fill="{PAPER}"/>',
]
for i, (name, body) in enumerate(marks):
    cx = GAP + (i % cols) * (CELL + GAP)
    cy = GAP + (i // cols) * (CELL + 26 + GAP)
    out.append(f'<g transform="translate({cx} {cy})">{body}</g>')
    out.append(
        f'<text x="{cx + CELL / 2}" y="{cy + CELL + 18}" text-anchor="middle" '
        f'font-family="Helvetica, Arial, sans-serif" font-size="15" fill="#777">{i + 1}. {name}</text>'
    )
out.append("</svg>")
path = Path(__file__).with_name("r-modular.svg")
path.write_text("\n".join(out))
print(path)
