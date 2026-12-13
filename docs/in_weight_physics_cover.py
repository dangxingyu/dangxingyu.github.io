"""Ink-wash cover for "In-Weight Physics" (笔墨 series): 权衡 — a steelyard beam (衡) brushed across
the frame in 28 bristle tracks, pressed in on the left and breaking into flying white (飞白) on the
right; a fine wet thread hangs from track 7 (layer 7 of 28 in Qwen3-0.6B) to a swinging counterweight
bob (权). Pale ghost washes mark positions integrated from a real nonlinear pendulum, bunching near the
turning point; only the next predicted position is cinnabar red. The stone seal is 权 (朱文).

    python docs/in_weight_physics_cover.py <cover.webp> <og.jpg> [font.ttf]
    python docs/in_weight_physics_cover.py <banner.webp> - [font.ttf] banner
"""
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BANNER = len(sys.argv) > 4 and sys.argv[4] == "banner"
W, H = (2400, 480) if BANNER else (1600, 900)
DEFAULT_FONT = "/usr/share/fonts/google-droid-sans-fonts/DroidSansFallbackFull.ttf"
FONT = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != "-" else DEFAULT_FONT

rng = np.random.default_rng(20261213)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
PAPER = np.array([244, 239, 228], np.float32) / 255.0
INK_RGB = np.array([0.90, 0.92, 0.95], np.float32)
RED_RGB = np.array([181, 50, 38], np.float32) / 255.0


def blur(a, r):
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255.0


