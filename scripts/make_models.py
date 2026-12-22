"""Gera public/models/*.glb.  Uso: python3 scripts/make_models.py"""
import json
import os
import numpy as np
from geometry import (TAU, norm, merge, mat, rx, ry, rz, basis, transform, sweep, torus, sphere,
                      brilliant, oval, pear, emerald, basket, bezel, write_glb)
import mannequins as mq

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "models")
X, Y, Z = np.eye(3)


class Piece:
    def __init__(self):
        self.meshes, self.groups = {}, {}

    def add(self, name, mesh, material):
        self.meshes[name] = (mesh, material)

    def put(self, group, name, matrix):
        self.groups.setdefault(group, []).append((name, matrix))

    def save(self, slug, **extras):
        write_glb(os.path.join(OUT, slug + ".glb"), self.meshes, self.groups, extras or None)
        print("modelo", slug)


def face(normal, up=Y):
    """Orientação de uma pedra (eixo +Y local) voltada para `normal`."""
    n = norm(normal)
    u = up - n * np.dot(up, n)
    if np.linalg.norm(u) < 1e-5:
        u = X - n * np.dot(X, n)
    u = norm(u)
    return basis(np.cross(n, u), n, u)


def std(p):
    p.add("brilliant", brilliant(), "stone")
    p.add("accent", brilliant(), "accent")
    p.add("claw4", basket(4), "metal")
    p.add("claw6", basket(6, phase=0), "metal")
    p.add("cup", basket(4, depth=0.75), "metal")
    p.add("bead", sphere(1.0, 10, 8), "metal")


def stone(p, g, mesh, pos, normal, r, setting=None, up=Y):
    R = face(normal, up)
    p.put(g, mesh, mat(pos, R, r))
    if setting:
        p.put(g, setting, mat(pos, R, r))


# ------------------------------------------------------------------ anéis
R_IN = 0.85


def shank(p, g, width=0.12, thick=0.075, name="band"):
    R = R_IN + thick
    p.add(name, torus(R, thick, 128, 18, flat=width / thick), "metal")
    p.put(g, name, mat())
    return R + thick


def ring_solitaire():
    p = Piece()
    std(p)
    top = shank(p, "display", 0.11, 0.072)
    r = 0.34
    pos = np.array([0, top + 0.27, 0])
    stone(p, "display", "brilliant", pos, Y, r, "claw6", up=Z)
    for side in (-1, 1):
        for i in range(7):
            a = np.pi / 2 + side * (0.42 + i * 0.125)
            d = np.array([np.cos(a), np.sin(a), 0])
            stone(p, "display", "accent", d * (top - 0.012), d, 0.056, up=Z)
            for k in (-1, 1):
                p.put("display", "bead", mat(d * (top - 0.005) + Z * 0.075 * k, s=0.022))
    p.save("solitario-aurora", innerRadius=R_IN)


def ring_eternity():
    p = Piece()
    std(p)
    r = 0.125
    R = R_IN + 0.11
    p.add("rail", torus(R, 0.042, 128, 10), "metal")
    p.add("inner", torus(R_IN + 0.03, 0.03, 128, 10, flat=4.4), "metal")
    for z in (-0.135, 0.135):
        p.put("display", "rail", mat((0, 0, z)))
    p.put("display", "inner", mat())
    n = int(TAU * (R + 0.06) / (r * 2.08))
    for i in range(n):
        a = TAU * i / n
        d = np.array([np.cos(a), np.sin(a), 0])
        stone(p, "display", "brilliant", d * (R + 0.075), d, r, up=Z)
        b = a + TAU / n / 2
        db = np.array([np.cos(b), np.sin(b), 0])
        for k in (-1, 1):
            p.put("display", "bead", mat(db * (R + 0.075) + Z * 0.1 * k, s=0.038))
    p.save("eternita", innerRadius=R_IN)


