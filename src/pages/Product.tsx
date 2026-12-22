import { useState } from 'react';
import { ProductGrid } from '../components/product/ProductCard';
import { SizeGuide } from '../components/product/SizeGuide';
import { Picture } from '../components/ui/Bits';
import { Icon } from '../components/ui/Icons';
import { TryOn } from '../components/viewer/TryOn';
import { Viewer3D } from '../components/viewer/Viewer3D';
import { useShop } from '../context/ShopContext';
import { findCollection } from '../data/collections';
import { AVAILABILITY, CATEGORIES, METALS, PRODUCTS, STONES } from '../data/products';
import type { MetalId, Product, StoneId } from '../models/types';
import { money } from '../utils/format';
import { navigate, useRoute } from '../utils/router';

type Mode = 'fotos' | '3d' | 'provar';

const defaultSize = (p: Product) => (p.category === 'aneis' ? '16' : p.category === 'pulseiras' ? p.sizes[1].id : p.sizes.length > 1 ? '45' : p.sizes[0].id);

function Gallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  return (
    <div className="gallery">
      <button
        type="button"
        className="gallery__main"
        aria-label={zoom ? 'Reduzir fotografia' : 'Ampliar fotografia'}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setZoom(zoom ? null : { x: e.detail ? ((e.clientX - box.left) / box.width) * 100 : 50, y: e.detail ? ((e.clientY - box.top) / box.height) * 100 : 50 });
        }}
      >
        <span key={index} style={zoom ? { transform: 'scale(2.2)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}>
          <Picture src={product.images[index]} alt={`${product.name}, imagem ${index + 1}`} eager />
        </span>
      </button>
      <div className="gallery__thumbs">
        {product.images.map((src, i) => (
          <button key={src} type="button" aria-pressed={i === index} aria-label={`Imagem ${i + 1}`} onClick={() => { setIndex(i); setZoom(null); }}>
            <Picture src={src} alt="" />
          </button>
        ))}
      </div>
      <p className="note">Imagens de estúdio geradas a partir do modelo 3D, na configuração padrão da peça.</p>
    </div>
  );
}

