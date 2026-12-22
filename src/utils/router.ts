/**
 * Roteamento por hash (#/rota?x=1): no GitHub Pages, atualizar ou abrir
 * um endereço direto nunca resulta em erro 404.
 */
import { useMemo, useSyncExternalStore } from 'react';

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};
const read = () => window.location.hash.slice(1) || '/';

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, read);
  return useMemo(() => {
    const [path, search = ''] = hash.split('?');
    return { path, segments: path.split('/').filter(Boolean), query: new URLSearchParams(search) };
  }, [hash]);
}

export const href = (to: string) => `#${to}`;

export function navigate(to: string, options: { replace?: boolean } = {}) {
  if (options.replace) {
    window.history.replaceState(null, '', href(to));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else window.location.hash = to;
}