def halo_ring(slug, mesh, ax, az, r, halo_r):
    p = Piece()
    std(p)
    top = shank(p, "display", 0.115, 0.07)
    p.add("center", mesh, "stone")
    p.add("setting", basket(4, ax * 1.0, az * 1.0, phase=TAU / 8, depth=0.85), "metal")
    pos = np.array([0, top + 0.34, 0])
    stone(p, "display", "center", pos, Y, r, "setting", up=Z)
    # auréola
    t = np.linspace(0, TAU, 720, endpoint=False)
    ex, ez = ax * r + halo_r * 1.15, az * r + halo_r * 1.15
    if slug == "smeraldo-regale":
        curve = np.stack([np.sign(np.cos(t)) * np.abs(np.cos(t)) ** 0.55 * ex, np.sign(np.sin(t)) * np.abs(np.sin(t)) ** 0.55 * ez], -1)
    else:
        curve = np.stack([np.cos(t) * ex, np.sin(t) * ez], -1)
    seg = np.linalg.norm(np.diff(np.vstack([curve, curve[:1]]), axis=0), axis=1)
    s = np.concatenate([[0], np.cumsum(seg)])
    n = int(s[-1] / (halo_r * 2.02))
    pts = np.vstack([curve, curve[:1]])
    for i in range(n):
        q = s[-1] * i / n
        xz = np.array([np.interp(q, s, pts[:, 0]), np.interp(q, s, pts[:, 1])])
        c = pos + [xz[0], 0.02, xz[1]]
        stone(p, "display", "accent", c, Y, halo_r, up=Z)
        q2 = s[-1] * (i + 0.5) / n
        xz2 = np.array([np.interp(q2, s, pts[:, 0]), np.interp(q2, s, pts[:, 1])]) * 1.07
        p.put("display", "bead", mat(pos + [xz2[0], 0.04, xz2[1]], s=halo_r * 0.3))
    loop = np.stack([curve[::6, 0], np.full(120, -0.07), curve[::6, 1]], -1) + pos
    p.add("seat", sweep(loop, halo_r * 0.55, 8, closed=True, up=(0, 1, 0)), "metal")
    p.put("display", "seat", mat())
    p.save(slug, innerRadius=R_IN)


# ----------------------------------------------------------------- colares
def flat_loop(n=720, w=5.4, h=6.6):
    t = np.linspace(-np.pi, np.pi, n, endpoint=False)
    y = -np.cos(t) * h
    x = np.sin(t) * w * (1 - 0.13 * np.cos(t))
    pts = np.stack([x, y, np.zeros_like(x)], -1)
    return pts, np.tile(Z, (n, 1))


class Path:
    """Curva fechada com o índice 0 na nuca; o meio é a frente."""

    def __init__(self, pts, nrm):
        self.p = np.vstack([pts, pts[:1]])
        self.n = np.vstack([nrm, nrm[:1]])
        self.s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(self.p, axis=0), axis=1))])
        self.length = self.s[-1]

    def at(self, q):
        q = q % self.length
        f = lambda a: np.array([np.interp(q, self.s, a[:, i]) for i in range(3)])
        t = f_next = np.array([np.interp((q + 0.08) % self.length, self.s, self.p[:, i]) for i in range(3)])
        pos = f(self.p)
        return pos, norm(f_next - pos), norm(f(self.n))


def necklace(slug, build, paths_display=None, worn=True, **extras):
    p = Piece()
    std(p)
    groups = {"display": Path(*(paths_display or flat_loop()))}
    if worn:
        for ln in (40, 45, 52):
            groups[f"worn{ln}"] = Path(*mq.neck_path(ln))
    for g, path in groups.items():
        build(p, g, path, g != "display")
    p.save(slug, **extras)


def link_mesh(p, name, length, width, wire):
    if name not in p.meshes:
        u = np.linspace(0, TAU, 28, endpoint=False)
        a, b = length / 2 - width / 2, width / 2
        pts = np.stack([np.cos(u) * b + np.sign(np.cos(u)) * a, np.sin(u) * b, np.zeros_like(u)], -1)
        p.add(name, sweep(pts, wire, 8, closed=True, up=(0, 0, 1)), "metal")


def chain(p, g, path, name, length, width, wire, lift=0.0, skip=None):
    link_mesh(p, name, length, width, wire)
    pitch = length - wire * 3.2
    n = int(path.length / pitch)
    for i in range(n):
        q = path.length * i / n
        if skip and skip(q / path.length):
            continue
        pos, t, nn = path.at(q)
        nn = norm(nn - t * np.dot(nn, t))
        side = np.cross(nn, t)
        a = (0.28 if i % 2 == 0 else 1.29)  # elos alternados
        yy = side * np.cos(a) + nn * np.sin(a)
        p.put(g, name, mat(pos + nn * (lift + width * 0.28), basis(t, yy, np.cross(t, yy))))


