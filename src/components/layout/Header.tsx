import { useEffect, useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { COLLECTIONS } from '../../data/collections';
import { CATEGORIES } from '../../data/products';
import { useDialog } from '../../hooks/useUi';
import { useRoute } from '../../utils/router';
import { Picture } from '../ui/Bits';
import { Icon } from '../ui/Icons';
import { Logo } from '../ui/Logo';
import { SearchOverlay } from './SearchOverlay';
import { ThemeOptions, ThemeSwitcher } from './ThemeSwitcher';

const NAV = CATEGORIES.filter((c) => c.id !== 'pingentes');

export function Header() {
  const { count, favorites, setCartOpen } = useShop();
  const route = useRoute();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const drawer = useDialog<HTMLDivElement>(menu, () => setMenu(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMega(false);
    setMenu(false);
    setSearch(false);
  }, [route]);

  const current = (cat: string) => (route.path === '/joias' && route.query.get('categoria') === cat ? 'page' : undefined);

  return (
    <header className={`header ${scrolled || mega ? 'header--solid' : ''}`} onMouseLeave={() => setMega(false)} onKeyDown={(e) => e.key === 'Escape' && setMega(false)}>
      <div className="header__bar">
        <button type="button" className="icon-btn header__burger" aria-label="Abrir menu" aria-expanded={menu} onClick={() => setMenu(true)}>
          <Icon name="menu" />
        </button>
        <nav className="header__nav" aria-label="Principal">
          <a href="#/colecoes" onMouseEnter={() => setMega(true)} onFocus={() => setMega(true)} aria-expanded={mega}>
            Coleções
          </a>
          {NAV.map((c) => (
            <a key={c.id} href={`#/joias?categoria=${c.id}`} aria-current={current(c.id)} onMouseEnter={() => setMega(false)} onFocus={() => setMega(false)}>
              {c.label}
            </a>
          ))}
        </nav>
        <a href="#/" className="header__logo" aria-label="Luce e Lusso, página inicial">
          <Logo />
        </a>
        <div className="header__actions" onMouseEnter={() => setMega(false)}>
          <a className="header__link" href="#/sobre">A Maison</a>
          <a className="header__link" href="#/contato">Contato</a>
          <button type="button" className="icon-btn" aria-label="Pesquisar" title="Pesquisar" onClick={() => setSearch(true)}>
            <Icon name="search" />
          </button>
          <a className="icon-btn header__fav" href="#/favoritos" aria-label={`Favoritos (${favorites.length})`} title="Favoritos">
            <Icon name="heart" />
            {favorites.length > 0 && <b>{favorites.length}</b>}
          </a>
          <button type="button" className="icon-btn" aria-label={`Carrinho (${count})`} title="Carrinho" onClick={() => setCartOpen(true)}>
            <Icon name="bag" />
            {count > 0 && <b>{count}</b>}
          </button>
          <ThemeSwitcher />
        </div>
      </div>

      <div className={`mega ${mega ? 'mega--open' : ''}`} aria-hidden={!mega}>
        {COLLECTIONS.map((c) => (
          <a key={c.id} href={`#/colecao/${c.id}`} tabIndex={mega ? 0 : -1}>
            <span className="mega__img">{mega && <Picture src={c.image} alt="" />}</span>
            <strong>{c.name}</strong>
            <small>{c.tagline}</small>
          </a>
        ))}
      </div>

      {menu && (
        <div className="drawer-layer" onClick={() => setMenu(false)}>
          <div className="drawer drawer--left" ref={drawer} role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
            <div className="drawer__head">
              <Logo />
              <button type="button" className="icon-btn" aria-label="Fechar menu" onClick={() => setMenu(false)}>
                <Icon name="close" />
              </button>
            </div>
            <div className="drawer__body">
              <ul className="menu-tiles">
                {CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <a href={`#/joias?categoria=${c.id}`}>
                      <Picture src={`images/${c.cover}.webp`} alt="" />
                      <span>{c.label}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#/joias">
                    <Picture src="images/seta.webp" alt="" />
                    <span>Todas as joias</span>
                  </a>
                </li>
              </ul>
              <nav className="menu-links" aria-label="Menu">
                <a href="#/colecoes">Coleções</a>
                <a href="#/sobre">A Maison</a>
                <a href="#/contato">Contato</a>
                <a href="#/conta">Minha conta</a>
              </nav>
              <p className="eyebrow">Aparência</p>
              <ThemeOptions />
            </div>
          </div>
        </div>
      )}
      <SearchOverlay open={search} close={() => setSearch(false)} />
    </header>
  );
}
