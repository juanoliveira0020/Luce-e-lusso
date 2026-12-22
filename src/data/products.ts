/**
 * Catálogo demonstrativo. Para usar as peças reais, edite este arquivo e
 * substitua as imagens (public/images) e os modelos (public/models).
 */
import type { CategoryId, MetalId, Product, StoneId } from '../models/types';

export const METALS: Record<MetalId, { label: string; swatch: string; color: [number, number, number] }> = {
  'ouro-amarelo': { label: 'Ouro amarelo 18k', swatch: '#d9b366', color: [0.93, 0.7, 0.36] },
  'ouro-branco': { label: 'Ouro branco 18k', swatch: '#dddbd5', color: [0.8, 0.78, 0.74] },
  'ouro-rose': { label: 'Ouro rosé 18k', swatch: '#dfa892', color: [0.93, 0.62, 0.5] },
  platina: { label: 'Platina 950', swatch: '#c6c7c8', color: [0.7, 0.7, 0.69] },
};

export const STONES: Record<StoneId, { label: string; swatch: string; color: [number, number, number]; ior: number; absorb: number; dispersion: number }> = {
  diamante: { label: 'Diamante', swatch: '#eef3f6', color: [1, 1, 1], ior: 2.42, absorb: 0, dispersion: 0.05 },
  esmeralda: { label: 'Esmeralda', swatch: '#1f7a57', color: [0.1, 0.62, 0.36], ior: 1.58, absorb: 0.9, dispersion: 0.012 },
  safira: { label: 'Safira azul', swatch: '#26418f', color: [0.08, 0.17, 0.66], ior: 1.77, absorb: 0.85, dispersion: 0.015 },
  rubi: { label: 'Rubi', swatch: '#9d1830', color: [0.72, 0.03, 0.09], ior: 1.77, absorb: 0.75, dispersion: 0.015 },
  'safira-rosa': { label: 'Safira rosa', swatch: '#e59aaa', color: [0.95, 0.4, 0.55], ior: 1.77, absorb: 0.6, dispersion: 0.015 },
};

export const CATEGORIES: { id: CategoryId; label: string; singular: string; cover: string }[] = [
  { id: 'colares', label: 'Colares', singular: 'Colar', cover: 'riviera-di-luce' },
  { id: 'aneis', label: 'Anéis', singular: 'Anel', cover: 'smeraldo-regale' },
  { id: 'pulseiras', label: 'Pulseiras', singular: 'Pulseira', cover: 'bracciale-onda' },
  { id: 'brincos', label: 'Brincos', singular: 'Brincos', cover: 'gocce-smeraldo' },
  { id: 'pingentes', label: 'Pingentes', singular: 'Pingente', cover: 'stella-di-luce' },
];

const ringSizes = [12, 13, 14, 15, 16, 17, 18, 19, 20, 22].map((n) => ({ id: String(n), label: `Aro ${n}` }));
const necklaceSizes = [40, 45, 52].map((n) => ({ id: String(n), label: `${n} cm` }));
const wristSizes = ['16', '17', '18', '19'].map((n) => ({ id: n, label: `${n} cm` }));
const bangleSizes = ['17.5', '19', '20.5'].map((n) => ({ id: n, label: `${n.replace('.', ',')} cm` }));
const oneSize = [{ id: 'unico', label: 'Tamanho único' }];

const images = (id: string) => [`images/${id}.webp`, `images/${id}-2.webp`];
const gold: MetalId[] = ['ouro-amarelo', 'ouro-branco', 'ouro-rose'];

type Draft = Omit<Product, 'images' | 'model' | 'stones'> & { stones?: StoneId[] };
const piece = (p: Draft): Product => ({ ...p, stones: p.stones ?? (p.stone ? [p.stone] : []), images: images(p.id), model: p.id });

