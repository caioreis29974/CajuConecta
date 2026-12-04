import { useCallback, useEffect, useRef, useState } from 'react';

// Carrega dados ao montar e sempre que as dependências mudam. Recarrega ao voltar para a aba.
export function useLoad(loader, deps = [], { refetchOnFocus = true } = {}) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const alive = useRef(true);
  const seq = useRef(0);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const run = useCallback(async (silent) => {
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: !silent && s.data == null, error: null }));
    try {
      const data = await loader();
      if (alive.current && id === seq.current) setState({ data, loading: false, error: null });
    } catch (e) {
      if (alive.current && id === seq.current) setState((s) => ({ ...s, loading: false, error: e.message }));
    }
  }, deps); // eslint-disable-line

  useEffect(() => { run(false); }, [run]);
  useEffect(() => {
    if (!refetchOnFocus) return undefined;
    const on = () => document.visibilityState === 'visible' && run(true);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, [run, refetchOnFocus]);

  return { ...state, retry: () => run(false), reload: () => run(true), setData: (d) => setState((s) => ({ ...s, data: d })) };
}

export function useDebounced(value, ms = 400) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

export function useMedia(query) {
  const [m, setM] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return m;
}

export function useTitle(t) {
  useEffect(() => { document.title = t ? `${t} · CajuConecta` : 'CajuConecta'; }, [t]);
}
