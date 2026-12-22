"""Generates every raster in assets/. Run: python tools/make_textures.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(7)
OUT = 'assets/'

def noise(h, w, beta=2.0, sx=1.0, sy=1.0):
    """Tileable 1/f noise, 0..1. sx/sy > 1 squash detail on that axis."""
    fy = np.fft.fftfreq(h)[:, None] * h * sy
    fx = np.fft.fftfreq(w)[None, :] * w * sx
    f = np.hypot(fx, fy); f[0, 0] = 1
    s = np.fft.fft2(rng.standard_normal((h, w))) / f ** (beta / 2)
    s[0, 0] = 0
    n = np.real(np.fft.ifft2(s))
    lo, hi = np.percentile(n, [1, 99])
    return np.clip((n - lo) / (hi - lo), 0, 1)

def rgb(h): return np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)
def mix(a, b, t): return a * (1 - t[..., None]) + b * t[..., None]
def save(arr, name, q=80):
    Image.fromarray(np.clip(arr, 0, 255).astype('uint8')).save(OUT + name, quality=q, method=6)
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def light(H, k=1.0):
    gy, gx = np.gradient(H)
    n = np.dstack([-gx * k, -gy * k, np.ones_like(H)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array([-.35, -.75, .56]); L /= np.linalg.norm(L)
    return np.clip(n @ L, 0, 1) / L[2]

def concrete(S=1024):
    a, streak, fine = noise(S, S, 2.6), noise(S, S, 2.2, sx=1, sy=9), noise(S, S, .7)
    y, x = np.mgrid[0:S, 0:S]
    H = fine * 1.1 + a * 6
    seam = np.zeros((S, S))
    def line(d, w): return np.exp(-(d / w) ** 2)
    seam += line(np.abs((y - 40) % S - 0), 2.2) + line(np.abs(y - 552), 2.2)
    seam += line(np.abs(x - 300), 2) * ((y > 40) & (y < 552)) + line(np.abs(x - 812), 2) * ((y > 552) | (y < 40))
    H -= seam * 5
    for cx, cy in [(340, 80), (985, 80), (260, 512), (340, 512), (850, 592), (772, 592), (850, 1000), (772, 1000)]:
        H -= 5 * smooth(9, 6, np.hypot(x - cx, y - cy))
    c = mix(rgb('#25211a'), rgb('#3a3529'), a)
    c = mix(c, rgb('#171511'), smooth(.55, 1, streak) * .6)
    c = mix(c, rgb('#3d2e20'), smooth(.72, 1, noise(S, S, 2.4, sx=1, sy=6)) * .45)
    save(c * light(H, .55)[..., None], 'concrete.webp', 72)

def plate(S=512):
    a, f, r = noise(S, S, 2.2), noise(S, S, .9), noise(S, S, 1.8)
    c = mix(rgb('#161412'), rgb('#211e1a'), a)
    c = mix(c, rgb('#33241b'), smooth(.62, 1, r) * .55)
    save(c * light(f * 1.0 + a * 3, .45)[..., None], 'plate.webp', 74)

def rusty(h, w, dark='#1d1714', mid='#3a2821', hot='#5b3a2a'):
    c = mix(rgb(dark), rgb(mid), noise(h, w, 2.0))
    c = mix(c, rgb(hot), smooth(.6, 1, noise(h, w, 1.7)) * .7)
    return mix(c, rgb('#12100e'), smooth(.6, 1, noise(h, w, 2.1, sx=1, sy=5)) * .7)

def hatch(S=560):
    y, x = np.mgrid[0:S, 0:S] - S / 2 + .5
    r = np.hypot(x, y); R = S / 2 - 4; th = np.arctan2(y, x)
    fine = noise(S, S, 1.0)
    # door
    H = 26 * smooth(R, R - 10, r) - 12 * smooth(R * .80, R * .77, r) + 7 * smooth(R * .62, R * .2, r)
    H -= 4 * np.exp(-((r - R * .69) / 2.2) ** 2)
    for i in range(12):
        t = np.pi * 2 * (i + .5) / 12
        d = np.hypot(x - np.cos(t) * R * .885, y - np.sin(t) * R * .885)
        H += 9 * smooth(R * .052, R * .036, d) - 3 * np.exp(-((d - R * .066) / 2.5) ** 2)
    for i in range(4):   # ribs
        t = np.pi / 4 + i * np.pi / 2
        along, across = x * np.cos(t) + y * np.sin(t), -x * np.sin(t) + y * np.cos(t)
        H += 7 * smooth(11, 7, np.abs(across)) * smooth(R * .30, R * .34, along) * smooth(R * .74, R * .70, along)
    c = rusty(S, S) * light(H + fine * 1.3, .5)[..., None]
    c = c * (1 - .45 * np.exp(-((r - R * .775) / 7) ** 2))[..., None] * (1.12 - .35 * (y / R * .5 + .5))[..., None]
    A = 255 * np.clip(R - r, 0, 1)
    save(np.dstack([c * 1.25, A]), 'door.webp', 82)
    # wheel
    ring = lambda rad, w: np.sqrt(np.clip(1 - ((r - rad) / w) ** 2, 0, 1)) * w
    H = ring(R * .40, 13)
    for i in range(3):
        t = np.pi / 2 + i * np.pi * 2 / 3
        along, across = x * np.cos(t) + y * np.sin(t), -x * np.sin(t) + y * np.cos(t)
        H = np.maximum(H, np.sqrt(np.clip(1 - (across / 8) ** 2, 0, 1)) * 8 * ((along > 0) & (along < R * .40)))
    H = np.maximum(H, 15 * smooth(R * .125, R * .09, r))
    m = Image.fromarray((np.clip(H * 60, 0, 255)).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))
    c = rusty(S, S, '#2b2420', '#4b3a2f', '#6d5140') * light(H + fine, .35)[..., None]
    save(np.dstack([c * 1.2, np.array(m)]), 'wheel.webp', 82)
    # frame: concrete collar, iron lip, black bore
    S2 = 700; y, x = np.mgrid[0:S2, 0:S2] - S2 / 2 + .5; r = np.hypot(x, y); O = S2 / 2 - 6
    H = 22 * smooth(O, O - 16, r) - 30 * smooth(O * .835, O * .80, r)
    lip = smooth(O * .90, O * .89, r)
    c = mix(mix(rgb('#2a261e'), rgb('#4b4435'), noise(S2, S2, 2.2)), rusty(S2, S2), lip)
    c = mix(c, rgb('#17130f'), smooth(.6, 1, noise(S2, S2, 2.0, sx=1, sy=7)) * .6)
    c = c * light(H + noise(S2, S2, .9) * 1.4, .5)[..., None]
    bore = smooth(O * .81, O * .79, r)
    dep = mix(rgb('#0b0a09'), rgb('#1b1815'), smooth(.45, 1, y / O) * smooth(O * .5, O * .8, r))
    c = c * (1 - bore[..., None]) + dep * bore[..., None]
    save(np.dstack([c, 255 * np.clip(O - r, 0, 1)]), 'frame.webp', 82)

def scene(W=1920, Hh=1080):
    SS = 2; w, h = W * SS, Hh * SS
    y, x = np.mgrid[0:Hh, 0:W]
    base = mix(rgb('#4b4b4a'), rgb('#3a3938'), smooth(.35, 1.1, np.hypot((x / W - .45) * .9, y / Hh - .35)))
    base = base + (noise(Hh, W, 2.8) - .5)[..., None] * 5
    def cable(d, a, b, sag, wd):
        t = np.linspace(0, 1, 60)
        px = a[0] + (b[0] - a[0]) * t; py = a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t)
        d.line([(p * SS, q * SS) for p, q in zip(px, py)], fill=255, width=max(1, int(wd * SS)), joint='curve')
    def P(d, pts): d.polygon([(a * SS, b * SS) for a, b in pts], fill=255)
    def Ln(d, a, b, wd): d.line([a[0]*SS, a[1]*SS, b[0]*SS, b[1]*SS], fill=255, width=int(wd * SS))
    def Rr(d, a, b, c, e): d.rectangle([a*SS, b*SS, c*SS, e*SS], fill=255)
    def layer(draw, c0, c1, blur=0, k=1.0, shade=0):
        nonlocal base
        m = Image.new('L', (w, h), 0); draw(ImageDraw.Draw(m))
        m = m.resize((W, Hh), Image.LANCZOS)
        if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
        m = np.array(m) / 255.
        c = mix(rgb(c0), rgb(c1), noise(Hh, W, 1.9, sx=1, sy=2.2))
        if shade:
            soft = np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(shade))) / 255.
            c = c * np.clip(light(soft * shade * 2.2, .8), .5, 1.7)[..., None]
        base = mix(base, c, m * k)
    r = np.random.default_rng(3)
    def far(d):
        Rr(d, 905, 0, 1215, 70)
        for X in (925, 985, 1130, 1190): Rr(d, X, 60, X + 13, 330)
        for Y in (120, 190, 262): Rr(d, 905, Y, 1215, Y + 8)
        for i, X in enumerate((931, 991, 1060, 1136)):
            for Y in (124, 194, 266):
                Ln(d, (X, Y), (X + 60, Y + 68), 5); Ln(d, (X + 60, Y), (X, Y + 68), 4)
        P(d, [(870, 330), (900, 296), (1240, 306), (1262, 330), (1262, 690), (1276, 742)] +
             [(1262 - i * 26, 750 + r.integers(-14, 26)) for i in range(15)] + [(870, 742)])
        for a, b, c, e in ((1500, 0, 1640, 170), (1690, 0, 1790, 110), (1370, 0, 1420, 40)): Rr(d, a, b, c, e)
        for i in range(9): Rr(d, 1290 + i * 71, 0, 1294 + i * 71, 24 + r.integers(0, 60))
        for i in range(5): cable(d, (0, 250 + i * 130), (905, 210 + i * 90), 22 + i * 9, 3)
    def vfar(d):
        Rr(d, 330, 0, 470, 1080); Rr(d, 520, 260, 700, 264); Rr(d, 610, 200, 616, 700)
        for i in range(6): Rr(d, 480 + i * 60, 330 + i * 62, 780 + i * 20, 336 + i * 62)
        Rr(d, 60, 420, 210, 1080)
    def mid(d):
        P(d, [(1802, 190), (1838, 190), (1832, 1080), (1788, 1080)])
        P(d, [(1755, 150), (1866, 128), (1886, 150), (1880, 212), (1770, 226)])
        for Y in (320, 412): P(d, [(1690, Y), (1920, Y - 12), (1920, Y - 2), (1690, Y + 9)])
        for X in (1700, 1735, 1770, 1865, 1900):
            for Y in (312, 404):
                Rr(d, X, Y - 26, X + 8, Y); Rr(d, X - 4, Y - 20, X + 12, Y - 15); Rr(d, X - 4, Y - 10, X + 12, Y - 5)
        for i in range(9): cable(d, (1640, 70 + i * 24), (1705 + (i % 5) * 40, 290 + (i % 2) * 90), 60 + i * 9, 2.4)
        for i in range(4): cable(d, (1880, 160 + i * 14), (1925, 240 + i * 60), 30, 3)
    def pole(d):
        P(d, [(1622, 40), (1652, 34), (1656, 1080), (1606, 1080)])
        P(d, [(1552, 98), (1628, 88), (1628, 150), (1552, 160)])
        P(d, [(1556, 178), (1612, 178), (1610, 290), (1558, 294)])
        P(d, [(1668, 392), (1722, 390), (1718, 456), (1672, 458)]); P(d, [(1600, 388), (1640, 388), (1640, 442), (1600, 440)])
        P(d, [(1560, 282), (1748, 276), (1748, 286), (1560, 293)])
        for X in (1530, 1540):
            for Y in range(212, 290, 13): Rr(d, X, Y, X + 8, Y + 8)
        for i in range(8): cable(d, (1556 + i * 10, 96), (1580 + i * 14, 210 + i * 26), -52 - i * 5, 2.6)
        for i in range(12): cable(d, (1640, 80 + i * 26), (1925, 330 + i * 21), 110 + (i % 4) * 34, 2.2 + (i % 3))
        for i in range(7): cable(d, (1600 + i * 8, 290), (1612 + i * 9, 640), (-1) ** i * 14, 3)
        for i in range(5): cable(d, (1690 + i * 6, 450), (1646, 560 + i * 24), 34, 3)
        for i in range(4): cable(d, (1650, 420 + i * 9), (1750 + i * 60, 700), 90, 5)
        for i in range(3): cable(d, (1612, 820 + i * 30), (1925, 830 + i * 24), 120 + i * 60, 5)
    def beam(d):
        P(d, [(1130, 792), (1148, 776), (1330, 742), (1350, 728), (1372, 742), (1372, 812), (1140, 812), (1158, 802)])
        P(d, [(1300, 742), (1925, 690), (1925, 812), (1360, 836), (1300, 812)])
        P(d, [(1470, 700), (1925, 640), (1925, 760), (1480, 790)])
        P(d, [(1490, 790), (1925, 740), (1925, 842), (1540, 880), (1500, 850)])
        for X in (1500, 1590, 1700, 1820): P(d, [(X, 672 - (X - 1500) * .12), (X + 26, 668 - (X - 1500) * .12), (X + 30, 860 - (X - 1500) * .1), (X + 4, 864 - (X - 1500) * .1)])
        Rr(d, 1350, 722, 1376, 742); Rr(d, 1430, 714, 1452, 740)
        t = np.linspace(np.pi, 2 * np.pi, 40)
        d.line([((1650 + 88 * np.cos(q)) * SS, (672 + 72 * np.sin(q)) * SS) for q in t], fill=255, width=30 * SS, joint='curve')
        for i in range(5): cable(d, (1420 + i * 84, 830), (1640 + i * 90, 800), 92 + i * 34, 8 - i)
        cable(d, (1570, 850), (1540, 1090), 0, 4)
    layer(vfar, '#434342', '#414140', 5, .6)
    layer(far, '#3b3a39', '#363534', 1.6)
    layer(mid, '#302e2c', '#2a2826', .8)
    layer(pole, '#161412', '#221d19', 0, 1, 3)
    layer(beam, '#15120f', '#2f231c', 0, 1, 7)
    save(base, 'scene.webp', 80)

def chain(W=64, Hh=176):
    """One face-on link and one edge-on link. Tiles vertically."""
    y, x = np.mgrid[0:Hh, 0:W] + .5; x = x - W / 2
    def capsule(cy, half, rad):
        dy = np.clip(np.abs(y - cy) - half, 0, None); return np.hypot(x, dy) - rad
    face = lambda cy: np.sqrt(np.clip(1 - (capsule(cy, 32, 21) / 7.5) ** 2, 0, 1)) * 7.5
    edge = lambda cy: np.sqrt(np.clip(1 - (x / 7.5) ** 2, 0, 1)) * 11 * smooth(60, 56, np.abs(y - cy))
    H = face(44)
    for cy in (132, -44): H = np.maximum(H, edge(cy) * (H < 5))
    m = Image.fromarray(np.clip(H * 70, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6))
    c = rusty(Hh, W, '#191613', '#2e2621', '#46342a') * light(H, .5)[..., None]
    save(np.dstack([c, np.array(m)]), 'chain.webp', 84)

def gear(S=900):
    y, x = np.mgrid[0:S, 0:S] - S / 2 + .5
    r, th = np.hypot(x, y), np.arctan2(y, x); R = S / 2 - 8; n = 44
    tooth = smooth(-.12, .12, np.cos(th * n) + .1)
    edge = R * (.90 + .10 * tooth)
    H = 22 * smooth(edge, edge - 7, r) - 16 * smooth(R * .78, R * .76, r)
    H += 5 * smooth(R * .87, R * .85, r) * smooth(R * .79, R * .81, r)
    solid = r < edge
    hole = np.ones((S, S)) * smooth(R * .74, R * .72, r) * smooth(R * .29, R * .31, r)
    for i in range(8):
        t = np.pi * i / 4 + .2
        along, across = x * np.cos(t) + y * np.sin(t), -x * np.sin(t) + y * np.cos(t)
        spoke = smooth(R * .085, R * .07, np.abs(across) * (1.25 - .25 * r / R)) * (along > 0)
        hole *= 1 - spoke; H += 9 * spoke * smooth(R * .04, R * .03, np.abs(across)) * smooth(R * .28, R * .32, r) * smooth(R * .76, R * .72, r)
    H += 16 * smooth(R * .27, R * .25, r) - 14 * smooth(R * .11, R * .10, r)
    H -= 20 * hole
    c = rusty(S, S, '#171411', '#29211c', '#4a3226') * light(H + noise(S, S, 1.0) * 1.2, .5)[..., None]
    A = 255 * np.clip(edge - r, 0, 1) * (1 - hole)
    save(np.dstack([c, A]), 'gear.webp', 78)

if __name__ == '__main__':
    import sys
    for f in (concrete, plate, hatch, chain, gear, scene):
        if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]:
            rng = np.random.default_rng(7); f()
