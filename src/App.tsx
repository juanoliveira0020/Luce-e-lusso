import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react';
import { CartDrawer } from './components/layout/CartDrawer';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { Loader } from './components/layout/Loader';
import { Empty } from './components/ui/Bits';
import { ShopProvider, useShop } from './context/ShopContext';
import { ThemeProvider } from './context/ThemeContext';
import { findCollection } from './data/collections';
import { findProduct } from './data/products';
import { useRoute } from './utils/router';
import { Home } from './pages/Home';

// divisão de código: cada página é baixada apenas quando visitada
const Catalog = lazy(() => import('./pages/Catalog').then((m) => ({ default: m.Catalog })));
const ProductPage = lazy(() => import('./pages/Product').then((m) => ({ default: m.ProductPage })));
const Collections = lazy(() => import('./pages/Collections').then((m) => ({ default: m.Collections })));
const CollectionPage = lazy(() => import('./pages/Collections').then((m) => ({ default: m.CollectionPage })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const Checkout = lazy(() => import('./pages/Checkout').then((m) => ({ default: m.Checkout })));
const OrderPage = lazy(() => import('./pages/OrderPage').then((m) => ({ default: m.OrderPage })));
const Account = lazy(() => import('./pages/Account').then((m) => ({ default: m.Account })));
const Favorites = lazy(() => import('./pages/Favorites').then((m) => ({ default: m.Favorites })));
const Legal = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Legal })));

const NotFound = () => (
  <div className="page">
    <Empty title="Página não encontrada" text="O endereço pode ter mudado." to="/" action="Voltar ao início" />
  </div>
);

class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="page empty">
        <h2>Algo não carregou como deveria</h2>
        <p>Atualize a página para tentar novamente.</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>Atualizar</button>
      </div>
    );
  }
}

function Pages() {
  const { segments: [section, id] } = useRoute();
  switch (section) {
    case undefined: return <Home />;
    case 'joias': return <Catalog />;
    case 'joia': {
      const product = findProduct(id);
      return product ? <ProductPage key={product.id} product={product} /> : <NotFound />;
    }
    case 'colecoes': return <Collections />;
    case 'colecao': {
      const collection = findCollection(id);
      return collection ? <CollectionPage key={collection.id} collection={collection} /> : <NotFound />;
    }
    case 'sobre': return <About />;
    case 'contato': return <Contact />;
    case 'checkout': return <Checkout />;
    case 'pedido': return <OrderPage id={id} />;
    case 'conta': return <Account />;
    case 'favoritos': return <Favorites />;
    case 'privacidade': return <Legal doc="privacidade" />;
    case 'termos': return <Legal doc="termos" />;
    default: return <NotFound />;
  }
}

function Layout() {
  const { path } = useRoute();
  const { notice } = useShop();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const name = document.querySelector('main h1')?.textContent;
    document.title = path === '/' || !name ? 'Luce e Lusso · Alta joalheria' : `${name} · Luce e Lusso`;
  }, [path]);
  return (
    <>
      <a className="skip" href="#conteudo" onClick={(e) => { e.preventDefault(); document.getElementById('conteudo')?.focus(); }}>
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <Guard key={path}>
          <Suspense fallback={<div className="page-loading" role="status"><span className="spinner" /></div>}>
            <div className="transition">
              <Pages />
            </div>
          </Suspense>
        </Guard>
      </main>
      <Footer />
      <CartDrawer />
      <div className="toast" role="status">{notice && <p>{notice}</p>}</div>
    </>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ShopProvider>
        <Layout />
        <Loader />
      </ShopProvider>
    </ThemeProvider>
  );
}
