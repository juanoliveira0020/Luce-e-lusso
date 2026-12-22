"""Direção de arte de cada imagem: cenário, luz e enquadramento."""
import numpy as np
from geometry import TAU, mat, rx, ry, rz, brilliant, emerald, oval
from render import Scene, render, lin, STONES

SHOTS = {}

FLAT = mat((0, 0, 0), rx(-np.pi / 2))

# ambientes: fundo (baixo, alto), chão, textura
PEARL = dict(bg=("#efebe4", "#fbfaf8"), floor_color="#eeeae3", floor_type=0)
IVORY = dict(bg=("#e9e1d3", "#f8f4ec"), floor_color="#e3d8c5", floor_type=1)
MARBLE = dict(bg=("#e8e6e2", "#f9f8f6"), floor_color="#e9e7e3", floor_type=2)
BLUSH = dict(bg=("#ead7d0", "#f8eeea"), floor_color="#e7d1c8", floor_type=0)
CHAMPAGNE = dict(bg=("#d5ccbc", "#eee9df"), floor_color="#d8cfbf", floor_type=0)


def ring(slug, metal, stone, look, second):
    def still(name):
        s = Scene()
        s.jewel(slug, metal, stone, at=mat((0, 0, 0), ry(0.45)))
        render(name, s, el=21, fill=0.6, shift=(0, -0.04), gobo=0.28, **look)

    def detail(name):
        s = Scene()
        s.jewel(slug, metal, stone, at=mat((0, 0, 0), ry(-0.75) @ rz(0.16)))
        render(name, s, el=36, az=8, fill=0.93, shift=(0.04, -0.06), aperture=0.11, focus_offset=-0.55,
               sun=(0.6, 0.65, 0.3), **second)

    SHOTS[slug], SHOTS[slug + "-2"] = still, detail


def necklace(slug, metal, stone, look, second, crop):
    def pick(s, limit):
        # enquadra apenas a parte frontal do colar
        p = np.vstack(s.focus_pts)
        s.focus_pts = [p[p[:, 2] > limit]]

    def still(name):
        s = Scene()
        s.jewel(slug, metal, stone, at=FLAT)
        pick(s, crop)
        render(name, s, el=66, fill=0.84, sun=(-0.6, 0.7, -0.35), sun_power=0.7, **look)

    def detail(name):
        s = Scene()
        s.jewel(slug, metal, stone, at=mat((0, 0, 0), ry(0.35)) @ FLAT)
        p = np.vstack(s.focus_pts)
        s.focus_pts = [p[(p[:, 2] > 4.2) & (np.abs(p[:, 0]) < 3.2)]]
        render(name, s, el=44, az=4, fill=0.86, aperture=0.14, sun=(0.55, 0.7, 0.2), **second)

    SHOTS[slug], SHOTS[slug + "-2"] = still, detail


def bracelet(slug, metal, stone, look, second):
    def still(name):
        s = Scene()
        s.jewel(slug, metal, stone, at=mat((0, 0, 0), ry(0.3) @ rx(-np.pi / 2 + 0.16)))
        render(name, s, el=43, fill=0.8, gobo=0.25, **look)

    def detail(name):
        s = Scene()
        s.jewel(slug, metal, stone, at=mat((0, 0, 0), ry(-0.5) @ rx(-np.pi / 2)))
        p = np.vstack(s.focus_pts)
        s.focus_pts = [p[(p[:, 2] > 1.2) & (p[:, 0] > -1.8)]]
        render(name, s, el=30, az=14, fill=0.92, aperture=0.16, sun=(0.6, 0.6, 0.25), **second)

    SHOTS[slug], SHOTS[slug + "-2"] = still, detail


