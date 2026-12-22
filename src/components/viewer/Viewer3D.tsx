import { useMemo, useRef, useState } from 'react';
import { METALS, STONES } from '../../data/products';
import { LIGHTING, productParts } from '../../engine/scenes';
import { useAsync } from '../../hooks/useModel';
import type { MetalId, Product, StoneId } from '../../models/types';
import { loadModel } from '../../services/models';
import { Icon } from '../ui/Icons';
import { Choices, Loading } from './Controls';
import { Stage, type View } from './Stage';

interface Props {
  product: Product;
  metal: MetalId;
  stone: StoneId | null;
  onMetal: (m: MetalId) => void;
  onStone: (s: StoneId) => void;
}

const HOME: Record<Product['category'], View> = {
  aneis: { azimuth: 0.55, elevation: 0.34 },
  colares: { azimuth: 0, elevation: 0.08 },
  pingentes: { azimuth: 0, elevation: 0.08 },
  pulseiras: { azimuth: 0.5, elevation: 0.55 },
  brincos: { azimuth: 0.2, elevation: 0.12 },
};

export function Viewer3D({ product, metal, stone, onMetal, onStone }: Props) {
  const { data: model, error, retry } = useAsync(() => loadModel(product.model!), [product.model]);
  const parts = useMemo(() => (model ? productParts(model, metal, stone) : null), [model, metal, stone]);
  const [light, setLight] = useState('atelier');
  const [spin, setSpin] = useState(true);
  const home = HOME[product.category];
  const [view, setView] = useState({ ...home, key: 0, name: 'frente' });
  const box = useRef<HTMLDivElement>(null);

  const views: { id: string; label: string; view: View }[] = [
    { id: 'frente', label: 'Três quartos', view: home },
    { id: 'face', label: 'Frente', view: { azimuth: 0, elevation: 0 } },
    { id: 'perfil', label: 'Perfil', view: { azimuth: Math.PI / 2, elevation: 0.05 } },
    { id: 'topo', label: 'Topo', view: { azimuth: 0, elevation: 1.4 } },
    { id: 'detalhe', label: 'Lapidação', view: { azimuth: home.azimuth * 0.4, elevation: 0.5, zoom: 0.42 } },
  ];

  const choose = (id: string) => {
    const next = views.find((v) => v.id === id)!;
    setSpin(false);
    setView((v) => ({ zoom: 1, ...next.view, name: id, key: v.key + 1 }));
  };

  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.());

  return (
    <div className="viewer">
      <div className="viewer__canvas" ref={box}>
        {parts ? (
          <Stage poster={product.images[0]} parts={parts} lighting={LIGHTING[light].value} view={view} viewKey={view.key} autoRotate={spin} interactive zoomable shadow label={`${product.name} em 3D`} />
        ) : (
          <Loading error={error} retry={retry} />
        )}
        <div className="viewer__tools">
          <button type="button" aria-pressed={spin} onClick={() => setSpin(!spin)} title="Rotação automática" aria-label="Rotação automática">
            <Icon name="rotate" />
          </button>
          {document.fullscreenEnabled && (
            <button type="button" onClick={fullscreen} title="Tela cheia" aria-label="Tela cheia">
              <Icon name="expand" />
            </button>
          )}
        </div>
        <p className="viewer__hint">Arraste para girar · role ou pince para aproximar</p>
      </div>
      <div className="viewer__controls">
        <Choices label="Ângulo" value={view.name} options={views} onChange={choose} />
        <Choices label="Iluminação" value={light} options={Object.entries(LIGHTING).map(([id, l]) => ({ id, label: l.label }))} onChange={setLight} />
        <Choices label="Metal" value={metal} options={product.metals.map((id) => ({ id, label: METALS[id].label, swatch: METALS[id].swatch }))} onChange={onMetal} />
        {stone && product.stones.length > 1 && (
          <Choices label="Pedra principal" value={stone} options={product.stones.map((id) => ({ id, label: STONES[id].label, swatch: STONES[id].swatch }))} onChange={onStone} />
        )}
      </div>
    </div>
  );
}
