/** Montagem das cenas: peça isolada, no manequim ou sobre a câmera. */
import { METALS, STONES } from '../data/products';
import type { MetalId, Product, StoneId } from '../models/types';
import type { Anchors } from '../services/models';
import type { Instance, MeshData, Model } from './glb';
import { compose, cross, fromBasis, multiply, normalize, rotateX, rotateY, rotateZ, scale, translate, type Mat4, type Vec3 } from './math';
import type { Lighting, Part } from './renderer';

export const LIGHTING: Record<string, { label: string; value: Lighting }> = {
  atelier: { label: 'Ateliê', value: { top: [1.0, 0.99, 0.97], bottom: [0.72, 0.69, 0.65], key: [2.6, 2.5, 2.4], fill: [1.6, 1.65, 1.75], back: [1.4, 1.3, 1.15], spin: 0 } },
  giorno: { label: 'Luz do dia', value: { top: [0.92, 0.97, 1.08], bottom: [0.7, 0.71, 0.73], key: [3.6, 3.6, 3.5], fill: [1.3, 1.5, 1.9], back: [0.9, 0.95, 1.05], spin: 0.8 } },
  sera: { label: 'Noite de gala', value: { top: [0.42, 0.34, 0.27], bottom: [0.2, 0.15, 0.11], key: [4.2, 3.2, 2.1], fill: [2.4, 1.8, 1.2], back: [1.2, 0.85, 0.55], spin: -0.6 } },
  boutique: { label: 'Boutique', value: { top: [1.02, 0.95, 0.83], bottom: [0.68, 0.59, 0.47], key: [2.8, 2.4, 1.9], fill: [1.9, 1.6, 1.3], back: [1.6, 1.3, 0.9], spin: 2.2 } },
};

export const SKINS = [
  { id: 'porcellana', label: 'Porcelana', swatch: '#ddd5ca', color: [0.72, 0.67, 0.6] },
  { id: 'chiara', label: 'Clara', swatch: '#e0b9a0', color: [0.75, 0.49, 0.36] },
  { id: 'media', label: 'Média', swatch: '#b98668', color: [0.49, 0.25, 0.14] },
  { id: 'profonda', label: 'Escura', swatch: '#734a38', color: [0.17, 0.07, 0.04] },
] as const;

export function finishes(metal: MetalId, stone: StoneId | null, skin: readonly number[] = SKINS[0].color): Part['finishes'] {
  const gem = (id: StoneId) => ({ surface: 'gem' as const, ...STONES[id] });
  return {
    metal: { surface: 'metal', color: METALS[metal].color },
    stone: gem(stone ?? 'diamante'),
    accent: gem('diamante'),
    skin: { surface: 'skin', color: skin as Vec3 },
  };
}

const place = (instances: Instance[], matrix: Mat4): Instance[] => instances.map((i) => ({ mesh: i.mesh, matrix: multiply(matrix, i.matrix) }));

/**
 * Acomoda uma peça articulada numa elipse: desloca cada elemento sem o
 * deformar, como os elos rígidos de uma pulseira real.
 */
function onEllipse(instances: Instance[], x: number, y: number): Instance[] {
  const mean = (x + y) / 2;
  return instances.map(({ mesh, matrix }) => {
    const m = multiply(scale(mean), matrix);
    m[12] = matrix[12] * x;
    m[13] = matrix[13] * y;
    m[14] = matrix[14] * mean;
    return { mesh, matrix: m };
  });
}

export const productParts = (model: Model, metal: MetalId, stone: StoneId | null): Part[] => [
  { instances: model.groups.display, finishes: finishes(metal, stone) },
];

export interface WearOptions {
  size: string;
  finger: string;
  length: string;
}

/** Raio interno (cm) de um aro brasileiro: circunferência = número + 40 mm. */
export const ringRadius = (size: number) => (size + 40) / (2 * Math.PI) / 10;

