import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export function useFocusLoad(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null, refreshing: false });
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const run = useCallback(async (isRefresh) => {
    setState((s) => ({ ...s, loading: !isRefresh && s.data == null, refreshing: !!isRefresh, error: null }));
    try {
      const data = await loader();
      if (alive.current) setState({ data, loading: false, error: null, refreshing: false });
    } catch (e) {
      if (alive.current) setState((s) => ({ ...s, loading: false, refreshing: false, error: e.message }));
    }
  }, deps);

  useFocusEffect(
    useCallback(() => {
      run(false);
    }, [run])
  );

  return {
    ...state,
    reload: () => run(true),
    retry: () => run(false),
    setData: (d) => setState((s) => ({ ...s, data: d })),
  };
}
