"""Ink-wash cover for "In-Context Weights" (笔墨 series): 画中画 — a Mondrian composition in ink whose
top-right cell has the composition's own proportions and so holds the whole composition again, and again;
only the innermost cell is red. A model in the prompt of a model. The seal is two nested squares. The banner is a
wide version: the same language on a painting 3.8 times as wide as it is tall, nested the same way.

    python docs/in_context_weights_cover.py <cover.webp> <og.jpg>            # 1600x900 cover + 1200x630 share image
    python docs/in_context_weights_cover.py <banner.webp> - banner           # 2400x480 article banner
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BANNER = len(sys.argv) > 3 and sys.argv[3] == 'banner'
W, H = (2400, 480) if BANNER else (1600, 900)
rng = np.random.default_rng(20261130)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
INK = np.array([0.90, 0.92, 0.95], np.float32)      # warm black: blue absorbed slightly more than red
RED = np.array([181, 50, 38], np.float32) / 255
PAPER = np.array([244, 239, 228], np.float32) / 255
ASPECT = 1.6                                         # the composition's width / height; its nested cell keeps it


def blur(a, r):
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255


def paper():
    """The series' paper: vertical fibres, a few long streaks, fine grain and a soft vignette."""
    cols = rng.normal(0, 1, (H // 40 + 2, W // 2)).astype(np.float32)
    fib = np.asarray(Image.fromarray(((cols - cols.min()) / (cols.max() - cols.min()) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255
    fib = blur(fib, 1.6) - 0.5
    streak = np.repeat(rng.normal(0, 1, (1, W)).astype(np.float32), H, 0)
    streak = blur((streak - streak.min()) / (streak.max() - streak.min()), 2.5) - 0.5
    grain = rng.normal(0, 1, (H, W)).astype(np.float32) * 0.012
    shade = 1 - 0.07 * fib - 0.05 * streak - grain
    v = 1 - 0.05 * (((XX - W / 2) / W) ** 2 + ((YY - H / 2) / H) ** 2) * 4
    return np.clip(PAPER[None, None, :] * (shade * v)[..., None], 0, 1)


def field(small, sigma=0.0):
    """Unit-variance noise resized from a coarse grid; streaky when the grid is stretched along one axis."""
    a = rng.normal(0, 1, small).astype(np.float32)
    a = (a - a.min()) / (a.max() - a.min())
    f = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255
    if sigma:
        f = blur(f, sigma)
    return (f - f.mean()) / (f.std() + 1e-6)


FINE = field((H // 5, W // 5), 1.0)          # small raggedness of edges
COARSE = field((H // 40, W // 40))           # slow drift of edges and tone
MOTT = field((H // 6, W // 6), 1.0)          # granulation of the ink
STREAK_H = field((H // 3, W // 80), 1.0)     # bristle tracks of strokes drawn left to right
STREAK_V = field((H // 80, W // 3), 1.0)     # bristle tracks of strokes drawn top to bottom
BREAK_H = field((H // 2, W // 18), 0.6)      # shorter tracks: where a dry brush skips along a horizontal stroke
BREAK_V = field((H // 18, W // 2), 0.6)


def noise1d(n, k):
    x = np.convolve(rng.normal(0, 1, n + 2 * k), np.ones(k) / k, mode='same')[k:n + k]
    return x / (x.std() + 1e-6)


def over(ink, tone, m):
    """Lay ink of the given tone over what is there (washes replace the paper's tone inside their shape)."""
    ink[:] = ink * (1 - m) + np.clip(tone, 0, 1) * m


def darken(ink, tone, m):
    """Add ink on top (strokes over washes darken them)."""
    ink[:] = 1 - (1 - ink) * (1 - np.clip(tone, 0, 1) * m)


def wash(ink, x0, y0, x1, y1, level, sc):
    """A flat wash in one breath: a gently wandering edge, ink settling toward the bottom, a darker rim where it pooled."""
    sd = np.maximum(np.maximum(x0 - XX, XX - x1), np.maximum(y0 - YY, YY - y1)) + sc * (0.25 * FINE + 0.8 * COARSE)
    m = np.clip(0.5 - sd / 1.1, 0, 1)
    g = np.clip((YY - y0) / max(1.0, y1 - y0), 0, 1)
    pool = np.exp(-((sd + 2.4 * sc) / (2.6 * sc)) ** 2) * (sd < 0)
    tone = level * (0.90 + 0.16 * g + 0.05 * MOTT + 0.05 * COARSE) + 0.30 * level * pool
    over(ink, tone, m)


def bar(ink, a, b, c, w, horiz, sc, dry=False, level=0.93):
    """A brushed line from a to b at c (x from a to b at y=c, or y from a to b at x=c): pressed in at a, the ink
    lightening along the stroke, bristle tracks inside, and with `dry` the brush running out into flying white."""
    if horiz:
        along, perp, tracks, skips = XX, YY, STREAK_H, BREAK_H
    else:
        along, perp, tracks, skips = YY, XX, STREAK_V, BREAK_V
    s = np.clip((along - a) / max(1.0, b - a), 0, 1)
    grid = np.linspace(0, 1, 256)
    wob = np.interp(s, grid, noise1d(256, 40)) * 0.7 * sc
    half = w / 2 * (1 + 0.05 * np.interp(s, grid, noise1d(256, 24)) + 0.16 * np.exp(-s / 0.02))
    sd = np.maximum(np.abs(perp - c - wob) - half, np.maximum(a - along, along - b)) + 0.45 * sc * FINE
    m = np.clip(0.5 - sd, 0, 1)
    if dry:
        thr = -2.6 + 3.8 * np.clip((s - 0.74) / 0.26, 0, 1) ** 1.2
        m *= np.clip((0.7 * tracks + 0.6 * skips - thr) * 1.8, 0, 1)
    tone = level * (1.03 - 0.10 * s) * (1 + 0.05 * tracks + 0.03 * MOTT)
    darken(ink, tone, m)


def composition(ink, red, x0, y0, w, depth):
    """The composition at (x0, y0) of width w. Its top-right cell is 0.44 x 0.44 of it, so it has the same
    proportions and holds the composition again; at the third nesting the cell is the red one."""
    h = w / ASPECT
    sc = max(0.35, h / 500)
    if depth == 3:
        sd = np.maximum(np.maximum(x0 - XX, XX - x0 - w), np.maximum(y0 - YY, YY - y0 - h)) + 0.5 * sc * COARSE
        m = np.clip(0.5 - sd / 1.1, 0, 1)
        pool = np.exp(-((sd + 2.0) / 2.4) ** 2) * (sd < 0)
        red[:] = np.maximum(red, m * np.clip(0.86 + 0.08 * pool + 0.03 * MOTT, 0, 1))
        return
    X = lambda f: x0 + f * w
    Y = lambda f: y0 + f * h
    lw = max(1.4, 0.028 * h)
    hw = lw / 2
    gap = hw + max(1.0, 3.0 * sc)            # washes stop short of the lines, leaving a sliver of paper
    wash(ink, X(0), Y(0), X(0.56) - gap, Y(0.20) - gap, 0.13, sc)
    wash(ink, X(0), Y(0.44) + gap, X(0.17) - gap, Y(1), 0.84, sc)
    wash(ink, X(0.56) + gap, Y(0.80) + gap, X(1), Y(1), 0.38, sc)
    big = depth == 0
    bar(ink, Y(0), Y(1), X(0.56), lw, False, sc, dry=big)
    bar(ink, X(0), X(1), Y(0.44), lw, True, sc, dry=big)
    bar(ink, Y(0.44), Y(1), X(0.17), lw, False, sc, dry=big)
    bar(ink, X(0.56), X(1), Y(0.80), lw, True, sc, dry=big)
    bar(ink, X(0), X(0.56), Y(0.20), lw * 0.85, True, sc)
    nw = min(X(1) - (X(0.56) + gap), (Y(0.44) - gap - Y(0)) * ASPECT)
    composition(ink, red, X(1) - nw, Y(0), nw, depth + 1)


# The banner's painting, 3.8 times as wide as it is tall: the cover's language with more columns. Fractions of the
# painting; bars are (orientation, position, from, to, weight, dry end), washes (x0, y0, x1, y1, tone).
WIDE_BARS = [('v', 0.56, 0, 1, 1.0, True), ('h', 0.44, 0, 1, 1.0, True), ('v', 0.17, 0.44, 1, 1.0, True),
             ('h', 0.80, 0.56, 1, 1.0, True), ('h', 0.20, 0, 0.56, 0.85, False), ('v', 0.38, 0.44, 1, 0.9, True),
             ('v', 0.29, 0, 0.20, 0.8, False)]
WIDE_WASHES = [(0, 0, 0.29, 0.20, 0.13), (0, 0.44, 0.17, 1, 0.84), (0.56, 0.80, 1, 1, 0.38),
               (0.38, 0.44, 0.56, 1, 0.16)]


def wide(ink, red, x0, y0, w, h, depth):
    """The banner's painting at (x0, y0), w x h. Its top-right cell is 0.44 x 0.44 of it and holds it again; at the
    third nesting the cell is the red one."""
    if depth == 3:
        sd = np.maximum(np.maximum(x0 - XX, XX - x0 - w), np.maximum(y0 - YY, YY - y0 - h)) + 0.4 * COARSE
        m = np.clip(0.5 - sd / 1.1, 0, 1)
        pool = np.exp(-((sd + 2.0) / 2.4) ** 2) * (sd < 0)
        red[:] = np.maximum(red, m * np.clip(0.86 + 0.08 * pool + 0.03 * MOTT, 0, 1))
        return
    sc = max(0.35, h / 500)
    X = lambda f: x0 + f * w
    Y = lambda f: y0 + f * h
    lw = max(1.4, 0.027 * h)
    gap = lw / 2 + max(1.0, 3.0 * sc)
    side = lambda f, P, lo: P(f) if f in (0, 1) else P(f) + (gap if lo else -gap)
    for fx0, fy0, fx1, fy1, tone in WIDE_WASHES:
        wash(ink, side(fx0, X, True), side(fy0, Y, True), side(fx1, X, False), side(fy1, Y, False), tone, sc)
    for o, pos, a, b, wt, dry in WIDE_BARS:
        P, Q = (X, Y) if o == 'h' else (Y, X)
        bar(ink, P(a), P(b), Q(pos), lw * wt, o == 'h', sc, dry=dry and depth == 0)
    nw = min(X(1) - (X(0.56) + gap), (Y(0.44) - gap - Y(0)) * w / h)
    wide(ink, red, X(1) - nw, Y(0), nw, nw * h / w, depth + 1)


def nested_seal(img, x, y, size):
    """The seal: a square in a square, cut in red (朱文), with the wear of a stone seal at its edges."""
    pad = 6
    lay = Image.new('L', (size + 2 * pad, size + 2 * pad), 0)
    d = ImageDraw.Draw(lay)
    bw = max(3, size // 12)
    d.rectangle([pad, pad, pad + size, pad + size], outline=255, width=bw)
    s2 = round(size * 0.44)
    o = pad + (size - s2) // 2
    d.rectangle([o, o, o + s2, o + s2], outline=255, width=max(3, round(bw * 0.95)))
    a = np.asarray(lay, np.float32) / 255
    r = np.random.default_rng(3)
    wear = np.asarray(Image.fromarray((r.random(a.shape) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1)), np.float32) / 255
    a = a * np.clip((wear - 0.30) * 10, 0, 1)
    a = blur(a, 0.5) * 0.95
    box = (x - pad, y - pad, x - pad + a.shape[1], y - pad + a.shape[0])
    base = np.asarray(img.crop(box), np.float32) / 255
    seal_red = np.array([176, 52, 41], np.float32) / 255
    mix = base * (1 - a[..., None]) + seal_red[None, None, :] * (base / PAPER[None, None, :]).clip(0.8, 1.05) * a[..., None]
    img.paste(Image.fromarray((np.clip(mix, 0, 1) * 255).astype(np.uint8)), box[:2])


def main(out_img, out_jpg):
    img = paper()
    ink = np.zeros((H, W), np.float32)
    red = np.zeros((H, W), np.float32)
    if BANNER:
        wide(ink, red, 410, 46, 1470, 1470 / 3.8, 0)    # ends by x=1880, so the 3:1 phone crop keeps the red cell
        stamp = (2124, 384, 44)
    else:
        composition(ink, red, 380, 200, 800, 0)
        stamp = (1440, 752, 56)
    vert = np.repeat(rng.normal(0, 1, (1, W)).astype(np.float32), H, 0)
    vert = blur((vert - vert.min()) / (vert.max() - vert.min()), 1.5) - 0.5
    ink = np.clip(ink * (1 - 0.022 * MOTT - 0.10 * vert * ink), 0, 1)     # ink takes the paper's fibres
    img = img * (1 - ink[..., None] * INK[None, None, :])
    lum = img / PAPER[None, None, :]
    tgt = RED[None, None, :] * np.clip(lum, 0.6, 1.1)
    img = img * (1 - red[..., None]) + tgt * red[..., None]
    out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    nested_seal(out, *stamp)
    if out_img.endswith('.webp'):
        out.save(out_img, 'WEBP', quality=88, method=6)
    else:
        out.save(out_img)
    if BANNER or out_jpg == '-':
        return
    og = out.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652))
    og.save(out_jpg, 'JPEG', quality=88)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