export function wornInstances(product: Product, model: Model, anchors: Anchors, options: WearOptions): Instance[] {
  const display = model.groups.display;
  if (product.category === 'aneis') {
    const a = anchors.fingers[options.finger] ?? anchors.fingers.anelar;
    const axis = normalize(a.axis);
    const front = normalize([-axis[2] * axis[0], -axis[2] * axis[1], 1 - axis[2] * axis[2]]);
    const k = ringRadius(Number(options.size) || 16) / 0.85;
    return place(display, compose(translate(...a.position), fromBasis(cross(front, axis), front, axis), scale(k)));
  }
  if (product.category === 'pulseiras') {
    const { position, radiusX, radiusZ } = anchors.wrist;
    const girth = Number(options.size) || 17;
    const inner = product.id === 'bracciale-onda' ? 2.86 : 2.9;
    let x: number, z: number;
    if (product.id === 'bracciale-onda') {
      x = z = Math.max(girth / (2 * Math.PI), radiusX + 0.02) / inner; // rígida
    } else {
      const slack = Math.max(0.04, (girth - 15.2) / (2 * Math.PI));
      x = (radiusX + slack) / inner;
      z = (radiusZ + slack) / inner;
    }
    const tilt = compose(rotateZ(0.07), rotateX(0.06));
    return place(onEllipse(display, x, z), compose(translate(...position), tilt, rotateX(-Math.PI / 2)));
  }
  if (product.category === 'brincos') {
    const single = model.groups.single ?? display;
    return anchors.lobes.flatMap((lobe) => place(single, compose(translate(...lobe.position), rotateY(lobe.yaw), scale(0.95))));
  }
  return model.groups[`worn${options.length}`] ?? model.groups.worn45 ?? display;
}

export function wornParts(product: Product, model: Model, mannequin: Model, anchors: Anchors, options: WearOptions & { metal: MetalId; stone: StoneId | null; skin: readonly number[] }): Part[] {
  const f = finishes(options.metal, options.stone, options.skin);
  return [
    { instances: mannequin.groups.display, finishes: { skin: f.skin } },
    { instances: wornInstances(product, model, anchors, options), finishes: f },
  ];
}

export const mannequinFor = (product: Product) => (product.category === 'aneis' || product.category === 'pulseiras' ? 'mao' : 'busto');

// ---------------------------------------------------- oclusores (câmera)
/** Cilindro unitário (raio 1, altura de -1 a 1). */
function cylinder(): MeshData {
  const seg = 48;
  const positions: number[] = [], normals: number[] = [], indices: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    for (const y of [-1, 1]) {
      positions.push(Math.cos(a), y, Math.sin(a));
      normals.push(Math.cos(a), 0, Math.sin(a));
    }
  }
  for (let i = 0; i < seg; i++) indices.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), material: 'occluder' };
}

/**
 * Cena para o espelho virtual: só a joia, centrada na origem, mais um volume
 * invisível que esconde a parte que ficaria atrás do dedo, pulso ou pescoço.
 */
export function mirrorParts(product: Product, model: Model, metal: MetalId, stone: StoneId | null): { parts: Part[]; width: number } {
  const f = finishes(metal, stone);
  const occlude = (matrix: Mat4): Part => ({ instances: [{ mesh: cylinder(), matrix }], finishes: { occluder: { surface: 'occluder', color: [0, 0, 0] } } });
  const display = model.groups.display;
  if (product.category === 'aneis') {
    // aro visto de cima do dedo: a pedra aponta para a câmera
    const turn = rotateX(Math.PI / 2);
    return { width: 2.2, parts: [{ instances: place(display, turn), finishes: f }, occlude(scale(0.84, 2.4, 0.84))] };
  }
  if (product.category === 'pulseiras') {
    const turn = compose(rotateX(0.3), rotateX(-Math.PI / 2));
    return { width: 7, parts: [{ instances: place(onEllipse(display, 1, 0.78), turn), finishes: f }, occlude(compose(rotateX(0.3), scale(2.86, 4.5, 2.2)))] };
  }
  if (product.category === 'brincos') {
    const single = model.groups.single ?? display;
    const shift = product.id === 'punto-luce' ? 0 : 1;
    return {
      width: 11,
      parts: [{ instances: [...place(single, compose(translate(-4.2, shift, 0), rotateY(-0.25))), ...place(single, compose(translate(4.2, shift, 0), rotateY(0.25)))], finishes: f }],
    };
  }
  const worn = model.groups.worn45 ?? display;
  const centred = compose(rotateX(0.12), translate(0, -1, 0));
  return { width: 15, parts: [{ instances: place(worn, centred), finishes: f }, occlude(compose(centred, translate(0, 6, -1.6), scale(4.5, 8, 4.3)))] };
}
