"""Ink-wash cover for "Open Weights Stay Finetunable" (笔墨 series): 透 — layered
vertical ink veils pierced cleanly by one horizontal cut stroke emerging to a red
readout dot; a red seal with 透. 1600x900 WebP + 2400x480 banner + 1200x630 JPEG."""
import math
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BANNER = len(sys.argv) > 4 and sys.argv[4] == 'banner'
W, H = (2400, 480) if BANNER else (1600, 900)
FONT = sys.argv[3] if len(sys.argv) > 3 else '/usr/share/fonts/google-droid-sans-fonts/DroidSansFallbackFull.ttf'
rng = np.random.default_rng(20261217)


def blur(a, r):
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255


def paper():
    base = np.array([244, 239, 228], np.float32) / 255
    cols = rng.normal(0, 1, (H // 40 + 2, W // 2)).astype(np.float32)
    fib = np.asarray(
        Image.fromarray(((cols - cols.min()) / (cols.max() - cols.min()) * 255).astype(np.uint8))
        .resize((W, H), Image.BICUBIC),
        np.float32,
    ) / 255
    fib = blur(fib, 1.6) - 0.5
    streak = np.repeat(rng.normal(0, 1, (1, W)).astype(np.float32), H, 0)
    streak = blur((streak - streak.min()) / (streak.max() - streak.min()), 2.5) - 0.5
    grain = rng.normal(0, 1, (H, W)).astype(np.float32) * 0.012
    shade = 1 - 0.07 * fib - 0.05 * streak - grain
    yy, xx = np.mgrid[0:H, 0:W]
    v = 1 - 0.05 * (((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2) * 4
    return np.clip(base[None, None, :] * (shade * v)[..., None], 0, 1)


def bezier(p, n):
    t = np.linspace(0, 1, n)[:, None]
    p = np.asarray(p, np.float32)
    return ((1 - t) ** 3) * p[0] + 3 * ((1 - t) ** 2) * t * p[1] + 3 * (1 - t) * t ** 2 * p[2] + t ** 3 * p[3]


def smooth_noise(n, scale):
    k = max(3, int(scale))
    x = rng.random(n + 2 * k)
    return np.convolve(x, np.ones(k) / k, mode="same")[k:n + k] * 2 - 1


def stroke(ink, pts, width, darkness, dry=0.55, bristles=90, head=0.9, wet=0.65):
    layer = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(layer)
    n = len(pts)
    tang = np.gradient(pts, axis=0)
    tang /= np.linalg.norm(tang, axis=1, keepdims=True) + 1e-9
    norm = np.stack([-tang[:, 1], tang[:, 0]], 1)
    s = np.linspace(0, 1, n)
    prof = np.clip(np.minimum(0.45 + 0.55 * np.minimum(s / 0.06, 1) ** 0.6, (1 - s) / 0.25), 0.06, 1) ** 0.7
    wobble = smooth_noise(n, n / 6) * width * 0.04
    centre = pts + norm * wobble[:, None]
    m = int(n * wet)
    core = 0.60
    rough_l = 1 + 0.07 * smooth_noise(m, 7)
    rough_r = 1 + 0.07 * smooth_noise(m, 7)
    left = centre[:m] + norm[:m] * (prof[:m] * rough_l * width * core / 2)[:, None]
    right = centre[:m] - norm[:m] * (prof[:m] * rough_r * width * core / 2)[:, None]
    d.polygon([tuple(p) for p in np.vstack([left, right[::-1]])], fill=235)
    for b in range(bristles):
        off = (b + rng.random()) / bristles * 2 - 1
        edge = abs(off)
        life = 1 - dry * (0.15 + 0.85 * edge ** 1.3) * rng.uniform(0.35, 1.0)
        gap = smooth_noise(n, rng.uniform(6, 22))
        thresh = -1 + 1.6 * np.clip((s - life * 0.55) / max(1e-3, 1 - life * 0.55), 0, 1) ** 1.5 + 0.5 * edge * dry
        alive = (s < life) & (gap > thresh)
        lw = max(2, int(width / bristles * rng.uniform(1.6, 3.0)))
        val = int(255 * (0.75 + 0.25 * (1 - edge)))
        for i in range(n - 1):
            if alive[i]:
                o = off * prof[i] * width / 2
                d.line([tuple(centre[i] + norm[i] * o), tuple(centre[i + 1] + norm[i + 1] * o)], fill=val, width=lw)
    ang = math.atan2(tang[0][1], tang[0][0]) + math.radians(36)
    cx, cy = centre[0] + tang[0] * width * 0.34
    th = np.linspace(0, 2 * np.pi, 72, endpoint=False)
    rad = 1 + 0.06 * np.cos(3 * th + rng.uniform(0, 6)) + 0.04 * rng.normal(0, 1, th.size)
    rx, ry = width * 0.48 * head, width * 0.42 * head
    ex, ey = rx * rad * np.cos(th), ry * rad * np.sin(th)
    poly = [(cx + x * math.cos(ang) - y * math.sin(ang), cy + x * math.sin(ang) + y * math.cos(ang)) for x, y in zip(ex, ey)]
    d.polygon(poly, fill=235)
    m_arr = np.asarray(layer, np.float32) / 255
    m_arr = 0.88 * blur(m_arr, 0.9) + 0.12 * blur(m_arr, 3.0)
    ink[:] = 1 - (1 - ink) * (1 - darkness * np.clip(m_arr * 1.08, 0, 1))


def seal(img, x, y, size, glyph="透"):
    d = ImageDraw.Draw(img)
    red = (176, 52, 41)
    d.rectangle([x, y, x + size, y + size], outline=red, width=max(3, size // 13))
    f = ImageFont.truetype(FONT, int(size * 0.70))
    l, t, r, bb = d.textbbox((0, 0), glyph, font=f)
    d.text((x + (size - (r - l)) / 2 - l, y + (size - (bb - t)) / 2 - t), glyph, font=f, fill=red)


def main(out_webp, out_jpg):
    img = paper()
    ink = np.zeros((H, W), np.float32)
    if BANNER:
        veils = [
            ([(820, 55), (812, 180), (826, 305), (816, 425)], 115, 0.22),
            ([(1030, 48), (1040, 175), (1022, 310), (1034, 432)], 125, 0.36),
            ([(1260, 44), (1252, 180), (1266, 315), (1256, 438)], 135, 0.58),
        ]
        for pts, w, dark in veils:
            stroke(ink, bezier(pts, 320), w, dark, dry=0.75, bristles=110, head=0.7, wet=0.55)
        cut = bezier([(640, 265), (980, 248), (1320, 232), (1680, 212)], 540)
        stroke(ink, cut, 42, 0.95, dry=0.45, bristles=100, head=0.75, wet=0.72)
    else:
        veils = [
            ([(370, 120), (360, 350), (376, 580), (366, 780)], 155, 0.22),
            ([(635, 105), (648, 340), (628, 585), (642, 795)], 165, 0.36),
            ([(910, 95), (900, 345), (918, 590), (906, 805)], 175, 0.60),
        ]
        for pts, w, dark in veils:
            stroke(ink, bezier(pts, 420), w, dark, dry=0.75, bristles=120, head=0.7, wet=0.55)
        cut = bezier([(180, 495), (560, 468), (940, 438), (1310, 404)], 640)
        stroke(ink, cut, 56, 0.96, dry=0.42, bristles=115, head=0.75, wet=0.72)

    mott = blur(rng.random((H, W)).astype(np.float32), 3.5)
    mott = (mott - mott.mean()) / (mott.std() + 1e-6)
    vert = np.repeat(rng.normal(0, 1, (1, W)).astype(np.float32), H, 0)
    vert = blur((vert - vert.min()) / (vert.max() - vert.min()), 1.5) - 0.5
    ink = np.clip(ink * (1 - 0.022 * mott - 0.10 * vert * ink), 0, 1)
    img = img * (1 - ink[..., None] * np.array([0.90, 0.92, 0.95])[None, None, :])
    out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    d = ImageDraw.Draw(out)
    cx, cy, r = (1742, 208, 16) if BANNER else (1378, 398, 20)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(181, 50, 38))
    seal(out, *((2214, 372, 50) if BANNER else (1440, 752, 56)))
    out.save(out_webp, "WEBP", quality=88, method=6)
    if BANNER:
        return
    og = out.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652))
    og.save(out_jpg, "JPEG", quality=88)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
