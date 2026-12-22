"""Imagens de estúdio renderizadas a partir dos próprios modelos GLB.

Uso:  python3 scripts/render.py [nome ...]      (sem argumentos: todas)
Requer g++, numpy, opencv e Pillow.
"""
import json
import os
import struct
import subprocess
import sys
import tempfile
import time
import numpy as np
import cv2
from PIL import Image
from geometry import TAU, mat, rx, ry, rz, norm

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
MODELS = os.path.join(ROOT, "public", "models")
OUT = os.path.join(ROOT, "public", "images")
BIN = os.path.join(tempfile.gettempdir(), "lusso-render")


def lin(hexcolor):
    c = np.array([int(hexcolor[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return tuple(np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4))


METALS = {"ouro-amarelo": (0.93, 0.70, 0.36), "ouro-branco": (0.80, 0.78, 0.74),
          "ouro-rose": (0.93, 0.62, 0.50), "platina": (0.70, 0.70, 0.69)}
# cor, índice de refração, absorção, dispersão
STONES = {"diamante": ((1, 1, 1), 2.42, 0.0, 0.035), "esmeralda": ((0.10, 0.62, 0.36), 1.58, 2.4, 0.008),
          "safira": ((0.08, 0.17, 0.66), 1.77, 2.4, 0.01), "rubi": ((0.72, 0.025, 0.09), 1.77, 2.0, 0.01),
          "safira-rosa": ((0.95, 0.40, 0.55), 1.77, 1.4, 0.01)}


# ------------------------------------------------------------------ leitura GLB
def load_glb(slug):
    data = open(os.path.join(MODELS, slug + ".glb"), "rb").read()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20:20 + jlen])
    bin_start = 20 + jlen + 8

    def acc(i):
        a = g["accessors"][i]
        v = g["bufferViews"][a["bufferView"]]
        dtype = {5120: np.int8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32}[a["componentType"]]
        n = 3 if a["type"] == "VEC3" else 1
        stride = v.get("byteStride", n * dtype().itemsize) // dtype().itemsize
        raw = np.frombuffer(data, dtype, a["count"] * stride, bin_start + v["byteOffset"]).reshape(a["count"], stride)
        out = raw[:, :n].astype(np.float64)
        return out / 127 if a.get("normalized") else out

    meshes = []
    for m in g["meshes"]:
        p = m["primitives"][0]
        meshes.append((acc(p["attributes"]["POSITION"]), acc(p["attributes"]["NORMAL"]),
                       acc(p["indices"]).astype(np.int64).reshape(-1, 3), g["materials"][p["material"]]["name"]))
    groups = {}
    for s in g["scenes"]:
        groups[s["name"]] = [(meshes[g["nodes"][i]["mesh"]], np.array(g["nodes"][i]["matrix"]).reshape(4, 4).T) for i in s["nodes"]]
    return groups


class Scene:
    def __init__(self):
        self.mats, self.keys, self.tris, self.focus_pts = [], {}, [], []

    def material(self, kind, color, rough=0.0, ior=1.5, absorb=0.0, extra=0.0):
        key = (kind, tuple(color), rough, ior, absorb, extra)
        if key not in self.keys:
            self.keys[key] = len(self.mats)
            self.mats.append([kind, *color, rough, ior, absorb, extra])
        return self.keys[key]

    def add(self, v, n, f, mid, matrix=None, frame=False):
        if matrix is not None:
            v = v @ matrix[:3, :3].T + matrix[:3, 3]
            n = norm(n @ np.linalg.inv(matrix[:3, :3]))
        row = np.hstack([v[f].reshape(len(f), 9), n[f].reshape(len(f), 9), np.full((len(f), 1), mid)])
        self.tris.append(row.astype(np.float32))
        if frame:
            self.focus_pts.append(v)

    def jewel(self, slug, metal, stone="diamante", group="display", at=None, frame=True, accent="diamante", skin=None):
        at = np.eye(4) if at is None else at
        for (v, n, f, name), m in load_glb(slug)[group]:
            if name == "metal":
                mid = self.material(1, METALS[metal], rough=0.045)
            elif name == "skin":
                mid = self.material(3, skin or lin("#ddd5ca"), rough=0.22)
            else:
                c, ior, ab, disp = STONES[stone if name == "stone" else accent]
                mid = self.material(2, c, ior=ior, absorb=ab, extra=disp)
            self.add(v, n, f, mid, at @ m, frame)

    def bounds(self):
        p = np.vstack(self.focus_pts)
        return p.min(0), p.max(0)

    def box(self, lo, hi, color, bevel=0.06):
        lo, hi = np.array(lo, float), np.array(hi, float)
        pts = []
        for i in range(8):
            corner = np.array([hi[k] if i >> k & 1 else lo[k] for k in range(3)])
            for k in range(3):
                q = corner.copy()
                q[k] += -bevel if i >> k & 1 else bevel
                pts.append(q)
        from geometry import facet_hull
        m = facet_hull(pts)
        self.add(m.v.astype(float), m.n.astype(float), m.f.astype(np.int64), self.material(4, color))

    def cylinder(self, centre, r, y0, y1, color, seg=96, bevel=0.08):
        profile = [(0, y1), (r - bevel, y1), (r, y1 - bevel), (r, y0), (0, y0)]
        v, n, f = [], [], []
        for (r0, a), (r1, b) in zip(profile[:-1], profile[1:]):
            nr, ny = a - b, r1 - r0
            base = len(v)
            for i in range(seg + 1):
                t = TAU * i / seg
                c, s = np.cos(t), np.sin(t)
                for rr, yy in ((r0, a), (r1, b)):
                    v.append([centre[0] + c * rr, yy, centre[1] + s * rr])
                    n.append(norm([c * nr, ny, s * nr]))
            for i in range(seg):
                k = base + 2 * i
                f += [[k, k + 1, k + 3], [k, k + 3, k + 2]]
        self.add(np.array(v), np.array(n), np.array(f), self.material(4, color))

    def silk(self, y, color, size=16.0, amp=0.9, seed=1, res=170):
        xs = np.linspace(-size, size, res)
        X, Z = np.meshgrid(xs, xs, indexing="ij")
        rng = np.random.default_rng(seed)
        H = np.zeros_like(X)
        for k in range(5):
            a, ph = rng.uniform(-0.5, 0.9), rng.uniform(0, TAU)
            f = 0.32 + 0.17 * k
            u = X * np.cos(a) + Z * np.sin(a) + 1.3 * np.sin(Z * 0.23 + k)
            H += np.abs(np.sin(u * f + ph)) ** 1.6 / (1 + 0.8 * k)
        calm = np.clip((np.hypot(X, Z) - 1.6) / 6, 0.07, 1)
        H = y + (H - H.min()) * amp * calm - amp * 0.12
        v = np.stack([X, H, Z], -1).reshape(-1, 3)
        gx, gz = np.gradient(H, xs[1] - xs[0])
        n = norm(np.stack([-gx, np.ones_like(H), -gz], -1).reshape(-1, 3))
        i = np.arange(res * res).reshape(res, res)
        a, b, c, d = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel()
        f = np.concatenate([np.stack([a, c, b], 1), np.stack([a, d, c], 1)])
        self.add(v, n, f, self.material(3, color, rough=0.5))


def render(name, scene, size=(900, 1125), spp=80, az=0.0, el=25.0, fov=24.0, fill=0.74, shift=(0.0, 0.0),
           floor=None, floor_color="#ece7df", floor_type=0, bg=("#f3efe8", "#fbfaf7"), sun=(-0.55, 0.75, 0.38),
           sun_power=0.75, sun_soft=0.14, gobo=0.0, env=1.0, aperture=0.0, focus_offset=0.0):
    t0 = time.time()
    lo, hi = scene.bounds()
    pts = np.vstack(scene.focus_pts)
    floor = lo[1] if floor is None else floor
    W, H = size
    a, e = np.radians(az), np.radians(el)
    back = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)])
    fw = -back
    right = norm(np.cross(fw, [0, 1, 0]))
    up = np.cross(right, fw)
    th = np.tan(np.radians(fov) / 2)
    target = (lo + hi) / 2
    dist = 10.0
    for _ in range(4):
        d0, d1 = 0.5, 600.0
        for _ in range(40):
            dist = (d0 + d1) / 2
            rel = pts - (target + back * dist)
            z = rel @ fw
            x = rel @ right / (z * th * W / H)
            y = rel @ up / (z * th)
            ok = z.min() > 0.2 and max(np.ptp(x), np.ptp(y)) / 2 < fill
            d0, d1 = (d0, dist) if ok else (dist, d1)
        target = target + right * ((x.max() + x.min()) / 2) * dist * th * W / H + up * ((y.max() + y.min()) / 2) * dist * th
    target = target - right * shift[0] * dist * th - up * shift[1] * dist * th
    eye = target + back * dist
    focus = dist + focus_offset
    head = [W, H, spp, floor, floor_type, np.radians(fov), aperture, focus, *eye, *target,
            *lin(floor_color), *lin(bg[1]), *lin(bg[0]), *norm(sun), *(np.array([1.0, 0.94, 0.86]) * sun_power),
            sun_soft, gobo, env, 1.0]
    tris = np.vstack(scene.tris)
    with tempfile.TemporaryDirectory() as tmp:
        src, dst = os.path.join(tmp, "s.bin"), os.path.join(tmp, "o.raw")
        with open(src, "wb") as fh:
            fh.write(np.array(head, np.float32).tobytes())
            fh.write(struct.pack("<i", len(scene.mats)) + np.array(scene.mats, np.float32).tobytes())
            fh.write(struct.pack("<i", len(tris)) + tris.tobytes())
        subprocess.run([BIN, src, dst], check=True)
        img = np.fromfile(dst, np.float32).reshape(H, W, 3)
    develop(name, img)
    print(f"{name}: {len(tris)} triângulos, {time.time() - t0:.0f}s", flush=True)


