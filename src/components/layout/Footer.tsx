import { useState, type FormEvent } from 'react';
import { COLLECTIONS } from '../../data/collections';
import { CATEGORIES } from '../../data/products';
import { SITE } from '../../data/site';
import { load, save } from '../../services/storage';
import { Logo } from '../ui/Logo';

export function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    save('newsletter', [...new Set([...load<string[]>('newsletter', []), email])]);
    setDone(true);
    setEmail('');
  };
  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="footer__brand">
          <Logo stacked />
          <p>Alta joalheria de inspiração italiana. Peças que transformam ouro e pedras em expressão, identidade e permanência.</p>
        </div>
        <form className="footer__news" onSubmit={submit}>
          <h2>Cartas da maison</h2>
          <p>Novas coleções e convites, poucas vezes ao ano.</p>
          <div className="field-inline">
            <input type="email" required placeholder="Seu e-mail" aria-label="Seu e-mail" value={email} onChange={(e) => { setEmail(e.target.value); setDone(false); }} />
            <button type="submit">Inscrever</button>
          </div>
          <p className="note" role="status">{done ? 'Registrado neste navegador. Demonstração: nenhum e-mail é enviado.' : ''}</p>
        </form>
      </div>
      <div className="footer__cols">
        <nav aria-label="Joias">
          <h3>Joias</h3>
          {CATEGORIES.map((c) => (
            <a key={c.id} href={`#/joias?categoria=${c.id}`}>{c.label}</a>
          ))}
        </nav>
        <nav aria-label="Coleções">
          <h3>Coleções</h3>
          {COLLECTIONS.map((c) => (
            <a key={c.id} href={`#/colecao/${c.id}`}>{c.name}</a>
          ))}
        </nav>
        <nav aria-label="Atendimento">
          <h3>Atendimento</h3>
          <a href="#/contato">Fale conosco</a>
          <a href="#/conta">Minha conta e pedidos</a>
          <a href="#/favoritos">Favoritos</a>
          <span>{SITE.hours}</span>
        </nav>
        <nav aria-label="A maison">
          <h3>A Maison</h3>
          <a href="#/sobre">Sobre a marca</a>
          <a href={SITE.instagram} target="_blank" rel="noreferrer">Instagram</a>
          <a href="#/privacidade">Política de privacidade</a>
          <a href="#/termos">Termos de uso</a>
        </nav>
      </div>
      <p className="footer__signature">{SITE.signature}</p>
      <p className="footer__legal">© {new Date().getFullYear()} Luce e Lusso · Site demonstrativo: produtos, preços e pedidos são fictícios.</p>
    </footer>
  );
}
