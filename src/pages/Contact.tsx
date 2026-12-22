import { useState, type FormEvent } from 'react';
import { PageHead, Picture } from '../components/ui/Bits';
import { SITE } from '../data/site';
import { load, save } from '../services/storage';
import { useRoute } from '../utils/router';

export function Contact() {
  const { query } = useRoute();
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    save('messages', [...load<object[]>('messages', []), { ...data, date: new Date().toISOString() }]);
    setSent(true);
  };
  return (
    <div className="page">
      <PageHead eyebrow="Atendimento" title="Contato">
        <p>Atendimento pessoal para escolha, personalização e medidas.</p>
      </PageHead>
      <div className="split">
        <div>
          <Picture className="framed" src="images/campanha-mao.webp" alt="Peças Luce e Lusso em uma mão escultural" />
          <dl className="contact-list">
            <dt>E-mail</dt><dd>{SITE.email}</dd>
            <dt>Horário</dt><dd>{SITE.hours}</dd>
          </dl>
        </div>
        {sent ? (
          <div className="empty" role="status">
            <h2>Mensagem registrada</h2>
            <p>Esta é uma demonstração: a mensagem ficou salva apenas neste navegador e não foi enviada.</p>
            <button type="button" className="btn btn--ghost" onClick={() => setSent(false)}>Escrever outra</button>
          </div>
        ) : (
          <form className="form" onSubmit={submit}>
            <label className="field"><span>Nome</span><input name="nome" required autoComplete="name" /></label>
            <label className="field"><span>E-mail</span><input name="email" type="email" required autoComplete="email" /></label>
            <label className="field"><span>Assunto</span><input name="assunto" required defaultValue={query.get('assunto') ?? ''} /></label>
            <label className="field"><span>Mensagem</span><textarea name="mensagem" rows={5} required /></label>
            <button type="submit" className="btn">Enviar mensagem</button>
            <p className="note">Demonstração sem servidor: nada é transmitido.</p>
          </form>
        )}
      </div>
    </div>
  );
}
