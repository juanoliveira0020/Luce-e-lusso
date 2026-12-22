import { ProductGrid } from '../components/product/ProductCard';
import { Empty, PageHead } from '../components/ui/Bits';
import { useShop } from '../context/ShopContext';
import { PRODUCTS } from '../data/products';

export function Favorites() {
  const { favorites } = useShop();
  const list = PRODUCTS.filter((p) => favorites.includes(p.id));
  return (
    <div className="page">
      <PageHead eyebrow="Sua seleção" title="Favoritos">
        <p>Guardados neste navegador para a sua próxima visita.</p>
      </PageHead>
      {list.length ? <ProductGrid products={list} /> : <Empty title="Nenhuma peça guardada" text="Toque no coração de uma joia para reuni-la aqui." to="/joias" action="Explorar joias" />}
    </div>
  );
}