def front(path):
    pos, t, n = path.at(path.length / 2)
    down = -Y - n * np.dot(-Y, n)
    if np.linalg.norm(down) < 0.3:
        down = -Y
    down = norm(down)
    return pos, down, norm(n - down * np.dot(n, down))


def b_riviere(p, g, path, worn):
    k = 0.82 if worn else 1.0
    half = path.length / 2
    q, i = half, 0
    placed = []
    span = path.length * 0.34
    while q - half < span:
        u = (q - half) / span
        r = (0.33 - 0.19 * u ** 0.8) * k
        placed.append((q, r))
        r2 = (0.33 - 0.19 * min(1, u + 0.04) ** 0.8) * k
        q += r + r2 + 0.035
        i += 1
    last = placed[-1][0] - half
    for q, r in placed:
        for qq in ([q] if q == half else [q, path.length - q]):
            pos, t, n = path.at(qq)
            n = norm(n - t * np.dot(n, t))
            stone(p, g, "brilliant", pos + n * r * 0.75, n, r, "claw4", up=t)
    chain(p, g, path, "fine", 0.32, 0.17, 0.035, skip=lambda u: abs(u - 0.5) * path.length < last + 0.1)


def b_catena(p, g, path, worn):
    k = 0.8 if worn else 1.0
    chain(p, g, path, "bold", 1.45 * k, 0.9 * k, 0.17 * k)


def b_goccia(stone_mesh, ax, az, r, halo=True, mesh_name="pear"):
    def build(p, g, path, worn):
        k = 0.85 if worn else 1.0
        chain(p, g, path, "fine", 0.38 * k, 0.22 * k, 0.042 * k)
        pos, down, n = front(path)
        if mesh_name not in p.meshes:
            p.add(mesh_name, stone_mesh, "stone")
            p.add("pset", basket(4, ax, az * 1.25, phase=TAU / 8, depth=0.7), "metal")
        rr = r * k
        bail = pos + down * 0.22 + n * 0.14
        stone(p, g, "accent", bail + down * 0.12, n, 0.14 * k, "claw4", up=-down)
        c = bail + down * (0.34 + rr * az * 1.35) + n * rr * 0.45
        # ponta da gota para cima: eixo +Z da pedra aponta para o fecho
        stone(p, g, mesh_name, c, n, rr, up=-down)
        stone(p, g, "pset", c, n, rr, up=-down)
        if halo:
            R = face(n, -down)
            hr = 0.085 * k
            t = np.linspace(0, TAU, 400, endpoint=False)
            zz = np.sin(t)
            cx = np.cos(t) * (0.82 * (1 - 0.12 * np.maximum(zz, 0))) * (rr + hr * 1.3)
            cz = (np.where(zz > 0, zz * (1 + 0.55 * np.maximum(zz, 0) ** 4), zz) - 0.22) * (rr + hr * 1.3)
            pts = np.stack([cx, np.zeros_like(cx), cz], -1)
            d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
            m = int(d[-1] / (hr * 2.05))
            for i in range(m):
                q = d[-1] * i / m
                loc = np.array([np.interp(q, d, pts[:, 0]), 0, np.interp(q, d, pts[:, 2])])
                stone(p, g, "accent", c + R @ loc, n, hr, "cup", up=-down)
    return build


def star_mesh():
    """Símbolo da casa: estrela de oito pontas em relevo facetado."""
    from geometry import Mesh
    v, n, f = [], [], []
    tips = [(TAU * i / 8 + np.pi / 2, (1.0 if i % 2 == 0 else 0.56)) for i in range(8)]
    ring = []
    for a, l in tips:
        ring.append(np.array([np.cos(a) * l, np.sin(a) * l, 0]))
        b = a + TAU / 16
        ring.append(np.array([np.cos(b) * 0.24, np.sin(b) * 0.24, 0]))
    apex, back = np.array([0, 0, 0.22]), np.array([0, 0, -0.1])
    for i in range(16):
        a, b = ring[i], ring[(i + 1) % 16]
        for tri in ((apex, a, b), (back, b, a)):
            nn = norm(np.cross(tri[1] - tri[0], tri[2] - tri[0]))
            base = len(v)
            v.extend(tri)
            n.extend([nn] * 3)
            f.append([base, base + 1, base + 2])
    return Mesh(v, n, f)


