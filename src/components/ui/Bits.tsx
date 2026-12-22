import type { ReactNode } from 'react';
import { useReveal } from '../../hooks/useUi';
import { asset } from '../../utils/format';

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Título revelado linha a linha. */
export function Lines({ lines, as: Tag = 'h2', className = '' }: { lines: ReactNode[]; as?: 'h1' | 'h2'; className?: string }) {
  const ref = useReveal<HTMLHeadingElement>();
  return (
    <Tag ref={ref} className={`lines ${className}`}>
      {lines.map((line, i) => (
        <span className="lines__row" key={i}>
          <span style={{ transitionDelay: `${i * 130}ms` }}>{line}</span>{' '}
        </span>
      ))}
    </Tag>
  );
}

export function Picture({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return <img className={className} src={asset(src)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

export function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {children}
    </header>
  );
}

export function Empty({ title, text, to, action }: { title: string; text: string; to: string; action: string }) {
  return (
    <div className="empty">
      <h1>{title}</h1>
      <p>{text}</p>
      <a className="btn" href={`#${to}`}>
        {action}
      </a>
    </div>
  );
}
