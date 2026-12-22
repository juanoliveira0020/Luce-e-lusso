/** Shaders: metal polido, gemas com refração interna traçada e porcelana. */
export const MAX_PLANES = 96;

export const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in mat4 aInstance;
uniform mat4 uViewProjection;
uniform mat4 uRoot;
uniform vec3 uEye;
out vec3 vWorld;
out vec3 vNormal;
out vec3 vLocal;
out vec3 vLocalEye;
out vec3 vLocalNormal;
flat out mat3 vBasis;
void main(){
  mat4 model = uRoot * aInstance;
  vec4 world = model * vec4(aPosition, 1.0);
  mat3 basis = mat3(model);
  vec3 len2 = vec3(dot(basis[0],basis[0]), dot(basis[1],basis[1]), dot(basis[2],basis[2]));
  vWorld = world.xyz;
  vNormal = basis * (aNormal / len2);
  vLocal = aPosition;
  vLocalNormal = aNormal;
  vLocalEye = (transpose(basis) * (uEye - model[3].xyz)) / len2;
  vBasis = basis;
  gl_Position = uViewProjection * world;
}`;

const ENVIRONMENT = `
uniform vec3 uTop;
uniform vec3 uBottom;
uniform vec3 uKey;
uniform vec3 uFill;
uniform vec3 uBack;
uniform float uSpin;

float panel(vec3 d, vec3 c, vec2 size, float soft){
  float k = dot(d, c);
  if (k <= 0.0) return 0.0;
  vec3 up = abs(c.y) > 0.95 ? vec3(0,0,1) : vec3(0,1,0);
  vec3 r = normalize(cross(up, c));
  vec3 u = cross(c, r);
  vec2 q = abs(vec2(dot(d, r), dot(d, u)) / k);
  return (1.0 - smoothstep(size.x - soft, size.x + soft, q.x)) * (1.0 - smoothstep(size.y - soft, size.y + soft, q.y));
}

vec3 environment(vec3 d, float rough, float crisp){
  float cs = cos(uSpin), sn = sin(uSpin);
  d = normalize(vec3(cs*d.x + sn*d.z, d.y, -sn*d.x + cs*d.z));
  float soft = rough * 0.9;
  vec3 c = d.y > 0.0 ? mix(uBottom, uTop, smoothstep(0.0, 0.8, d.y))
                     : mix(uBottom, uBottom * vec3(0.62, 0.55, 0.47), smoothstep(0.0, 0.35, -d.y));
  float pattern = smoothstep(0.04, 0.5, abs(sin(d.x*7.0 + d.z*3.0) * cos(d.y*6.0 - d.z*5.0)));
  c *= mix(1.0, 0.2 + 0.95 * pattern, crisp);
  c += uKey  * panel(d, normalize(vec3(-0.75, 0.55, 0.45)), vec2(0.34, 0.6), 0.1 + soft);
  c += uFill * panel(d, normalize(vec3(0.9, 0.25, 0.2)), vec2(0.12, 0.75), 0.06 + soft);
  c += uBack * panel(d, normalize(vec3(0.1, 0.92, -0.35)), vec2(0.55, 0.3), 0.14 + soft);
  c += uFill * 0.6 * panel(d, normalize(vec3(0.25, 0.15, 0.95)), vec2(0.08, 0.45), 0.05 + soft);
  c *= 1.0 - 0.75 * panel(d, normalize(vec3(-0.15, 0.1, -0.98)), vec2(0.5, 0.35), 0.2 + soft);
  c *= 1.0 - 0.65 * panel(d, normalize(vec3(0.55, 0.05, 0.83)), vec2(0.22, 0.6), 0.1 + soft);
  return c;
}

vec3 develop(vec3 x){
  vec3 hi = 0.78 + 0.22 * (1.0 - exp(-(x - 0.78) / 0.3));
  x = mix(x, hi, step(vec3(0.78), x));
  return mix(x * 12.92, 1.055 * pow(max(x, 0.0), vec3(1.0/2.4)) - 0.055, step(vec3(0.0031308), x));
}
`;

const HEADER = `#version 300 es
precision highp float;
in vec3 vWorld;
in vec3 vNormal;
in vec3 vLocal;
in vec3 vLocalEye;
in vec3 vLocalNormal;
flat in mat3 vBasis;
uniform vec3 uEye;
uniform vec3 uColor;
out vec4 outColor;
${ENVIRONMENT}`;

export const METAL = `${HEADER}
void main(){
  vec3 n = normalize(vNormal);
  vec3 v = normalize(uEye - vWorld);
  if (dot(n, v) < 0.0) n = normalize(n + v * (0.02 - dot(n, v)));
  vec3 r = reflect(-v, n);
  float f = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0);
  vec3 tint = mix(uColor, vec3(1.0), f);
  vec3 light = environment(r, 0.05, 0.0) * 0.82 + environment(n, 0.5, 0.0) * 0.18;
  outColor = vec4(develop(light * tint), 1.0);
}`;

export const gem = (bounces: number) => `${HEADER}
uniform vec4 uPlanes[${MAX_PLANES}];
uniform int uPlaneCount;
uniform float uIor;
uniform float uDispersion;
uniform float uAbsorb;

