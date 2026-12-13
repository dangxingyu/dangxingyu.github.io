"""Ink-wash cover for "In-Weight Physics" (笔墨 series), concept A: 出格 — out of the grid.

On the left, Malevich's black square made of weights: 4 x 4 cells of deep ink, a sliver of paper between
them, the top-right cell gone. That cell has been thrown. It leaves the square's plane face-on, a flat
square, and tumbles toward the viewer along a real ballistic arc, showing more of its depth each frame.
The frames are equal time steps, so they crowd at the apex and spread as the cube falls. A cube's inertia
is isotropic, so in free flight it spins about one fixed axis at a constant rate, and every frame turns by
the same 28 degrees. Faces are graded by the light; frame by frame the brush runs out of ink, through the
five shades (焦 浓 重 淡 清), and the next frame, the one the weights predict, is the only red.
The seal is the same cube cut in red (朱文): an isometric cube in a square.

Every mark is a float32 signed-distance field rendered at 2x and box-filtered down; the paper and the
ink's take-up of its fibres are the series'.

    python docs/cover_opt_a.py <cover.png> <cover.webp> <og.jpg>
"""
import math
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

W, H = 1600, 900
S = 2
WS, HS = W * S, H * S
rng = np.random.default_rng(20261213)
PAPER = np.array([244, 239, 228], np.float32) / 255
INK = np.array([0.90, 0.92, 0.95], np.float32)
RED = np.array([181, 50, 38], np.float32) / 255
SEAL_RED = np.array([176, 52, 41], np.float32) / 255

# hi-res sample centres, in final-pixel units
YY, XX = np.mgrid[0:HS, 0:WS].astype(np.float32)
XX = (XX + 0.5) / S
YY = (YY + 0.5) / S


def resize_f(a, shape):
    return np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((shape[1], shape[0]), Image.BICUBIC), np.float32)


def field(small, sigma=0.0, shape=(HS, WS)):
    a = rng.normal(0, 1, small).astype(np.float32)
    f = resize_f(a, shape)
    if sigma:
        f = gaussian_filter(f, sigma)
    return (f - f.mean()) / (f.std() + 1e-6)


