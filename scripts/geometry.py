"""Geometria paramétrica das joias (unidade: centímetros) e escrita de GLB.

Tudo aqui gera malhas 3D reais. Para trocar uma peça demonstrativa pelo
modelo do fabricante, basta substituir o .glb em public/models/ mantendo os
nomes de material: metal, stone, accent.
"""
import json
import struct
import numpy as np
from scipy.spatial import ConvexHull

TAU = np.pi * 2


def norm(v):
    v = np.asarray(v, float)
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


class Mesh:
    def __init__(self, v, n, f):
        self.v = np.asarray(v, np.float32)
        self.n = np.asarray(n, np.float32)
        self.f = np.asarray(f, np.uint32)


def smooth_normals(v, f):
    n = np.zeros_like(v)
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for i in range(3):
        np.add.at(n, f[:, i], fn)
    return norm(n)


def merge(*meshes):
    vs, ns, fs, off = [], [], [], 0
    for m in meshes:
        vs.append(m.v)
        ns.append(m.n)
        fs.append(m.f + off)
        off += len(m.v)
    return Mesh(np.vstack(vs), np.vstack(ns), np.vstack(fs))


def mat(t=(0, 0, 0), r=None, s=1.0):
    m = np.eye(4)
    r = np.eye(3) if r is None else np.asarray(r, float)
    s = np.asarray([s] * 3 if np.isscalar(s) else s, float)
    m[:3, :3] = r * s
    m[:3, 3] = t
    return m


