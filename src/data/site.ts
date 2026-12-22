/** Dados institucionais. Substitua pelos canais reais antes de publicar. */
export const SITE = {
  name: 'LUCE E LUSSO',
  signature: 'LUCE E LUSSO — L’ELEGANZA È ETERNA.',
  instagram: 'https://www.instagram.com/',
  email: 'atendimento@luceelusso.example',
  hours: 'Segunda a sábado, das 10h às 19h',
};

export const THEMES = [
  { id: 'pearl', name: 'Pearl White', hint: 'Branco pérola e dourado', swatches: ['#faf9f6', '#e8ddc8', '#b69a65'] },
  { id: 'ivory', name: 'Ivory Luxury', hint: 'Marfim e ouro envelhecido', swatches: ['#f6f0e2', '#ddcfb3', '#9a7b43'] },
  { id: 'champagne', name: 'Champagne', hint: 'Champagne e creme', swatches: ['#f1e7d4', '#e0cfae', '#a8863f'] },
  { id: 'midnight', name: 'Midnight Luxury', hint: 'Preto profundo e dourado', swatches: ['#0e0d0c', '#23201b', '#c9a96a'] },
  { id: 'rose', name: 'Rose Elegance', hint: 'Rosé suave e dourado', swatches: ['#fbf4f2', '#efd9d3', '#b98a6a'] },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
