import { useEffect, useState } from 'react';
import { COLLECTIONS, findCollection } from '../../data/collections';
import { CATEGORIES, METALS, PRODUCTS, STONES } from '../../data/products';
import { useDialog } from '../../hooks/useUi';
import { fold, money } from '../../utils/format';
import { Picture } from '../ui/Bits';
import { Icon } from '../ui/Icons';

const index = PRODUCTS.map((p) => ({
  product: p,
  text: fold([p.name, p.summary, p.stoneDetail, METALS[p.metal].label, p.stone ? STONES[p.stone].label : '', CATEGORIES.find((c) => c.id === p.category)!.label, CATEGORIES.find((c) => c.id === p.category)!.singular, findCollection(p.collection)!.name].join(' ')),
}));

export function SearchOverlay({ open, close }: { open: boolean; close: () => void }) {
  const [term, setTerm] = useState('');
  const ref = useDialog<HTMLDivElement>(open, close);
  useEffect(() => {
    if (!open) setTerm('');
  }, [open]);
  if (!open) return null;
  const words = fold(term).split(/\s+/).filter(Boolean);
  const results = words.length ? index.filter((i) => words.every((w) => i.text.includes(w))).map((i) => i.product) : [];
  return (
    <div className="search" ref={ref} role="dialog" aria-modal="true" aria-label="Pesquisa">
      <div className="search__bar">
        <Icon name="search" />
        <input type="search" placeholder="Procure por peça, pedra ou coleção" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Pesquisar" />
        <button type="button" className="icon-btn" aria-label="Fechar pesquisa" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="search__body">
        {!words.length && (
          <div className="search__hints">
            <p className="eyebrow">Sugestões</p>
            {['Diamante', 'Esmeralda', 'Ouro rosé', ...COLLECTIONS.map((c) => c.name)].map((s) => (
              <button key={s} type="button" className="chip" onClick={() => setTerm(s)}>
                {s}
              </button>
            ))}
          </div>
        )}
        {words.length > 0 && <p className="note" role="status">{results.length ? `${results.length} ${results.length === 1 ? 'peça' : 'peças'}` : 'Nenhuma peça encontrada. Tente outra pedra ou coleção.'}</p>}
        <ul className="search__results">
          {results.map((p) => (
            <li key={p.id}>
              <a href={`#/joia/${p.id}`} onClick={close}>
                <Picture src={p.images[0]} alt="" />
                <span>
                  <strong>{p.name}</strong>
                  <small>{money(p.price)}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
