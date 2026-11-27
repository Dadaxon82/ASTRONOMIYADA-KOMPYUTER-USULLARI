"""Bosh sahifadagi spiral galaktika tasvirini (img/galaktika.webp) yaratadi.

Bu fotosurat emas, sonli model: eksponensial disk, logarifmik spiral qo'llar (zichlik to'lqini),
ko'p masshtabli shovqin bilan to'dalanish, yosh yulduz to'dalari va HII sohalari, qo'llarning ichki
chetidagi chang (yutilish), bulj va oldingi fondagi yulduzlar. Tasvir darslik litsenziyasida (CC BY-SA 4.0).

Ishlatish (repozitoriya ildizida):  python tools/galaktika.py [img/galaktika.webp]
"""
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom

W, H = 1400, 1200
CX, CY, R = 0.56 * W, 0.48 * H, 0.46 * H          # markaz va galaktika radiusi (piksel)
INC, PA = np.radians(30), np.radians(-24)          # og'ish va pozitsion burchak
PITCH = np.radians(21)                             # spiral qo'llarning burilish burchagi
rng = np.random.default_rng(2026)

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
u, v = (xx - CX) / R, (yy - CY) / R
gx = u * np.cos(PA) + v * np.sin(PA)
gy = (-u * np.sin(PA) + v * np.cos(PA)) / np.cos(INC)
rd, th = np.hypot(gx, gy), np.arctan2(gy, gx)      # disk tekisligidagi qutb koordinatalari
rb = np.hypot(u, v * 1.06)                         # bulj proyeksiyada deyarli doiraviy


def rgb(*c):
    return np.array(c, np.float32)


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def blur(a, s):
    """Gauss bo'yicha tekislash; katta sigma kichraytirilgan tasvirda hisoblanadi (tezroq)."""
    if s < 6:
        return gaussian_filter(a, (s, s, 0)[:a.ndim])
    small = zoom(a, (0.25, 0.25, 1)[:a.ndim], order=1)
    return zoom(gaussian_filter(small, (s / 4, s / 4, 0)[:a.ndim]), (4, 4, 1)[:a.ndim], order=1)


def noise(*scales):
    """Bir nechta masshtabdagi tekislangan oq shovqin yig'indisi (o'rtacha 0, std 1)."""
    n = sum(f / f.std() for f in (gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), s) for s in scales))
    return n / n.std()


def arms(pitch, r0, sigma, n=2, shift=0.0):
    """Logarifmik spiral qo'llar: faza bo'yicha Gauss profili."""
    psi = th - np.log(np.maximum(rd, 1e-3) / r0) / np.tan(pitch) - shift
    per = 2 * np.pi / n
    d = (psi + per / 2) % per - per / 2
    return np.exp(-d ** 2 / (2 * sigma ** 2))


def splat(buf, x, y, w):
    """Nuqtalarni bilinear taqsimlab buf (H×W×3) ga qo'shadi; w — (N, 3) og'irliklar."""
    m = (x >= 0) & (x < W - 1) & (y >= 0) & (y < H - 1)
    x, y, w = x[m], y[m], w[m]
    x0, y0 = x.astype(np.int64), y.astype(np.int64)
    fx, fy = x - x0, y - y0
    for dx, dy, k in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
        idx = (y0 + dy) * W + (x0 + dx)
        for c in range(3):
            buf[..., c] += np.bincount(idx, w[:, c] * k, minlength=W * H).reshape(H, W)


def sample(p, n):
    """p zichlikka mutanosib n ta tasodifiy nuqta (piksel ichida siljitilgan)."""
    idx = rng.choice(p.size, n, p=(p / p.sum()).ravel())
    return idx % W + rng.random(n), idx // W + rng.random(n)


# 1) Qo'llar: asosiy ikki qo'l + tashqi tarmoqlar, shovqin bilan to'dalangan
env = smooth(rd, 0.05, 0.2) * (1 - smooth(rd, 0.8, 1.25))
n_s, n_m, n_l = noise(1.2, 2.5), noise(5, 10), noise(28, 60)
A = arms(PITCH, 0.08, 0.40) + 0.45 * arms(np.radians(31), 0.16, 0.26, shift=1.3) * smooth(rd, 0.38, 0.65)
arm = A * env * np.exp(-rd / 0.5) * np.exp(0.6 * n_m + 0.3 * n_l) * np.clip(0.85 + 0.3 * n_s, 0.3, 1.8)
light = arm[..., None] * (0.6 * rgb(0.34, 0.52, 1.0) + 0.4 * rgb(0.8, 0.87, 1.0) * np.clip(A, 0, 1)[..., None] ** 2)

# 2) Silliq disk: ichkarida iliq, tashqarida moviy-binafsha
light += (0.55 * np.exp(-rd / 0.2))[..., None] * rgb(1.0, 0.7, 0.42)
light += (0.10 * np.exp(-rd / 0.5) * smooth(rd, 0.0, 0.3))[..., None] * rgb(0.6, 0.55, 1.0)