def paper():
    """The series' paper: vertical fibres, a few long streaks, fine grain and a soft vignette (at 1x)."""
    r = np.random.default_rng(20261130)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cols = r.normal(0, 1, (H // 40 + 2, W // 2)).astype(np.float32)
    fib = resize_f((cols - cols.min()) / (cols.max() - cols.min()), (H, W))
    fib = gaussian_filter(fib, 1.6) - 0.5
    streak = np.repeat(r.normal(0, 1, (1, W)).astype(np.float32), H, 0)
    streak = gaussian_filter((streak - streak.min()) / (streak.max() - streak.min()), 2.5) - 0.5
    grain = r.normal(0, 1, (H, W)).astype(np.float32) * 0.012
    shade = 1 - 0.07 * fib - 0.05 * streak - grain
    v = 1 - 0.05 * (((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2) * 4
    return np.clip(PAPER[None, None, :] * (shade * v)[..., None], 0, 1)


FINE = field((HS // 10, WS // 10), 1.0)        # ~5 px raggedness of edges
COARSE = field((HS // 80, WS // 80))           # slow drift of edges and tone
MOTT = field((HS // 12, WS // 12), 1.0)        # granulation
BLOT = field((HS // 36, WS // 36), 2.0)        # broken ink: wetter ink pushing into the drying wash
FIBRE = field((HS // 3, WS // 3), 0.7)         # feathering into the paper's fibres
BLOOM = field((HS // 90, WS // 90), 2.0)       # larger pools of wetter ink (破墨), with a tide-line at their edge


def region(x0, y0, x1, y1, pad=10):
    j0 = max(0, int((x0 - pad) * S)); j1 = min(WS, int(math.ceil((x1 + pad) * S)))
    i0 = max(0, int((y0 - pad) * S)); i1 = min(HS, int(math.ceil((y1 + pad) * S)))
    return np.s_[i0:i1, j0:j1]


def poly_sd(P, X, Y):
    """Signed distance (px, + outside) to a convex polygon; exact inside and along edges."""
    c = P.mean(0)
    sd = np.full(X.shape, -1e9, np.float32)
    for k in range(len(P)):
        a, b = P[k], P[(k + 1) % len(P)]
        e = b - a
        n = np.array([e[1], -e[0]]) / (np.hypot(*e) + 1e-9)
        if (c - a) @ n > 0:
            n = -n
        sd = np.maximum(sd, (X - a[0]) * n[0] + (Y - a[1]) * n[1])
    return sd


def darken(dst, tone, m):
    dst[:] = 1 - (1 - dst) * (1 - np.clip(tone, 0, 1) * m)


TEX = gaussian_filter(rng.normal(0, 1, (384, 4096)).astype(np.float32), (1.6, 30), mode='wrap')
TEX /= TEX.std()                                        # bristle tracks: long along the stroke, thin across it


def tracks(u, v, along=1.0, across=1.25):
    return map_coordinates(TEX, [(v * across) % 384, (u * along) % 4096], order=1, mode='wrap')


def facet(layer, P, level, ang, sc=1.0, gap=1.1, wet=0.0, rim=0.22, blot=0.06, grain=0.025, fade=0.10,
          bloom=0.10, rag=0.15):
    """One face, laid in with a flat brush in the direction `ang` (斧劈): a wandering edge stopped `gap` short
    of the outline, faint bristle tracks along the stroke and the ink thinning along it, pools of wetter ink
    with a tide-line at their edge (破墨), a darker rim where the wash pooled, and with `wet` a feathered bleed."""
    x0, y0 = P.min(0); x1, y1 = P.max(0)
    sl = region(x0, y0, x1, y1, 10 + 14 * wet)
    X, Y = XX[sl], YY[sl]
    sd = poly_sd(P, X, Y) + gap + sc * (rag * FINE[sl] + 0.45 * COARSE[sl])
    m = np.clip(0.5 - sd * S, 0, 1)
    d = np.array([math.cos(ang), math.sin(ang)])
    u = X * d[0] + Y * d[1]
    v = -X * d[1] + Y * d[0]
    us = P @ d
    s = np.clip((u - us.min()) / max(1.0, us.max() - us.min()), 0, 1)
    tr = tracks(u, v)
    g = np.clip((Y - y0) / max(1.0, y1 - y0), 0, 1)
    pool = np.exp(-((sd + 1.8 * sc) / (2.0 * sc)) ** 2) * (sd < 0)
    b = BLOOM[sl] + 0.25 * BLOT[sl]
    tide = np.exp(-((b - 0.55) / 0.10) ** 2)
    tone = level * (0.90 + 0.10 * g + 0.035 * MOTT[sl] + blot * BLOT[sl] + grain * tr
                    + bloom * np.tanh(1.4 * b) + 0.6 * bloom * tide) * (1 + fade / 2 - fade * s)
    tone = tone + rim * level * pool
    if wet > 0:
        out = np.maximum(sd, 0)
        feather = np.clip(0.55 + 0.45 * FIBRE[sl], 0, 1) * np.exp(-out / (2.0 + 6 * wet))
        darken(layer[sl], 0.30 * level * wet * feather * (sd > 0), 1.0)
    darken(layer[sl], tone, m)


# ---------------------------------------------------------------- the throw

def rot(axis, ang):
    a = np.asarray(axis, float); a /= np.linalg.norm(a)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + math.sin(ang) * K + (1 - math.cos(ang)) * K @ K


CAM = 2600.0                                            # camera distance (px) in front of the matrix's plane
CORNERS = np.array([[i, j, k] for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], float)
FACES = [  # (axis, sign, corner indices in cyclic order)
    (0, -1, [0, 1, 3, 2]), (0, 1, [4, 5, 7, 6]),
    (1, -1, [0, 1, 5, 4]), (1, 1, [2, 3, 7, 6]),
    (2, -1, [0, 2, 6, 4]), (2, 1, [1, 3, 7, 5]),
]
LIGHT = np.array([-0.45, 0.70, 0.55]); LIGHT /= np.linalg.norm(LIGHT)


def project(Pw):
    """World (x right, y up, z toward the viewer; origin at the screen centre) to screen px."""
    s = CAM / (CAM - Pw[..., 2])
    return np.stack([W / 2 + Pw[..., 0] * s, H / 2 - Pw[..., 1] * s], -1)


def cube_faces(centre, R, edge):
    """Visible faces of a cube: (screen polygon, lambert) for each, farthest first."""
    Vw = centre + (CORNERS * edge / 2) @ R.T
    out = []
    for ax, sg, idx in FACES:
        n = R[:, ax] * sg
        fc = Vw[idx].mean(0)
        if (fc - np.array([0, 0, CAM])) @ n >= 0:
            continue
        out.append((project(Vw[idx]), float(n @ LIGHT), fc[2]))
    out.sort(key=lambda f: f[2])
    return [(p, lam) for p, lam, _ in out]


def face_tone(lam):
    """Light to ink: the lit face a pale wash, the face turned away nearly full ink."""
    return 0.22 + 0.78 * np.clip((1 - lam) / 0.85, 0, 1) ** 0.85


# ---------------------------------------------------------------- the seal

def cube_seal(img, x, y, size):
    """朱文 seal: a square border and an isometric cube (hexagon and its three inner edges), cut in red,
    with the chips of a stone seal at its edges. Rendered at 4x and box-filtered."""
    k = 4
    pad = 6
    n = (size + 2 * pad) * k
    yy, xx = (np.mgrid[0:n, 0:n].astype(np.float32) + 0.5) / k - pad
    bw = size / 13.0
    half = size / 2
    cx = cy = half
    border = np.abs(np.maximum(np.abs(xx - cx), np.abs(yy - cy)) - (half - bw / 2)) - bw / 2
    r = size * 0.30
    lw = bw * 0.78
    ang = [math.pi / 6 + i * math.pi / 3 for i in range(6)]
    hexv = [(cx + r * math.cos(a), cy + r * math.sin(a)) for a in ang]
    segs = [(hexv[i], hexv[(i + 1) % 6]) for i in range(6)]
    segs += [((cx, cy), hexv[i]) for i in (1, 3, 5)]   # the three edges meeting at the near corner

    def seg_d(p, q):
        px, py = p; qx, qy = q
        ex, ey = qx - px, qy - py
        t = np.clip(((xx - px) * ex + (yy - py) * ey) / (ex * ex + ey * ey), 0, 1)
        return np.hypot(xx - px - t * ex, yy - py - t * ey)

    dl = np.min([seg_d(p, q) for p, q in segs], 0) - lw / 2
    sd = np.minimum(border, dl)
    wr = np.random.default_rng(7)
    chips = gaussian_filter(wr.normal(0, 1, (n, n)).astype(np.float32), 0.9 * k)
    chips /= chips.std()
    sd = sd + 0.9 * np.clip(chips - 1.7, 0, None) + 0.05 * chips    # straight cut edges, a few bites of wear
    a = np.clip(0.5 - sd * k, 0, 1)
    speck = gaussian_filter(wr.random((n, n)).astype(np.float32), 0.9 * k)
    a *= np.clip((speck - 0.36) * 14, 0, 1) * 0.10 + 0.90          # the paste is not quite even
    a = a.reshape(size + 2 * pad, k, size + 2 * pad, k).mean((1, 3)) * 0.95
    x0, y0 = x - pad, y - pad
    base = img[y0:y0 + a.shape[0], x0:x0 + a.shape[1]]
    lum = (base / PAPER[None, None, :]).clip(0.8, 1.05)
    img[y0:y0 + a.shape[0], x0:x0 + a.shape[1]] = base * (1 - a[..., None]) + SEAL_RED * lum * a[..., None]


# ---------------------------------------------------------------- composition

def main(out_png, out_webp, out_jpg):
    ink = np.zeros((HS, WS), np.float32)
    red = np.zeros((HS, WS), np.float32)
    redink = np.zeros((HS, WS), np.float32)

    # The black square, made of weights: 4 x 4 cells of deep ink, each laid in with one flat stroke, their
    # values drawn like trained weights; between them a sliver of paper. Its top-right cell is gone.
    cell, gut, n = 72, 4, 4
    mx0, my0 = 190, 332
    slot = (0, 3)
    wr = np.random.default_rng(5)
    vals = np.clip(0.84 + 0.07 * wr.normal(0, 1, (n, n)), 0.66, 0.97)
    for i in range(n):
        for j in range(n):
            if (i, j) == slot:
                continue
            x0 = mx0 + j * (cell + gut); y0 = my0 + i * (cell + gut)
            P = np.array([[x0, y0], [x0 + cell, y0], [x0 + cell, y0 + cell], [x0, y0 + cell]], float)
            facet(ink, P, vals[i, j], 0.0, gap=0.0, sc=0.6, wet=0.2, rim=0.10, blot=0.05, grain=0.02, fade=0.06,
                  bloom=0.07, rag=0.10)

    # The throw. It leaves the slot face-on (front face in the square's plane) and flies toward the viewer;
    # solved from where it should be seen: apex at frame TA at screen height AY, the red frame at x = EX.
    sx = mx0 + slot[1] * (cell + gut) + cell / 2
    sy = my0 + slot[0] * (cell + gut) + cell / 2
    N, TA, AY, EX = 6, 2.35, 182.0, 1195.0
    VZ = CAM * (1 - 1 / 1.22) / N                       # the red frame is drawn 1.22x the cells' size
    sz = lambda t: CAM / (CAM - (-cell / 2 + VZ * t))
    X0, Y0 = (sx - W / 2) / sz(0), (H / 2 - sy) / sz(0)
    YA = (H / 2 - AY) / sz(TA)
    G = 2 * (YA - Y0) / TA ** 2
    VX = ((EX - W / 2) / sz(N) - X0) / N
    centre = lambda t: np.array([X0 + VX * t, YA - 0.5 * G * (t - TA) ** 2, -cell / 2 + VZ * t])
    axis = (0.25, 0.90, 0.35)                           # isotropic inertia: a fixed spin axis, a constant rate
    dth = math.radians(28)
    level = [0.96, 0.74, 0.55, 0.39, 0.26]              # 焦 浓 重 淡 清: the brush running out of ink
    wet = [0.40, 0.22, 0.10, 0.0, 0.0]                  # the first frames still wet enough to feather
    for f in range(1, N + 1):
        R = rot(axis, dth * f)
        for P, lam in cube_faces(centre(float(f)), R, cell):
            ang = math.atan2(*(P[1] - P[0])[::-1])
            lt = face_tone(lam)
            if f < N:
                facet(ink, P, level[f - 1] * lt, ang, wet=wet[f - 1])
            else:
                facet(red, P, 0.56 + 0.42 * lt, ang, rim=0.10, blot=0.03, grain=0.02, fade=0.05, bloom=0.03)
                facet(redink, P, 0.22 * lt ** 2, ang, rim=0.0, blot=0.0, grain=0.0, fade=0.0, bloom=0.0)
    def down(a):
        return a.reshape(H, S, W, S).mean((1, 3))

    ink, red, redink = down(ink), down(red), down(redink)
    img = paper()
    vert = np.repeat(rng.normal(0, 1, (1, W)).astype(np.float32), H, 0)
    vert = gaussian_filter((vert - vert.min()) / (vert.max() - vert.min()), 1.5) - 0.5
    mott1 = down(MOTT)
    ink = np.clip(ink * (1 - 0.022 * mott1 - 0.10 * vert * ink), 0, 1)
    img = img * (1 - ink[..., None] * INK[None, None, :])
    lum = img / PAPER[None, None, :]
    tgt = RED[None, None, :] * np.clip(lum, 0.6, 1.1)
    img = img * (1 - red[..., None]) + tgt * red[..., None]
    img = img * (1 - redink[..., None] * INK[None, None, :])
    cube_seal(img, 1440, 752, 56)
    out = Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8))
    out.save(out_png)
    out.save(out_webp, 'WEBP', quality=90, method=6)
    og = out.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652))
    og.save(out_jpg, 'JPEG', quality=90)


if __name__ == '__main__':
    main(*sys.argv[1:4])
