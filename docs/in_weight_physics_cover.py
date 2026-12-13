"""Ink-wash cover for "In-Weight Physics" (笔墨 series): 权衡 — the steelyard.

One horizontal stroke is the beam (衡): pressed in wet at the left, then drying along its bristle tracks
until ~180 hairs fray out into flying white (飞白). From the point a quarter of the way along it (the physics
is spliced into Qwen3 a quarter of the way up its layers) a hair-thin thread hangs a weight (权), brushed as
one dot. Behind the weight a pale stroke records its swing, brushed as if moving with it along a real pendulum
(θ'' = -sin θ, RK4 from rest): wide and wet at the turn where the weight was slow, thin and dry where it ran
fast through the bottom. One time step ahead, the predicted position is the only red. The seal is the same
figure cut in red (朱文): a beam, a thread and a weight in a square.

Every mark is a float32 signed-distance field rendered at 2x and box-filtered down, so edges stay
anti-aliased at any zoom; the paper and the ink's take-up of its fibres are the series'.

    python docs/in_weight_physics_cover.py <cover.webp> <og.jpg>     # 1600x900 cover + 1200x630 share image
"""
import math
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

W, H = 1600, 900
S = 2                                                   # supersampling of every ink mark
HS, WS = H * S, W * S
rng = np.random.default_rng(20261212)
PAPER = np.array([244, 239, 228], np.float32) / 255
INK = np.array([0.90, 0.92, 0.95], np.float32)          # warm black: blue absorbed slightly more than red
RED = np.array([181, 50, 38], np.float32) / 255
SEAL_RED = np.array([176, 52, 41], np.float32) / 255

# composition (1x pixels)
P0, P1 = np.array([372.0, 262.0]), np.array([1232.0, 240.0])   # the beam, rising slightly to the right
HW = 25.0                                               # the beam's half-width
S_PIVOT = 0.25                                          # the thread hangs a quarter of the way along
LENGTH = 400.0                                          # thread length
THETA0 = -0.66                                          # the swing starts from rest here (radians, left)
STEP = 0.29                                             # time between frames (units of sqrt(L/g))
NOW = 7                                                 # the weight is drawn at frame 7; frame 8 is red
BOB = 21.0                                              # the weight's radius
DOT = 15.5                                              # the red dot's radius
STAMP = (1440, 752, 56)


