const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export const money = (value: number) => brl.format(value);

/** Caminho de um arquivo de public/, compatível com a base do GitHub Pages. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const fold = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

