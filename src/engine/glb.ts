import { identity, multiply, scale, translate, type Mat4 } from './math';

/** Leitor de GLB (glTF 2.0) para malhas estáticas, com KHR_mesh_quantization. */
export interface MeshData {
  positions: Float32Array; // normalizadas em [-1, 1]
  normals: Float32Array;
  indices: Uint32Array;
  material: string;
}

export interface Instance {
  mesh: MeshData;
  matrix: Mat4;
}

export interface Model {
  groups: Record<string, Instance[]>;
}

const COMPONENTS: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

export function parseGlb(buffer: ArrayBuffer): Model {
  const view = new DataView(buffer);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error('Arquivo GLB inválido');
  const jsonLength = view.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLength)));
  const binStart = 20 + jsonLength + 8;
  if (json.extensionsRequired?.some((e: string) => e !== 'KHR_mesh_quantization'))
    throw new Error('O modelo usa uma extensão glTF não suportada (ex.: Draco). Exporte sem compressão.');

  const read = (index: number): Float32Array => {
    const a = json.accessors[index];
    const v = json.bufferViews[a.bufferView];
    const n = COMPONENTS[a.type];
    const size = a.componentType === 5120 || a.componentType === 5121 ? 1 : a.componentType === 5122 || a.componentType === 5123 ? 2 : 4;
    const stride = v.byteStride ?? n * size;
    const start = binStart + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const out = new Float32Array(a.count * n);
    for (let i = 0; i < a.count; i++)
      for (let c = 0; c < n; c++) {
        const at = start + i * stride + c * size;
        let value: number;
        switch (a.componentType) {
          case 5120: value = view.getInt8(at); if (a.normalized) value = Math.max(value / 127, -1); break;
          case 5121: value = view.getUint8(at); if (a.normalized) value /= 255; break;
          case 5122: value = view.getInt16(at, true); if (a.normalized) value = Math.max(value / 32767, -1); break;
          case 5123: value = view.getUint16(at, true); if (a.normalized) value /= 65535; break;
          case 5125: value = view.getUint32(at, true); break;
          default: value = view.getFloat32(at, true);
        }
        out[i * n + c] = value;
      }
    return out;
  };

  const meshes = json.meshes.map((m: any) => {
    const p = m.primitives[0];
    const positions = read(p.attributes.POSITION);
    const lo = [Infinity, Infinity, Infinity];
    const hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < positions.length; i++) {
      lo[i % 3] = Math.min(lo[i % 3], positions[i]);
      hi[i % 3] = Math.max(hi[i % 3], positions[i]);
    }
    const centre = lo.map((l, i) => (l + hi[i]) / 2);
    const half = Math.max(...lo.map((l, i) => (hi[i] - l) / 2)) || 1;
    for (let i = 0; i < positions.length; i++) positions[i] = (positions[i] - centre[i % 3]) / half;
    const data: MeshData = {
      positions,
      normals: read(p.attributes.NORMAL),
      indices: Uint32Array.from(read(p.indices)),
      material: json.materials?.[p.material]?.name ?? 'metal',
    };
    return { data, restore: multiply(translate(centre[0], centre[1], centre[2]), scale(half)) };
  });

  const groups: Model['groups'] = {};
  for (const s of json.scenes) {
    const list: Instance[] = [];
    const walk = (index: number, parent: Mat4) => {
      const node = json.nodes[index];
      const local = node.matrix ? new Float32Array(node.matrix) : identity();
      const world = multiply(parent, local);
      if (node.mesh !== undefined) list.push({ mesh: meshes[node.mesh].data, matrix: multiply(world, meshes[node.mesh].restore) });
      node.children?.forEach((c: number) => walk(c, world));
    };
    s.nodes.forEach((n: number) => walk(n, identity()));
    groups[s.name ?? 'display'] = list;
  }
  if (!groups.display) groups.display = Object.values(groups)[0] ?? [];
  return { groups };
}
