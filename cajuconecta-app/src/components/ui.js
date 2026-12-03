import React, { forwardRef, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  RefreshControl,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../lib/auth';
import { initials } from '../lib/format';
import Txt from './Txt';

export function PressableScale({ children, onPress, style, outerStyle, disabled, haptic = true, scaleTo = 0.97, ...rest }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v) => Animated.spring(s, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={() => to(scaleTo)}
      onPressOut={() => to(1)}
      onPress={(e) => {
        if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        if (onPress) onPress(e);
      }}
      style={outerStyle}
      {...rest}
    >
      <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function FadeIn({ delay = 0, y = 18, style, children }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 520, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View
      style={[style, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }] }]}
    >
      {children}
    </Animated.View>
  );
}

export function Button({ title, onPress, variant = 'primary', icon, loading, disabled, style, small }) {
  const { c, scale } = useTheme();
  const isPrimary = variant === 'primary';
  const fg = isPrimary ? c.onGreen : variant === 'danger' ? c.danger : c.text;
  const content = loading ? (
    <ActivityIndicator color={fg} />
  ) : (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      {icon ? <Ionicons name={icon} size={(small ? 20 : 24) * Math.min(scale, 1.2)} color={fg} /> : null}
      <Txt v="bodyBold" color={fg} style={small ? { fontSize: 16 * scale } : null}>
        {title}
      </Txt>
    </View>
  );
  const base = {
    minHeight: small ? 46 : 58,
    borderRadius: small ? 14 : 20,
    paddingHorizontal: small ? 16 : 22,
    alignItems: 'center',
    justifyContent: 'center',
  };
  return (
    <PressableScale onPress={onPress} disabled={disabled || loading} outerStyle={[{ opacity: disabled ? 0.5 : 1 }, style]}>
      {isPrimary ? (
        <LinearGradient colors={[c.btnA, c.btnB]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={base}>
          {content}
        </LinearGradient>
      ) : (
        <View
          style={[
            base,
            {
              backgroundColor: variant === 'ghost' ? 'transparent' : c.surface,
              borderWidth: variant === 'ghost' ? 0 : 1,
              borderColor: variant === 'danger' ? c.danger : c.line,
            },
          ]}
        >
          {content}
        </View>
      )}
    </PressableScale>
  );
}

export function Card({ children, style, onPress, mb = 12, pad = 18 }) {
  const { c } = useTheme();
  const base = {
    backgroundColor: c.surface,
    borderRadius: 24,
    padding: pad,
    borderWidth: 1,
    borderColor: c.line,
    shadowColor: '#0c1a12',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  };
  if (onPress) {
    return (
      <PressableScale onPress={onPress} outerStyle={{ marginBottom: mb }} style={[base, style]}>
        {children}
      </PressableScale>
    );
  }
  return <View style={[base, { marginBottom: mb }, style]}>{children}</View>;
}

export const Field = forwardRef(function Field({ label, error, hint, secure, right, style, inputStyle, multiline, ...p }, ref) {
  const { c, scale } = useTheme();
  const [focus, setFocus] = useState(false);
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View style={[{ marginBottom: 16 }, style]}>
      {label ? (
        <Txt v="small" color={c.muted} style={{ marginBottom: 6, marginLeft: 4 }}>
          {label}
        </Txt>
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          backgroundColor: c.surface,
          borderRadius: 18,
          borderWidth: 2,
          borderColor: error ? c.danger : focus ? c.green : c.line,
          paddingHorizontal: 16,
        }}
      >
        <TextInput
          ref={ref}
          {...p}
          multiline={multiline}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocus(true);
            if (p.onFocus) p.onFocus(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            if (p.onBlur) p.onBlur(e);
          }}
          placeholderTextColor={c.muted}
          style={[
            {
              flex: 1,
              minHeight: multiline ? 120 : 56,
              paddingVertical: 12,
              fontFamily: 'DMSans_500Medium',
              fontSize: 18 * scale,
              color: c.text,
              textAlignVertical: multiline ? 'top' : 'center',
            },
            inputStyle,
          ]}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={12} accessibilityLabel="Mostrar ou esconder a senha">
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={24} color={c.muted} />
          </Pressable>
        ) : null}
        {right}
      </View>
      {error ? (
        <Txt v="small" color={c.danger} style={{ marginTop: 6, marginLeft: 4 }}>
          {error}
        </Txt>
      ) : hint ? (
        <Txt v="small" color={c.muted} style={{ marginTop: 6, marginLeft: 4 }}>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
});