def gnoise(sigma, down=1):
    """Unit-variance smoothed noise on the 2x grid; anisotropic when sigma is (y, x); generated `down`x coarser."""
    shp = (HS // down, WS // down)
    sg = tuple(np.atleast_1d(sigma) / down) if np.ndim(sigma) else sigma / down
    a = gaussian_filter(rng.standard_normal(shp).astype(np.float32), sg, mode='wrap')
    if down > 1:
        a = np.asarray(Image.fromarray(a).resize((WS, HS), Image.BICUBIC), np.float32)
    return (a - a.mean()) / (a.std() + 1e-6)


FINE = gnoise(1.2)                  # fibre-scale raggedness of edges (sigma in 2x pixels)
MOTT = gnoise(3.0)                  # granulation inside the ink
MED = gnoise(10.0, 2)
STREAK = gnoise((0.9, 34.0))        # bristle tracks along a horizontal stroke
FIBV = gnoise((14.0, 2.0))          # paper fibres, for the feathered edge of a bloom
FIBH = gnoise((2.0, 14.0))
INKS = np.zeros((HS, WS), np.float32)
REDS = np.zeros((HS, WS), np.float32)


def smooth1d(n, corr):
    corr = max(1.0, float(corr))
    pad = int(4 * corr) + 2
    a = gaussian_filter(rng.standard_normal(n + 2 * pad), corr)[pad:pad + n]
    return a / (a.std() + 1e-9)


def box(x0, y0, x1, y1):
    """Slices into the 2x grid for a 1x box, and its pixel centres in 1x coordinates."""
    i0, i1 = max(0, int(y0 * S)), min(HS, int(math.ceil(y1 * S)))
    j0, j1 = max(0, int(x0 * S)), min(WS, int(math.ceil(x1 * S)))
    yy, xx = np.mgrid[i0:i1, j0:j1].astype(np.float32)
    return (slice(i0, i1), slice(j0, j1)), (xx + 0.5) / S, (yy + 0.5) / S


def cover(sd, soft=1.0):
    """Coverage of the region sd < 0 for one 2x pixel, sd in 1x pixels: an analytic anti-aliased edge."""
    return np.clip(0.5 - sd * S / soft, 0, 1)


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def darken(field, sl, tone, m):
    field[sl] = 1 - (1 - field[sl]) * (1 - np.clip(tone, 0, 1) * np.clip(m, 0, 1))


def bloom(sl, a, sigma, level):
    """Capillary bloom (晕染): ink creeping a few pixels into the paper along its fibres from wherever `a` lies."""
    halo = gaussian_filter(a, sigma * S)
    fib = 0.55 * FIBV[sl] + 0.55 * FIBH[sl] + 0.35 * FINE[sl]
    return level * np.clip(halo * (2.0 + 0.6 * fib) - 0.03, 0, 1) ** 1.2


def brush(sl, s, vv, length, g, hw, dry, clumps, cap=None, corr=(25, 90), life=(0.80, 1.0), hair=(0.26, 0.50),
          s0=0.0, soft=1.2):
    """One brush stroke in its own coordinates: s in [0, 1] along it, vv the signed distance across it (1x px).
    `hw` and `dry` are profiles on the grid `g`. A wet core fills the stroke and narrows as the brush dries,
    uncovering `clumps` clumps of 3-5 hairs that skip together and taper into their gaps and their ends.
    Returns the ink coverage and the core's signed distance (1x px)."""
    w = np.interp(s, g, hw)
    t = vv / w
    d = np.interp(s, g, dry)
    edge = 0.30 * FINE[sl] + 0.35 * MED[sl]
    before = (s0 - s) * length                                     # a round start where the brush was set down
    sd_out = np.where(before > 0, np.hypot(before, vv) - np.interp(s0, g, hw),
                      np.maximum(np.abs(vv) - w, (s - 1) * length)) + edge
    cf = np.clip(1 - 1.3 * d, 0, 1) ** 0.8
    sd_core = np.maximum((np.abs(t) - cf * (1 + (0.05 + 0.35 * d) * STREAK[sl])) * w, sd_out)
    if cap is not None:
        sd_out = smin(cap + edge, sd_out, 8.0)
        sd_core = smin(cap + edge, sd_core, 8.0)
    core = cover(sd_core, soft)
    hairs = np.zeros_like(s)
    for c0 in np.linspace(-0.97, 0.97, clumps) + rng.uniform(-0.01, 0.01, clumps):
        clump = smooth1d(g.size, rng.uniform(*corr))
        ec = abs(c0) ** 1.5
        thr = -2.3 + 3.7 * dry * (0.80 + 0.45 * ec)
        for _ in range(int(rng.integers(3, 6))):
            gi = 0.8 * clump + 0.6 * smooth1d(g.size, rng.uniform(corr[0] / 4, corr[0] / 1.5))
            alive = np.clip((gi - thr) * 2.4 + 0.5, 0, 1)
            alive *= np.clip((rng.uniform(*life) - g) / 0.06, 0, 1) ** 0.8 * (g >= s0)
            h = rng.uniform(*hair) * alive
            sd = np.abs(vv - (c0 + rng.normal(0, 0.009)) * w) - np.interp(s, g, h)
            hairs = 1 - (1 - hairs) * (1 - cover(sd) * np.clip(np.interp(s, g, alive) * 4, 0, 1))
    return np.maximum(core, hairs), sd_core


def beam():
    """The beam (衡): pressed in at the left, swelling, then drying along bristle tracks into a frayed end."""
    d = P1 - P0
    lb = float(np.hypot(*d))
    e = d / lb
    nrm = np.array([-e[1], e[0]])
    sl, X, Y = box(P0[0] - 50, min(P0[1], P1[1]) - 60, P1[0] + 40, max(P0[1], P1[1]) + 60)
    dx, dy = X - P0[0], Y - P0[1]
    u = dx * e[0] + dy * e[1]
    v = dx * nrm[0] + dy * nrm[1]
    s = u / lb
    g = np.linspace(-0.06, 1.06, 1500)
    gc = np.clip(g, 0, 1)
    centre = -4.0 * 4 * gc * (1 - gc) + 0.8 * smooth1d(g.size, 90)
    hw = HW * (1 + 0.07 * np.exp(-((g - 0.10) / 0.08) ** 2) - 0.05 * np.exp(-((g - 0.45) / 0.18) ** 2)) * (1 - 0.08 * gc) \
        * (1 + 0.04 * smooth1d(g.size, 60))
    dry = np.clip((g - 0.16) / 0.84, 0, 1) ** 1.05
    vv = v - np.interp(s, g, centre)
    # head (起笔): a rounded, slightly raised press, blended smoothly into the body
    qu, qv = u - HW * 0.95, v + HW * 0.07
    ang = math.radians(28)
    ru, rv = qu * math.cos(ang) + qv * math.sin(ang), -qu * math.sin(ang) + qv * math.cos(ang)
    a_, b_ = HW * 1.06, HW * 1.12
    phi = np.arctan2(rv / b_, ru / a_)
    cap = (np.sqrt((ru / a_) ** 2 + (rv / b_) ** 2) - 1) * b_ + HW * (0.03 * np.cos(3 * phi + 0.7) + 0.02 * np.cos(5 * phi + 2.1))
    a, sd_core = brush(sl, s, vv, lb, g, hw, dry, 44, cap=cap, corr=(30, 110), life=(0.84, 1.0), s0=HW * 0.9 / lb)
    sc = np.clip(s, 0, 1)
    wet = np.exp(-sc / 0.16)
    inside = np.clip(-sd_core, 0, None)
    tone = (0.93 - 0.08 * sc) * (1 + 0.045 * MOTT[sl] + 0.02 * MED[sl] + 0.05 * STREAK[sl] * np.interp(s, g, dry))
    tone = tone + 0.07 * np.exp(-inside / 2.0) * (0.4 + 0.6 * wet)           # pigment pooled at the wet edge
    tone = tone - 0.16 * wet * (1 - np.exp(-inside / 5.0))                    # paler in the middle of the wettest ink
    darken(INKS, sl, tone, a)
    darken(INKS, sl, 1.0, bloom(sl, a * (0.10 + 0.9 * wet), 4.0, 0.22))
    # the thread is tied on just inside the beam's lower edge, a quarter of the way along
    return P0 + e * (S_PIVOT * lb) + nrm * (float(np.interp(S_PIVOT, g, centre)) + 0.6 * float(np.interp(S_PIVOT, g, hw)))


def swing_stroke(pivot, fine, th_end):
    """The swing, brushed with the weight: the brush lingers and spreads at the turn where the weight was
    slow, then thins and dries into flying white as it speeds through the bottom (speed from the ODE)."""
    th, om = fine[:, 0], np.abs(fine[:, 1])
    keep = th <= th_end + 0.05
    order = np.argsort(th[keep])
    th, om = th[keep][order], om[keep][order]
    speed = om / om.max()
    reach = LENGTH + 40
    sl, X, Y = box(pivot[0] - reach, pivot[1] + LENGTH * math.cos(0.8) - 50, pivot[0] + LENGTH * math.sin(th_end) + 40,
                   pivot[1] + LENGTH + 40)
    dx, dy = X - pivot[0], Y - pivot[1]
    phi = np.arctan2(dx, dy)
    span = th_end - THETA0
    s = (phi - THETA0) / span
    vv = np.hypot(dx, dy) - LENGTH
    g = np.linspace(-0.08, 1.08, 1200)
    sp = np.interp(THETA0 + np.clip(g, 0, 1) * span, th, speed)
    hw = BOB * (0.36 + 0.40 * np.clip(1 - sp, 0, 1) ** 1.3)
    dry = np.clip((sp - 0.35) / 0.55, 0, 1) ** 0.9 * 0.8
    a, _ = brush(sl, s, vv, span * LENGTH, g, hw, dry, 30, corr=(18, 60), life=(0.93, 1.04), hair=(0.26, 0.45),
                 soft=5.0)
    wet = np.interp(s, g, np.clip(1 - sp, 0, 1) ** 1.5)
    tone = (0.115 + 0.085 * wet) * (1 + 0.14 * MOTT[sl] + 0.12 * MED[sl] + 0.08 * STREAK[sl])
    darken(INKS, sl, tone, a)
    darken(INKS, sl, 1.0, bloom(sl, a * (0.2 + 0.8 * wet), 4.0, 0.07))


def swing():
    """RK4 for θ'' = -sin θ from rest at THETA0. Returns the angle at every frame and a fine (θ, ω) table."""
    sub = 400
    h = STEP / sub
    th, om = THETA0, 0.0
    frames, fine = [th], [(th, om)]
    f = lambda a, b: (b, -math.sin(a))
    for k in range((NOW + 1) * sub):
        k1 = f(th, om)
        k2 = f(th + h / 2 * k1[0], om + h / 2 * k1[1])
        k3 = f(th + h / 2 * k2[0], om + h / 2 * k2[1])
        k4 = f(th + h * k3[0], om + h * k3[1])
        th += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
        om += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
        fine.append((th, om))
        if (k + 1) % sub == 0:
            frames.append(th)
    return np.array(frames), np.array(fine)


def thread(p0, p1, hw=0.92, level=0.80):
    """A fine thread brushed in one pull, the width and ink varying a little along it."""
    sl, X, Y = box(min(p0[0], p1[0]) - 8, min(p0[1], p1[1]) - 8, max(p0[0], p1[0]) + 8, max(p0[1], p1[1]) + 8)
    d = p1 - p0
    lt = float(np.hypot(*d))
    tc = np.clip(((X - p0[0]) * d[0] + (Y - p0[1]) * d[1]) / lt ** 2, 0, 1)
    dist = np.hypot(X - (p0[0] + tc * d[0]), Y - (p0[1] + tc * d[1]))
    gg = np.linspace(0, 1, 600)
    width = hw * (1 + 0.12 * smooth1d(600, 30) - 0.10 * gg)
    sd = dist - np.interp(tc, gg, width) + 0.10 * FINE[sl]
    m = cover(sd, 1.1)
    tone = level * (1 + 0.05 * np.interp(tc, gg, smooth1d(600, 60)))
    darken(INKS, sl, tone, m)
    darken(INKS, sl, 1.0, bloom(sl, m, 1.2, 0.06))


def teardrop(X, Y, c, up, r1, r2, h):
    """Signed distance to a teardrop (a circle r1 at c joined to a circle r2 at c + h*up)."""
    dx, dy = X - c[0], Y - c[1]
    py = dx * up[0] + dy * up[1]
    px = np.abs(dx * up[1] - dy * up[0])
    b = (r1 - r2) / h
    a = math.sqrt(1 - b * b)
    k = -b * px + a * py
    return np.where(k < 0, np.hypot(px, py) - r1,
                    np.where(k > a * h, np.hypot(px, py - h) - r2, a * px + b * py - r1)), px, py


def weight(c, pivot):
    """The weight (权): one pressed dot, its tip toward the thread, ink pooled at its rim, a bloom around it."""
    up = (pivot - c) / np.hypot(*(pivot - c))
    sl, X, Y = box(c[0] - BOB * 2.2, c[1] - BOB * 2.6, c[0] + BOB * 2.2, c[1] + BOB * 2.0)
    sd, px, py = teardrop(X, Y, c, up, BOB, BOB * 0.36, BOB * 1.0)
    ang = np.arctan2(py, X - c[0])
    sd = sd + BOB * (0.025 * np.cos(2 * ang + 0.9) + 0.018 * np.cos(3 * ang + 2.6)) + 0.22 * FINE[sl] + 0.30 * MED[sl]
    m = cover(sd, 1.3)
    inside = np.clip(-sd, 0, None)
    settle = np.clip(-py / BOB, 0, 1)                               # ink settles into the heavy end of the dot
    tone = 0.84 * (1 + 0.05 * MOTT[sl]) + 0.10 * np.exp(-inside / 2.2) + 0.05 * settle - 0.06 * (1 - np.exp(-inside / 6.0))
    darken(INKS, sl, tone, m)
    darken(INKS, sl, 1.0, bloom(sl, m, 3.5, 0.16))


def red_dot(c):
    """The prediction: a crisp cinnabar dot, its pigment a little denser at the rim."""
    sl, X, Y = box(c[0] - DOT * 2, c[1] - DOT * 2, c[0] + DOT * 2, c[1] + DOT * 2)
    dx, dy = X - c[0], Y - c[1]
    ang = np.arctan2(dy, dx)
    sd = np.hypot(dx, dy) - DOT * (1 + 0.015 * np.cos(2 * ang + 0.4) + 0.01 * np.cos(3 * ang + 1.9)) + 0.18 * FINE[sl]
    m = cover(sd, 1.0)
    inside = np.clip(-sd, 0, None)
    level = np.clip(0.88 + 0.06 * np.exp(-inside / 1.8) + 0.03 * MOTT[sl], 0, 1)
    REDS[sl] = np.maximum(REDS[sl], m * level)


def seg_sd(u, v, a, b):
    d = np.subtract(b, a)
    t = np.clip(((u - a[0]) * d[0] + (v - a[1]) * d[1]) / (d @ d), 0, 1)
    return np.hypot(u - a[0] - t * d[0], v - a[1] - t * d[1])


def seal(img, x, y, size):
    """The seal (朱文): the cover's figure — beam, thread, weight — cut in red inside a square, with stone wear."""
    k, pad = 8, 6
    n = (size + 2 * pad) * k
    r = np.random.default_rng(5)
    yy, xx = (np.mgrid[0:n, 0:n].astype(np.float32) + 0.5) / k - pad
    u, v = xx / size, yy / size
    q = np.maximum(np.abs(u - 0.5), np.abs(v - 0.5))
    bw = 0.085
    sd = np.abs(q - (0.5 - bw / 2)) - bw / 2
    sd = np.minimum(sd, seg_sd(u, v, (0.19, 0.335), (0.81, 0.315)) - 0.040)
    sd = np.minimum(sd, seg_sd(u, v, (0.345, 0.33), (0.42, 0.62)) - 0.017)
    sd = np.minimum(sd, np.hypot(u - 0.435, v - 0.672) - 0.070)
    wob = gaussian_filter(r.standard_normal((n, n)).astype(np.float32), 1.5 * k)
    sd = sd * size + 0.22 * wob / wob.std()                       # in 1x pixels, edges not quite straight
    a = np.clip(0.5 - sd * k, 0, 1)
    wear = gaussian_filter(r.random((n, n)).astype(np.float32), 0.9 * k)
    wear = (wear - wear.mean()) / wear.std()
    a = a * np.clip((wear + 1.9) * 1.4, 0, 1)                     # small chips where the stone was worn
    a = a.reshape(n // k, k, n // k, k).mean((1, 3)) * 0.95
    bx = (x - pad, y - pad, x - pad + a.shape[1], y - pad + a.shape[0])
    base = np.asarray(img.crop(bx), np.float32) / 255
    mix = base * (1 - a[..., None]) + SEAL_RED * (base / PAPER).clip(0.8, 1.05) * a[..., None]
    img.paste(Image.fromarray((np.clip(mix, 0, 1) * 255).astype(np.uint8)), bx[:2])


def paper():
    """The series' paper: vertical fibres, a few long streaks, fine grain and a soft vignette."""
    cols = rng.normal(0, 1, (H // 40 + 2, W // 2)).astype(np.float32)
    cols = (cols - cols.min()) / (cols.max() - cols.min())
    fib = gaussian_filter(np.asarray(Image.fromarray(cols).resize((W, H), Image.BICUBIC), np.float32), 1.6) - 0.5
    streak = np.repeat(rng.normal(0, 1, (1, W)).astype(np.float32), H, 0)
    streak = gaussian_filter((streak - streak.min()) / (streak.max() - streak.min()), 2.5) - 0.5
    grain = rng.normal(0, 1, (H, W)).astype(np.float32) * 0.012
    shade = 1 - 0.07 * fib - 0.05 * streak - grain
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    vig = 1 - 0.05 * (((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2) * 4
    return np.clip(PAPER * (shade * vig)[..., None], 0, 1)


def main(out_img, out_jpg):
    img = paper()
    pivot = beam()
    frames, fine = swing()
    pos = lambda th: pivot + LENGTH * np.array([math.sin(th), math.cos(th)])
    c = pos(frames[NOW])
    swing_stroke(pivot, fine, frames[NOW] - 0.6 * BOB / LENGTH)       # ends inside the weight
    up = (pivot - c) / np.hypot(*(pivot - c))
    thread(pivot, c + up * BOB * 1.3)
    weight(c, pivot)
    red_dot(pos(frames[NOW + 1]))

    ink = INKS.reshape(H, S, W, S).mean((1, 3))
    red = REDS.reshape(H, S, W, S).mean((1, 3))
    mott = MOTT.reshape(H, S, W, S).mean((1, 3))
    vert = np.repeat(rng.normal(0, 1, (1, W)).astype(np.float32), H, 0)
    vert = gaussian_filter((vert - vert.min()) / (vert.max() - vert.min()), 1.5) - 0.5
    ink = np.clip(ink * (1 - 0.022 * mott - 0.10 * vert * ink), 0, 1)      # ink takes the paper's fibres
    img = img * (1 - ink[..., None] * INK)
    tgt = RED * np.clip(img / PAPER, 0.6, 1.1)
    img = img * (1 - red[..., None]) + tgt * red[..., None]
    out = Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8))
    seal(out, *STAMP)
    if out_img.endswith('.webp'):
        out.save(out_img, 'WEBP', quality=88, method=6)
    else:
        out.save(out_img)
    if out_jpg != '-':
        og = out.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652))
        og.save(out_jpg, 'JPEG', quality=88)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
