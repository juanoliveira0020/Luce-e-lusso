import { useEffect, useMemo, useRef, useState } from 'react';
import { compose, rotateX, rotateZ, scale, translate } from '../../engine/math';
import { LIGHTING, mirrorParts } from '../../engine/scenes';
import { useAsync } from '../../hooks/useModel';
import type { MetalId, Product, StoneId } from '../../models/types';
import { loadModel } from '../../services/models';
import { Icon } from '../ui/Icons';
import { Loading } from './Controls';
import { Stage } from './Stage';

interface Pose {
  x: number;
  y: number;
  size: number;
  turn: number;
  tilt: number;
}

const START: Pose = { x: 0, y: 0, size: 1, turn: 0, tilt: 0 };
const VIEW = { azimuth: 0, elevation: 0 };
const FOV = 0.42;

const GUIDE: Record<Product['category'], string> = {
  aneis: 'Mostre o dorso da mão e arraste o anel até a base do dedo.',
  pulseiras: 'Mostre o pulso na vertical e arraste a pulseira sobre ele.',
  brincos: 'Olhe de frente e ajuste o tamanho até cada brinco chegar a um lóbulo.',
  colares: 'Enquadre pescoço e ombros e arraste o colar até a base do pescoço.',
  pingentes: 'Enquadre pescoço e ombros e arraste o colar até a base do pescoço.',
};

/**
 * Espelho virtual: a joia 3D é desenhada sobre a câmera ou uma foto. O
 * posicionamento é manual (os navegadores não rastreiam dedos, pulso ou
 * orelhas sem um serviço dedicado). Nada é enviado nem gravado.
 */