export function ProductPage({ product }: { product: Product }) {
  const { query } = useRoute();
  const { add, favorites, toggleFavorite } = useShop();
  const requested = query.get('modo') as Mode | null;
  const mode: Mode = product.model && (requested === '3d' || requested === 'provar') ? requested : 'fotos';
  const [metal, setMetal] = useState<MetalId>(product.metal);
  const [stone, setStone] = useState<StoneId | null>(product.stone);
  const [size, setSize] = useState(defaultSize(product));
  const [quantity, setQuantity] = useState(1);
  const [guide, setGuide] = useState(false);

  const liked = favorites.includes(product.id);
  const sold = product.availability === 'esgotado';
  const category = CATEGORIES.find((c) => c.id === product.category)!;
  const collection = findCollection(product.collection)!;
  const custom = stone !== product.stone;
  const related = [...PRODUCTS.filter((p) => p.id !== product.id && p.collection === product.collection), ...PRODUCTS.filter((p) => p.collection !== product.collection && p.category === product.category)].slice(0, 3);
  const open = (m: Mode) => navigate(m === 'fotos' ? `/joia/${product.id}` : `/joia/${product.id}?modo=${m}`, { replace: true });

  return (
    <div className="page">
      <nav className="crumbs" aria-label="Caminho">
        <a href="#/joias">Joias</a>
        <a href={`#/joias?categoria=${category.id}`}>{category.label}</a>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product">
        <div className="product__visual">
          <div className="modes" role="group" aria-label="Modo de visualização">
            <button type="button" aria-pressed={mode === 'fotos'} onClick={() => open('fotos')}>Fotografias</button>
            {product.model ? (
              <>
                <button type="button" aria-pressed={mode === '3d'} onClick={() => open('3d')}>
                  <Icon name="cube" size={15} /> Explorar em 3D
                </button>
                <button type="button" aria-pressed={mode === 'provar'} onClick={() => open('provar')}>
                  <Icon name="user" size={15} /> Experimentar
                </button>
              </>
            ) : (
              <span className="note">Esta peça ainda não possui modelo 3D.</span>
            )}
          </div>
          <div className="product__mode" key={mode}>
            {mode === 'fotos' && <Gallery product={product} />}
            {mode === '3d' && <Viewer3D product={product} metal={metal} stone={stone} onMetal={setMetal} onStone={setStone} />}
            {mode === 'provar' && <TryOn product={product} metal={metal} stone={stone} size={size} onSize={setSize} />}
          </div>
        </div>

        <div className="product__info">
          <a className="eyebrow" href={`#/colecao/${collection.id}`}>Coleção {collection.name}</a>
          <h1>{product.name}</h1>
          <p className="product__summary">{product.summary}</p>
          <p className="product__price">{money(product.price)}</p>
          <p className={`stock stock--${product.availability}`}>{AVAILABILITY[product.availability]}</p>

          <label className="select">
            <span>Metal</span>
            <select value={metal} onChange={(e) => setMetal(e.target.value as MetalId)}>
              {product.metals.map((m) => (
                <option key={m} value={m}>{METALS[m].label}</option>
              ))}
            </select>
          </label>
          {product.sizes[0].id !== 'unico' && (
            <div className="size-row">
              <label className="select">
                <span>{product.category === 'aneis' ? 'Aro' : 'Comprimento'}</span>
                <select value={size} onChange={(e) => setSize(e.target.value)}>
                  {product.sizes.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </label>
              <button type="button" className="link" onClick={() => setGuide(true)}>Guia de tamanhos</button>
            </div>
          )}
          <label className="select select--short">
            <span>Quantidade</span>
            <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} disabled={sold || product.availability === 'ultima'}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>

          {custom && (
            <p className="note">
              A pedra {STONES[stone!].label.toLowerCase()} é uma prévia de personalização. O preço e o carrinho referem-se à versão original com {STONES[product.stone!].label.toLowerCase()};{' '}
              <a className="link" href={`#/contato?assunto=${encodeURIComponent(`${product.name} com ${STONES[stone!].label}`)}`}>peça um orçamento</a>.
            </p>
          )}

          <div className="product__buy">
            <button type="button" className="btn btn--block" disabled={sold} onClick={() => add({ productId: product.id, metal, size, quantity })}>
              {sold ? 'Indisponível' : 'Adicionar ao carrinho'}
            </button>
            <button type="button" className="btn btn--ghost btn--block" aria-pressed={liked} onClick={() => toggleFavorite(product.id)}>
              <Icon name="heart" size={16} filled={liked} /> {liked ? 'Nos favoritos' : 'Adicionar aos favoritos'}
            </button>
            {sold && <a className="link" href={`#/contato?assunto=${encodeURIComponent(`Aviso de disponibilidade: ${product.name}`)}`}>Pedir aviso ao atendimento</a>}
          </div>

          <details open>
            <summary>A peça</summary>
            <p>{product.story}</p>
          </details>
          <details open>
            <summary>Ficha técnica</summary>
            <dl>
              <dt>Material</dt><dd>{METALS[metal].label}</dd>
              <dt>Pedras</dt><dd>{product.stoneDetail}</dd>
              <dt>Acabamento</dt><dd>{product.finish}</dd>
              <dt>Peso aproximado</dt><dd>{product.weight}</dd>
              <dt>Dimensões</dt><dd>{product.dimensions}</dd>
              <dt>Referência</dt><dd>LL-{String(PRODUCTS.indexOf(product) + 101)}</dd>
            </dl>
          </details>
          <details>
            <summary>Cuidados e entrega</summary>
            <p>Guarde cada peça separada, evite contato com perfumes e produtos químicos e limpe com flanela macia. As entregas são seguradas; prazos aparecem no checkout.</p>
          </details>
        </div>
      </div>

      <section className="section">
        <div className="section__head">
          <p className="eyebrow">Combine</p>
          <h2>Peças relacionadas</h2>
        </div>
        <ProductGrid products={related} />
      </section>
      {guide && <SizeGuide category={product.category} close={() => setGuide(false)} />}
    </div>
  );
}
