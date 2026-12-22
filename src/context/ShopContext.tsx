import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { findProduct } from '../data/products';
import type { CartLine, Order, Product } from '../models/types';
import type { User } from '../services/auth';
import { load, save } from '../services/storage';

const MAX_PER_LINE = 5;
const same = (a: CartLine, b: CartLine) => a.productId === b.productId && a.size === b.size && a.metal === b.metal;

interface Shop {
  cart: (CartLine & { product: Product })[];
  count: number;
  subtotal: number;
  add: (line: CartLine) => void;
  setQuantity: (line: CartLine, quantity: number) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  orders: Order[];
  addOrder: (order: Order) => void;
  notice: string;
  announce: (message: string) => void;
}

const Context = createContext<Shop>(null as unknown as Shop);

/** Remove do carrinho salvo peças que já não existem ou estão indisponíveis. */
const valid = (lines: CartLine[]) =>
  lines.filter((l) => {
    const p = findProduct(l.productId);
    return p && p.availability !== 'esgotado' && l.quantity > 0;
  });

export function ShopProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => valid(load('cart', [])));
  const [favorites, setFavorites] = useState<string[]>(() => load('favorites', []));
  const [user, setUser] = useState<User | null>(() => load('session', null));
  const [orders, setOrders] = useState<Order[]>(() => load('orders', []));
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => save('cart', lines), [lines]);
  useEffect(() => save('favorites', favorites), [favorites]);
  useEffect(() => save('session', user), [user]);
  useEffect(() => save('orders', orders), [orders]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  const add = useCallback((line: CartLine) => {
    setLines((all) => {
      const found = all.find((l) => same(l, line));
      const limit = findProduct(line.productId)?.availability === 'ultima' ? 1 : MAX_PER_LINE;
      if (!found) return [...all, { ...line, quantity: Math.min(line.quantity, limit) }];
      return all.map((l) => (l === found ? { ...l, quantity: Math.min(l.quantity + line.quantity, limit) } : l));
    });
    setCartOpen(true);
  }, []);

  const setQuantity = useCallback((line: CartLine, quantity: number) => {
    const limit = findProduct(line.productId)?.availability === 'ultima' ? 1 : MAX_PER_LINE;
    setLines((all) => (quantity <= 0 ? all.filter((l) => !same(l, line)) : all.map((l) => (same(l, line) ? { ...l, quantity: Math.min(quantity, limit) } : l))));
  }, []);

  const value = useMemo<Shop>(() => {
    const cart = lines.map((l) => ({ ...l, product: findProduct(l.productId)! }));
    return {
      cart,
      count: cart.reduce((n, l) => n + l.quantity, 0),
      subtotal: cart.reduce((n, l) => n + l.quantity * l.product.price, 0),
      add,
      setQuantity,
      clearCart: () => setLines([]),
      cartOpen,
      setCartOpen,
      favorites,
      toggleFavorite: (id) => {
        setNotice(favorites.includes(id) ? 'Removido dos favoritos' : 'Guardado nos favoritos');
        setFavorites((all) => (all.includes(id) ? all.filter((x) => x !== id) : [...all, id]));
      },
      user,
      setUser,
      orders,
      addOrder: (order) => setOrders((all) => [order, ...all]),
      notice,
      announce: setNotice,
    };
  }, [lines, favorites, user, orders, cartOpen, notice, add, setQuantity]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useShop = () => useContext(Context);
