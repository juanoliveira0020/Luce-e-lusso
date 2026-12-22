import type { Collection } from '../models/types';

export const COLLECTIONS: Collection[] = [
  {
    id: 'aurora', name: 'Aurora', tagline: 'A primeira luz',
    description: 'Diamantes em cravações altas e abertas, desenhados para receber a claridade por todos os lados.',
    image: 'images/colecao-aurora.webp', accent: '#b69a65',
  },
  {
    id: 'eterna', name: 'Eterna', tagline: 'O que permanece',
    description: 'Voltas completas, elos maciços e argolas: formas sem começo nem fim, feitas para atravessar gerações.',
    image: 'images/colecao-eterna.webp', accent: '#8d8982',
  },
  {
    id: 'giardino', name: 'Giardino di Notte', tagline: 'O jardim depois do sol',
    description: 'Esmeraldas, safiras e fios entrelaçados evocam um jardim italiano na hora em que as cores se aprofundam.',
    image: 'images/colecao-giardino.webp', accent: '#5f7d68',
  },
  {
    id: 'rosa', name: 'Rosa di Milano', tagline: 'Delicadeza urbana',
    description: 'Ouro rosé, safiras rosa e rubi em uma paleta quente, inspirada nos pátios de Milão ao entardecer.',
    image: 'images/colecao-rosa.webp', accent: '#c08576',
  },
];

export const findCollection = (id: string) => COLLECTIONS.find((c) => c.id === id);
