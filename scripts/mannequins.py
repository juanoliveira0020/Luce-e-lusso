"""Manequins esculturais (busto e mão) modelados por campos de distância."""
import numpy as np
from skimage import measure
from geometry import Mesh, norm


def V(*a):
    return np.array(a, float)


def sphere(p, c, r):
    return np.linalg.norm(p - c, axis=-1) - r


def ellipsoid(p, c, r):
    q = p - c
    k0 = np.linalg.norm(q / r, axis=-1)
    k1 = np.linalg.norm(q / (r * r), axis=-1)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)


def cone(p, a, b, ra, rb):
    """Cápsula de raios variáveis."""
    ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * ab, axis=-1) - (ra + (rb - ra) * t)


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


# ------------------------------------------------------------------- busto
LOBE = V(7.95, 11.45, 0.15)


def bust_sdf(p):
    m = p.copy()
    m[..., 0] = np.abs(m[..., 0])  # simetria
    d = ellipsoid(p, V(0, 17.4, -0.6), V(6.9, 8.3, 8.4))
    d = smin(d, ellipsoid(p, V(0, 13.9, 1.6), V(5.7, 6.0, 5.9)), 2.6)
    d = smin(d, cone(m, V(5.0, 12.2, 0.2), V(0.6, 8.9, 5.7), 1.25, 1.2), 2.4)
    d = smin(d, sphere(p, V(0, 9.0, 5.6), 1.45), 1.4)
    # (traço facial removido: manequim de vitrine, sem olhos nem boca)
    # (traço facial removido: manequim de vitrine, sem olhos nem boca)
    # (traço facial removido: manequim de vitrine, sem olhos nem boca)
    d = smin(d, cone(p, V(0, 16.0, 6.9), V(0, 13.1, 8.6), 0.48, 0.74), 0.9)
    # (traço facial removido: manequim de vitrine, sem olhos nem boca)
    # (traço facial removido: manequim de vitrine, sem olhos nem boca)
    # (traço facial removido: manequim de vitrine, sem olhos nem boca)
    # pescoço, ombros e colo
    d = smin(d, cone(p, V(0, 12.0, -1.2), V(0, 0.0, -1.7), 4.35, 4.85), 2.2)
    d = smin(d, cone(m, V(1.6, 4.6, -2.6), V(11.5, -2.2, -2.2), 2.3, 2.7), 4.2)
    body = ellipsoid(p, V(0, -7.6, -1.2), V(18.5, 7.4, 7.6))
    body = smin(body, ellipsoid(p, V(0, -8.2, 0.4), V(11.5, 10.5, 7.4)), 4.0)
    d = smin(d, body, 4.6)
    d = smin(d, cone(m, V(1.3, -1.1, 3.9), V(10.5, -0.4, 1.6), 0.36, 0.5), 1.5)  # clavícula
    # orelhas
    q = m - V(7.15, 13.9, -0.9)
    tilt = 0.18
    c, s = np.cos(tilt), np.sin(tilt)
    q = np.stack([q[..., 0] - 0.12 * np.clip(-q[..., 2], 0, 3), c * q[..., 1] - s * q[..., 2], s * q[..., 1] + c * q[..., 2]], -1)
    plate = ellipsoid(q, V(0, 0, 0), V(0.62, 2.75, 1.65))
    plate = smax(plate, -ellipsoid(q, V(0.85, -0.15, 0.2), V(0.75, 1.55, 0.85)), 0.3)
    ang = np.linspace(-0.5, 3.6, 14)
    pts = [V(0.38, 2.45 * np.sin(a), -1.35 * np.cos(a)) for a in ang]
    for a, b in zip(pts[:-1], pts[1:]):
        plate = smin(plate, cone(q, a, b, 0.33, 0.33), 0.22)
    plate = smin(plate, sphere(q, V(0.3, -0.55, 0.95), 0.45), 0.3)  # trago
    plate = smin(plate, ellipsoid(q, V(0.12, -2.45, 0.35), V(0.55, 0.85, 0.85)), 0.5)  # lóbulo
    d = smin(d, plate, 0.55)
    d = smax(d, -(p[..., 1] + 12.5), 0.35)
    d = smax(d, np.abs(p[..., 0]) - 17.2, 0.6)
    return d


# -------------------------------------------------------------------- mão
FINGERS = {
    # nome: base, direção, comprimentos, raios
    "indicador": (V(-2.55, 7.1, 0.1), V(-0.11, 1, 0.0), (3.5, 2.3, 1.9), (1.0, 0.88, 0.78, 0.66)),
    "medio": (V(-0.52, 7.4, 0.2), V(-0.015, 1, 0.0), (3.9, 2.6, 2.0), (1.02, 0.90, 0.80, 0.67)),
    "anelar": (V(1.48, 7.15, 0.1), V(0.08, 1, 0.0), (3.6, 2.4, 1.95), (0.97, 0.86, 0.76, 0.64)),
    "minimo": (V(3.25, 6.35, -0.1), V(0.20, 1, 0.0), (2.8, 1.9, 1.65), (0.84, 0.74, 0.66, 0.56)),
}


