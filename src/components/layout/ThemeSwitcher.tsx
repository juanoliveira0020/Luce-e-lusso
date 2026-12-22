import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { THEMES } from '../../data/site';
import { Icon } from '../ui/Icons';

export function ThemeOptions({ onPick }: { onPick?: () => void }) {
  const { theme, setTheme } = useTheme();
  return (
    <ul className="themes">
      {THEMES.map((t) => (
        <li key={t.id}>
          <button type="button" aria-pressed={theme === t.id} onClick={() => { setTheme(t.id); onPick?.(); }}>
            <span className="themes__dots">
              {t.swatches.map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </span>
            <span>
              <strong>{t.name}</strong>
              <small>{t.hint}</small>
            </span>
            {theme === t.id && <Icon name="check" size={16} />}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('pointerdown', outside);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('pointerdown', outside);
      window.removeEventListener('keydown', escape);
    };
  }, [open]);
  return (
    <div className="theme-switcher" ref={box}>
      <button type="button" className="icon-btn" aria-expanded={open} aria-label="Personalizar tema" title="Personalizar tema" onClick={() => setOpen(!open)}>
        <Icon name="theme" />
      </button>
      {open && (
        <div className="popover">
          <p className="eyebrow">Aparência</p>
          <ThemeOptions />
        </div>
      )}
    </div>
  );
}
