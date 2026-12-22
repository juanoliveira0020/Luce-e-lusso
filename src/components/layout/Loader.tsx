import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../hooks/useUi';
import { Symbol } from '../ui/Logo';

const seen = () => {
  try {
    return sessionStorage.getItem('lel:intro') === '1';
  } catch {
    return false;
  }
};

/** Abertura curta, uma vez por sessão; um toque pula. */
export function Loader() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<'show' | 'leave' | 'gone'>(() => (seen() ? 'gone' : 'show'));
  useEffect(() => {
    if (phase === 'gone') return;
    const timer = setTimeout(
      () => setPhase(phase === 'show' ? 'leave' : 'gone'),
      phase === 'show' ? (reduced ? 400 : 2100) : reduced ? 100 : 800,
    );
    if (phase === 'leave') {
      try {
        sessionStorage.setItem('lel:intro', '1');
      } catch {
        /* sem armazenamento, a abertura se repete */
      }
    }
    return () => clearTimeout(timer);
  }, [phase, reduced]);
  if (phase === 'gone') return null;
  return (
    <div className={`loader ${phase === 'leave' ? 'loader--leave' : ''}`} onClick={() => setPhase('leave')} role="presentation">
      <div className="loader__mark">
        <Symbol size={84} />
      </div>
      <p className="loader__name" aria-label="Luce e Lusso">
        {'LUCE E LUSSO'.split('').map((c, i) => (
          <span key={i} style={{ animationDelay: `${0.75 + i * 0.055}s` }} aria-hidden="true">
            {c === ' ' ? '\u00a0' : c}
          </span>
        ))}
      </p>
    </div>
  );
}
