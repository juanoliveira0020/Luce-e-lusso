import { useState } from 'react';
import { ProductGrid } from '../components/product/ProductCard';
import { PageHead } from '../components/ui/Bits';
import { Icon } from '../components/ui/Icons';
import { COLLECTIONS } from '../data/collections';
import { CATEGORIES, METALS, PRODUCTS, STONES } from '../data/products';
import { navigate, useRoute } from '../utils/router';

const PRICES = [
  { id: '0-25000', label: 'Até R$ 25 mil' },
  { id: '25000-50000', label: 'R$ 25 mil a 50 mil' },
  { id: '50000-9999999', label: 'Acima de R$ 50 mil' },
];

const SORTS = [
  { id: '', label: 'Curadoria' },
  { id: 'menor', label: 'Menor preço' },
  { id: 'maior', label: 'Maior preço' },
  { id: 'nome', label: 'Nome' },
];

export function Catalog() {
  const { query } = useRoute();
  const [open, setOpen] = useState(false);
  const get = (k: string) => query.get(k) ?? '';
  const category = get('categoria'), metal = get('metal'), stone = get('pedra'), collection = get('colecao'), price = get('preco'), sort = get('ordem');

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(query);
    if (value) next.set(key, value);
    else next.delete(key);
    const text = next.toString();
    navigate(text ? `/joias?${text}` : '/joias', { replace: true });
  };

  const [min, max] = price ? price.split('-').map(Number) : [0, Infinity];
  const list = PRODUCTS.filter(
    (p) =>
      (!category || (category === 'exclusivas' ? p.exclusive : p.category === category)) &&
      (!metal || p.metals.includes(metal as never)) &&
      (!stone || (stone === 'sem' ? !p.stone : p.stones.includes(stone as never))) &&
      (!collection || p.collection === collection) &&
      p.price >= min && p.price < max,
  );
  if (sort === 'menor') list.sort((a, b) => a.price - b.price);
  if (sort === 'maior') list.sort((a, b) => b.price - a.price);
  if (sort === 'nome') list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  const title = category === 'exclusivas' ? 'Peças exclusivas' : CATEGORIES.find((c) => c.id === category)?.label ?? 'Todas as joias';
  const active = [metal, stone, collection, price].filter(Boolean).length;

  const select = (label: string, key: string, value: string, options: { id: string; label: string }[], all = 'Todos') => (
    <label className="select">
      <span>{label}</span>
      <select value={value} onChange={(e) => set(key, e.target.value)}>
        {key !== 'ordem' && <option value="">{all}</option>}
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.label}</option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="page">
      <PageHead eyebrow="Joalheria" title={title}>
        <p>Cada peça pode ser explorada em três dimensões antes da escolha.</p>
      </PageHead>

      <nav className="tabs" aria-label="Categorias">
        {[{ id: '', label: 'Tudo' }, ...CATEGORIES, { id: 'exclusivas', label: 'Exclusivas' }].map((c) => (
          <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => set('categoria', c.id)}>
            {c.label}
          </button>
        ))}
      </nav>

      <div className="filters">
        <button type="button" className="btn btn--ghost btn--small filters__toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name="filter" size={16} /> Filtros{active ? ` (${active})` : ''}
        </button>
        <div className={`filters__panel ${open ? 'is-open' : ''}`}>
          {select('Material', 'metal', metal, Object.entries(METALS).map(([id, m]) => ({ id, label: m.label })))}
          {select('Pedra', 'pedra', stone, [...Object.entries(STONES).map(([id, s]) => ({ id, label: s.label })), { id: 'sem', label: 'Sem pedras' }], 'Todas')}
          {select('Coleção', 'colecao', collection, COLLECTIONS.map((c) => ({ id: c.id, label: c.name })), 'Todas')}
          {select('Preço', 'preco', price, PRICES)}
          {select('Ordenar', 'ordem', sort, SORTS.map((s) => ({ ...s })))}
          {active > 0 && (
            <button type="button" className="link" onClick={() => navigate(category ? `/joias?categoria=${category}` : '/joias', { replace: true })}>
              Limpar filtros
            </button>
          )}
        </div>
        <p className="filters__count" role="status">
          {list.length} {list.length === 1 ? 'peça' : 'peças'}
        </p>
      </div>

      {list.length ? (
        <ProductGrid key={query.toString()} products={list} />
      ) : (
        <div className="empty">
          <h2>Nenhuma peça com essa combinação</h2>
          <p>Ajuste os filtros ou fale com o atendimento sobre uma encomenda especial.</p>
          <button type="button" className="btn" onClick={() => navigate('/joias', { replace: true })}>Ver todas</button>
        </div>
      )}
    </div>
  );
}
