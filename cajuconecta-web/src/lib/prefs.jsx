import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { store } from './storage';

const Ctx = createContext(null);
export const SCALES = [
  { v: 1, label: 'Normal' },
  { v: 1.15, label: 'Grande' },
  { v: 1.3, label: 'Muito grande' },
];
export const THEMES = [
  { v: 'auto', label: 'Automático' },
  { v: 'light', label: 'Claro' },
  { v: 'dark', label: 'Escuro' },
];

export function PrefsProvider({ children }) {
  const [scale, setScale] = useState(() => parseFloat(store.get('caju_scale')) || 1);
  const [speak, setSpeak] = useState(() => store.get('caju_speak') === '1');
  const [theme, setTheme] = useState(() => store.get('caju_theme') || 'auto');

  useEffect(() => {
    document.documentElement.style.setProperty('--user-scale', String(scale));
    store.set('caju_scale', String(scale));
  }, [scale]);
  useEffect(() => { store.set('caju_speak', speak ? '1' : '0'); }, [speak]);
  useEffect(() => {
    const el = document.documentElement;
    if (theme === 'auto') el.removeAttribute('data-theme');
    else el.setAttribute('data-theme', theme);
    store.set('caju_theme', theme);
  }, [theme]);

  const value = useMemo(() => ({ scale, setScale, speak, setSpeak, theme, setTheme }), [scale, speak, theme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const usePrefs = () => useContext(Ctx);