def rx(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def ry(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def rz(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def basis(x, y, z):
    return np.column_stack([norm(x), norm(y), norm(z)])


def transform(m, matrix):
    v = m.v @ matrix[:3, :3].T + matrix[:3, 3]
    n = norm(m.n @ np.linalg.inv(matrix[:3, :3]))
    return Mesh(v, n, m.f)


# ---------------------------------------------------------------- primitivas
def sweep(points, radii, sides=12, closed=False, flat=1.0, up=None):
    """Tubo ao longo de uma curva; `flat` achata a secção no segundo eixo."""
    p = np.asarray(points, float)
    k = len(p)
    radii = np.full(k, radii) if np.isscalar(radii) else np.asarray(radii, float)
    t = np.roll(p, -1, 0) - np.roll(p, 1, 0)
    if not closed:
        t[0] = p[1] - p[0]
        t[-1] = p[-1] - p[-2]
    t = norm(t)
    ref = np.array([0, 0, 1.0]) if up is None else np.asarray(up, float)
    if abs(np.dot(t[0], ref)) > 0.95:
        ref = np.array([1.0, 0, 0])
    a = norm(ref - t[0] * np.dot(ref, t[0]))
    frames = []
    for i in range(k):
        a = norm(a - t[i] * np.dot(a, t[i]))
        frames.append((a, np.cross(t[i], a)))
    ang = np.linspace(0, TAU, sides, endpoint=False)
    v = np.array([p[i] + radii[i] * (np.cos(g) * frames[i][0] * flat + np.sin(g) * frames[i][1])
                  for i in range(k) for g in ang])
    f = []
    for i in range(k if closed else k - 1):
        j = (i + 1) % k
        for s in range(sides):
            s2 = (s + 1) % sides
            f += [[i * sides + s, i * sides + s2, j * sides + s2], [i * sides + s, j * sides + s2, j * sides + s]]
    if not closed:
        for end, order in ((0, -1), (k - 1, 1)):
            c = len(v)
            v = np.vstack([v, p[end]])
            for s in range(sides):
                tri = [c, end * sides + s, end * sides + (s + 1) % sides]
                f.append(tri if order > 0 else tri[::-1])
    f = np.array(f)
    return Mesh(v, smooth_normals(v, f), f)


def torus(R, r, seg=96, sides=16, flat=1.0, rx_scale=1.0):
    """Anel no plano XY (eixo Z). `flat` alarga a banda no eixo Z."""
    u = np.linspace(0, TAU, seg, endpoint=False)
    w = np.linspace(0, TAU, sides, endpoint=False)
    U, W = np.meshgrid(u, w, indexing="ij")
    cr = R + r * np.cos(W)
    v = np.stack([cr * np.cos(U) * rx_scale, cr * np.sin(U), r * np.sin(W) * flat], -1).reshape(-1, 3)
    f = []
    for i in range(seg):
        for j in range(sides):
            a = i * sides + j
            b = ((i + 1) % seg) * sides + j
            c = ((i + 1) % seg) * sides + (j + 1) % sides
            d = i * sides + (j + 1) % sides
            f += [[a, b, c], [a, c, d]]
    f = np.array(f)
    return Mesh(v, smooth_normals(v, f), f)


def sphere(r=1.0, seg=14, rings=10):
    v = []
    for i in range(rings + 1):
        th = np.pi * i / rings
        for j in range(seg):
            ph = TAU * j / seg
            v.append([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)])
    v = np.array(v)
    f = []
    for i in range(rings):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            c, d = a + seg, b + seg
            if i > 0:
                f.append([a, b, d])
            if i < rings - 1:
                f.append([a, d, c])
    return Mesh(v * r, v, f)


# ---------------------------------------------------------------- lapidações
def facet_hull(points):
    """Malha facetada (normais planas) do casco convexo dos pontos."""
    p = np.asarray(points, float)
    hull = ConvexHull(p)
    v, n, f = [], [], []
    for simplex, eq in zip(hull.simplices, hull.equations):
        tri = p[simplex]
        nn = eq[:3]
        if np.dot(np.cross(tri[1] - tri[0], tri[2] - tri[0]), nn) < 0:
            tri = tri[::-1]
        base = len(v)
        v.extend(tri)
        n.extend([nn] * 3)
        f.append([base, base + 1, base + 2])
    return Mesh(v, n, f)


def _brilliant_points():
    pts = []
    for i in range(8):  # mesa
        a = TAU * i / 8 + TAU / 16
        pts.append([0.56 * np.cos(a), 0.34, 0.56 * np.sin(a)])
    for i in range(8):  # vértices dos bezéis
        a = TAU * i / 8
        pts.append([0.80 * np.cos(a), 0.215, 0.80 * np.sin(a)])
    for i in range(16):  # cintura
        a = TAU * i / 16
        for y in (0.045, -0.015):
            pts.append([np.cos(a), y, np.sin(a)])
    for i in range(8):  # pavilhão
        a = TAU * i / 8 + TAU / 16
        pts.append([0.30 * np.cos(a), -0.615, 0.30 * np.sin(a)])
    pts.append([0, -0.855, 0])
    return np.array(pts)


def brilliant():
    return facet_hull(_brilliant_points())


def oval(ax=0.78):
    p = _brilliant_points().copy()
    p[:, 0] *= ax
    return facet_hull(p)


def pear():
    p = _brilliant_points().copy()
    z = p[:, 2].copy()
    pos = np.maximum(z, 0)
    rad = np.maximum(np.hypot(p[:, 0], p[:, 2]), 1e-6)
    stretch = 1 + 0.55 * (pos / rad) ** 4
    p[:, 2] = np.where(z > 0, z * stretch, z)
    p[:, 0] *= 0.82 * (1 - 0.12 * (pos / rad))
    p[:, 2] -= 0.22
    return facet_hull(p)


def emerald(ax=0.74):
    """Lapidação em degraus, cantos cortados."""
    def ring(sx, sz, y, c):
        return [[x, y, z] for x, z in [(sx - c, sz), (-sx + c, sz), (-sx, sz - c), (-sx, -sz + c),
                                       (-sx + c, -sz), (sx - c, -sz), (sx, -sz + c), (sx, sz - c)]]
    pts = []
    pts += ring(ax * 0.62, 0.66, 0.34, 0.16)
    pts += ring(ax * 0.84, 0.86, 0.23, 0.23)
    pts += ring(ax, 1.0, 0.05, 0.28)
    pts += ring(ax, 1.0, -0.03, 0.28)
    pts += ring(ax * 0.80, 0.84, -0.34, 0.23)
    pts += ring(ax * 0.52, 0.62, -0.58, 0.16)
    pts += ring(ax * 0.10, 0.28, -0.74, 0.04)
    return facet_hull(pts)


def basket(n=4, ax=1.0, az=1.0, phase=None, depth=0.9):
    """Cravação em garras para uma pedra de raio 1 (eixo +Y)."""
    phase = TAU / (2 * n) if phase is None else phase
    parts = []
    for i in range(n):
        a = phase + TAU * i / n
        d = np.array([np.cos(a) * ax, 0, np.sin(a) * az])
        path = [d * 0.42 + [0, -depth, 0], d * 0.78 + [0, -depth * 0.55, 0], d * 1.04 + [0, -0.08, 0], d * 1.02 + [0, 0.16, 0], d * 0.90 + [0, 0.27, 0]]
        parts.append(sweep(path, [0.12, 0.11, 0.10, 0.09, 0.075], 8))
        parts.append(transform(sphere(0.095, 8, 6), mat(d * 0.90 + [0, 0.27, 0])))
    for y, k, r in ((-0.42, 0.82, 0.065), (-depth, 0.43, 0.09)):
        u = np.linspace(0, TAU, 48, endpoint=False)
        pts = np.stack([np.cos(u) * ax * k, np.full_like(u, y), np.sin(u) * az * k], -1)
        parts.append(sweep(pts, r, 8, closed=True, up=(0, 1, 0)))
    return merge(*parts)


def bezel(ax=1.0, az=1.0):
    u = np.linspace(0, TAU, 40, endpoint=False)
    ring = lambda k, y: np.stack([np.cos(u) * ax * k, np.full_like(u, y), np.sin(u) * az * k], -1)
    return merge(sweep(ring(1.08, 0.04), 0.13, 8, closed=True, up=(0, 1, 0)),
                 sweep(ring(0.78, -0.5), 0.09, 8, closed=True, up=(0, 1, 0)))


# ---------------------------------------------------------------- escrita GLB
def write_glb(path, meshes, groups, extras=None):
    """meshes: {nome: (Mesh, material)}; groups: {grupo: [(nome, matriz4x4)]}."""
    buf = bytearray()
    views, accessors, gmeshes, materials, nodes, scenes = [], [], [], [], [], []
    mat_index = {}

    def view(data, target, stride=None):
        while len(buf) % 4:
            buf.append(0)
        d = {"buffer": 0, "byteOffset": len(buf), "byteLength": len(data), "target": target}
        if stride:
            d["byteStride"] = stride
        buf.extend(data)
        views.append(d)
        return len(views) - 1

    def accessor(v, ctype, typ, count, normalized=False, mn=None, mx=None):
        d = {"bufferView": v, "componentType": ctype, "count": count, "type": typ}
        if normalized:
            d["normalized"] = True
        if mn is not None:
            d["min"], d["max"] = mn, mx
        accessors.append(d)
        return len(accessors) - 1

    order, dequant = {}, {}
    for name, (m, material) in meshes.items():
        lo, hi = m.v.min(0).astype(float), m.v.max(0).astype(float)
        centre = (lo + hi) / 2
        scale = max((hi - lo).max() / 2, 1e-6) / 32000.0
        q = np.round((m.v - centre) / scale).astype(np.int16)
        qp = np.zeros((len(q), 4), np.int16)
        qp[:, :3] = q
        qn = np.zeros((len(q), 4), np.int8)
        qn[:, :3] = np.round(np.clip(m.n, -1, 1) * 127).astype(np.int8)
        small = len(m.v) < 65535
        idx = m.f.astype(np.uint16 if small else np.uint32).tobytes()
        pa = accessor(view(qp.tobytes(), 34962, 8), 5122, "VEC3", len(q), mn=q.min(0).tolist(), mx=q.max(0).tolist())
        na = accessor(view(qn.tobytes(), 34962, 4), 5120, "VEC3", len(q), normalized=True)
        ia = accessor(view(idx, 34963), 5123 if small else 5125, "SCALAR", m.f.size)
        if material not in mat_index:
            mat_index[material] = len(materials)
            metal = material == "metal"
            materials.append({"name": material, "pbrMetallicRoughness": {
                "baseColorFactor": [0.9, 0.72, 0.42, 1] if metal else [0.95, 0.95, 0.97, 1],
                "metallicFactor": 1.0 if metal else 0.0, "roughnessFactor": 0.18 if metal else 0.05}})
        gmeshes.append({"name": name, "primitives": [{"attributes": {"POSITION": pa, "NORMAL": na}, "indices": ia, "material": mat_index[material]}]})
        order[name] = len(gmeshes) - 1
        dequant[name] = mat(centre, s=scale)

    for gname, items in groups.items():
        ids = []
        for mesh_name, matrix in items:
            full = matrix @ dequant[mesh_name]
            nodes.append({"mesh": order[mesh_name], "matrix": [round(float(x), 9) for x in full.T.flatten()]})
            ids.append(len(nodes) - 1)
        scenes.append({"name": gname, "nodes": ids})

    gltf = {"asset": {"version": "2.0", "generator": "Luce e Lusso atelier"}, "scene": 0, "scenes": scenes,
            "nodes": nodes, "meshes": gmeshes, "materials": materials, "accessors": accessors,
            "bufferViews": views, "buffers": [{"byteLength": len(buf)}],
            "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"]}
    if extras:
        gltf["extras"] = extras
    js = json.dumps(gltf, separators=(",", ":")).encode()
    js += b" " * (-len(js) % 4)
    while len(buf) % 4:
        buf.append(0)
    with open(path, "wb") as fh:
        fh.write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(buf)))
        fh.write(struct.pack("<II", len(js), 0x4E4F534A) + js)
        fh.write(struct.pack("<II", len(buf), 0x004E4942) + bytes(buf))