def b_stella(p, g, path, worn):
    k = 0.85 if worn else 1.0
    chain(p, g, path, "fine", 0.38 * k, 0.22 * k, 0.042 * k)
    pos, down, n = front(path)
    if "star" not in p.meshes:
        p.add("star", star_mesh(), "metal")
        p.add("loop", torus(0.16, 0.035, 32, 8), "metal")
    s = 1.45 * k
    R = basis(np.cross(-down, n), -down, n)
    c = pos + down * (s + 0.3) + n * 0.3
    p.put(g, "loop", mat(pos + down * 0.14 + n * 0.14, R @ ry(1.1), k))
    p.put(g, "star", mat(c, R, s))
    stone(p, g, "brilliant", c + n * 0.3 * k, n, 0.3 * k, "claw4", up=-down)
    for i, (dx, dy) in enumerate(((0, 1), (-1, 0), (0, -1), (1, 0))):
        for j, (dist, rr) in enumerate(((0.50, 0.095), (0.70, 0.066))):
            d = R @ np.array([dx * dist * s, dy * dist * s, 0.22 * (1 - dist) * s + 0.05])
            stone(p, g, "accent", c + d, n, rr * k, up=-down)


# ---------------------------------------------------------------- pulseiras
W_R = 3.0


def radial(n, R=W_R):
    for i in range(n):
        a = TAU * i / n - np.pi / 2
        d = np.array([np.cos(a), np.sin(a), 0])
        yield i, a, d, d * R


def br_tennis():
    p = Piece()
    std(p)
    r = 0.17
    n = int(TAU * W_R / (r * 2.16))
    link_mesh(p, "hinge", 0.3, 0.16, 0.04)
    for i, a, d, pos in radial(n):
        stone(p, "display", "brilliant", pos + d * 0.12, d, r, "claw4", up=Z)
        b = a + TAU / n / 2
        db = np.array([np.cos(b), np.sin(b), 0])
        t = np.cross(Z, db)
        for z in (-0.09, 0.09):
            p.put("display", "hinge", mat(db * (W_R - 0.01) + Z * z, basis(t, Z, np.cross(t, Z))))
    p.save("tennis-eterno", innerRadius=W_R - 0.1)


def br_onda():
    p = Piece()
    std(p)
    u = np.linspace(0, TAU, 640, endpoint=False)
    rad = np.stack([np.cos(u), np.sin(u), np.zeros_like(u)], -1)
    for k, phase in enumerate((0, np.pi)):
        w = 11 * u + phase
        pts = rad * (W_R + 0.17 + 0.19 * np.cos(w))[:, None] + np.outer(0.19 * np.sin(w), Z)
        p.add(f"twist{k}", sweep(pts, 0.135, 12, closed=True), "metal")
        p.put("display", f"twist{k}", mat())
    for i, a, d, pos in radial(11):
        a2 = TAU * i / 11 + TAU / 44
        d2 = np.array([np.cos(a2), np.sin(a2), 0])
        stone(p, "display", "accent", d2 * (W_R + 0.42), d2, 0.12, "claw4", up=Z)
    p.save("bracciale-onda", innerRadius=W_R - 0.14)


def br_rosa():
    p = Piece()
    std(p)
    p.add("gemoval", oval(0.76), "stone")
    p.add("obez", bezel(0.76, 1.0), "metal")
    link_mesh(p, "ov", 0.92, 0.56, 0.085)
    n = 11
    for i, a, d, pos in radial(n):
        t = np.cross(Z, d)
        stone(p, "display", "gemoval", pos + d * 0.14, d, 0.34, "obez", up=t)
        b = a + TAU / n / 2
        db = np.array([np.cos(b), np.sin(b), 0])
        tb = np.cross(Z, db)
        p.put("display", "ov", mat(db * (W_R + 0.06), basis(tb, Z, np.cross(tb, Z))))
        for off in (-0.22, 0.22):
            c = b + off
            dc = np.array([np.cos(c), np.sin(c), 0])
            tc = np.cross(Z, dc)
            p.put("display", "ov", mat(dc * (W_R + 0.03), basis(tc, dc, np.cross(tc, dc)), 0.55))
    p.save("intreccio-rosa", innerRadius=W_R - 0.1)


# ------------------------------------------------------------------ brincos
def earring(slug, build, **extras):
    p = Piece()
    std(p)
    build(p, "single", np.zeros(3))
    for x, yaw in ((-1.15, 0.22), (1.15, -0.22)):
        build(p, "display", np.array([x, 0, 0]), yaw)
    p.save(slug, **extras)


