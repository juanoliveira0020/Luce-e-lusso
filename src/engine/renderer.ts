import { identity, lookAt, multiply, perspective, transformPoint, type Mat4, type Vec3 } from './math';
import type { Instance, MeshData } from './glb';
import * as S from './shaders';

export type Surface = 'metal' | 'gem' | 'skin' | 'occluder';

export interface Finish {
  color: Vec3;
  ior?: number;
  absorb?: number;
  dispersion?: number;
}

export interface Part {
  instances: Instance[];
  /** Acabamento por nome de material do GLB (metal, stone, accent, skin). */
  finishes: Record<string, Finish & { surface: Surface }>;
}

export interface Lighting {
  top: Vec3;
  bottom: Vec3;
  key: Vec3;
  fill: Vec3;
  back: Vec3;
  spin: number;
}

export interface Camera {
  azimuth: number;
  elevation: number;
  distance: number;
  target: Vec3;
  fov: number;
}

interface Batch {
  vao: WebGLVertexArrayObject;
  buffers: WebGLBuffer[];
  count: number;
  instances: number;
  surface: Surface;
  finish: Finish;
  planes?: Float32Array;
}

export interface Bounds {
  min: Vec3;
  max: Vec3;
}

function facePlanes(mesh: MeshData): Float32Array {
  const seen = new Map<string, number[]>();
  const p = mesh.positions;
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const [a, b, c] = [mesh.indices[i] * 3, mesh.indices[i + 1] * 3, mesh.indices[i + 2] * 3];
    const n = mesh.normals.subarray(a, a + 3);
    const len = Math.hypot(n[0], n[1], n[2]) || 1;
    const nx = n[0] / len, ny = n[1] / len, nz = n[2] / len;
    const h = (nx * (p[a] + p[b] + p[c]) + ny * (p[a + 1] + p[b + 1] + p[c + 1]) + nz * (p[a + 2] + p[b + 2] + p[c + 2])) / 3;
    const key = `${Math.round(nx * 25)},${Math.round(ny * 25)},${Math.round(nz * 25)},${Math.round(h * 40)}`;
    if (!seen.has(key)) seen.set(key, [nx, ny, nz, h]);
  }
  return new Float32Array([...seen.values()].slice(0, S.MAX_PLANES).flat());
}

export function boundsOf(parts: Part[], filter?: (p: Vec3) => boolean): Bounds {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  const boxes = new Map<MeshData, Bounds>();
  for (const part of parts)
    for (const { mesh, matrix } of part.instances) {
      if (part.finishes[mesh.material]?.surface === 'occluder') continue;
      let box = boxes.get(mesh);
      if (!box) {
        box = { min: [1, 1, 1], max: [-1, -1, -1] };
        for (let i = 0; i < mesh.positions.length; i++) {
          const k = i % 3;
          box.min[k] = Math.min(box.min[k], mesh.positions[i]);
          box.max[k] = Math.max(box.max[k], mesh.positions[i]);
        }
        boxes.set(mesh, box);
      }
      for (let c = 0; c < 8; c++) {
        const q = transformPoint(matrix, [c & 1 ? box.max[0] : box.min[0], c & 2 ? box.max[1] : box.min[1], c & 4 ? box.max[2] : box.min[2]]);
        if (filter && !filter(q)) continue;
        for (let k = 0; k < 3; k++) {
          min[k] = Math.min(min[k], q[k]);
          max[k] = Math.max(max[k], q[k]);
        }
      }
    }
  return { min, max };
}

export class JewelRenderer {
  private gl: WebGL2RenderingContext;
  private programs = new Map<string, WebGLProgram>();
  private uniforms = new Map<WebGLProgram, Map<string, WebGLUniformLocation | null>>();
  private batches: Batch[] = [];
  private shadowVao!: WebGLVertexArrayObject;
  private bounces: number;
  private dispersion: boolean;

  camera: Camera = { azimuth: 0, elevation: 0.2, distance: 8, target: [0, 0, 0], fov: 0.42 };
  root: Mat4 = identity();
  shadow: { y: number; radius: number } | null = null;
  lighting!: Lighting;

