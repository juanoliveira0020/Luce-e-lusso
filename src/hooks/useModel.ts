import { useCallback, useEffect, useState } from 'react';

/** Carrega recursos 3D sob demanda, com estado de erro e nova tentativa. */
export function useAsync<T>(create: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: string }>({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setState({});
    create().then(
      (data) => active && setState({ data }),
      (error: Error) => active && setState({ error: error.message }),
    );
    return () => {
      active = false;
    };
  }, [...deps, attempt]);
  return { ...state, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}