def field(small, sigma=0.0):
    a = rng.normal(0, 1, small).astype(np.float32)
    a = (a - a.min()) / (a.max() - a.min() + 1e-6)
    f = np.asarray(
        Image.fromarray((a * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC),
        dtype=np.float32,
    ) / 255.0
    if sigma:
        f = blur(f, sigma)
    return (f - f.mean()) / (f.std() + 1e-6)


FINE = field((max(8, H // 5), max(8, W // 5)), 1.0)
COARSE = field((max(6, H // 38), max(6, W // 38)), 0.0)
MOTT = field((max(8, H // 6), max(8, W // 6)), 1.0)


def paper():
    cols = rng.normal(0, 1, (H // 40 + 2, W // 2)).astype(np.float32)
    fib = (
        np.asarray(
            Image.fromarray(
                ((cols - cols.min()) / (cols.max() - cols.min()) * 255).astype(np.uint8)
            ).resize((W, H), Image.BICUBIC),
            dtype=np.float32,
        )
        / 255.0
    )
    fib = blur(fib, 1.6) - 0.5
    streak = np.repeat(rng.normal(0, 1, (1, W)).astype(np.float32), H, 0)
    streak = blur((streak - streak.min()) / (streak.max() - streak.min()), 2.5) - 0.5
    grain = rng.normal(0, 1, (H, W)).astype(np.float32) * 0.012
    shade = 1.0 - 0.07 * fib - 0.05 * streak - grain
    v = 1.0 - 0.05 * (((XX - W / 2) / W) ** 2 + ((YY - H / 2) / H) ** 2) * 4.0
    return np.clip(PAPER[None, None, :] * (shade * v)[..., None], 0.0, 1.0)


def bezier(p, n):
    t = np.linspace(0.0, 1.0, n)[:, None]
    p = np.asarray(p, np.float32)
    return (
        ((1 - t) ** 3) * p[0]
        + 3 * ((1 - t) ** 2) * t * p[1]
        + 3 * (1 - t) * (t ** 2) * p[2]
        + (t ** 3) * p[3]
    )


def smooth_noise(n, scale):
    k = max(3, int(scale))
    x = rng.random(n + 2 * k)
    return np.convolve(x, np.ones(k) / k, mode="same")[k : n + k] * 2.0 - 1.0


def darken(ink, tone, m):
    ink[:] = 1.0 - (1.0 - ink) * (1.0 - np.clip(tone, 0.0, 1.0) * np.clip(m, 0.0, 1.0))


def beam_stroke(ink, pts, width, darkness=0.95, bristles=28):
    """Long steelyard beam stroke drawn with exactly `bristles` (28) bristle tracks:
    pressed in at left (起笔), wet body across the middle, running into flying white (飞白) at right.
    Returns the exact anchor point on track 7 (index 6 of 28) at fractional position s_anchor."""
    layer = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(layer)
    n = len(pts)
    tang = np.gradient(pts, axis=0)
    tang /= np.linalg.norm(tang, axis=1, keepdims=True) + 1e-9
    norm = np.stack([-tang[:, 1], tang[:, 0]], axis=1)
    s = np.linspace(0.0, 1.0, n)

    # Profile: strong entry swell, steady graceful taper toward flying-white tail
    prof = (
        np.clip(
            np.minimum(0.55 + 0.45 * np.minimum(s / 0.04, 1.0) ** 0.55, (1.0 - s) / 0.22),
            0.08,
            1.0,
        )
        ** 0.65
    )
    wobble = smooth_noise(n, n / 7) * width * 0.032
    centre = pts + norm * wobble[:, None]

    # Wet body on the first 48% of the stroke
    m_wet = int(n * 0.52)
    core = 0.56
    rough_l = 1.0 + 0.06 * smooth_noise(m_wet, 9)
    rough_r = 1.0 + 0.06 * smooth_noise(m_wet, 9)
    left = centre[:m_wet] + norm[:m_wet] * (prof[:m_wet] * rough_l * width * core / 2.0)[:, None]
    right = centre[:m_wet] - norm[:m_wet] * (prof[:m_wet] * rough_r * width * core / 2.0)[:, None]
    d.polygon([tuple(p) for p in np.vstack([left, right[::-1]])], fill=215)

    # Exactly 28 bristle tracks (matching Qwen3-0.6B's 28 layers!)
    track7_curve = None
    for b in range(bristles):
        # Ordered top-to-bottom across the beam width with subtle organic jitter
        off = -1.0 + 2.0 * (b + 0.35 + 0.30 * rng.random()) / bristles
        edge = abs(off)
        # Dry brush flying white develops strongly in the last 40%
        life = 1.0 - 0.92 * (0.12 + 0.88 * (edge ** 1.25)) * rng.uniform(0.32, 0.98)
        gap = smooth_noise(n, rng.uniform(7, 24))
        thresh = -1.05 + 1.85 * np.clip((s - life * 0.48) / max(1e-3, 1.0 - life * 0.48), 0, 1) ** 1.35 + 0.48 * edge
        alive = (s < life) & (gap > thresh)
        lw = max(2, int(width / bristles * rng.uniform(1.45, 2.35)))
        val = int(255 * (0.72 + 0.28 * (1.0 - edge)))
        curve = centre + norm * (off * prof * width * 0.5)[:, None]
        if b == 6:  # 7th track (1-indexed) = layer 7 of 28
            track7_curve = curve
        for i in range(n - 1):
            if alive[i]:
                d.line([tuple(curve[i]), tuple(curve[i + 1])], fill=val, width=lw)

    # Pressed entry head (起笔)
    ang = math.atan2(tang[0][1], tang[0][0]) + math.radians(34)
    cx, cy = centre[0] + tang[0] * width * 0.32
    th = np.linspace(0, 2 * np.pi, 72, endpoint=False)
    rad = 1.0 + 0.055 * np.cos(3 * th + 1.2) + 0.035 * rng.normal(0, 1, th.size)
    rx, ry = width * 0.46, width * 0.38
    ex, ey = rx * rad * np.cos(th), ry * rad * np.sin(th)
    poly = [
        (cx + x * math.cos(ang) - y * math.sin(ang), cy + x * math.sin(ang) + y * math.cos(ang))
        for x, y in zip(ex, ey)
    ]
    d.polygon(poly, fill=240)

    # Subtle fulcrum nick / binding knot at the suspension point on track 7
    m = np.asarray(layer, np.float32) / 255.0
    m = 0.87 * blur(m, 0.85) + 0.13 * blur(m, 2.8)
    darken(ink, darkness, np.clip(m * 1.12, 0.0, 1.0))
    return track7_curve, centre, norm


def draw_thread(ink, p0, p1, width=2.4, darkness=0.72):
    """A fine wet ink thread hanging from beam track 7 to the pendulum bob."""
    layer = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(layer)
    n = 180
    t = np.linspace(0.0, 1.0, n)
    pts = (1.0 - t)[:, None] * np.asarray(p0, np.float32) + t[:, None] * np.asarray(p1, np.float32)
    # Very gentle capillary wobble
    tang = pts[-1] - pts[0]
    tang /= np.linalg.norm(tang) + 1e-9
    norm = np.array([-tang[1], tang[0]], np.float32)
    wob = smooth_noise(n, 28) * 1.1 * np.sin(np.pi * t)
    pts = pts + norm[None, :] * wob[:, None]
    for i in range(n - 1):
        val = int(255 * (0.85 - 0.15 * t[i]))
        d.line([tuple(pts[i]), tuple(pts[i + 1])], fill=val, width=max(1, int(round(width))))
    m = np.asarray(layer, np.float32) / 255.0
    m = 0.85 * blur(m, 0.6) + 0.15 * blur(m, 1.6)
    darken(ink, darkness, m)


def draw_bob_wash(ink, cx, cy, r, level, sc=1.0, is_red=False, red=None):
    """A graded-ink counterweight bob (权) with organic edge, bottom settling, and pooled rim."""
    dx = XX - cx
    dy = YY - cy
    dist = np.sqrt(dx * dx + dy * dy)
    # Slightly pear/stone-weight silhouette: subtly heavier at the bottom
    ang = np.arctan2(dy, dx)
    shape_mod = 1.0 + 0.045 * np.sin(ang) + 0.022 * np.cos(2 * ang + 0.6)
    r_eff = r * shape_mod
    sd = (dist - r_eff) + sc * (0.55 * FINE + 1.15 * COARSE)
    m = np.clip(0.5 - sd / (1.35 * sc), 0.0, 1.0)
    # Ink settles gently toward bottom-right; pooled darker rim just inside edge
    g = np.clip((dy + r) / (2.0 * r), 0.0, 1.0)
    pool = np.exp(-((sd + 2.8 * sc) / (3.0 * sc)) ** 2) * (sd < 0.0)
    if is_red and red is not None:
        tone = np.clip(level * (0.88 + 0.14 * g + 0.04 * MOTT) + 0.14 * pool, 0.0, 1.0)
        red[:] = np.maximum(red, m * tone)
    else:
        tone = level * (0.82 + 0.22 * g + 0.06 * MOTT + 0.05 * COARSE) + 0.34 * level * pool
        darken(ink, tone, m)


def integrate_pendulum_angles(theta0=-0.78, omega0=0.0, g_over_l=9.81, dt=0.002, n_samples=8, total_t=0.86):
    """Integrate a real nonlinear pendulum ODE (d2theta/dt2 = -(g/L)*sin(theta)) using RK4.
    Returns evenly-timed angles so positions naturally bunch near the turning point."""
    theta, omega = theta0, omega0
    steps = int(total_t / dt)
    sample_idx = np.linspace(0, steps, n_samples, dtype=int)
    sample_set = set(sample_idx.tolist())
    angles = []
    for i in range(steps + 1):
        if i in sample_set:
            angles.append(theta)
        # RK4 step
        k1_t, k1_w = omega, -g_over_l * math.sin(theta)
        k2_t, k2_w = omega + 0.5 * dt * k1_w, -g_over_l * math.sin(theta + 0.5 * dt * k1_t)
        k3_t, k3_w = omega + 0.5 * dt * k2_w, -g_over_l * math.sin(theta + 0.5 * dt * k2_t)
        k4_t, k4_w = omega + dt * k3_w, -g_over_l * math.sin(theta + dt * k3_t)
        theta += (dt / 6.0) * (k1_t + 2 * k2_t + 2 * k3_t + k4_t)
        omega += (dt / 6.0) * (k1_w + 2 * k2_w + 2 * k3_w + k4_w)
    return angles


def draw_arc_trace(ink, pivot, length, th_start, th_end, darkness=0.14):
    """Whisper-thin dry-brush arc connecting the pendulum ghost washes."""
    layer = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(layer)
    ths = np.linspace(th_start, th_end, 160)
    pts = [(pivot[0] + length * math.sin(t), pivot[1] + length * math.cos(t)) for t in ths]
    for i in range(len(pts) - 1):
        if (i % 5) != 0:
            d.line([pts[i], pts[i + 1]], fill=180, width=2)
    m = np.asarray(layer, np.float32) / 255.0
    m = blur(m, 1.1)
    darken(ink, darkness, m)


def carved_seal(img, x, y, size, glyph="权"):
    """Stone-carved 朱文 red seal with subtle edge wear, matching 笔墨 series."""
    pad = 8
    lay = Image.new("L", (size + 2 * pad, size + 2 * pad), 0)
    d = ImageDraw.Draw(lay)
    bw = max(3, size // 12)
    d.rectangle([pad, pad, pad + size, pad + size], outline=255, width=bw)
    if os.path.exists(FONT):
        f = ImageFont.truetype(FONT, int(size * 0.72))
        l, t, r, bb = d.textbbox((0, 0), glyph, font=f)
        tx = pad + (size - (r - l)) / 2 - l
        ty = pad + (size - (bb - t)) / 2 - t
        d.text((tx, ty), glyph, font=f, fill=255)
    else:
        # Crisp geometric fallback
        d.line([(pad + size * 0.3, pad + size * 0.2), (pad + size * 0.3, pad + size * 0.8)], fill=255, width=bw)
        d.line([(pad + size * 0.2, pad + size * 0.4), (pad + size * 0.8, pad + size * 0.4)], fill=255, width=bw)
    a = np.asarray(lay, np.float32) / 255.0
    r_wear = np.random.default_rng(7)
    wear = (
        np.asarray(
            Image.fromarray((r_wear.random(a.shape) * 255).astype(np.uint8)).filter(
                ImageFilter.GaussianBlur(1.0)
            ),
            np.float32,
        )
        / 255.0
    )
    a = a * np.clip((wear - 0.26) * 9.0, 0.0, 1.0)
    a = blur(a, 0.45) * 0.94
    box = (x - pad, y - pad, x - pad + a.shape[1], y - pad + a.shape[0])
    base = np.asarray(img.crop(box), np.float32) / 255.0
    seal_red = np.array([176, 52, 41], np.float32) / 255.0
    mix = (
        base * (1.0 - a[..., None])
        + seal_red[None, None, :] * (base / PAPER[None, None, :]).clip(0.82, 1.05) * a[..., None]
    )
    img.paste(Image.fromarray((np.clip(mix, 0.0, 1.0) * 255).astype(np.uint8)), box[:2])


def main(out_img, out_jpg):
    img = paper()
    ink = np.zeros((H, W), np.float32)
    red = np.zeros((H, W), np.float32)

    if BANNER:
        # Full-width steelyard beam, gently off-level (heavier left, rising into flying white right)
        beam_pts = bezier([(160, 128), (740, 148), (1500, 122), (2220, 96)], 840)
        track7, _, _ = beam_stroke(ink, beam_pts, width=48, darkness=0.95, bristles=28)
        # Suspend pendulum from track 7 in the right third
        anchor_idx = int(0.67 * len(track7))
        pivot = track7[anchor_idx]
        L = 260.0
        bob_r = 25.0
        sc = 0.85
        stamp = (2214, 372, 50)
    else:
        # 1600x900 editorial cover
        beam_pts = bezier([(140, 265), (560, 292), (1040, 248), (1470, 198)], 760)
        track7, _, _ = beam_stroke(ink, beam_pts, width=68, darkness=0.96, bristles=28)
        anchor_idx = int(0.59 * len(track7))
        pivot = track7[anchor_idx]
        L = 420.0
        bob_r = 40.0
        sc = 1.15
        stamp = (1440, 752, 56)

    # Real nonlinear pendulum integration: 8 equally-spaced time samples
    # Samples 0..5 = pale ink ghosts (bunching near left turning point!)
    # Sample 6 = current dark ink bob (with wet hanging thread)
    # Sample 7 = next predicted position (cinnabar red!)
    angles = integrate_pendulum_angles(theta0=-0.76, omega0=0.0, g_over_l=7.8, dt=0.001, n_samples=8, total_t=0.82)

    # Whisper-thin arc trace behind the washes
    draw_arc_trace(ink, pivot, L, angles[0], angles[-1], darkness=0.11)

    # Faint ghost threads for the last 2 ghosts + crisp wet thread for current bob
    for idx, th in enumerate(angles[:-2]):
        bx = pivot[0] + L * math.sin(th)
        by = pivot[1] + L * math.cos(th)
        # Exponentially fading washes (older = paler)
        lvl = 0.08 + 0.24 * ((idx / 5.0) ** 1.35)
        draw_bob_wash(ink, bx, by, bob_r * (0.93 + 0.012 * idx), level=lvl, sc=sc * 1.1)

    # Current bob (index -2): wet hanging thread from track 7 + rich graded-ink counterweight
    th_cur = angles[-2]
    cur_x = pivot[0] + L * math.sin(th_cur)
    cur_y = pivot[1] + L * math.cos(th_cur)
    draw_thread(ink, pivot, (cur_x, cur_y - bob_r * 0.72), width=2.2 if BANNER else 2.8, darkness=0.78)
    # Tiny dark knot on beam track 7
    draw_bob_wash(ink, pivot[0], pivot[1], 5.5 if BANNER else 7.5, level=0.92, sc=0.5)
    draw_bob_wash(ink, cur_x, cur_y, bob_r, level=0.92, sc=sc)

    # Next predicted bob (index -1): ONLY this position is cinnabar red!
    th_pred = angles[-1]
    pred_x = pivot[0] + L * math.sin(th_pred)
    pred_y = pivot[1] + L * math.cos(th_pred)
    # Very faint dashed/whisper thread to predicted state
    draw_thread(ink, pivot, (pred_x, pred_y - bob_r * 0.75), width=1.2 if BANNER else 1.5, darkness=0.18)
    draw_bob_wash(ink, pred_x, pred_y, bob_r * 0.96, level=0.92, sc=sc, is_red=True, red=red)

    # Ink takes the paper's vertical fibre texture
    vert = np.repeat(rng.normal(0, 1, (1, W)).astype(np.float32), H, 0)
    vert = blur((vert - vert.min()) / (vert.max() - vert.min()), 1.5) - 0.5
    ink = np.clip(ink * (1.0 - 0.022 * MOTT - 0.10 * vert * ink), 0.0, 1.0)
    img = img * (1.0 - ink[..., None] * INK_RGB[None, None, :])
    lum = img / PAPER[None, None, :]
    tgt = RED_RGB[None, None, :] * np.clip(lum, 0.62, 1.10)
    img = img * (1.0 - red[..., None]) + tgt * red[..., None]

    out = Image.fromarray((np.clip(img, 0.0, 1.0) * 255).astype(np.uint8))
    carved_seal(out, *stamp, glyph="权")

    if out_img.endswith(".webp"):
        out.save(out_img, "WEBP", quality=88, method=6)
    else:
        out.save(out_img)
    if BANNER or out_jpg == "-":
        return
    og = out.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652))
    og.save(out_jpg, "JPEG", quality=88)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
