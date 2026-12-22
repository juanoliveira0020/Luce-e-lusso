export type CategoryId = 'aneis' | 'colares' | 'pulseiras' | 'brincos' | 'pingentes';
export type CollectionId = 'aurora' | 'eterna' | 'giardino' | 'rosa';
export type MetalId = 'ouro-amarelo' | 'ouro-branco' | 'ouro-rose' | 'platina';
export type StoneId = 'diamante' | 'esmeralda' | 'safira' | 'rubi' | 'safira-rosa';
export type Availability = 'pronta' | 'encomenda' | 'ultima' | 'esgotado';

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  collection: CollectionId;
  price: number;
  availability: Availability;
  summary: string;
  story: string;
  metal: MetalId;
  metals: MetalId[];
  /** null quando a peça é inteiramente em metal. */
  stone: StoneId | null;
  stones: StoneId[];
  stoneDetail: string;
  weight: string;
  dimensions: string;
  finish: string;
  sizes: { id: string; label: string }[];
  exclusive?: boolean;
  images: string[];
  /** Nome do arquivo em public/models. Sem ele, a peça é exibida só em fotografia. */
  model?: string;
}

export interface Collection {
  id: CollectionId;
  name: string;
  tagline: string;
  description: string;
  image: string;
  accent: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
  size: string;
  metal: MetalId;
}

export interface Order {
  id: string;
  date: string;
  lines: (CartLine & { name: string; unitPrice: number })[];
  subtotal: number;
  shipping: number;
  shippingLabel: string;
  total: number;
  customer: { name: string; email: string };
  payment: string;
  owner: string | null;
}
