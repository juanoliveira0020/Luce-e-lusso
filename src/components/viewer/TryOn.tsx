import { useMemo, useState } from 'react';
import { LIGHTING, mannequinFor, ringRadius, SKINS, wornParts } from '../../engine/scenes';
import type { Vec3 } from '../../engine/math';
import { useAsync } from '../../hooks/useModel';
import type { MetalId, Product, StoneId } from '../../models/types';
import { loadAnchors, loadModel } from '../../services/models';
import { Choices, Loading } from './Controls';
import { Mirror } from './Mirror';
import { Stage } from './Stage';

interface Props {
  product: Product;
  metal: MetalId;
  stone: StoneId | null;
  size: string;
  onSize: (size: string) => void;
}

const FINGERS = [
  { id: 'indicador', label: 'Indicador' },
  { id: 'medio', label: 'Médio' },
  { id: 'anelar', label: 'Anelar' },
];

function viewsFor(category: Product['category']) {
  if (category === 'aneis' || category === 'pulseiras')
    return [
      { id: 'frente', label: 'Dorso', azimuth: 0, elevation: 0.12 },
      { id: 'quarto', label: 'Três quartos', azimuth: 0.75, elevation: 0.3 },
      { id: 'perfil', label: 'Perfil', azimuth: 1.5, elevation: 0.15 },
    ];
  return [
    { id: 'frente', label: 'Frente', azimuth: 0, elevation: 0.04 },
    { id: 'quarto', label: 'Três quartos', azimuth: 0.7, elevation: 0.08 },
    { id: 'perfil', label: 'Perfil', azimuth: 1.45, elevation: 0.04 },
  ];
}

export function TryOn({ product, metal, stone, size, onSize }: Props) {
  const [mode, setMode] = useState<'manequim' | 'espelho'>('manequim');
  const [finger, setFinger] = useState('anelar');
  const [skin, setSkin] = useState<string>(SKINS[0].id);
  const [viewId, setViewId] = useState('frente');
  const [viewKey, setViewKey] = useState(0);
  const figure = mannequinFor(product);
  const { data, error, retry } = useAsync(
    () => Promise.all([loadModel(product.model!), loadModel(figure), loadAnchors()]),
    [product.model, figure],
  );

  const length = product.category === 'colares' || product.category === 'pingentes' ? size : '45';
  const tone = SKINS.find((s) => s.id === skin)!;
  const parts = useMemo(
    () => data && wornParts(product, data[0], data[1], data[2], { size, finger, length, metal, stone, skin: tone.color }),
    [data, product, size, finger, length, metal, stone, tone],
  );

  const frame = useMemo(() => {
    if (!data) return undefined;
    const anchors = data[2];
    if (product.category === 'aneis') return { target: [anchors.fingers[finger].position[0], anchors.fingers[finger].position[1] - 1.6, 0] as Vec3, radius: 6 };
    if (product.category === 'pulseiras') return { target: [0, 0.6, 0] as Vec3, radius: 6.4 };
    if (product.category === 'brincos') return { target: [0, 12.5, 0] as Vec3, radius: 9 };
    const low = Number(length) >= 52;
    return { target: [0, low ? -4 : -2.2, 1] as Vec3, radius: low ? 13.5 : 11.5 };
  }, [data, product.category, finger, length]);

  const views = viewsFor(product.category);
  const view = views.find((v) => v.id === viewId)!;
  const fingerSize = data ? Math.round(data[2].fingers[finger].radius * 2 * Math.PI * 10 - 40) : 16;
  const fit = Number(size) - fingerSize;

  return (
    <div className="viewer">
      <Choices
        label="Como experimentar"
        value={mode}
        options={[{ id: 'manequim', label: 'No manequim 3D' }, { id: 'espelho', label: 'Em mim (câmera ou foto)' }]}
        onChange={setMode}
      />
      {mode === 'espelho' ? (
        <Mirror product={product} metal={metal} stone={stone} />
      ) : (
        <>
          <div className="viewer__canvas viewer__canvas--tryon">
            {parts && frame ? (
              <Stage poster={product.images[0]} parts={parts} lighting={LIGHTING.atelier.value} view={view} viewKey={viewKey} frame={frame} interactive zoomable label={`${product.name} no manequim`} />
            ) : (
              <Loading error={error} retry={retry} />
            )}
            <p className="viewer__hint">Manequim escultural 3D · proporções aproximadas</p>
          </div>
          <div className="viewer__controls">
            <Choices label="Vista" value={viewId} options={views} onChange={(id) => { setViewId(id); setViewKey((k) => k + 1); }} />
            <Choices label="Tom do manequim" value={skin} options={SKINS.map((s) => ({ id: s.id, label: s.label, swatch: s.swatch }))} onChange={setSkin} />
            {product.category === 'aneis' && <Choices label="Dedo" value={finger} options={FINGERS} onChange={setFinger} />}
            {product.sizes[0].id !== 'unico' && (
              <Choices label={product.category === 'aneis' ? 'Aro' : 'Comprimento'} value={size} options={product.sizes} onChange={onSize} />
            )}
            {product.category === 'aneis' && data && (
              <p className="note">
                Neste manequim, o dedo {finger === 'medio' ? 'médio' : finger} corresponde ao aro {fingerSize} (raio {(ringRadius(fingerSize) * 10).toFixed(1).replace('.', ',')} mm). O aro {size} fica{' '}
                <strong>{fit < -1 ? 'justo' : fit > 1 ? 'folgado' : 'no ponto'}</strong>.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
