import { Lines, Picture, Reveal } from '../components/ui/Bits';
import { useParallax } from '../hooks/useUi';

const CHAPTERS = [
  {
    eyebrow: 'I · La materia', title: 'A matéria',
    text: 'Começamos pela escolha. Ouro 18 quilates em três cores, platina e pedras selecionadas uma a uma por cor, pureza e proporção. Uma gema só entra no ateliê quando a luz que devolve justifica o desenho que receberá.',
    image: 'images/atelier.webp', alt: 'Gemas lapidadas sobre mármore claro',
  },
  {
    eyebrow: 'II · La mano', title: 'A mão',
    text: 'Cada peça nasce de um traço e passa por molde, fundição, cravação e polimento. A cravação é conferida pedra a pedra, para que as garras protejam sem esconder.',
    image: 'images/campanha-mao.webp', alt: 'Anéis e pulseira sobre uma mão escultural',
  },
  {
    eyebrow: 'III · La luce', title: 'A luz',
    text: 'Luce e Lusso significa luz e luxo. Para nós, o segundo só existe a serviço da primeira: formas limpas, proporções calmas e nada que interrompa o brilho.',
    image: 'images/seta.webp', alt: 'Solitário sobre seda champagne',
  },
];

export function About() {
  const media = useParallax<HTMLDivElement>(80);
  return (
    <>
      <section className="manifesto">
        {/* sequência cinematográfica em movimento lento */}
        <div className="manifesto__reel" aria-hidden="true">
          {['colecao-aurora', 'colecao-giardino', 'colecao-rosa'].map((name, i) => (
            <span key={name} style={{ animationDelay: `${i * 6}s` }}>
              <Picture src={`images/${name}.webp`} alt="" eager={i === 0} />
            </span>
          ))}
        </div>
        <div className="manifesto__text">
          <p className="eyebrow">La Maison</p>
          <Lines as="h1" lines={['Più che gioielli.', <i key="i">Opere d’arte.</i>]} />
          <p>A Luce e Lusso transforma materiais preciosos em peças de expressão, identidade e eternidade.</p>
        </div>
      </section>

      <div className="page">
        <Reveal className="statement">
          <p>Uma joia não é um acessório de estação. É o objeto que atravessa anos, muda de mãos e continua dizendo quem foi escolhido lembrar.</p>
        </Reveal>
        {CHAPTERS.map((c, i) => (
          <section key={c.title} className={`chapter ${i % 2 ? 'chapter--flip' : ''}`}>
            <Reveal className="chapter__img">
              <Picture src={c.image} alt={c.alt} />
            </Reveal>
            <div className="chapter__text">
              <p className="eyebrow">{c.eyebrow}</p>
              <Lines lines={[c.title]} />
              <Reveal>
                <p>{c.text}</p>
              </Reveal>
            </div>
          </section>
        ))}
      </div>

      <section className="band">
        <div className="band__media" ref={media}>
          <Picture src="images/colecao-eterna.webp" alt="Anel e pulseira de brilhantes sobre pedestais" />
        </div>
        <Reveal className="band__card">
          <h2>O que permanece</h2>
          <p>Conheça as peças pensadas para atravessar gerações.</p>
          <a className="link" href="#/colecao/eterna">Coleção Eterna</a>
        </Reveal>
      </section>
    </>
  );
}
