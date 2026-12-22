import { Empty } from '../components/ui/Bits';
import { Symbol } from '../components/ui/Logo';
import { useShop } from '../context/ShopContext';
import { money } from '../utils/format';

export function OrderPage({ id }: { id: string }) {
  const { orders } = useShop();
  const order = orders.find((o) => o.id === id);
  if (!order)
    return (
      <div className="page">
        <Empty title="Pedido não encontrado" text="Os pedidos de demonstração ficam salvos apenas no navegador em que foram criados." to="/joias" action="Ver joias" />
      </div>
    );
  return (
    <div className="page confirmation">
      <Symbol size={64} />
      <p className="eyebrow">Pedido de demonstração registrado</p>
      <h1>Grazie, {order.customer.name.split(' ')[0]}.</h1>
      <p>
        Número <strong>{order.id}</strong>. Nenhuma cobrança foi feita, nenhum e-mail foi enviado e nada será despachado.
      </p>
      <ul className="review-lines">
        {order.lines.map((l) => (
          <li key={`${l.productId}${l.size}${l.metal}`}>
            <span>{l.quantity} × {l.name}</span>
            <span>{money(l.unitPrice * l.quantity)}</span>
          </li>
        ))}
        <li><span>{order.shippingLabel}</span><span>{order.shipping ? money(order.shipping) : 'Cortesia'}</span></li>
        <li className="total--big"><span>Total</span><strong>{money(order.total)}</strong></li>
      </ul>
      <div className="row row--center">
        <a className="btn" href="#/conta">Ver histórico</a>
        <a className="btn btn--ghost" href="#/joias">Continuar explorando</a>
      </div>
    </div>
  );
}
