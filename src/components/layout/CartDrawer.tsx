import { useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import { METALS } from '../../data/products';
import { useDialog } from '../../hooks/useUi';
import { money } from '../../utils/format';
import { useRoute } from '../../utils/router';
import { Picture } from '../ui/Bits';
import { Icon } from '../ui/Icons';

export function CartLines() {
  const { cart, setQuantity } = useShop();
  return (
    <ul className="lines-list">
      {cart.map((line) => (
        <li key={`${line.productId}-${line.size}-${line.metal}`}>
          <a href={`#/joia/${line.productId}`}>
            <Picture src={line.product.images[0]} alt={line.product.name} />
          </a>
          <div>
            <strong>{line.product.name}</strong>
            <small>
              {METALS[line.metal].label}
              {line.size !== 'unico' && ` · ${line.product.sizes.find((s) => s.id === line.size)?.label ?? line.size}`}
            </small>
            <div className="qty">
              <button type="button" aria-label={`Diminuir ${line.product.name}`} onClick={() => setQuantity(line, line.quantity - 1)}>
                <Icon name="minus" size={14} />
              </button>
              <span aria-live="polite">{line.quantity}</span>
              <button type="button" aria-label={`Aumentar ${line.product.name}`} onClick={() => setQuantity(line, line.quantity + 1)}>
                <Icon name="plus" size={14} />
              </button>
              <button type="button" className="link" onClick={() => setQuantity(line, 0)}>
                Remover
              </button>
            </div>
          </div>
          <span className="price">{money(line.product.price * line.quantity)}</span>
        </li>
      ))}
    </ul>
  );
}

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, subtotal } = useShop();
  const route = useRoute();
  const ref = useDialog<HTMLDivElement>(cartOpen, () => setCartOpen(false));
  useEffect(() => setCartOpen(false), [route.path]);
  if (!cartOpen) return null;
  return (
    <div className="drawer-layer" onClick={() => setCartOpen(false)}>
      <div className="drawer drawer--right" ref={ref} role="dialog" aria-modal="true" aria-label="Carrinho" onClick={(e) => e.stopPropagation()}>
        <div className="drawer__head">
          <h2>Seu carrinho</h2>
          <button type="button" className="icon-btn" aria-label="Fechar carrinho" onClick={() => setCartOpen(false)}>
            <Icon name="close" />
          </button>
        </div>
        <div className="drawer__body">
          {cart.length ? <CartLines /> : <p className="note">Seu carrinho está vazio. <a className="link" href="#/joias" onClick={() => setCartOpen(false)}>Conheça as joias</a></p>}
        </div>
        {cart.length > 0 && (
          <div className="drawer__foot">
            <p className="total">
              <span>Subtotal</span>
              <strong>{money(subtotal)}</strong>
            </p>
            <p className="note">Frete calculado na próxima etapa. Loja demonstrativa: nenhuma cobrança é feita.</p>
            <a className="btn btn--block" href="#/checkout" onClick={() => setCartOpen(false)}>
              Finalizar pedido
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