# 3) Chang yo'laklari qo'llarning ichki chetida
D = (arms(PITCH, 0.08, 0.11, shift=0.42) + 0.5 * arms(np.radians(31), 0.16, 0.08, shift=1.6) * smooth(rd, 0.4, 0.6))
D *= smooth(rd, 0.07, 0.16) * (1 - smooth(rd, 0.7, 1.0)) * np.exp(0.7 * n_m) * smooth(n_s, -1.2, 0.6)
light *= np.exp(-1.4 * D[..., None] * rgb(0.6, 0.85, 1.25))

# 4) Yulduz to'dalari (moviy-oq uchqunlar) va HII sohalari (pushti)
pts = np.zeros((H, W, 3), np.float32)
p = np.clip(arm * np.exp(-1.4 * D), 0, None) ** 2
x, y = sample(p, 20_000)
b = rng.lognormal(0, 0.8, len(x)) * 0.14
splat(pts, x, y, b[:, None] * np.where(rng.random(len(x))[:, None] < 0.5, rgb(0.7, 0.82, 1.0), rgb(1.0, 1.0, 1.0)))
hii = np.zeros((H, W, 3), np.float32)
x, y = sample(p * smooth(rd, 0.15, 0.3), 4_500)
splat(hii, x, y, (rng.lognormal(0, 0.7, len(x)) * 0.6)[:, None] * rgb(1.0, 0.28, 0.55))
light += blur(pts, 0.6) * 2.2 + blur(hii, 1.3) * 2.6

# 5) Bulj, yorug'lik yoyilishi (bloom) va tus xaritasi
light += (2.8 * np.exp(-rb / 0.022))[..., None] * rgb(1.0, 0.96, 0.88)
light += (1.35 * np.exp(-rb / 0.08))[..., None] * rgb(1.0, 0.74, 0.38)
light += (0.35 * np.exp(-rb / 0.2))[..., None] * rgb(1.0, 0.6, 0.42)
L = light + 0.35 * blur(light, 5) + 0.22 * blur(light, 18) + 0.12 * blur(light, 48)
gal = 1 - np.exp(-1.45 * L)

# 6) Fon: to'q ko'k osmon, galaktika atrofida binafsha shu'la
d = (np.hypot(xx - CX, yy - CY) / H)[..., None]
bg = rgb(0.016, 0.024, 0.075) + rgb(0.07, 0.045, 0.15) * np.exp(-(d / 0.45) ** 2)

# 7) Oldingi fondagi yulduzlar va diffraksion nurli yorqin yulduzlar
stars = np.zeros((H, W, 3), np.float32)
n = 2600
col = np.array([[1, 1, 1], [0.75, 0.85, 1], [1, 0.9, 0.75]], np.float32)[rng.integers(0, 3, n)]
splat(stars, rng.uniform(0, W - 1, n), rng.uniform(0, H - 1, n), col * np.clip(rng.pareto(2.2, n) * 0.06, 0, 1.2)[:, None])
stars = blur(stars, 0.6) * 3
s = 90
oy, ox = np.mgrid[-s:s + 1, -s:s + 1].astype(np.float32)
core = np.exp(-(ox ** 2 + oy ** 2) / 4.5) + 0.25 * np.exp(-np.hypot(ox, oy) / 9)
spikes = np.exp(-np.abs(ox) / 26) * np.exp(-oy ** 2 / 1.2) + np.exp(-np.abs(oy) / 26) * np.exp(-ox ** 2 / 1.2)
for px, py, a in [(0.93, 0.15, 1.0), (0.985, 0.47, 0.8), (0.82, 0.88, 0.7), (0.30, 0.10, 0.55), (0.12, 0.62, 0.5),
                  (0.86, 0.32, 0.45), (0.42, 0.90, 0.55), (0.68, 0.05, 0.4), (0.24, 0.36, 0.35)]:
    px, py = int(px * W), int(py * H)
    star = (a * (core + 0.55 * spikes))[..., None] * rgb(1.0, 0.95, 0.9)
    y0, y1, x0, x1 = max(py - s, 0), min(py + s + 1, H), max(px - s, 0), min(px + s + 1, W)
    stars[y0:y1, x0:x1] += star[y0 - py + s:y1 - py + s, x0 - px + s:x1 - px + s]

img = (np.clip(bg + gal + stars, 0, 1) * 255 + 0.5).astype(np.uint8)
assert img.shape == (H, W, 3) and img[int(CY), int(CX)].min() > 200, "galaktika markazi yorqin bo'lishi kerak"
out = sys.argv[1] if len(sys.argv) > 1 else 'img/galaktika.webp'
Image.fromarray(img).save(out, 'WEBP', quality=82, method=6)
print(out, f'{W}x{H}')
