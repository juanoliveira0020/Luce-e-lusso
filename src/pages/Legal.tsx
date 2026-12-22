import { PageHead } from '../components/ui/Bits';
import { SITE } from '../data/site';

const DOCS = {
  privacidade: {
    title: 'Política de privacidade',
    sections: [
      ['O que é guardado', 'Tema escolhido, favoritos, carrinho, conta demonstrativa, pedidos demonstrativos, mensagens de contato e e-mails de inscrição ficam no armazenamento local do seu navegador.'],
      ['O que é enviado', 'Este site demonstrativo não envia esses dados a nenhum servidor. O provedor de hospedagem pode registrar dados técnicos de acesso, segundo a política dele.'],
      ['Câmera e fotografias', 'No espelho virtual, a imagem é processada no próprio aparelho. Ela não é enviada nem gravada, a menos que você escolha salvar uma cópia.'],
      ['Como apagar', 'Limpe os dados deste site nas configurações do navegador para remover tudo.'],
      ['Contato', `Dúvidas sobre privacidade: ${SITE.email}.`],
    ],
  },
  termos: {
    title: 'Termos de uso',
    sections: [
      ['Natureza do site', 'Demonstração de uma loja de joias. Produtos, preços, estoques, prazos e pedidos são fictícios e não constituem oferta.'],
      ['Pedidos e pagamentos', 'Nenhum pagamento é processado. Registrar um pedido não cria contrato de compra, cobrança ou obrigação de entrega.'],
      ['Visualizações', 'Imagens, modelos 3D, manequins e o espelho virtual são representações aproximadas. Cores, brilho e proporções variam conforme a tela e o aparelho.'],
      ['Marca e conteúdo', 'A identidade Luce e Lusso, os textos, os modelos e as imagens deste projeto pertencem ao titular do site.'],
    ],
  },
} as const;

export function Legal({ doc }: { doc: keyof typeof DOCS }) {
  const d = DOCS[doc];
  return (
    <div className="page legal">
      <PageHead eyebrow="Informações" title={d.title} />
      {d.sections.map(([h, t]) => (
        <section key={h}>
          <h2>{h}</h2>
          <p>{t}</p>
        </section>
      ))}
      <p className="note">Modelo inicial: antes de operar uma loja real, submeta este texto a uma revisão jurídica (LGPD e Código de Defesa do Consumidor).</p>
    </div>
  );
}