ring("solitario-aurora", "ouro-branco", "diamante", PEARL, IVORY)
ring("eternita", "platina", "diamante", MARBLE, CHAMPAGNE)
ring("smeraldo-regale", "ouro-amarelo", "esmeralda", IVORY, PEARL)
ring("rosa-divina", "ouro-rose", "safira-rosa", BLUSH, MARBLE)
necklace("riviera-di-luce", "ouro-branco", "diamante", CHAMPAGNE, PEARL, -0.5)
necklace("catena-milano", "ouro-amarelo", "diamante", IVORY, MARBLE, -0.8)
necklace("goccia-zaffiro", "ouro-branco", "safira", PEARL, IVORY, 2.6)
necklace("stella-di-luce", "ouro-amarelo", "diamante", MARBLE, CHAMPAGNE, 2.6)
necklace("lacrima-rubino", "ouro-amarelo", "rubi", IVORY, PEARL, 2.8)
bracelet("tennis-eterno", "ouro-branco", "diamante", MARBLE, CHAMPAGNE)
bracelet("bracciale-onda", "ouro-amarelo", "diamante", IVORY, PEARL)
bracelet("intreccio-rosa", "ouro-rose", "safira-rosa", BLUSH, IVORY)


def studs(name, look=PEARL, detail=False):
    s = Scene()
    s.jewel("punto-luce", "ouro-branco", at=mat((0, 0, 0), rx(-0.28)))
    lo, _ = s.bounds()
    s.cylinder((0, -0.6), 2.5, lo[1] - 1.6, lo[1] - 0.02, lin("#e7e1d7"))
    if detail:
        render(name, s, el=24, az=28, fill=0.8, aperture=0.1, floor=lo[1] - 1.6, sun=(0.5, 0.7, 0.4), **IVORY)
    else:
        render(name, s, el=18, fill=0.62, floor=lo[1] - 1.6, gobo=0.25, **look)


SHOTS["punto-luce"] = studs
SHOTS["punto-luce-2"] = lambda n: studs(n, detail=True)


def drops(name, detail=False):
    s = Scene()
    s.jewel("gocce-smeraldo", "ouro-amarelo", "esmeralda", at=mat((0, 0, 0), ry(0.22) @ rx(-np.pi / 2)))
    if detail:
        render(name, s, el=42, az=24, fill=0.82, aperture=0.12, sun=(0.6, 0.65, 0.2), **PEARL)
    else:
        render(name, s, el=72, fill=0.72, sun=(-0.6, 0.65, -0.4), **IVORY)


SHOTS["gocce-smeraldo"] = drops
SHOTS["gocce-smeraldo-2"] = lambda n: drops(n, True)


def hoops(name, detail=False):
    s = Scene()
    s.jewel("cerchi-brera", "ouro-amarelo", at=mat((0, 0, 0), ry(0.3 if detail else 0.0)))
    if detail:
        render(name, s, el=30, az=-30, fill=0.82, aperture=0.12, sun=(-0.5, 0.65, 0.45), **MARBLE)
    else:
        render(name, s, el=15, fill=0.76, gobo=0.3, **CHAMPAGNE)


SHOTS["cerchi-brera"] = hoops
SHOTS["cerchi-brera-2"] = lambda n: hoops(n, True)


# ------------------------------------------------------------------ campanhas
WIDE = dict(size=(1500, 1000), spp=72)


def col_aurora(name):
    s = Scene()
    s.box((-7.6, -3.0, -3.0), (0.4, -0.7, 3.4), lin("#e2d8c6"))
    s.box((0.9, -3.0, -4.6), (7.0, 0.9, 1.0), lin("#e8e0d1"))
    s.jewel("riviera-di-luce", "ouro-branco", at=mat((-3.6, -0.58, -1.0), None, 0.62) @ FLAT, frame=False)
    s.jewel("solitario-aurora", "ouro-branco", at=mat((3.2, 2.02, -1.0), ry(0.4), 1.15))
    s.focus_pts += [np.array([[-7.0, -1.4, 3.0], [6.0, 3.6, -1.0]])]
    render(name, s, el=25, az=-6, fill=0.9, floor=-3.0, gobo=0.55, sun=(-0.65, 0.62, 0.35), sun_power=0.95, **IVORY, **WIDE)