export function Chip({ label, emoji, selected, onPress, small, color }) {
  const { c } = useTheme();
  const bg = selected ? c.green : c.surface;
  const fg = selected ? c.onGreen : color || c.text;
  const inner = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: small ? 12 : 16,
        paddingVertical: small ? 6 : 11,
        borderRadius: 999,
        backgroundColor: bg,
        borderWidth: 1,
        borderColor: selected ? c.green : c.line,
      }}
    >
      {emoji ? <Txt v="small">{emoji}</Txt> : null}
      <Txt v={small ? 'small' : 'bodyBold'} color={fg} style={small ? { fontSize: 14 } : { fontSize: 16 }}>
        {label}
      </Txt>
    </View>
  );
  if (!onPress) return <View style={{ marginRight: 8, marginBottom: 8 }}>{inner}</View>;
  return (
    <PressableScale onPress={onPress} outerStyle={{ marginRight: 8, marginBottom: 8 }} scaleTo={0.94} accessibilityState={{ selected: !!selected }}>
      {inner}
    </PressableScale>
  );
}

const PALETTES = [
  ['#2F7D52', '#4DA66D'],
  ['#D98438', '#F0A15D'],
  ['#3B6EA5', '#5F95CC'],
  ['#8A4FA0', '#B07BC4'],
  ['#B5483F', '#D7776E'],
  ['#1F7A7A', '#43A5A5'],
];

export function Avatar({ name, size = 52 }) {
  let h = 0;
  for (let i = 0; i < (name || '').length; i++) h = (h * 31 + name.charCodeAt(i)) % PALETTES.length;
  return (
    <LinearGradient
      colors={PALETTES[h]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size * 0.34, alignItems: 'center', justifyContent: 'center' }}
    >
      <Txt v="heading" color="#fff" style={{ fontSize: size * 0.38, lineHeight: size * 0.5 }}>
        {initials(name)}
      </Txt>
    </LinearGradient>
  );
}

export function Badge({ label, tone = 'green' }) {
  const { c } = useTheme();
  const col = tone === 'orange' ? c.orange : tone === 'danger' ? c.danger : c.green;
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: c.tint, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
      <Txt v="small" color={col} style={{ fontFamily: 'DMSans_700Bold', fontSize: 13 }}>
        {label}
      </Txt>
    </View>
  );
}

export function Segmented({ options, value, onChange }) {
  const { c } = useTheme();
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const idx = Math.max(0, options.findIndex((o) => o.key === value));
  const seg = w ? (w - 8) / options.length : 0;
  useEffect(() => {
    if (w) Animated.spring(x, { toValue: idx * seg, useNativeDriver: true, speed: 20, bounciness: 6 }).start();
  }, [idx, w]);
  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', backgroundColor: c.surface2, borderRadius: 18, padding: 4, borderWidth: 1, borderColor: c.line, marginBottom: 14 }}
    >
      {w > 0 ? (
        <Animated.View
          style={{
            position: 'absolute',
            top: 4,
            bottom: 4,
            left: 4,
            width: seg,
            borderRadius: 14,
            backgroundColor: c.surface,
            shadowColor: '#000',
            shadowOpacity: 0.1,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
            transform: [{ translateX: x }],
          }}
        />
      ) : null}
      {options.map((o) => (
        <Pressable
          key={o.key}
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            onChange(o.key);
          }}
          style={{ flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center' }}
          accessibilityRole="tab"
          accessibilityState={{ selected: o.key === value }}
        >
          <Txt v="bodyBold" color={o.key === value ? c.text : c.muted} style={{ fontSize: 16 }}>
            {o.label}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}

export function Skeleton({ h = 96, style }) {
  const { c } = useTheme();
  const a = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(a, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(a, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return <Animated.View style={[{ height: h, borderRadius: 24, backgroundColor: c.surface2, opacity: a, marginBottom: 12 }, style]} />;
}

export function Screen({ children, scroll = true, tab = false, onRefresh, refreshing = false, contentStyle }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = tab ? insets.bottom + 150 : insets.bottom + 120;
  const body = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.green} /> : undefined}
      contentContainerStyle={[{ paddingHorizontal: 20, paddingBottom: bottom }, contentStyle]}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1, paddingHorizontal: 20 }, contentStyle]}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View
        pointerEvents="none"
        style={{ position: 'absolute', top: -140, right: -110, width: 320, height: 320, borderRadius: 160, backgroundColor: c.green, opacity: 0.09 }}
      />
      <View
        pointerEvents="none"
        style={{ position: 'absolute', top: 260, left: -160, width: 280, height: 280, borderRadius: 140, backgroundColor: c.orange, opacity: 0.05 }}
      />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        {body}
      </SafeAreaView>
    </View>
  );
}

