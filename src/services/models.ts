import { parseGlb, type Model } from '../engine/glb';
import { asset } from '../utils/format';

export interface Anchors {
  fingers: Record<string, { position: [number, number, number]; axis: [number, number, number]; radius: number }>;
  wrist: { position: [number, number, number]; radiusX: number; radiusZ: number };
  lobes: { position: [number, number, number]; yaw: number }[];
}

const cache = new Map<string, Promise<unknown>>();

/** Carregamento sob demanda, com cache em memória e nova tentativa após erro. */
function once<T>(key: string, create: () => Promise<T>): Promise<T> {
  if (!cache.has(key))
    cache.set(key, create().catch((error) => {
      cache.delete(key);
      throw error;
    }));
  return cache.get(key) as Promise<T>;
}

async function request(path: string) {
  const response = await fetch(asset(path));
  if (!response.ok) throw new Error(`Não foi possível carregar ${path}`);
  return response;
}

export const loadModel = (name: string): Promise<Model> => once(name, async () => parseGlb(await (await request(`models/${name}.glb`)).arrayBuffer()));

export const loadAnchors = (): Promise<Anchors> => once('anchors', async () => (await request('models/anchors.json')).json());
