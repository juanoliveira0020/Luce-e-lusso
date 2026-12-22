/** Cálculo de frete SIMULADO, por região do CEP. */
export interface ShippingOption {
  id: string;
  label: string;
  days: string;
  price: number;
}

const FREE_ABOVE = 15000;

export function quoteShipping(cep: string, subtotal: number): ShippingOption[] | null {
  const digits = cep.replace(/\D/g, '');
  if (digits.length !== 8) return null;
  const region = Number(digits[0]);
  const base = region <= 1 ? 60 : region <= 3 ? 90 : region <= 7 ? 140 : 110;
  const slow = region <= 1 ? '2 a 3 dias úteis' : region <= 3 ? '3 a 4 dias úteis' : '4 a 7 dias úteis';
  return [
    { id: 'segurada', label: 'Entrega segurada', days: slow, price: subtotal >= FREE_ABOVE ? 0 : base },
    { id: 'courier', label: 'Courier exclusivo', days: region <= 1 ? '1 dia útil' : '2 a 3 dias úteis', price: base * 3 },
    { id: 'maison', label: 'Retirada com hora marcada', days: 'Combinada com o atendimento', price: 0 },
  ];
}

export const formatCep = (value: string) => value.replace(/\D/g, '').slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');