export function TopBar({ title, subtitle, back = false, avatar = false, right }) {
  const nav = useNavigation();
  const { user } = useAuth();
  const { c } = useTheme();
  return (
    <FadeIn y={-10} style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 10, paddingBottom: 18, gap: 12 }}>
      {back ? (
        <PressableScale
          onPress={() => nav.goBack()}
          accessibilityLabel="Voltar"
          style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="chevron-back" size={26} color={c.text} />
        </PressableScale>
      ) : null}
      <View style={{ flex: 1 }}>
        <Txt v="title" numberOfLines={2}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt v="small" color={c.muted} style={{ marginTop: 2 }}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {right}
      {avatar && user ? (
        <PressableScale onPress={() => nav.navigate('Profile')} accessibilityLabel="Abrir meu perfil">
          <Avatar name={user.name} size={48} />
        </PressableScale>
      ) : null}
    </FadeIn>
  );
}

export function SectionTitle({ children, action, onAction }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 12 }}>
      <Txt v="heading">{children}</Txt>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Txt v="bodyBold" color={c.green} style={{ fontSize: 16 }}>
            {action}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({ icon = 'leaf-outline', title, text, action }) {
  const { c } = useTheme();
  return (
    <FadeIn style={{ alignItems: 'center', paddingVertical: 36, paddingHorizontal: 12 }}>
      <View style={{ width: 84, height: 84, borderRadius: 28, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
        <Ionicons name={icon} size={40} color={c.green} />
      </View>
      <Txt v="heading" style={{ textAlign: 'center' }}>
        {title}
      </Txt>
      {text ? (
        <Txt color={c.muted} style={{ textAlign: 'center', marginTop: 8, marginBottom: 20 }}>
          {text}
        </Txt>
      ) : null}
      {action}
    </FadeIn>
  );
}

export function ErrorBanner({ message, onRetry }) {
  const { c } = useTheme();
  if (!message) return null;
  return (
    <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.danger, borderRadius: 18, padding: 14, marginBottom: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
      <Ionicons name="alert-circle" size={26} color={c.danger} />
      <Txt v="small" style={{ flex: 1 }}>
        {message}
      </Txt>
      {onRetry ? (
        <Pressable onPress={onRetry} hitSlop={10}>
          <Txt v="bodyBold" color={c.green} style={{ fontSize: 16 }}>
            Tentar de novo
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ListState({ loading, error, onRetry, empty, emptyProps, children, count = 3 }) {
  if (loading) return Array.from({ length: count }).map((_, i) => <Skeleton key={i} />);
  if (error) return <ErrorBanner message={error} onRetry={onRetry} />;
  if (empty) return <EmptyState {...emptyProps} />;
  return children;
}

export function InfoRow({ icon, children }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
      <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={22} color={c.green} />
      </View>
      <View style={{ flex: 1, justifyContent: 'center', minHeight: 40 }}>{children}</View>
    </View>
  );
}
