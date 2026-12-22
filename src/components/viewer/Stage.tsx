import { useEffect, useRef, useState } from 'react';
import { boundsOf, JewelRenderer, type Lighting, type Part } from '../../engine/renderer';
import { identity, type Mat4, type Vec3 } from '../../engine/math';
import { useReducedMotion } from '../../hooks/useUi';
import { allowGpu, gpuBlocked, lightTier, onGpuChange, probeDone, probeStart } from '../../services/gpu';
import { asset } from '../../utils/format';

export interface View {
  azimuth: number;
  elevation: number;
  zoom?: number;
}

interface Props {
  parts: Part[] | null;
  lighting: Lighting;
  view: View;
  /** Muda quando a mesma vista deve ser reaplicada. */
  viewKey?: string | number;
  label: string;
  /** Enquadramento fixo; sem ele, enquadra a peça inteira. */
  frame?: { target: Vec3; radius: number };
  root?: Mat4;
  interactive?: boolean;
  zoomable?: boolean;
  autoRotate?: boolean;
  parallax?: boolean;
  shadow?: boolean;
  /** Mantém o quadro desenhado, necessário para salvar a imagem. */
  preserve?: boolean;
  /** Fotografia mostrada quando o 3D está pausado ou indisponível. */
  poster?: string;
  /** Sem texto de apoio: a fotografia já aparece por baixo (início do site). */
  bare?: boolean;
  onReady?: () => void;
  onError?: (message: string) => void;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Tela 3D: desenha só quando algo muda e pausa fora da área visível. */
export function Stage(props: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef(props);
  live.current = props;
  const reduced = useReducedMotion();
  const api = useRef<{ refresh: () => void; apply: () => void; fit: () => void } | null>(null);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(gpuBlocked);
  useEffect(() => onGpuChange(() => setBlocked(gpuBlocked())), []);

  useEffect(() => {
    if (blocked || !canvas.current) return;
    const node = canvas.current;
    const low = lightTier();
    let renderer: JewelRenderer;
    let drawn = 0;
    probeStart();
    try {
      renderer = new JewelRenderer(node, low ? 'low' : 'high', live.current.preserve);
    } catch (error) {
      console.error(error);
      probeDone();
      setFailed(true);
      live.current.onError?.((error as Error).message);
      return;
    }

    const first = live.current.view;
    const goal = { azimuth: first.azimuth, elevation: first.elevation, zoom: first.zoom ?? 1, target: [0, 0, 0] as Vec3, radius: 3 };
    const now = { ...goal, target: [...goal.target] as Vec3 };
    let maxDpr = low ? 1.25 : 2;
    let frame = 0;
    let visible = true;
    let dragging = false;
    let touched = 0;
    let last = 0;
    let slow = 0;
    let ready = false;
    let framed = false;
    const pointers = new Map<number, { x: number; y: number }>();
    const mouse = { x: 0, y: 0 };

    const schedule = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const fit = () => {
      const { parts, frame: fixed } = live.current;
      if (!parts) return;
      if (fixed) {
        goal.target = fixed.target;
        goal.radius = fixed.radius;
      } else {
        const b = boundsOf(parts);
        goal.target = [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2];
        goal.radius = Math.hypot(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]) / 2;
        renderer.shadow = live.current.shadow ? { y: b.min[1] - goal.radius * 0.04, radius: goal.radius } : null;
      }
      if (!framed) {
        framed = true;
        now.target = [...goal.target] as Vec3;
        now.radius = goal.radius;
      }
    };

    const apply = () => {
      const v = live.current.view;
      // caminho mais curto até o ângulo pedido
      goal.azimuth = v.azimuth + Math.round((now.azimuth - v.azimuth) / (Math.PI * 2)) * Math.PI * 2;
      goal.elevation = v.elevation;
      goal.zoom = v.zoom ?? 1;
      schedule();
    };

    function tick(time: number) {
      frame = 0;
      const p = live.current;
      const still = !p.autoRotate || reducedRef.current;
      if (!still && !dragging && time - touched > 2500) goal.azimuth += Math.min(40, time - last || 16) * 0.00016;
      const ease = reducedRef.current ? 1 : 0.1;
      let moving = 0;
      const step = (from: number, to: number) => {
        moving += Math.abs(to - from);
        return from + (to - from) * ease;
      };
      now.azimuth = step(now.azimuth, goal.azimuth + (p.parallax ? mouse.x * 0.45 : 0));
      now.elevation = step(now.elevation, goal.elevation + (p.parallax ? mouse.y * 0.18 : 0));
      now.zoom = step(now.zoom, goal.zoom);
      now.radius = step(now.radius, goal.radius);
      now.target = now.target.map((v, i) => step(v, goal.target[i])) as Vec3;

      if (p.parts) {
        const fov = renderer.camera.fov;
        const aspect = node.clientWidth / Math.max(1, node.clientHeight);
        const half = Math.min(fov / 2, Math.atan(Math.tan(fov / 2) * aspect));
        renderer.camera = { fov, azimuth: now.azimuth, elevation: now.elevation, target: now.target, distance: (now.radius / Math.sin(half)) * 0.98 * now.zoom };
        renderer.lighting = p.lighting;
        renderer.root = p.root ?? identity();
        renderer.render(maxDpr);
        if (drawn < 6 && ++drawn === 6) probeDone();
        if (!ready) {
          ready = true;
          p.onReady?.();
        }
      }
      // reduz a resolução se o aparelho não acompanhar
      if (last && time - last < 200) slow = time - last > 42 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 24 && maxDpr > 0.75) {
        maxDpr -= 0.25;
        slow = 0;
      }
      last = time;
      if (moving > 0.0005 || !still) schedule();
    }

    api.current = { refresh: schedule, apply, fit: () => {
      const { parts } = live.current;
      if (parts) {
        renderer.setParts(parts);
        fit();
      }
      schedule();
    } };
    api.current.fit();

    const touch = () => {
      touched = performance.now();
      schedule();
    };
    const zoomBy = (factor: number) => {
      goal.zoom = clamp(goal.zoom * factor, 0.35, 1.8);
      touch();
    };
    const down = (e: PointerEvent) => {
      if (!live.current.interactive) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      node.setPointerCapture(e.pointerId);
      dragging = true;
      touch();
    };
    const move = (e: PointerEvent) => {
      const previous = pointers.get(e.pointerId);
      if (!previous) return;
      if (pointers.size === 2 && live.current.zoomable) {
        const other = [...pointers.entries()].find(([id]) => id !== e.pointerId)![1];
        const before = Math.hypot(previous.x - other.x, previous.y - other.y);
        const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        if (after > 0) zoomBy(before / after);
      } else {
        goal.azimuth -= (e.clientX - previous.x) * 0.009;
        goal.elevation = clamp(goal.elevation + (e.clientY - previous.y) * 0.007, -1.35, 1.45);
        touch();
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      dragging = pointers.size > 0;
      touch();
    };
    const wheel = (e: WheelEvent) => {
      if (!live.current.zoomable) return;
      e.preventDefault();
      zoomBy(Math.exp(e.deltaY * 0.0012));
    };
    const key = (e: KeyboardEvent) => {
      if (!live.current.interactive) return;
      const actions: Record<string, () => void> = {
        ArrowLeft: () => (goal.azimuth += 0.25),
        ArrowRight: () => (goal.azimuth -= 0.25),
        ArrowUp: () => (goal.elevation = clamp(goal.elevation + 0.15, -1.35, 1.45)),
        ArrowDown: () => (goal.elevation = clamp(goal.elevation - 0.15, -1.35, 1.45)),
        '+': () => zoomBy(0.85),
        '=': () => zoomBy(0.85),
        '-': () => zoomBy(1.18),
      };
      if (!actions[e.key]) return;
      e.preventDefault();
      actions[e.key]();
      touch();
    };
    const follow = (e: PointerEvent) => {
      if (!live.current.parallax || reducedRef.current || e.pointerType !== 'mouse') return;
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
      schedule();
    };
    const lost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
      live.current.onError?.('O contexto gráfico foi interrompido pelo dispositivo.');
    };

    node.addEventListener('pointerdown', down);
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', up);
    node.addEventListener('wheel', wheel, { passive: false });
    node.addEventListener('keydown', key);
    node.addEventListener('webglcontextlost', lost);
    window.addEventListener('pointermove', follow, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    seen.observe(node);
    const sized = new ResizeObserver(schedule);
    sized.observe(node);

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      window.removeEventListener('pointermove', follow);
      document.removeEventListener('visibilitychange', schedule);
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
      node.removeEventListener('pointercancel', up);
      node.removeEventListener('wheel', wheel);
      node.removeEventListener('keydown', key);
      node.removeEventListener('webglcontextlost', lost);
      if (drawn < 6) probeDone();
      renderer.dispose();
      api.current = null;
    };
  }, [blocked]);

  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(() => api.current?.fit(), [props.parts]);
  useEffect(() => {
    api.current?.fit();
  }, [props.frame?.radius, props.frame?.target.join()]);
  useEffect(() => api.current?.apply(), [props.view.azimuth, props.view.elevation, props.view.zoom, props.viewKey]);
  useEffect(() => api.current?.refresh(), [props.lighting, props.autoRotate, props.root, reduced]);

  if (blocked || failed) {
    const text = blocked
      ? 'O 3D foi pausado para proteger o seu aparelho. Você pode tentar ativá-lo.'
      : 'A visualização 3D não está disponível neste dispositivo. Consulte as fotografias da peça.';
    if (props.bare) {
      return blocked ? (
        <button type="button" className="btn btn--ghost stage__wake" onClick={allowGpu}>Ativar 3D</button>
      ) : null;
    }
    return (
      <div className="stage__fallback">
        {props.poster && <img src={asset(props.poster)} alt="" />}
        <p>{text}</p>
        {blocked && <button type="button" className="btn" onClick={allowGpu}>Ativar 3D</button>}
      </div>
    );
  }

  return (
    <canvas
      ref={canvas}
      className={`stage ${props.interactive ? 'stage--interactive' : ''} ${props.zoomable ? 'stage--zoomable' : ''}`}
      tabIndex={props.interactive ? 0 : -1}
      role="img"
      aria-label={props.label + (props.interactive ? '. Arraste ou use as setas para girar; mais e menos para aproximar.' : '')}
    />
  );
}
