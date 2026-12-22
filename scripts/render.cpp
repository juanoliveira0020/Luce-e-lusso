// Traçador de caminhos usado para as imagens de estúdio do catálogo.
// Compilar: g++ -O3 -march=native -ffast-math -pthread scripts/render.cpp -o /tmp/lusso-render
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <thread>
#include <vector>

struct V { float x, y, z; };
static inline V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static inline V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static inline V operator*(V a, V b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
static inline V operator*(V a, float s) { return {a.x * s, a.y * s, a.z * s}; }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static inline V norm(V a) { float l = std::sqrt(dot(a, a)); return l > 0 ? a * (1.f / l) : a; }
static inline V mix(V a, V b, float t) { return a * (1 - t) + b * t; }
static inline float clamp01(float x) { return std::min(1.f, std::max(0.f, x)); }
static inline float smooth(float a, float b, float x) { float t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }

struct Material { float type, r, g, b, rough, ior, absorb, extra; };
struct Tri { V p0, e1, e2, n0, n1, n2; int mat; };
struct Node { V lo, hi; int left, first, count; };
struct Scene {
  float W, H, spp, floorY, floorType, fov, aperture, focus;
  V eye, target, floorColor, bgTop, bgBottom, sunDir, sunColor;
  float sunSoft, gobo, envGain, exposure;
} S;

static std::vector<Material> mats;
static std::vector<Tri> tris;
static std::vector<Node> nodes;

static V vmin(V a, V b) { return {std::min(a.x, b.x), std::min(a.y, b.y), std::min(a.z, b.z)}; }
static V vmax(V a, V b) { return {std::max(a.x, b.x), std::max(a.y, b.y), std::max(a.z, b.z)}; }
static float axisOf(V a, int i) { return i == 0 ? a.x : i == 1 ? a.y : a.z; }

static void build(int ni, int first, int count) {
  V lo{1e30f, 1e30f, 1e30f}, hi{-1e30f, -1e30f, -1e30f}, clo = lo, chi = hi;
  for (int i = first; i < first + count; i++) {
    const Tri &t = tris[i];
    V a = t.p0, b = t.p0 + t.e1, c = t.p0 + t.e2;
    lo = vmin(lo, vmin(a, vmin(b, c))); hi = vmax(hi, vmax(a, vmax(b, c)));
    V m = (a + b + c) * (1.f / 3); clo = vmin(clo, m); chi = vmax(chi, m);
  }
  nodes[ni] = {lo, hi, 0, first, count};
  if (count <= 4) return;
  V d = chi - clo;
  int ax = d.x > d.y && d.x > d.z ? 0 : d.y > d.z ? 1 : 2;
  float mid = (axisOf(clo, ax) + axisOf(chi, ax)) * .5f;
  auto centre = [ax](const Tri &t) { return axisOf(t.p0, ax) + (axisOf(t.e1, ax) + axisOf(t.e2, ax)) / 3; };
  int m = std::partition(tris.begin() + first, tris.begin() + first + count, [&](const Tri &t) { return centre(t) < mid; }) - tris.begin();
  if (m == first || m == first + count) m = first + count / 2;
  int l = nodes.size();
  nodes.push_back({}); nodes.push_back({});
  nodes[ni].left = l; nodes[ni].count = 0;
  build(l, first, m - first);
  build(l + 1, m, first + count - m);
}

struct Hit { float t, u, v; int tri; };

static inline float boxHit(const Node &n, V o, V inv, float tmax) {
  float tx1 = (n.lo.x - o.x) * inv.x, tx2 = (n.hi.x - o.x) * inv.x;
  float a = std::min(tx1, tx2), b = std::max(tx1, tx2);
  float ty1 = (n.lo.y - o.y) * inv.y, ty2 = (n.hi.y - o.y) * inv.y;
  a = std::max(a, std::min(ty1, ty2)); b = std::min(b, std::max(ty1, ty2));
  float tz1 = (n.lo.z - o.z) * inv.z, tz2 = (n.hi.z - o.z) * inv.z;
  a = std::max(a, std::min(tz1, tz2)); b = std::min(b, std::max(tz1, tz2));
  return (b >= a && b > 0 && a < tmax) ? a : 1e30f;
}

static bool intersect(V o, V d, Hit &h) {
  if (nodes.empty()) return false;
  V inv{1.f / (std::fabs(d.x) < 1e-9f ? 1e-9f : d.x), 1.f / (std::fabs(d.y) < 1e-9f ? 1e-9f : d.y), 1.f / (std::fabs(d.z) < 1e-9f ? 1e-9f : d.z)};
  int stack[96], sp = 0, ni = 0;
  bool found = false;
  if (boxHit(nodes[0], o, inv, h.t) > 1e29f) return false;
  while (true) {
    const Node &n = nodes[ni];
    if (n.count) {
      for (int i = n.first; i < n.first + n.count; i++) {
        const Tri &tr = tris[i];
        V p = cross(d, tr.e2);
        float det = dot(tr.e1, p);
        if (std::fabs(det) < 1e-12f) continue;
        float id = 1 / det;
        V s = o - tr.p0;
        float u = dot(s, p) * id;
        if (u < -1e-5f || u > 1.00001f) continue;
        V q = cross(s, tr.e1);
        float v = dot(d, q) * id;
        if (v < -1e-5f || u + v > 1.00001f) continue;
        float t = dot(tr.e2, q) * id;
        if (t > 2e-4f && t < h.t) { h = {t, u, v, i}; found = true; }
      }
    } else {
      int l = n.left, r = n.left + 1;
      float tl = boxHit(nodes[l], o, inv, h.t), tr = boxHit(nodes[r], o, inv, h.t);
      if (tl > tr) { std::swap(tl, tr); std::swap(l, r); }
      if (tl < 1e29f) { if (tr < 1e29f) stack[sp++] = r; ni = l; continue; }
    }
    if (!sp) break;
    ni = stack[--sp];
  }
  return found;
}

// ------------------------------------------------------------------ ambiente
static float panel(V d, V c, float w, float h, float soft) {
  float k = dot(d, c);
  if (k <= 0) return 0;
  V up = std::fabs(c.y) > .95f ? V{0, 0, 1} : V{0, 1, 0};
  V r = norm(cross(up, c)), u = cross(c, r);
  float x = dot(d, r) / k, y = dot(d, u) / k;
  return smooth(w + soft, w - soft, std::fabs(x)) * smooth(h + soft, h - soft, std::fabs(y));
}

static V studio(V d, bool crisp) {
  float up = d.y;
  V base = up > 0 ? mix(S.bgBottom, S.bgTop, smooth(0, .8f, up)) : mix(S.bgBottom, S.floorColor * .8f, smooth(0, .3f, -up));
  if (crisp) base = base * (.28f + .5f * smooth(.2f, .95f, std::fabs(std::sin(d.x * 7.f + d.z * 3.f) * std::cos(d.y * 6.f - d.z * 5.f))));
  V c = base;
  c = c + V{1.0f, .97f, .93f} * (3.2f * panel(d, norm({-.75f, .55f, .45f}), .34f, .6f, .1f));
  c = c + V{.93f, .96f, 1.0f} * (2.2f * panel(d, norm({.9f, .25f, .2f}), .12f, .75f, .06f));
  c = c + V{1.0f, .95f, .86f} * (1.8f * panel(d, norm({.1f, .92f, -.35f}), .55f, .3f, .14f));
  c = c + V{1.0f, .98f, .95f} * (1.2f * panel(d, norm({.25f, .15f, .95f}), .08f, .45f, .05f));
  c = c * (1.f - .75f * panel(d, norm({-.15f, .1f, -.98f}), .5f, .35f, .2f));
  c = c * (1.f - .65f * panel(d, norm({.55f, .05f, .83f}), .22f, .6f, .1f));
  return c * S.envGain;
}

// ---------------------------------------------------------------- superfícies
static float hashf(int x, int y) {
  uint32_t h = (uint32_t)x * 374761393u + (uint32_t)y * 668265263u;
  h = (h ^ (h >> 13)) * 1274126177u;
  return (h & 0xffffff) / 16777216.f;
}
static float noise(float x, float y) {
  int ix = std::floor(x), iy = std::floor(y);
  float fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  float a = hashf(ix, iy), b = hashf(ix + 1, iy), c = hashf(ix, iy + 1), d = hashf(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
static float fbm(float x, float y) {
  float s = 0, a = .5f;
  for (int i = 0; i < 5; i++) { s += a * noise(x, y); x = x * 2.03f + 11.7f; y = y * 2.01f + 5.3f; a *= .5f; }
  return s;
}

static V surfaceColor(V base, int style, V p) {
  if (style == 1) {  // travertino
    float band = fbm(p.x * .22f, p.z * 1.3f), grain = fbm(p.x * 5, p.z * 5);
    float pit = smooth(.68f, .78f, fbm(p.x * 1.7f + 4, p.z * 4.5f));
    return base * (.86f + .22f * band + .08f * grain - .14f * pit);
  }
  if (style == 2) {  // mármore
    float w = fbm(p.x * .25f, p.z * .25f) * 5;
    float vein = std::pow(1 - std::fabs(std::sin(p.x * .38f + p.z * .19f + w)), 9.f);
    return mix(base * (.96f + .08f * fbm(p.x, p.z)), base * V{.66f, .63f, .60f}, vein * .8f);
  }
  return base * (.975f + .05f * fbm(p.x * 9, p.z * 9));  // papel
}

// Sombra de janela: faixas suaves projetadas pela luz principal.
static float goboMask(V p) {
  if (S.gobo <= 0) return 1;
  V q = p - S.sunDir * (p.y - S.floorY) * (1.f / std::max(.2f, S.sunDir.y));
  float a = q.x * .80f + q.z * .60f;
  float stripes = smooth(-.55f, .05f, std::sin(a * .72f + .9f));
  float cross_ = smooth(-.97f, -.72f, std::sin((q.x * -.60f + q.z * .80f) * .33f + 1.7f));
  return 1 - S.gobo * (1 - stripes * cross_);
}

struct Rng {
  uint64_t s;
  float operator()() { s = s * 6364136223846793005ULL + 1442695040888963407ULL; return (uint32_t)(s >> 40) / 16777216.f; }
};

static V cosineDir(V n, Rng &rng) {
  float r1 = rng(), r2 = rng(), ph = 6.2831853f * r1, r = std::sqrt(r2);
  V a = norm(std::fabs(n.y) < .9f ? cross(n, {0, 1, 0}) : cross(n, {1, 0, 0})), b = cross(n, a);
  return norm(a * (std::cos(ph) * r) + b * (std::sin(ph) * r) + n * std::sqrt(1 - r2));
}

static float visibility(V o, V d) {
  float vis = 1;
  for (int i = 0; i < 6; i++) {
    Hit h{1e30f, 0, 0, -1};
    if (!intersect(o, d, h)) return vis;
    if (mats[tris[h.tri].mat].type != 2) return 0;
    vis *= .82f;
    o = o + d * (h.t + 3e-4f);
  }
  return vis;
}

static V sunLight(V p, V n, Rng &rng) {
  V a = norm(cross(S.sunDir, {0, 0, 1})), b = cross(S.sunDir, a);
  V l = norm(S.sunDir + a * ((rng() - .5f) * S.sunSoft) + b * ((rng() - .5f) * S.sunSoft));
  float k = dot(n, l);
  if (k <= 0) return {0, 0, 0};
  return S.sunColor * (k * goboMask(p) * visibility(p + n * 6e-4f, l));
}

static V trace(V o, V d, Rng &rng) {
  V through{1, 1, 1}, out{0, 0, 0};
  bool crisp = false, primary = true;
  int channel = -1, inside = -1;
  for (int depth = 0; depth < 12; depth++) {
    Hit h{1e30f, 0, 0, -1};
    bool hitMesh = intersect(o, d, h);
    float tFloor = d.y < -1e-5f ? (S.floorY - o.y) / d.y : 1e30f;
    if (tFloor > 1e-4f && tFloor < h.t && inside < 0) {
      V p = o + d * tFloor, n{0, 1, 0};
      V alb = surfaceColor(S.floorColor, (int)S.floorType, p);
      V light = sunLight(p, n, rng);
      V bd = cosineDir(n, rng);
      float vis = visibility(p + n * 6e-4f, bd);
      V amb = mix(S.bgBottom, S.bgTop, clamp01(bd.y)) * (S.envGain * (.12f + .88f * vis));
      V col = alb * (light + amb);
      // fundo infinito: o plano dissolve-se no ciclorama
      float dist = std::sqrt((p.x - S.target.x) * (p.x - S.target.x) + (p.z - S.target.z) * (p.z - S.target.z));
      float camD = std::sqrt(dot(S.eye - S.target, S.eye - S.target));
      col = mix(col, studio(d, false) * .5f + S.bgBottom * .55f, smooth(camD * .85f, camD * 2.6f, dist));
      return out + through * col;
    }
    if (!hitMesh) {
      if (primary) {
        float g = smooth(-.55f, .35f, d.y);
        return out + through * mix(S.bgBottom, S.bgTop, g);
      }
      return out + through * studio(d, crisp);
    }
    const Tri &tr = tris[h.tri];
    const Material &m = mats[tr.mat];
    V p = o + d * h.t;
    V n = norm(tr.n0 * (1 - h.u - h.v) + tr.n1 * h.u + tr.n2 * h.v);
    V col{m.r, m.g, m.b};
    int type = (int)m.type;
    if (type == 2) {  // gema
      float ior = m.ior;
      if (channel < 0 && m.extra > 0) {
        channel = (int)(rng() * 2.999f);
        through = through * V{channel == 0 ? 3.f : 0.f, channel == 1 ? 3.f : 0.f, channel == 2 ? 3.f : 0.f};
      }
      if (channel >= 0) ior += (channel - 1) * m.extra;
      bool entering = dot(d, n) < 0;
      V nn = entering ? n : n * -1.f;
      if (!entering && m.absorb > 0) {
        float k = h.t * m.absorb;
        through = through * V{std::pow(std::max(col.x, .001f), k), std::pow(std::max(col.y, .001f), k), std::pow(std::max(col.z, .001f), k)};
      }
      float eta = entering ? 1 / ior : ior;
      float ci = clamp01(-dot(d, nn));
      float s2 = eta * eta * (1 - ci * ci);
      float F = 1;
      if (s2 < 1) {
        float ct = std::sqrt(1 - s2), f0 = (1 - ior) / (1 + ior);
        f0 *= f0;
        F = f0 + (1 - f0) * std::pow(1 - (entering ? ci : ct), 5.f);
      }
      if (rng() < F) {
        d = norm(d - nn * (2 * dot(d, nn)));
        o = p + nn * 4e-4f;
      } else {
        float ct = std::sqrt(1 - s2);
        d = norm(d * eta + nn * (eta * ci - ct));
        o = p - nn * 4e-4f;
        inside = entering ? tr.mat : -1;
      }
      crisp = true; primary = false;
      continue;
    }
    if (dot(d, n) > 0) n = n * -1.f;
    o = p + n * 6e-4f;
    primary = false;
    if (type == 1) {  // metal
      V r = d - n * (2 * dot(d, n));
      V rr{rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1};
      d = norm(r + rr * m.rough);
      if (dot(d, n) <= 0) d = cosineDir(n, rng);
      float f = std::pow(1 - clamp01(dot(n, d)), 5.f);
      through = through * mix(col, {1, 1, 1}, f);
    } else {  // difuso (porcelana, pele, tecido)
      if (type == 3 && rng() < .04f + .5f * std::pow(1 - clamp01(-dot(d, n)), 5.f)) {
        V r = d - n * (2 * dot(d, n));
        V rr{rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1};
        d = norm(r + rr * m.rough);
        continue;
      }
      V alb = col;
      if (type == 4) alb = surfaceColor(col, 0, p);
      out = out + through * alb * sunLight(p, n, rng);
      through = through * alb;
      d = cosineDir(n, rng);
      if (depth > 2) {
        float q = std::min(.9f, std::max(through.x, std::max(through.y, through.z)));
        if (rng() > q) break;
        through = through * (1 / q);
      }
    }
  }
  return out;
}

int main(int argc, char **argv) {
  if (argc < 3) return 1;
  FILE *f = std::fopen(argv[1], "rb");
  if (!f) return 1;
  if (std::fread(&S, sizeof(float), sizeof(S) / 4, f) != sizeof(S) / 4) return 2;
  int nm, nt;
  if (std::fread(&nm, 4, 1, f) != 1) return 2;
  mats.resize(nm);
  if (std::fread(mats.data(), sizeof(Material), nm, f) != (size_t)nm) return 2;
  if (std::fread(&nt, 4, 1, f) != 1) return 2;
  tris.resize(nt);
  for (int i = 0; i < nt; i++) {
    float b[19];
    if (std::fread(b, 4, 19, f) != 19) return 2;
    V p0{b[0], b[1], b[2]}, p1{b[3], b[4], b[5]}, p2{b[6], b[7], b[8]};
    tris[i] = {p0, p1 - p0, p2 - p0, {b[9], b[10], b[11]}, {b[12], b[13], b[14]}, {b[15], b[16], b[17]}, (int)b[18]};
  }
  std::fclose(f);
  nodes.reserve(nt * 2 + 2);
  if (nt) { nodes.push_back({}); build(0, 0, nt); }

  int W = S.W, H = S.H, spp = S.spp;
  std::vector<float> img(W * H * 3);
  V fw = norm(S.target - S.eye), rt = norm(cross(fw, {0, 1, 0})), up = cross(rt, fw);
  float th = std::tan(S.fov * .5f);
  std::atomic<int> row{0};
  auto work = [&]() {
    int y;
    while ((y = row++) < H)
      for (int x = 0; x < W; x++) {
        Rng rng{(uint64_t)(y * W + x) * 2654435761ULL + 17};
        rng(); rng();
        V sum{0, 0, 0};
        for (int s = 0; s < spp; s++) {
          float jx = (x + ((s % 8) + rng()) / 8.f) / W * 2 - 1;
          float jy = 1 - (y + ((s / 8 % 8) + rng()) / 8.f) / H * 2;
          V d = norm(fw + rt * (jx * th * W / H) + up * (jy * th));
          V o = S.eye;
          if (S.aperture > 0) {
            V fp = o + d * (S.focus / dot(d, fw));
            float r = std::sqrt(rng()) * S.aperture, a = 6.2831853f * rng();
            o = o + rt * (r * std::cos(a)) + up * (r * std::sin(a));
            d = norm(fp - o);
          }
          V c = trace(o, d, rng);
          float mx = std::max(c.x, std::max(c.y, c.z));
          if (mx > 9) c = c * (9 / mx);
          if (std::isfinite(mx)) sum = sum + c;
        }
        float *px = &img[(y * W + x) * 3];
        px[0] = sum.x / spp; px[1] = sum.y / spp; px[2] = sum.z / spp;
      }
  };
  std::vector<std::thread> pool;
  for (unsigned i = 0; i < std::max(1u, std::thread::hardware_concurrency()); i++) pool.emplace_back(work);
  for (auto &t : pool) t.join();
  FILE *o = std::fopen(argv[2], "wb");
  std::fwrite(img.data(), 4, img.size(), o);
  std::fclose(o);
}
