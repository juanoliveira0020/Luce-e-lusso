import { useShop } from '../../context/ShopContext';
import { AVAILABILITY, METALS, STONES } from '../../data/products';
import type { Product } from '../../models/types';
import { money } from '../../utils/format';
import { Picture, Reveal } from '../ui/Bits';
import { Icon } from '../ui/Icons';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { favorites, toggleFavorite } = useShop();
  const liked = favorites.includes(product.id);
  const url = `#/joia/${product.id}`;
  return (
    <Reveal className="card" delay={(index % 3) * 90}>
      <article>
        <div className="card__media">
          <a href={url} aria-label={`Ver ${product.name}`}>
            <Picture src={product.images[0]} alt={`${product.name}, ${product.summary}`} />
            <Picture className="card__alt" src={product.images[1]} alt="" />
          </a>
          {product.exclusive && <span className="tag">Peça exclusiva</span>}
          <button type="button" className="card__fav" aria-pressed={liked} aria-label={`${liked ? 'Remover dos' : 'Adicionar aos'} favoritos: ${product.name}`} onClick={() => toggleFavorite(product.id)}>
            <Icon name="heart" size={18} filled={liked} />
          </button>
        </div>
        <div className="card__text">
          <h3>
            <a href={url}>{product.name}</a>
          </h3>
          <p className="card__summary">{product.summary}</p>
          <p className="card__spec">
            {METALS[product.metal].label}
            {' · '}
            {product.stone ? STONES[product.stone].label : 'Sem pedras'}
          </p>
          <p className="card__price">
            <span>{money(product.price)}</span>
            <small className={`stock stock--${product.availability}`}>{AVAILABILITY[product.availability]}</small>
          </p>
          <div className="card__actions">
            {product.model ? (
              <a className="btn btn--small btn--ghost" href={`${url}?modo=3d`}>
                <Icon name="cube" size={15} /> Ver em 3D
              </a>
            ) : (
              <span className="note">Visualização fotográfica</span>
            )}
            <a className="link" href={url}>
              Detalhes
            </a>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} index={i} />
      ))}
    </div>
  );
}