def col_eterna(name):
    s = Scene()
    s.cylinder((-3.6, -1.0), 2.7, -3.0, 0.0, lin("#ece9e4"))
    s.cylinder((2.2, 0.8), 4.0, -3.0, -1.6, lin("#e4e0d9"))
    s.jewel("eternita", "platina", at=mat((-3.6, 1.06, -0.6), ry(0.5)))
    s.jewel("tennis-eterno", "ouro-branco", at=mat((2.2, -1.42, 0.8), rx(-np.pi / 2), 0.98))
    render(name, s, el=29, fill=0.8, floor=-3.0, shift=(0.0, -0.05), gobo=0.35, **MARBLE, **WIDE)


def col_giardino(name):
    s = Scene()
    s.box((-6.0, -3.0, -2.6), (-1.6, 0.0, 2.0), lin("#cfc9b8"))
    s.box((1.2, -3.0, -3.4), (6.6, -1.2, 2.6), lin("#d8d1c0"))
    s.jewel("smeraldo-regale", "ouro-amarelo", "esmeralda", at=mat((-3.7, 1.06, -0.2), ry(0.35), 1.1))
    s.jewel("gocce-smeraldo", "ouro-amarelo", "esmeralda", at=mat((3.9, -1.02, 0.2), ry(-0.3) @ rx(-np.pi / 2), 1.05))
    s.jewel("goccia-zaffiro", "ouro-amarelo", "safira", at=mat((0.2, -2.82, -2.6), None, 0.72) @ FLAT, frame=False)
    s.focus_pts += [np.array([[0.2, -2.8, 2.6]])]
    render(name, s, el=33, az=5, fill=0.82, floor=-3.0, gobo=0.45, sun=(0.6, 0.6, 0.35), sun_power=0.9,
           bg=("#d6d2c2", "#efece2"), floor_color="#d4ceba", floor_type=1, **WIDE)


def col_rosa(name):
    s = Scene()
    s.cylinder((-2.6, 0.0), 4.1, -3.0, -0.9, lin("#e9d3ca"))
    s.cylinder((4.0, -1.4), 2.0, -3.0, 0.9, lin("#f0ded7"))
    s.jewel("intreccio-rosa", "ouro-rose", "safira-rosa", at=mat((-2.6, -0.62, 0.0), ry(0.3) @ rx(-np.pi / 2), 0.98))
    s.jewel("rosa-divina", "ouro-rose", "safira-rosa", at=mat((4.0, 1.96, -1.4), ry(-0.35), 1.1))
    render(name, s, el=30, fill=0.8, floor=-3.0, gobo=0.45, **BLUSH, **WIDE)


def campaign_bust(name):
    s = Scene()
    turn = mat((0, 0, 0), ry(-0.5))
    s.jewel("busto", "ouro-branco", at=turn, frame=False)
    s.jewel("riviera-di-luce", "ouro-branco", group="worn45", at=turn, frame=False)
    anchors = __import__("json").load(open(__file__.replace("scripts/shots.py", "public/models/anchors.json")))
    for lobe in anchors["lobes"]:
        s.jewel("gocce-smeraldo", "ouro-amarelo", "diamante", group="single",
                at=turn @ mat(lobe["position"], ry(lobe["yaw"]), 0.95), frame=False)
    s.focus_pts = [np.array([[-9.5, -6.5, 0], [9.5, 21.0, 2]])]
    render(name, s, size=(1000, 1250), spp=110, el=4, fill=0.98, floor=-12.6, sun=(-0.75, 0.5, 0.45),
           sun_power=0.85, sun_soft=0.3, env=0.8, bg=("#d9cdb9", "#efe7d8"), floor_color="#d9cdb9")


