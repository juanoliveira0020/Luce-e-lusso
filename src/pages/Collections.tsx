import { ProductGrid } from '../components/product/ProductCard';
import { Lines, PageHead, Picture, Reveal } from '../components/ui/Bits';
import { COLLECTIONS } from '../data/collections';
import { PRODUCTS } from '../data/products';
import { useParallax } from '../hooks/useUi';
import type { Collection } from '../models/types';

export function Collections() {
  return (
    <div className="page">
      <PageHead eyebrow="Collezioni" title="Coleções">
        <p>Quatro narrativas, cada uma com a sua luz, a sua matéria e o seu ritmo.</p>
      </PageHead>
      <div className="campaigns">
        {COLLECTIONS.map((c, i) => (
          <Reveal key={c.id} className="campaign">
            <a href={`#/colecao/${c.id}`} style={{ '--accent': c.accent } as React.CSSProperties}>
              <span className="campaign__img">
                <Picture src={c.image} alt={`Campanha ${c.name}`} />
              </span>
              <span className="campaign__text">
                <small>
                  0{i + 1} · {c.tagline}
                </small>
                <strong>{c.name}</strong>
                <span>{c.description}</span>
                <em className="link">Explorar as peças</em>
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export function CollectionPage({ collection }: { collection: Collection }) {
  const media = useParallax<HTMLDivElement>(70);
  const items = PRODUCTS.filter((p) => p.collection === collection.id);
  return (
    <div style={{ '--accent': collection.accent } as React.CSSProperties}>
      <section className="cover">
        <div className="cover__media" ref={media}>
          <Picture src={collection.image} alt={`Campanha ${collection.name}`} eager />
        </div>
      </section>
      <div className="page page--flush">
        <header className="cover__text">
          <p className="eyebrow">{collection.tagline}</p>
          <Lines as="h1" lines={[collection.name]} />
          <p>{collection.description}</p>
        </header>
        <ProductGrid products={items} />
        <nav className="other-collections" aria-label="Outras coleções">
          {COLLECTIONS.filter((c) => c.id !== collection.id).map((c) => (
            <a key={c.id} href={`#/colecao/${c.id}`}>{c.name}</a>
          ))}
        </nav>
      </div>
    </div>
  );
}