vec3 sky(vec3 local){ return environment(normalize(vBasis * local), 0.0, 1.0) * 1.25; }

void main(){
  vec3 n = normalize(vLocalNormal);
  vec3 d = normalize(vLocal - vLocalEye);
  if (dot(n, d) > 0.0) n = -n;
  float f0 = pow((1.0 - uIor) / (1.0 + uIor), 2.0);
  float F = f0 + (1.0 - f0) * pow(1.0 - clamp(-dot(d, n), 0.0, 1.0), 5.0);
  vec3 col = sky(reflect(d, n)) * F;
  float through = 1.0 - F;
  vec3 p = vLocal;
  d = refract(d, n, 1.0 / uIor);
  float travelled = 0.0;
  for (int b = 0; b < ${bounces}; b++) {
    float nearest = 1e5;
    vec3 face = n;
    for (int i = 0; i < ${MAX_PLANES}; i++) {
      if (i >= uPlaneCount) break;
      float den = dot(uPlanes[i].xyz, d);
      if (den > 1e-4) {
        float t = (uPlanes[i].w - dot(uPlanes[i].xyz, p)) / den;
        if (t < nearest) { nearest = t; face = uPlanes[i].xyz; }
      }
    }
    nearest = clamp(nearest, 0.0, 4.0);
    p += d * nearest;
    travelled += nearest;
    vec3 outDir = refract(d, -face, uIor);
    if (dot(outDir, outDir) > 0.0) {
      vec3 red = refract(d, -face, uIor - uDispersion);
      vec3 blue = refract(d, -face, uIor + uDispersion);
      if (dot(blue, blue) == 0.0) blue = outDir;
      vec3 light = vec3(sky(red).r, sky(outDir).g, sky(blue).b);
      float Fe = f0 + (1.0 - f0) * pow(1.0 - clamp(dot(outDir, face), 0.0, 1.0), 5.0);
      col += through * (1.0 - Fe) * light * pow(max(uColor, vec3(0.001)), vec3(travelled * uAbsorb));
      through *= Fe;
    }
    d = reflect(d, -face);
    if (through < 0.02) break;
  }
  col += through * sky(d) * 0.7 * pow(max(uColor, vec3(0.001)), vec3(travelled * uAbsorb));
  outColor = vec4(develop(col), 1.0);
}`;

export const SKIN = `${HEADER}
void main(){
  vec3 n = normalize(vNormal);
  vec3 v = normalize(uEye - vWorld);
  float key = clamp((dot(n, normalize(vec3(-0.6, 0.55, 0.6))) + 0.3) / 1.3, 0.0, 1.0);
  float side = clamp(dot(n, normalize(vec3(0.85, 0.15, -0.25))), 0.0, 1.0);
  vec3 ambient = mix(uBottom * 0.55, uTop * 0.8, n.y * 0.5 + 0.5);
  vec3 col = uColor * (ambient * 0.52 + vec3(1.0, 0.94, 0.87) * key * key * 0.62 + side * 0.14);
  float rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 4.0);
  col += environment(reflect(-v, n), 0.6, 0.0) * (0.015 + 0.09 * rim);
  outColor = vec4(develop(col), 1.0);
}`;

export const OCCLUDER = `#version 300 es
precision highp float;
out vec4 outColor;
void main(){ outColor = vec4(0.0); }`;

export const SHADOW_VERTEX = `#version 300 es
layout(location=0) in vec2 aPosition;
uniform mat4 uViewProjection;
uniform vec3 uCentre;
uniform vec2 uSize;
out vec2 vUv;
void main(){
  vUv = aPosition;
  gl_Position = uViewProjection * vec4(uCentre + vec3(aPosition.x * uSize.x, 0.0, aPosition.y * uSize.y), 1.0);
}`;

export const SHADOW_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float uStrength;
out vec4 outColor;
void main(){
  float a = exp(-dot(vUv, vUv) * 4.5) * (1.0 - smoothstep(0.7, 1.0, length(vUv))) * uStrength;
  outColor = vec4(vec3(0.16, 0.12, 0.08) * a, a);
}`;