def campaign_hand(name):
    s = Scene()
    anchors = __import__("json").load(open(__file__.replace("scripts/shots.py", "public/models/anchors.json")))
    turn = mat((0, 0, 0), ry(-0.3) @ rz(0.12))
    s.jewel("mao", "ouro-amarelo", at=turn, frame=False, skin=lin("#d9cec0"))
    for finger, slug, metal, stone in (("anelar", "smeraldo-regale", "ouro-amarelo", "esmeralda"), ("indicador", "eternita", "ouro-amarelo", "diamante")):
        a = anchors["fingers"][finger]
        axis = np.array(a["axis"])
        front = np.array([0, 0, 1.0]) - axis * axis[2]
        front /= np.linalg.norm(front)
        R = np.column_stack([np.cross(front, axis), front, axis])
        s.jewel(slug, metal, stone, at=turn @ mat(a["position"], R, a["radius"] / 0.85 * 1.015), frame=False)
    w = anchors["wrist"]
    k = 2.9 / 2.9
    wrist = np.eye(4)
    wrist[:3, :3] = np.column_stack([[1, 0, 0], [0, 0, -1], [0, 1, 0]]) @ np.diag([w["radiusX"] / 2.86, w["radiusZ"] / 2.86, 1.0])
    wrist[:3, 3] = w["position"]
    s.jewel("tennis-eterno", "ouro-branco", at=turn @ wrist @ mat((0, 0, 0), None, k * 1.02), frame=False)
    s.focus_pts = [np.array([[-6.5, -4.5, 0], [5.0, 16.5, 0]])]
    render(name, s, size=(1000, 1250), spp=110, el=3, fill=0.97, floor=-10.4, sun=(-0.6, 0.55, 0.6),
           sun_power=0.8, sun_soft=0.3, env=0.82, bg=("#d8c9b7", "#eee5d8"), floor_color="#d8c9b7")


def atelier(name):
    s = Scene()
    rng = np.random.default_rng(11)
    cuts = [brilliant(), brilliant(), brilliant(), emerald(), oval()]
    kinds = ["diamante", "diamante", "diamante", "esmeralda", "safira"]
    for i in range(34):
        k = int(rng.integers(0, 5))
        m, st = cuts[k], STONES[kinds[k]]
        r = rng.uniform(0.18, 0.5) if k < 3 else rng.uniform(0.35, 0.55)
        x, z = rng.normal(0, 2.8), rng.normal(0, 1.7)
        tilt = rx(rng.choice([0.0, 0.74, np.pi]) if rng.random() < 0.6 else 0.0)
        at = mat((x, r * (0.86 if np.allclose(tilt, np.eye(3)) else 0.7), z), ry(rng.uniform(0, TAU)) @ tilt, r)
        mid = s.material(2, st[0], ior=st[1], absorb=st[2], extra=st[3])
        s.add(m.v.astype(float), m.n.astype(float), m.f.astype(np.int64), mid, at, frame=abs(x) < 3.4 and abs(z) < 2)
    s.jewel("eternita", "ouro-amarelo", at=mat((2.6, 0.3, -2.0), ry(0.4) @ rx(-1.45)), frame=False)
    render(name, s, size=(1500, 1000), spp=96, el=34, fill=0.92, floor=0.0, aperture=0.22, sun=(-0.7, 0.55, 0.2),
           sun_power=1.0, sun_soft=0.05, **MARBLE)


def silk_solitaire(name):
    s = Scene()
    s.jewel("solitario-aurora", "ouro-amarelo", at=mat((0, 0, 0), ry(-0.55) @ rz(-0.35)))
    lo, _ = s.bounds()
    s.silk(lo[1] - 0.02, lin("#eadfcb"), size=13, amp=0.75, seed=4)
    render(name, s, size=(1000, 1250), spp=100, el=34, fill=0.56, shift=(0, -0.05), floor=lo[1] - 2, aperture=0.14,
           sun=(-0.75, 0.55, 0.15), sun_power=1.0, **CHAMPAGNE)


SHOTS.update({"colecao-aurora": col_aurora, "colecao-eterna": col_eterna, "colecao-giardino": col_giardino,
              "colecao-rosa": col_rosa, "campanha-busto": campaign_bust, "campanha-mao": campaign_hand,
              "atelier": atelier, "seta": silk_solitaire})