  constructor(private canvas: HTMLCanvasElement, quality: 'high' | 'low', preserve = false) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: quality === 'high', preserveDrawingBuffer: preserve, powerPreference: quality === 'high' ? 'high-performance' : 'default' });
    if (!gl) throw new Error('WebGL2 indisponível neste dispositivo');
    this.gl = gl;
    this.bounces = quality === 'high' ? 4 : 2;
    this.dispersion = quality === 'high';
    this.program('metal', S.VERTEX, S.METAL);
    this.program('gem', S.VERTEX, S.gem(this.bounces));
    this.program('skin', S.VERTEX, S.SKIN);
    this.program('occluder', S.VERTEX, S.OCCLUDER);
    this.program('shadow', S.SHADOW_VERTEX, S.SHADOW_FRAGMENT);
    this.shadowVao = gl.createVertexArray()!;
    gl.bindVertexArray(this.shadowVao);
    const quad = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
  }

  private program(name: string, vs: string, fs: string) {
    const gl = this.gl;
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(`Shader ${name}: ${gl.getShaderInfoLog(shader)}`);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`Programa ${name}: ${gl.getProgramInfoLog(program)}`);
    this.programs.set(name, program);
    this.uniforms.set(program, new Map());
  }

  private at(program: WebGLProgram, name: string) {
    const cache = this.uniforms.get(program)!;
    if (!cache.has(name)) cache.set(name, this.gl.getUniformLocation(program, name));
    return cache.get(name)!;
  }

  /** Agrupa instâncias por malha para desenhar cada uma numa única chamada. */
  setParts(parts: Part[]) {
    this.release();
    const gl = this.gl;
    for (const part of parts) {
      const byMesh = new Map<MeshData, Mat4[]>();
      for (const { mesh, matrix } of part.instances) {
        if (!byMesh.has(mesh)) byMesh.set(mesh, []);
        byMesh.get(mesh)!.push(matrix);
      }
      for (const [mesh, matrices] of byMesh) {
        const finish = part.finishes[mesh.material] ?? part.finishes.metal;
        if (!finish) continue;
        const vao = gl.createVertexArray()!;
        gl.bindVertexArray(vao);
        const buffers: WebGLBuffer[] = [];
        const upload = (target: number, data: ArrayBufferView) => {
          const b = gl.createBuffer()!;
          gl.bindBuffer(target, b);
          gl.bufferData(target, data as BufferSource, gl.STATIC_DRAW);
          buffers.push(b);
        };
        upload(gl.ARRAY_BUFFER, mesh.positions);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        upload(gl.ARRAY_BUFFER, mesh.normals);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
        const data = new Float32Array(matrices.length * 16);
        matrices.forEach((m, i) => data.set(m, i * 16));
        upload(gl.ARRAY_BUFFER, data);
        for (let c = 0; c < 4; c++) {
          gl.enableVertexAttribArray(2 + c);
          gl.vertexAttribPointer(2 + c, 4, gl.FLOAT, false, 64, c * 16);
          gl.vertexAttribDivisor(2 + c, 1);
        }
        upload(gl.ELEMENT_ARRAY_BUFFER, mesh.indices);
        gl.bindVertexArray(null);
        this.batches.push({
          vao, buffers, count: mesh.indices.length, instances: matrices.length, surface: finish.surface, finish,
          planes: finish.surface === 'gem' ? facePlanes(mesh) : undefined,
        });
      }
    }
    const order: Surface[] = ['occluder', 'skin', 'metal', 'gem'];
    this.batches.sort((a, b) => order.indexOf(a.surface) - order.indexOf(b.surface));
  }

  eye(): Vec3 {
    const { azimuth, elevation, distance, target } = this.camera;
    return [
      target[0] + distance * Math.sin(azimuth) * Math.cos(elevation),
      target[1] + distance * Math.sin(elevation),
      target[2] + distance * Math.cos(azimuth) * Math.cos(elevation),
    ];
  }

  render(maxDpr: number) {
    const gl = this.gl;
    if (gl.isContextLost()) return;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const width = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const height = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const eye = this.eye();
    const d = this.camera.distance;
    const vp = multiply(perspective(this.camera.fov, width / height, Math.max(d / 100, 0.02), d * 6 + 100), lookAt(eye, this.camera.target));

    if (this.shadow) {
      const p = this.programs.get('shadow')!;
      gl.useProgram(p);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(this.at(p, 'uViewProjection'), false, vp);
      gl.uniform3f(this.at(p, 'uCentre'), this.camera.target[0], this.shadow.y, 0);
      gl.uniform2f(this.at(p, 'uSize'), this.shadow.radius * 1.15, this.shadow.radius * 0.8);
      gl.uniform1f(this.at(p, 'uStrength'), 0.3);
      gl.bindVertexArray(this.shadowVao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.BLEND);
    }

    gl.enable(gl.DEPTH_TEST);
    const L = this.lighting;
    let current: WebGLProgram | null = null;
    for (const batch of this.batches) {
      const p = this.programs.get(batch.surface)!;
      if (p !== current) {
        current = p;
        gl.useProgram(p);
        gl.uniformMatrix4fv(this.at(p, 'uViewProjection'), false, vp);
        gl.uniformMatrix4fv(this.at(p, 'uRoot'), false, this.root);
        gl.uniform3fv(this.at(p, 'uEye'), eye);
        gl.uniform3fv(this.at(p, 'uTop'), L.top);
        gl.uniform3fv(this.at(p, 'uBottom'), L.bottom);
        gl.uniform3fv(this.at(p, 'uKey'), L.key);
        gl.uniform3fv(this.at(p, 'uFill'), L.fill);
        gl.uniform3fv(this.at(p, 'uBack'), L.back);
        gl.uniform1f(this.at(p, 'uSpin'), L.spin);
      }
      const occluder = batch.surface === 'occluder';
      gl.colorMask(!occluder, !occluder, !occluder, !occluder);
      gl.uniform3fv(this.at(p, 'uColor'), batch.finish.color);
      if (batch.planes) {
        gl.uniform4fv(this.at(p, 'uPlanes[0]'), batch.planes);
        gl.uniform1i(this.at(p, 'uPlaneCount'), batch.planes.length / 4);
        gl.uniform1f(this.at(p, 'uIor'), batch.finish.ior ?? 2.42);
        gl.uniform1f(this.at(p, 'uAbsorb'), batch.finish.absorb ?? 0);
        gl.uniform1f(this.at(p, 'uDispersion'), this.dispersion ? (batch.finish.dispersion ?? 0) : 0);
      }
      gl.bindVertexArray(batch.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, batch.count, gl.UNSIGNED_INT, 0, batch.instances);
    }
    gl.colorMask(true, true, true, true);
    gl.bindVertexArray(null);
  }

  private release() {
    for (const b of this.batches) {
      this.gl.deleteVertexArray(b.vao);
      b.buffers.forEach((buffer) => this.gl.deleteBuffer(buffer));
    }
    this.batches = [];
  }

  dispose() {
    this.release();
    this.programs.forEach((p) => this.gl.deleteProgram(p));
    this.gl.deleteVertexArray(this.shadowVao);
  }
}
