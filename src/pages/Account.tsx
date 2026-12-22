import { useState, type FormEvent } from 'react';
import { PageHead } from '../components/ui/Bits';
import { useShop } from '../context/ShopContext';
import { login, register } from '../services/auth';
import { money } from '../utils/format';
import { navigate, useRoute } from '../utils/router';

export function Account() {
  const { user, setUser, orders } = useShop();
  const { query } = useRoute();
  const [mode, setMode] = useState<'entrar' | 'criar'>('entrar');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // pedidos feitos como visitante continuam visíveis neste navegador
  const mine = orders.filter((o) => (user ? o.owner === user.email || o.owner === null : o.owner === null));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? '');
    setBusy(true);
    setError('');
    try {
      setUser(mode === 'criar' ? await register(get('nome'), get('email'), get('senha')) : await login(get('email'), get('senha')));
      if (query.get('voltar') === 'checkout') navigate('/checkout');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <PageHead eyebrow="Área do cliente" title={user ? `Olá, ${user.name.split(' ')[0]}` : 'Minha conta'}>
        <p>Conta demonstrativa, guardada somente neste navegador. Não use uma senha real.</p>
      </PageHead>
      <div className="split">
        {user ? (
          <div>
            <dl className="contact-list">
              <dt>Nome</dt><dd>{user.name}</dd>
              <dt>E-mail</dt><dd>{user.email}</dd>
            </dl>
            <button type="button" className="btn btn--ghost" onClick={() => setUser(null)}>Sair</button>
          </div>
        ) : (
          <form className="form" onSubmit={submit}>
            <div className="modes">
              <button type="button" aria-pressed={mode === 'entrar'} onClick={() => { setMode('entrar'); setError(''); }}>Entrar</button>
              <button type="button" aria-pressed={mode === 'criar'} onClick={() => { setMode('criar'); setError(''); }}>Criar conta</button>
            </div>
            {mode === 'criar' && <label className="field"><span>Nome</span><input name="nome" required autoComplete="name" /></label>}
            <label className="field"><span>E-mail</span><input name="email" type="email" required autoComplete="email" /></label>
            <label className="field"><span>Senha</span><input name="senha" type="password" required minLength={6} autoComplete={mode === 'criar' ? 'new-password' : 'current-password'} /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="btn" disabled={busy}>{mode === 'criar' ? 'Criar conta' : 'Entrar'}</button>
          </form>
        )}
        <div>
          <h2>Histórico de pedidos</h2>
          {mine.length ? (
            <ul className="history">
              {mine.map((o) => (
                <li key={o.id}>
                  <a href={`#/pedido/${o.id}`}>
                    <span><strong>{o.id}</strong><small>{new Date(o.date).toLocaleDateString('pt-BR')} · demonstração</small></span>
                    <span>{money(o.total)}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="note">Nenhum pedido por aqui ainda. <a className="link" href="#/joias">Ver joias</a></p>
          )}
        </div>
      </div>
    </div>
  );
}