def post(p, g, o, R):
    if "post" not in p.meshes:
        p.add("post", sweep([[0, 0, -0.1], [0, 0, -0.95]], 0.045, 8), "metal")
    p.put(g, "post", mat(o, R))


def e_studs(p, g, o, yaw=0):
    R = ry(yaw)
    stone(p, g, "brilliant", o + R @ Z * 0.18, R @ Z, 0.42, "claw4")
    post(p, g, o, R)


def e_drops(p, g, o, yaw=0):
    R = ry(yaw)
    n = R @ Z
    if "pear" not in p.meshes:
        p.add("pear", pear(), "stone")
        p.add("pset", basket(4, 0.82, 1.25, phase=TAU / 8, depth=0.7), "metal")
        p.add("loop", torus(0.11, 0.028, 24, 8), "metal")
    stone(p, g, "accent", o + n * 0.12, n, 0.2, "claw4")
    post(p, g, o, R)
    for i, y in enumerate((-0.42, -0.72)):
        p.put(g, "loop", mat(o + [0, y + 0.15, 0.0] + n * 0.06, R @ ry(1.3)))
        stone(p, g, "accent", o + [0, y, 0] + n * 0.12, n, 0.12, "cup")
    c = o + np.array([0, -1.65, 0]) + n * 0.2
    stone(p, g, "pear", c, n, 0.52, up=Y)
    stone(p, g, "pset", c, n, 0.52, up=Y)
    t = np.linspace(0, TAU, 17, endpoint=False) + np.pi / 2
    for a in t:
        zz = np.sin(a)
        x = np.cos(a) * 0.82 * (1 - 0.12 * max(zz, 0)) * 0.66
        y = ((zz * (1 + 0.55 * max(zz, 0) ** 4) if zz > 0 else zz) - 0.22) * 0.66
        stone(p, g, "accent", c + R @ np.array([x, y, 0]), n, 0.095, "cup")


def e_hoops(p, g, o, yaw=0):
    # aro pendurado no lóbulo, ligeiramente voltado para o observador
    R = ry(yaw + (0.95 if g == "display" else np.pi / 2 - 0.45))
    rad = 0.95
    if "hoop" not in p.meshes:
        p.add("hoop", torus(rad, 0.13, 72, 14, flat=1.15), "metal")
    centre = o + np.array([0, -rad + 0.08, 0])
    p.put(g, "hoop", mat(centre, R))
    for i in range(30):
        a = TAU * i / 30
        if np.cos(a - np.pi * 1.5) < -0.55:
            continue
        d = np.array([np.cos(a), np.sin(a), 0])
        stone(p, g, "accent", centre + R @ (d * (rad + 0.12)), R @ d, 0.098, up=R @ Z)


# ----------------------------------------------------------------- manequins
def mannequins():
    for slug, mesh in (("busto", mq.bust_mesh()), ("mao", mq.hand_mesh())):
        p = Piece()
        p.add(slug, mesh, "skin")
        p.put("display", slug, mat())
        p.save(slug)
    lobe = mq.LOBE
    anchors = {
        "fingers": mq.ring_anchors(),
        "wrist": {"position": [0, -1.2, 0], "axis": [0, 1, 0], "radiusX": 2.75, "radiusZ": 2.05},
        "lobes": [{"position": [float(lobe[0]) * s, float(lobe[1]), float(lobe[2])], "yaw": 0.95 * s} for s in (1, -1)],
    }
    with open(os.path.join(OUT, "anchors.json"), "w") as fh:
        json.dump(anchors, fh)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    mannequins()
    ring_solitaire()
    ring_eternity()
    halo_ring("smeraldo-regale", emerald(0.74), 0.74, 1.0, 0.42, 0.085)
    halo_ring("rosa-divina", oval(0.76), 0.76, 1.0, 0.40, 0.08)
    necklace("riviera-di-luce", b_riviere)
    necklace("catena-milano", b_catena)
    necklace("goccia-zaffiro", b_goccia(pear(), 0.82, 1.0, 0.72))
    necklace("stella-di-luce", b_stella)
    necklace("lacrima-rubino", b_goccia(pear(), 0.82, 1.0, 0.55, halo=False))
    br_tennis()
    br_onda()
    br_rosa()
    earring("punto-luce", e_studs)
    earring("gocce-smeraldo", e_drops)
    earring("cerchi-brera", e_hoops)