export const PRODUCTS: Product[] = [
  piece({
    id: 'solitario-aurora', name: 'Solitario Aurora', category: 'aneis', collection: 'aurora', price: 38900, availability: 'pronta',
    summary: 'Um brilhante suspenso em seis garras, sobre aro fino cravejado.',
    story: 'A cravação alta deixa a luz entrar por baixo da pedra, como o primeiro clarão do dia atravessando uma fresta. O aro afina em direção ao centro para que nada dispute atenção com o diamante.',
    metal: 'ouro-branco', metals: ['ouro-branco', 'ouro-amarelo', 'ouro-rose', 'platina'], stone: 'diamante', stones: ['diamante', 'safira', 'rubi', 'esmeralda'],
    stoneDetail: 'Brilhante central de 1,00 ct e pavé lateral de 0,18 ct', weight: '3,1 g', dimensions: 'Aro 2,2 mm · pedra 6,5 mm', finish: 'Polimento espelhado', sizes: ringSizes,
  }),
  piece({
    id: 'eternita', name: 'Eternità', category: 'aneis', collection: 'eterna', price: 29400, availability: 'pronta',
    summary: 'Volta completa de brilhantes entre dois trilhos de platina.',
    story: 'Sem começo e sem fim: cada pedra tem o mesmo tamanho e a mesma importância. É o anel que se escolhe para marcar o tempo que continua.',
    metal: 'platina', metals: ['platina', 'ouro-branco', 'ouro-amarelo', 'ouro-rose'], stone: 'diamante',
    stoneDetail: 'Brilhantes em volta completa, total 2,10 ct', weight: '4,6 g', dimensions: 'Largura 3,6 mm', finish: 'Polimento espelhado', sizes: ringSizes,
  }),
  piece({
    id: 'smeraldo-regale', name: 'Smeraldo Regale', category: 'aneis', collection: 'giardino', price: 64500, availability: 'ultima', exclusive: true,
    summary: 'Esmeralda em lapidação degrau, envolvida por auréola de brilhantes.',
    story: 'A lapidação em degraus não esconde nada: mostra a cor em planos calmos e profundos. A auréola acompanha os cantos cortados da pedra, um a um.',
    metal: 'ouro-amarelo', metals: ['ouro-amarelo', 'ouro-branco', 'platina'], stone: 'esmeralda',
    stoneDetail: 'Esmeralda de 2,40 ct e auréola de 0,42 ct', weight: '5,8 g', dimensions: 'Topo 13 × 11 mm', finish: 'Polimento espelhado', sizes: ringSizes,
  }),
  piece({
    id: 'rosa-divina', name: 'Rosa Divina', category: 'aneis', collection: 'rosa', price: 31800, availability: 'encomenda',
    summary: 'Safira rosa oval em ouro rosé, com auréola delicada.',
    story: 'O tom da pedra e o do ouro foram escolhidos juntos, para que o anel pareça nascer de uma única matéria. Produzido sob encomenda no nosso ateliê.',
    metal: 'ouro-rose', metals: ['ouro-rose', 'ouro-branco', 'ouro-amarelo'], stone: 'safira-rosa', stones: ['safira-rosa', 'diamante', 'rubi'],
    stoneDetail: 'Safira rosa de 1,80 ct e auréola de 0,36 ct', weight: '4,9 g', dimensions: 'Topo 12 × 10 mm', finish: 'Polimento espelhado', sizes: ringSizes,
  }),
  piece({
    id: 'riviera-di-luce', name: 'Rivière di Luce', category: 'colares', collection: 'aurora', price: 186000, availability: 'encomenda', exclusive: true,
    summary: 'Fileira de brilhantes em graduação, do fecho ao colo.',
    story: 'As pedras crescem quase imperceptivelmente até o centro. Cada uma é montada em garras individuais, para que o colar se mova como um fio de água.',
    metal: 'ouro-branco', metals: ['ouro-branco', 'platina', 'ouro-amarelo'], stone: 'diamante',
    stoneDetail: 'Brilhantes graduados, total 11,60 ct', weight: '31 g', dimensions: '40, 45 ou 52 cm', finish: 'Cravação em garras', sizes: necklaceSizes,
  }),
  piece({
    id: 'catena-milano', name: 'Catena Milano', category: 'colares', collection: 'eterna', price: 27600, availability: 'pronta',
    summary: 'Elos amplos em ouro maciço, polidos à mão.',
    story: 'Inspirada nas correntes das oficinas milanesas, com elos alongados que alternam o ângulo e multiplicam os reflexos.',
    metal: 'ouro-amarelo', metals: gold, stone: null,
    stoneDetail: 'Sem pedras', weight: '48 g', dimensions: 'Elo 14,5 × 9 mm', finish: 'Polimento espelhado', sizes: necklaceSizes,
  }),
  piece({
    id: 'goccia-zaffiro', name: 'Goccia di Zaffiro', category: 'colares', collection: 'giardino', price: 42300, availability: 'pronta',
    summary: 'Safira em gota, auréola de brilhantes e corrente fina.',
    story: 'Uma gota de azul profundo pousada no centro do colo. A auréola separa a cor da pele e acende o contorno da pedra.',
    metal: 'ouro-branco', metals: ['ouro-branco', 'ouro-amarelo', 'platina'], stone: 'safira', stones: ['safira', 'rubi', 'esmeralda', 'diamante'],
    stoneDetail: 'Safira gota de 3,20 ct e auréola de 0,55 ct', weight: '9,4 g', dimensions: 'Pingente 22 × 15 mm', finish: 'Polimento espelhado', sizes: necklaceSizes,
  }),
  piece({
    id: 'stella-di-luce', name: 'Stella di Luce', category: 'pingentes', collection: 'aurora', price: 18700, availability: 'pronta',
    summary: 'A estrela de oito pontas da casa, com brilhante central.',
    story: 'O símbolo da Luce e Lusso em volume: oito pontas facetadas que devolvem a luz em direções diferentes a cada movimento.',
    metal: 'ouro-amarelo', metals: gold, stone: 'diamante',
    stoneDetail: 'Brilhante central de 0,35 ct e 0,20 ct nos raios', weight: '7,2 g', dimensions: 'Estrela 29 mm', finish: 'Facetado polido', sizes: necklaceSizes,
  }),
  piece({
    id: 'lacrima-rubino', name: 'Lacrima di Rubino', category: 'pingentes', collection: 'rosa', price: 22900, availability: 'ultima',
    summary: 'Rubi em gota solto sobre corrente delicada.',
    story: 'Uma única pedra, sem moldura. O rubi é preso apenas por quatro garras e um pequeno brilhante no fecho.',
    metal: 'ouro-amarelo', metals: gold, stone: 'rubi', stones: ['rubi', 'safira', 'esmeralda', 'safira-rosa'],
    stoneDetail: 'Rubi gota de 1,40 ct', weight: '4,0 g', dimensions: 'Pingente 16 × 9 mm', finish: 'Polimento espelhado', sizes: necklaceSizes,
  }),
  piece({
    id: 'tennis-eterno', name: 'Tennis Eterno', category: 'pulseiras', collection: 'eterna', price: 58200, availability: 'pronta',
    summary: 'A pulseira riviera clássica, articulada pedra a pedra.',
    story: 'Cada cravação é unida à vizinha por uma articulação dupla, que deixa a pulseira acompanhar o pulso sem torcer.',
    metal: 'ouro-branco', metals: ['ouro-branco', 'platina', 'ouro-amarelo', 'ouro-rose'], stone: 'diamante', stones: ['diamante', 'safira', 'esmeralda', 'rubi'],
    stoneDetail: 'Brilhantes de 3,4 mm, total 7,80 ct', weight: '14 g', dimensions: 'Largura 3,5 mm', finish: 'Cravação em garras', sizes: wristSizes,
  }),
  piece({
    id: 'bracciale-onda', name: 'Bracciale Onda', category: 'pulseiras', collection: 'giardino', price: 34100, availability: 'pronta',
    summary: 'Dois fios de ouro entrelaçados como uma vinha.',
    story: 'Os dois fios se cruzam onze vezes ao redor do pulso. Pequenos brilhantes pontuam o percurso como orvalho.',
    metal: 'ouro-amarelo', metals: gold, stone: 'diamante',
    stoneDetail: 'Onze brilhantes, total 0,55 ct', weight: '26 g', dimensions: 'Largura 6,5 mm · rígida', finish: 'Polimento espelhado', sizes: bangleSizes,
  }),
  piece({
    id: 'intreccio-rosa', name: 'Intreccio Rosa', category: 'pulseiras', collection: 'rosa', price: 26800, availability: 'encomenda',
    summary: 'Safiras rosa ovais alternadas com elos em ouro rosé.',
    story: 'Onze safiras em aro fechado, ligadas por elos que se entrelaçam. A cor muda discretamente conforme o braço se move.',
    metal: 'ouro-rose', metals: ['ouro-rose', 'ouro-branco', 'ouro-amarelo'], stone: 'safira-rosa', stones: ['safira-rosa', 'diamante', 'safira'],
    stoneDetail: 'Safiras rosa ovais, total 9,90 ct', weight: '19 g', dimensions: 'Largura 8 mm', finish: 'Cravação inglesa', sizes: wristSizes,
  }),
  piece({
    id: 'punto-luce', name: 'Punto Luce', category: 'brincos', collection: 'aurora', price: 24500, availability: 'pronta',
    summary: 'O par de brilhantes em quatro garras, para todos os dias.',
    story: 'A forma mais simples de vestir a luz. As garras finas deixam quase toda a pedra descoberta.',
    metal: 'ouro-branco', metals: ['ouro-branco', 'ouro-amarelo', 'ouro-rose', 'platina'], stone: 'diamante', stones: ['diamante', 'safira', 'rubi', 'esmeralda'],
    stoneDetail: 'Par de brilhantes, total 1,40 ct', weight: '2,4 g', dimensions: 'Diâmetro 8 mm', finish: 'Polimento espelhado', sizes: oneSize,
  }),
  piece({
    id: 'gocce-smeraldo', name: 'Gocce di Smeraldo', category: 'brincos', collection: 'giardino', price: 72800, availability: 'ultima', exclusive: true,
    summary: 'Esmeraldas em gota, suspensas por brilhantes.',
    story: 'O movimento vem das articulações: cada gota balança de forma independente e acompanha o gesto de quem usa.',
    metal: 'ouro-amarelo', metals: ['ouro-amarelo', 'ouro-branco', 'platina'], stone: 'esmeralda', stones: ['esmeralda', 'safira', 'rubi'],
    stoneDetail: 'Esmeraldas gota, total 3,60 ct, e brilhantes 0,90 ct', weight: '8,8 g', dimensions: 'Comprimento 29 mm', finish: 'Polimento espelhado', sizes: oneSize,
  }),
  piece({
    id: 'cerchi-brera', name: 'Cerchi Brera', category: 'brincos', collection: 'eterna', price: 19300, availability: 'esgotado',
    summary: 'Argolas em ouro com frente cravejada.',
    story: 'O nome vem do bairro de Brera. Volume generoso, peso leve e brilhantes apenas onde o olhar alcança.',
    metal: 'ouro-amarelo', metals: gold, stone: 'diamante',
    stoneDetail: 'Brilhantes na face frontal, total 0,80 ct', weight: '9,6 g', dimensions: 'Diâmetro 21 mm', finish: 'Polimento espelhado', sizes: oneSize,
  }),
];

export const findProduct = (id: string) => PRODUCTS.find((p) => p.id === id);

export const AVAILABILITY = {
  pronta: 'Pronta entrega',
  ultima: 'Última unidade',
  encomenda: 'Sob encomenda · 4 a 6 semanas',
  esgotado: 'Indisponível no momento',
} as const;
