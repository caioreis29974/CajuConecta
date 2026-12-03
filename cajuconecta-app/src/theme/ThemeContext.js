import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const light = {
  bg: '#F5F5F0',
  surface: '#FFFFFF',
  surface2: '#EBEEE9',
  text: '#151A18',
  muted: '#59635D',
  line: 'rgba(21,26,24,0.10)',
  green: '#2F7D52',
  green2: '#4DA66D',
  btnA: '#25694A',
  btnB: '#3A9060',
  onGreen: '#FFFFFF',
  orange: '#C9732B',
  danger: '#B3261E',
  glass: 'rgba(255,255,255,0.55)',
  hero: '#101916',
  heroMuted: '#AEB9B3',
  tint: 'rgba(47,125,82,0.10)',
};

const dark = {
  bg: '#0B0E0D',
  surface: '#151B18',
  surface2: '#121715',
  text: '#F1F5F2',
  muted: '#A8B1AC',
  line: 'rgba(255,255,255,0.10)',
  green: '#68C68D',
  green2: '#8AE0A8',
  btnA: '#68C68D',
  btnB: '#8AE0A8',
  onGreen: '#06210F',
  orange: '#F0A15D',
  danger: '#FF8A80',
  glass: 'rgba(21,27,24,0.55)',
  hero: '#16241E',
  heroMuted: '#9DB0A6',
  tint: 'rgba(104,198,141,0.14)',
};

const Ctx = createContext(null);

export function ThemeProvider({ children }) {
  const scheme = useColorScheme();
  const [scale, setScaleState] = useState(1);
  const [speak, setSpeakState] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const s = await SecureStore.getItemAsync('caju_scale');
        if (s) setScaleState(parseFloat(s));
        const v = await SecureStore.getItemAsync('caju_speak');
        if (v) setSpeakState(v === '1');
      } catch {}
    })();
  }, []);

  const value = useMemo(
    () => ({
      c: scheme === 'dark' ? dark : light,
      dark: scheme === 'dark',
      scale,
      speak,
      setScale: (n) => {
        setScaleState(n);
        SecureStore.setItemAsync('caju_scale', String(n)).catch(() => {});
      },
      setSpeak: (b) => {
        setSpeakState(b);
        SecureStore.setItemAsync('caju_speak', b ? '1' : '0').catch(() => {});
      },
    }),
    [scheme, scale, speak]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
