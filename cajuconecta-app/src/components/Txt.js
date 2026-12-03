import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

const V = {
  display: { f: 'Manrope_800ExtraBold', s: 34, l: 39, ls: -1.2 },
  title: { f: 'Manrope_800ExtraBold', s: 27, l: 32, ls: -0.7 },
  heading: { f: 'Manrope_700Bold', s: 20, l: 26, ls: -0.3 },
  body: { f: 'DMSans_400Regular', s: 18, l: 26 },
  bodyBold: { f: 'DMSans_700Bold', s: 18, l: 26 },
  small: { f: 'DMSans_500Medium', s: 15, l: 21 },
  label: { f: 'DMSans_700Bold', s: 13, l: 18, ls: 1.1 },
};

export default function Txt({ v = 'body', color, style, children, ...p }) {
  const { c, scale } = useTheme();
  const t = V[v];
  return (
    <Text
      {...p}
      style={[
        {
          fontFamily: t.f,
          fontSize: t.s * scale,
          lineHeight: t.l * scale,
          letterSpacing: t.ls || 0,
          color: color || c.text,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