export function Mirror({ product, metal, stone }: { product: Product; metal: MetalId; stone: StoneId | null }) {
  const [source, setSource] = useState<'none' | 'camera' | 'photo'>('none');
  const [facing, setFacing] = useState<'user' | 'environment'>(product.category === 'aneis' || product.category === 'pulseiras' ? 'environment' : 'user');
  const [photo, setPhoto] = useState('');
  const [problem, setProblem] = useState('');
  const [pose, setPose] = useState<Pose>(START);
  const video = useRef<HTMLVideoElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const { data: model, error, retry } = useAsync(() => loadModel(product.model!), [product.model]);
  const scene = useMemo(() => (model ? mirrorParts(product, model, metal, stone) : null), [model, product, metal, stone]);

  useEffect(() => {
    if (source !== 'camera') return;
    let stream: MediaStream | undefined;
    let cancelled = false;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 } }, audio: false });
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        video.current!.srcObject = stream;
        await video.current!.play();
      } catch {
        if (!cancelled) {
          setProblem('Não foi possível usar a câmera. Autorize o acesso, envie uma foto ou use o manequim 3D.');
          setSource('none');
        }
      }
    })();
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [source, facing]);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  // unidades de cena visíveis na altura da tela, para a câmera frontal fixa
  const radius = scene ? scene.width / 2 : 3;
  const frame = useMemo(() => ({ target: [0, 0, 0] as [number, number, number], radius }), [radius]);

  const unitsPerPixel = () => {
    const el = box.current!;
    const half = Math.min(FOV / 2, Math.atan(Math.tan(FOV / 2) * (el.clientWidth / el.clientHeight)));
    const distance = (radius / Math.sin(half)) * 0.98;
    return (2 * distance * Math.tan(FOV / 2)) / el.clientHeight;
  };

  const root = useMemo(
    () => compose(translate(pose.x, pose.y, 0), rotateZ(pose.turn), rotateX(pose.tilt), scale(pose.size)),
    [pose],
  );

  const move = (e: React.PointerEvent) => {
    const previous = pointers.current.get(e.pointerId);
    if (!previous) return;
    const current = { x: e.clientX, y: e.clientY };
    const other = [...pointers.current.entries()].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const spread = (p: { x: number; y: number }) => Math.hypot(p.x - other.x, p.y - other.y);
      const angle = (p: { x: number; y: number }) => Math.atan2(p.y - other.y, p.x - other.x);
      const ratio = spread(current) / (spread(previous) || 1);
      let delta = angle(previous) - angle(current);
      if (delta > Math.PI) delta -= 2 * Math.PI;
      if (delta < -Math.PI) delta += 2 * Math.PI;
      setPose((p) => ({ ...p, size: Math.min(3, Math.max(0.25, p.size * ratio)), turn: p.turn + delta }));
    } else {
      const k = unitsPerPixel();
      setPose((p) => ({ ...p, x: p.x + (current.x - previous.x) * k, y: p.y - (current.y - previous.y) * k }));
    }
    pointers.current.set(e.pointerId, current);
  };

  const capture = () => {
    const overlay = box.current!.querySelector('canvas')!;
    const backdrop = source === 'camera' ? video.current! : image.current!;
    const out = document.createElement('canvas');
    out.width = overlay.width;
    out.height = overlay.height;
    const ctx = out.getContext('2d')!;
    const w = source === 'camera' ? video.current!.videoWidth : image.current!.naturalWidth;
    const h = source === 'camera' ? video.current!.videoHeight : image.current!.naturalHeight;
    const k = Math.max(out.width / w, out.height / h);
    ctx.save();
    if (source === 'camera' && facing === 'user') {
      ctx.translate(out.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(backdrop, (out.width - w * k) / 2, (out.height - h * k) / 2, w * k, h * k);
    ctx.restore();
    ctx.drawImage(overlay, 0, 0);
    const link = document.createElement('a');
    link.download = `luce-e-lusso-${product.id}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  };

  const pick = (file?: File) => {
    if (!file) return;
    setPhoto(URL.createObjectURL(file));
    setProblem('');
    setSource('photo');
  };

  const slider = (label: string, key: keyof Pose, min: number, max: number) => (
    <label className="slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step="0.01" value={pose[key]} onChange={(e) => setPose((p) => ({ ...p, [key]: Number(e.target.value) }))} />
    </label>
  );

  return (
    <>
      <div
        className="mirror"
        ref={box}
        onPointerDown={(e) => {
          if (source === 'none' || (e.target as HTMLElement).closest('button, label, input')) return;
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={move}
        onPointerUp={(e) => pointers.current.delete(e.pointerId)}
        onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
      >
        {source === 'camera' && <video ref={video} className={facing === 'user' ? 'is-mirrored' : ''} muted playsInline />}
        {source === 'photo' && <img ref={image} src={photo} alt="Sua fotografia" />}
        {source !== 'none' &&
          (scene ? <Stage preserve parts={scene.parts} frame={frame} lighting={LIGHTING.atelier.value} view={VIEW} root={root} label={`${product.name} sobre sua imagem`} /> : <Loading error={error} retry={retry} />)}
        {source === 'none' && (
          <div className="mirror__intro">
            <Icon name="camera" size={34} />
            <h3>Experimente em você</h3>
            <p>{GUIDE[product.category]} A imagem permanece no seu aparelho.</p>
            {problem && <p className="form-error" role="alert">{problem}</p>}
            <div className="row">
              <button type="button" className="btn" onClick={() => { setProblem(''); setSource('camera'); }}>
                Abrir câmera
              </button>
              <label className="btn btn--ghost">
                Enviar uma foto
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
              </label>
            </div>
          </div>
        )}
      </div>
      {source !== 'none' && (
        <div className="viewer__controls">
          <p className="note">{GUIDE[product.category]} Arraste para mover; com dois dedos, redimensione e gire.</p>
          {slider('Tamanho', 'size', 0.25, 3)}
          {slider('Rotação', 'turn', -Math.PI, Math.PI)}
          {slider('Inclinação', 'tilt', -1, 1)}
          <div className="row">
            <button type="button" className="btn" onClick={capture}>Salvar imagem</button>
            <button type="button" className="btn btn--ghost" onClick={() => setPose(START)}>Recentrar</button>
            {source === 'camera' && (
              <button type="button" className="btn btn--ghost" onClick={() => setFacing(facing === 'user' ? 'environment' : 'user')}>Trocar câmera</button>
            )}
            <button type="button" className="btn btn--ghost" onClick={() => setSource('none')}>Encerrar</button>
          </div>
        </div>
      )}
    </>
  );
}
