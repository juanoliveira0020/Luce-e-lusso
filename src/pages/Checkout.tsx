import { useState, type FormEvent } from 'react';
import { CartLines } from '../components/layout/CartDrawer';
import { Empty, PageHead } from '../components/ui/Bits';
import { useShop } from '../context/ShopContext';
import { formatCep, quoteShipping } from '../services/shipping';
import { money } from '../utils/format';
import { navigate } from '../utils/router';

const STEPS = ['Identificação', 'Entrega', 'Pagamento', 'Revisão'];
const PAYMENTS = [
  { id: 'Pix', text: 'Chave gerada pelo atendimento após a confirmação.' },
  { id: 'Cartão', text: 'Link de pagamento seguro enviado por um provedor certificado.' },
  { id: 'Consultor', text: 'Um consultor combina a forma de pagamento com você.' },
];

export function Checkout() {
  const { cart, subtotal, user, addOrder, clearCart } = useShop();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', cep: '', street: '', number: '', city: '', uf: '' });
  const [option, setOption] = useState('segurada');
  const [payment, setPayment] = useState('Pix');

  if (!cart.length)
    return (
      <div className="page">
        <Empty title="Seu carrinho está vazio" text="Escolha uma peça para continuar." to="/joias" action="Ver joias" />
      </div>
    );

  const quotes = quoteShipping(form.cep, subtotal);
  const chosen = quotes?.find((q) => q.id === option);
  const total = subtotal + (chosen?.price ?? 0);
  const field = (key: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field">
      <span>{label}</span>
      <input required value={form[key]} onChange={(e) => setForm({ ...form, [key]: key === 'cep' ? formatCep(e.target.value) : e.target.value })} {...props} />
    </label>
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (step === 1 && !chosen) return;
    if (step < 3) {
      setStep(step + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    const id = `LL-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    addOrder({
      id, date: new Date().toISOString(),
      lines: cart.map(({ product, ...line }) => ({ ...line, name: product.name, unitPrice: product.price })),
      subtotal, shipping: chosen!.price, shippingLabel: chosen!.label, total,
      customer: { name: form.name, email: form.email }, payment, owner: user?.email ?? null,
    });
    navigate(`/pedido/${id}`);
    clearCart();
  };

  return (
    <div className="page">
      <PageHead eyebrow="Compra demonstrativa" title="Finalizar pedido">
        <p>Nenhum pagamento é processado e nenhum dado de cartão é solicitado.</p>
      </PageHead>
      <ol className="progress">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined} className={i < step ? 'done' : ''}>
            <button type="button" disabled={i >= step} onClick={() => setStep(i)}>{s}</button>
          </li>
        ))}
      </ol>
      <div className="checkout">
        <form className="form" onSubmit={submit} key={step}>
          {step === 0 && (
            <>
              <h2>Quem recebe</h2>
              {!user && <p className="note">Já tem conta? <a className="link" href="#/conta?voltar=checkout">Entrar</a></p>}
              {field('name', 'Nome completo', { autoComplete: 'name' })}
              {field('email', 'E-mail', { type: 'email', autoComplete: 'email' })}
            </>
          )}
          {step === 1 && (
            <>
              <h2>Endereço e frete</h2>
              {field('cep', 'CEP', { inputMode: 'numeric', pattern: '\\d{5}-\\d{3}', placeholder: '00000-000', autoComplete: 'postal-code' })}
              {field('street', 'Rua', { autoComplete: 'address-line1' })}
              <div className="form__row">
                {field('number', 'Número')}
                {field('city', 'Cidade', { autoComplete: 'address-level2' })}
                {field('uf', 'UF', { maxLength: 2, pattern: '[A-Za-z]{2}', autoComplete: 'address-level1' })}
              </div>
              {quotes ? (
                <fieldset className="options">
                  <legend>Frete (valores simulados)</legend>
                  {quotes.map((q) => (
                    <label key={q.id}>
                      <input type="radio" name="frete" checked={option === q.id} onChange={() => setOption(q.id)} />
                      <span><strong>{q.label}</strong><small>{q.days}</small></span>
                      <em>{q.price ? money(q.price) : 'Cortesia'}</em>
                    </label>
                  ))}
                </fieldset>
              ) : (
                <p className="note">Digite o CEP completo para calcular o frete.</p>
              )}
            </>
          )}
          {step === 2 && (
            <>
              <h2>Forma de pagamento</h2>
              <fieldset className="options">
                <legend>Preferência (nada será cobrado)</legend>
                {PAYMENTS.map((p) => (
                  <label key={p.id}>
                    <input type="radio" name="pagamento" checked={payment === p.id} onChange={() => setPayment(p.id)} />
                    <span><strong>{p.id}</strong><small>{p.text}</small></span>
                  </label>
                ))}
              </fieldset>
            </>
          )}
          {step === 3 && (
            <>
              <h2>Revise o pedido</h2>
              <dl className="review">
                <dt>Cliente</dt><dd>{form.name} · {form.email}</dd>
                <dt>Entrega</dt><dd>{form.street}, {form.number} · {form.city}/{form.uf.toUpperCase()} · {form.cep}</dd>
                <dt>Frete</dt><dd>{chosen?.label} · {chosen?.days}</dd>
                <dt>Pagamento</dt><dd>{payment} (não processado)</dd>
              </dl>
              <label className="check"><input type="checkbox" required /> <span>Entendo que este é um pedido de demonstração, sem cobrança e sem envio.</span></label>
            </>
          )}
          <div className="row">
            {step > 0 && <button type="button" className="btn btn--ghost" onClick={() => setStep(step - 1)}>Voltar</button>}
            <button type="submit" className="btn" disabled={step === 1 && !chosen}>{step === 3 ? 'Registrar pedido de demonstração' : 'Continuar'}</button>
          </div>
        </form>
        <aside className="summary">
          <h2>Resumo</h2>
          <CartLines />
          <p className="total"><span>Subtotal</span><span>{money(subtotal)}</span></p>
          <p className="total"><span>Frete</span><span>{chosen ? (chosen.price ? money(chosen.price) : 'Cortesia') : 'A calcular'}</span></p>
          <p className="total total--big"><span>Total</span><strong>{money(total)}</strong></p>
        </aside>
      </div>
    </div>
  );
}
