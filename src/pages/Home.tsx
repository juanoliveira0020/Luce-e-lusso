import { useEffect, useMemo, useState } from 'react';
import { ProductGrid } from '../components/product/ProductCard';
import { Lines, Picture, Reveal } from '../components/ui/Bits';
import { Icon } from '../components/ui/Icons';
import { Particles } from '../components/ui/Particles';
import { Stage } from '../components/viewer/Stage';
import { COLLECTIONS } from '../data/collections';
import { CATEGORIES, findProduct } from '../data/products';
import { LIGHTING, productParts } from '../engine/scenes';
import { useAsync } from '../hooks/useModel';
import { useMedia, useParallax } from '../hooks/useUi';
import { lightTier } from '../services/gpu';
import { loadModel } from '../services/models';

const HERO_VIEW = { azimuth: 0.5, elevation: 0.3, zoom: 1.16 };
const FEATURED = ['smeraldo-regale', 'riviera-di-luce', 'gocce-smeraldo'];

function Hero() {
  const { data } = useAsync(() => loadModel('solitario-aurora'), []);
  const parts = useMemo(() => data && productParts(data, 'ouro-amarelo', 'diamante'), [data]);
  const touch = useMedia('(pointer: coarse)');
  const [armed, setArmed] = useState(false);
  const [live, setLive] = useState(false);
  // a página abre com a fotografia; o 3D entra depois, sem disputar o carregamento inicial
  useEffect(() => {
    const timer = setTimeout(() => setArmed(true), lightTier() ? 1200 : 150);
    return () => clearTimeout(timer);
  }, []);
  return (
    <section className="hero">
      <div className="hero__copy">
        <p className="eyebrow">Alta joalheria · Coleção Aurora</p>
        <h1 lang="it">
          <span>La luce che</span> <span>diventa</span> <span><i>eterna.</i></span>
        </h1>
        <p className="hero__sub" lang="it">Eleganza senza tempo. Gioielli creati per illuminare ogni istante.</p>
        <div className="row">
          <a className="btn" href="#/joias" lang="it">
            Scopri la collezione
          </a>
          <a className="link" href="#/joia/solitario-aurora?modo=3d">
            Explorar em 3D
          </a>
        </div>
      </div>
      <div className="hero__stage">
        <Particles />
        <div className="hero__halo" />
        {parts && armed && (
          <Stage bare onReady={() => setLive(true)} parts={parts} lighting={LIGHTING.atelier.value} view={HERO_VIEW} label="Anel Solitario Aurora em 3D" autoRotate parallax shadow interactive={!touch} />
        )}
        <Picture className={`hero__poster ${live ? 'is-gone' : ''}`} src="images/solitario-aurora.webp" alt="Anel Solitario Aurora" eager />
      </div>
      <a className="hero__editorial" href="#/colecao/aurora">
        <Picture src="images/seta.webp" alt="Solitário em ouro amarelo sobre seda" eager />
        <span>
          <small>Editorial</small>
          Seda e primeira luz
        </span>
      </a>
    </section>
  );
}

export function Home() {
  const band = useParallax<HTMLDivElement>(60);
  return (
    <>
      <Hero />

      <section className="section">
        <ul className="categories">
          {CATEGORIES.map((c, i) => (
            <li key={c.id}>
              <Reveal delay={i * 80}>
                <a href={`#/joias?categoria=${c.id}`}>
                  <span>
                    <Picture src={`images/${c.cover}.webp`} alt="" />
                  </span>
                  {c.label}
                </a>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="section__head">
          <p className="eyebrow">Collezioni</p>
          <Lines lines={['Quatro maneiras', <i key="i">de guardar a luz</i>]} />
        </div>
        <div className="editorial">
          {COLLECTIONS.map((c) => (
            <Reveal key={c.id} className={`editorial__item editorial__item--${c.id}`}>
              <a href={`#/colecao/${c.id}`} style={{ '--accent': c.accent } as React.CSSProperties}>
                <span className="editorial__img">
                  <Picture src={c.image} alt={`Campanha da coleção ${c.name}`} />
                </span>
                <span className="editorial__text">
                  <small>{c.tagline}</small>
                  <strong>{c.name}</strong>
                  <span>{c.description}</span>
                  <em>
                    Explorar <Icon name="arrow" size={16} />
                  </em>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__head section__head--split">
          <div>
            <p className="eyebrow">Seleção da maison</p>
            <Lines lines={['Peças em destaque']} />
          </div>
          <a className="link" href="#/joias">Ver todas as joias</a>
        </div>
        <ProductGrid products={FEATURED.map((id) => findProduct(id)!)} />
      </section>

      <section className="atelier">
        <Reveal className="atelier__image">
          <Picture src="images/campanha-busto.webp" alt="Colar Rivière di Luce e brincos sobre busto de porcelana" />
        </Reveal>
        <div className="atelier__text">
          <p className="eyebrow">Atelier virtuale</p>
          <Lines lines={['Experimente antes', <i key="i">de escolher</i>]} />
          <Reveal>
            <p>Gire cada peça em três dimensões, mude o metal e a pedra, observe a lapidação de perto. Depois vista-a em um manequim escultural ou sobre a sua própria imagem.</p>
            <ol className="steps">
              <li>Explore a joia em 360°</li>
              <li>Vista no manequim, no tamanho desejado</li>
              <li>Experimente com a câmera do seu aparelho</li>
            </ol>
            <a className="btn" href="#/joia/riviera-di-luce?modo=provar">Experimentar a Rivière</a>
          </Reveal>
        </div>
      </section>

      <section className="band">
        <div className="band__media" ref={band}>
          <Picture src="images/atelier.webp" alt="Pedras lapidadas sobre mármore" />
        </div>
        <Reveal className="band__card">
          <p className="eyebrow">La Maison</p>
          <h2 lang="it">Più che gioielli. Opere d’arte.</h2>
          <p>Transformamos materiais preciosos em expressão, identidade e eternidade.</p>
          <a className="link" href="#/sobre">Conheça a nossa história</a>
        </Reveal>
      </section>
    </>
  );
}