def finger_joints(base, direction, lengths):
    pts = [base]
    d = norm(direction)
    for i, ln in enumerate(lengths):
        d = norm(d + V(0, 0, -0.07 - 0.07 * i))  # curvatura relaxada
        pts.append(pts[-1] + d * ln)
    return pts


def hand_sdf(p):
    squash = p.copy()
    squash[..., 2] = p[..., 2] * 1.36
    d = cone(squash, V(0, -11.0, 0), V(0, -0.6, 0), 3.75, 2.75) / 1.2  # antebraço
    pz = p.copy()
    pz[..., 2] = p[..., 2] * 1.25
    palm = cone(pz, V(-0.9, -0.2, 0), V(-2.5, 6.6, 0.05), 1.85, 1.22)
    for base_x, knuckle in ((-0.3, (-0.5, 6.9)), (0.45, (1.45, 6.65)), (1.15, (3.1, 5.9))):
        palm = smin(palm, cone(pz, V(base_x, -0.2, 0), V(knuckle[0], knuckle[1], 0.1), 1.85, 1.15), 1.1)
    d = smin(d, palm, 1.8)
    # polegar
    t = [V(-1.9, 0.7, -0.5), V(-4.1, 3.0, -0.9), V(-5.0, 5.4, -1.2), V(-5.35, 7.2, -1.35)]
    thumb = cone(p, t[0], t[1], 1.75, 1.25)
    thumb = smin(thumb, cone(p, t[1], t[2], 1.2, 0.95), 0.4)
    thumb = smin(thumb, cone(p, t[2], t[3], 0.97, 0.74), 0.3)
    d = smin(d, thumb, 1.3)
    fingers = None
    for base, direction, lengths, radii in FINGERS.values():
        j = finger_joints(base, direction, lengths)
        f = cone(p, j[0] - V(0, 0.9, 0), j[1], radii[0] * 1.02, radii[1])
        f = smin(f, cone(p, j[1], j[2], radii[1], radii[2]), 0.18)
        f = smin(f, cone(p, j[2], j[3], radii[2], radii[3]), 0.18)
        fingers = f if fingers is None else np.minimum(fingers, f)
    d = smin(d, fingers, 0.65)
    return smax(d, -(p[..., 1] + 10.4), 0.3)


def polygonize(sdf, lo, hi, step):
    axes = [np.arange(lo[i], hi[i] + step, step) for i in range(3)]
    grid = np.stack(np.meshgrid(*axes, indexing="ij"), -1)
    vol = np.concatenate([sdf(grid[i:i + 16]) for i in range(0, len(grid), 16)], 0)
    v, f, _, _ = measure.marching_cubes(vol.astype(np.float32), 0.0, spacing=(step,) * 3)
    v += np.array(lo)
    e = step * 0.5
    n = norm(np.stack([sdf(v + V(*o) * e) - sdf(v - V(*o) * e) for o in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], -1))
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    if np.mean(np.sum(fn * n[f[:, 0]], -1)) < 0:
        f = f[:, ::-1]
    return Mesh(v, n, f.copy())


def bust_mesh():
    return polygonize(bust_sdf, (-18.6, -13.2, -10.5), (18.6, 26.8, 10.8), 0.27)


def hand_mesh():
    return polygonize(hand_sdf, (-6.8, -10.9, -3.9), (5.6, 16.6, 3.6), 0.16)


def ring_anchors():
    out = {}
    for name in ("indicador", "medio", "anelar"):
        base, direction, lengths, radii = FINGERS[name]
        j = finger_joints(base, direction, lengths)
        t = 0.56
        pos = j[0] + (j[1] - j[0]) * t
        out[name] = {"position": pos.round(3).tolist(), "axis": norm(j[1] - j[0]).round(4).tolist(),
                     "radius": round(float(radii[0] + (radii[1] - radii[0]) * t), 3)}
    return out


def neck_path(length, n=360):
    """Curva de um colar de `length` cm pousado sobre o busto."""
    y_back = 3.6

    def surface(theta, y):
        d = V(np.sin(theta), 0, np.cos(theta))
        origin = V(0, y, -1.6)
        r = np.linspace(24, 0, 1200)
        pts = origin + d * r[:, None]
        vals = bust_sdf(pts)
        i = int(np.argmax(vals < 0.16))
        return pts[i]

    def path(drop, m=120):
        th = np.linspace(-np.pi, np.pi, m, endpoint=False)
        ys = y_back - drop * ((1 + np.cos(th)) / 2) ** 1.7
        pts = np.array([surface(t, y) for t, y in zip(th, ys)])
        for _ in range(4):
            pts = (np.roll(pts, 1, 0) + 2 * pts + np.roll(pts, -1, 0)) / 4
        return pts

    lo, hi = 1.0, 15.0
    for _ in range(14):
        mid = (lo + hi) / 2
        p = path(mid)
        ln = np.linalg.norm(np.diff(np.vstack([p, p[:1]]), axis=0), axis=1).sum()
        lo, hi = (mid, hi) if ln < length else (lo, mid)
    p = path((lo + hi) / 2, n)
    e = 0.05
    nrm = norm(np.stack([bust_sdf(p + V(*o) * e) - bust_sdf(p - V(*o) * e) for o in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], -1))
    return p, nrm