def develop(name, img):
    """Revelação: brilho discreto, compressão suave de altas luzes e sRGB."""
    hot = np.clip(img - 1.6, 0, 6).astype(np.float32)
    glint = cv2.GaussianBlur(hot, (0, 0), 3) * 0.22
    for k in (np.ones((1, 23), np.float32) / 23, np.ones((23, 1), np.float32) / 23):
        glint += cv2.filter2D(hot, -1, k) * 0.16
    x = img + glint
    x = np.where(x < 0.78, x, 0.78 + 0.22 * (1 - np.exp(-(x - 0.78) / 0.3)))
    x = np.clip(x, 0, 1)
    x = np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - 0.055)
    h, w = x.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    vig = 1 - 0.07 * (((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2) * 2) ** 1.4
    x = x * vig[..., None]
    rgb = (np.clip(x, 0, 1) * 255 + np.random.default_rng(3).uniform(-0.5, 0.5, x.shape)).clip(0, 255).astype(np.uint8)
    rgb = cv2.fastNlMeansDenoisingColored(rgb, None, 2.6, 2.6, 5, 15)
    Image.fromarray(rgb).save(os.path.join(OUT, name + ".webp"), quality=86, method=6)


def build():
    os.makedirs(OUT, exist_ok=True)
    subprocess.run(["g++", "-O3", "-march=native", "-ffast-math", "-fno-finite-math-only", "-pthread",
                    os.path.join(ROOT, "scripts", "render.cpp"), "-o", BIN], check=True)


if __name__ == "__main__":
    sys.modules.setdefault("render", sys.modules[__name__])  # shots.py importa daqui
    from shots import SHOTS
    build()
    wanted = sys.argv[1:] or list(SHOTS)
    for key in wanted:
        SHOTS[key](key)
