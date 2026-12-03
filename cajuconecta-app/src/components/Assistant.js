import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { api } from '../lib/api';
import { navigationRef } from '../navigation/ref';
import { useToast } from './Toast';
import { PressableScale } from './ui';
import Txt from './Txt';

const Ctx = createContext({ open: () => {} });
export const useAssistant = () => useContext(Ctx);

const TABS = ['Home', 'Discover', 'Services', 'Meetups', 'Chats'];
const SCREEN_NAMES = {
  Home: 'Início',
  Discover: 'Descobrir',
  Services: 'Serviços',
  Meetups: 'Encontros',
  Chats: 'Conversas',
  Profile: 'Perfil',
  ServiceForm: 'Novo anúncio',
  MeetupForm: 'Novo encontro',
  GroupForm: 'Novo grupo',
  ServiceDetail: 'Anúncio',
  MeetupDetail: 'Encontro',
  GroupDetail: 'Grupo',
  Person: 'Perfil de outra pessoa',
};
const SUGGESTIONS = ['Como encontro um grupo?', 'Como publico um serviço?', 'Como confirmo presença?', 'Como edito meu perfil?'];

function Orb({ size = 64, pulse = true, icon = 'sparkles' }) {
  const { c } = useTheme();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!pulse) return undefined;
    const loop = Animated.loop(
      Animated.timing(a, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {pulse ? (
        <Animated.View
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: c.green,
            opacity: a.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] }),
            transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }],
          }}
        />
      ) : null}
      <LinearGradient
        colors={[c.btnA, c.btnB]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#0c3a22',
          shadowOpacity: 0.35,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 8,
        }}
      >
        <Ionicons name={icon} size={size * 0.44} color={c.onGreen} />
      </LinearGradient>
    </View>
  );
}

function Typing() {
  const { c } = useTheme();
  const dots = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    const loops = dots.map((d, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 160),
          Animated.timing(d, { toValue: 1, duration: 320, useNativeDriver: true }),
          Animated.timing(d, { toValue: 0, duration: 320, useNativeDriver: true }),
          Animated.delay(320 - i * 160),
        ])
      )
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, []);
  return (
    <View style={{ flexDirection: 'row', gap: 6, padding: 6 }}>
      {dots.map((d, i) => (
        <Animated.View
          key={i}
          style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.muted, opacity: d.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }), transform: [{ translateY: d.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }}
        />
      ))}
    </View>
  );
}

function Sheet({ visible, onClose, screen }) {
  const { c, speak, setSpeak } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [msgs, setMsgs] = useState([{ id: 'hi', role: 'bot', text: 'Olá! Eu sou a Cajú. Posso explicar como usar o aplicativo. O que você quer fazer?' }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!visible) Speech.stop();
  }, [visible]);

  const send = async (raw) => {
    const t = (raw ?? text).trim();
    if (!t || busy) return;
    setText('');
    setBusy(true);
    setMsgs((m) => [...m, { id: `u${Date.now()}`, role: 'me', text: t }]);
    try {
      const r = await api('/ai/assist', { method: 'POST', body: { message: t, screen }, timeout: 45000 });
      setMsgs((m) => [...m, { id: `b${Date.now()}`, role: 'bot', text: r.reply }]);
      if (speak) Speech.speak(r.reply, { language: 'pt-BR', rate: 0.9 });
    } catch (e) {
      setMsgs((m) => [...m, { id: `e${Date.now()}`, role: 'bot', text: e.message, error: true }]);
    } finally {
      setBusy(false);
    }
  };

  const dictate = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    inputRef.current?.focus();
    toast('Toque no microfone do teclado e fale.');
  };

  const readLast = () => {
    const last = [...msgs].reverse().find((m) => m.role === 'bot');
    if (last) Speech.speak(last.text, { language: 'pt-BR', rate: 0.9 });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Fechar assistente" />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View
            style={{
              height: 620,
              maxHeight: '100%',
              backgroundColor: c.bg,
              borderTopLeftRadius: 34,
              borderTopRightRadius: 34,
              paddingBottom: Math.max(insets.bottom, 12),
              overflow: 'hidden',
            }}
          >
            <View style={{ alignItems: 'center', paddingTop: 10 }}>
              <View style={{ width: 48, height: 5, borderRadius: 3, backgroundColor: c.line }} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 14 }}>
              <Orb size={48} pulse={false} />
              <View style={{ flex: 1 }}>
                <Txt v="heading">Cajú</Txt>
                <Txt v="small" color={c.muted}>
                  Sua ajudante no aplicativo
                </Txt>
              </View>
              <Pressable
                onPress={() => {
                  setSpeak(!speak);
                  if (speak) Speech.stop();
                }}
                accessibilityLabel={speak ? 'Desligar voz da Cajú' : 'Ligar voz da Cajú'}
                style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: speak ? c.green : c.surface, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name={speak ? 'volume-high' : 'volume-mute'} size={24} color={speak ? c.onGreen : c.muted} />
              </Pressable>
              <Pressable onPress={onClose} accessibilityLabel="Fechar" style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close" size={26} color={c.text} />
              </Pressable>
            </View>

            <FlatList
              ref={listRef}
              data={msgs}
              keyExtractor={(m) => m.id}
              onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const me = item.role === 'me';
                return (
                  <View style={{ alignItems: me ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
                    {me ? (
                      <LinearGradient colors={[c.btnA, c.btnB]} style={{ maxWidth: '86%', padding: 14, borderRadius: 22, borderBottomRightRadius: 6 }}>
                        <Txt color={c.onGreen}>{item.text}</Txt>
                      </LinearGradient>
                    ) : (
                      <View style={{ maxWidth: '90%', padding: 14, borderRadius: 22, borderBottomLeftRadius: 6, backgroundColor: c.surface, borderWidth: 1, borderColor: item.error ? c.danger : c.line }}>
                        <Txt>{item.text}</Txt>
                      </View>
                    )}
                  </View>
                );
              }}
              ListFooterComponent={
                busy ? (
                  <View style={{ alignItems: 'flex-start' }}>
                    <View style={{ padding: 10, borderRadius: 22, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
                      <Typing />
                    </View>
                  </View>
                ) : null
              }
            />

            {msgs.length <= 2 ? (
              <View style={{ height: 52 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, alignItems: 'center' }}>
                  {SUGGESTIONS.map((s) => (
                    <PressableScale key={s} onPress={() => send(s)} style={{ paddingHorizontal: 16, paddingVertical: 11, borderRadius: 999, backgroundColor: c.tint, borderWidth: 1, borderColor: c.line }}>
                      <Txt v="small" color={c.green} style={{ fontFamily: 'DMSans_700Bold', fontSize: 15 }}>
                        {s}
                      </Txt>
                    </PressableScale>
                  ))}
                </ScrollView>
              </View>
            ) : (
              <View style={{ paddingHorizontal: 20, paddingBottom: 6, flexDirection: 'row' }}>
                <Pressable onPress={readLast} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 }}>
                  <Ionicons name="play-circle-outline" size={22} color={c.green} />
                  <Txt v="small" color={c.green} style={{ fontFamily: 'DMSans_700Bold' }}>
                    Ouvir a última resposta
                  </Txt>
                </Pressable>
              </View>
            )}

            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 16, paddingTop: 6 }}>
              <Pressable
                onPress={dictate}
                accessibilityLabel="Falar com a Cajú"
                style={{ width: 56, height: 56, borderRadius: 20, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.line }}
              >
                <Ionicons name="mic" size={28} color={c.green} />
              </Pressable>
              <View style={{ flex: 1, backgroundColor: c.surface, borderRadius: 20, borderWidth: 2, borderColor: c.line, paddingHorizontal: 14 }}>
                <TextInput
                  ref={inputRef}
                  value={text}
                  onChangeText={setText}
                  placeholder="Escreva sua pergunta"
                  placeholderTextColor={c.muted}
                  multiline
                  maxLength={500}
                  onSubmitEditing={() => send()}
                  style={{ minHeight: 52, maxHeight: 110, fontFamily: 'DMSans_500Medium', fontSize: 18, color: c.text, paddingVertical: 12 }}
                />
              </View>
              <PressableScale onPress={() => send()} disabled={busy || !text.trim()} accessibilityLabel="Enviar" style={{ width: 56, height: 56, borderRadius: 20, overflow: 'hidden', opacity: busy || !text.trim() ? 0.45 : 1 }}>
                <LinearGradient colors={[c.btnA, c.btnB]} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="arrow-up" size={28} color={c.onGreen} />
                </LinearGradient>
              </PressableScale>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export function AssistantProvider({ children }) {
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [route, setRoute] = useState(null);

  useEffect(() => {
    const read = () => setRoute(navigationRef.isReady() ? navigationRef.getCurrentRoute()?.name : null);
    read();
    const unsub = navigationRef.addListener('state', read);
    return unsub;
  }, []);

  const open = useCallback(() => setVisible(true), []);
  const value = useMemo(() => ({ open }), [open]);
  const onTab = TABS.includes(route);
  const showFab = route !== 'Chat' && !visible;

  return (
    <Ctx.Provider value={value}>
      {children}
      {showFab ? (
        <View pointerEvents="box-none" style={{ position: 'absolute', right: 18, bottom: onTab ? insets.bottom + 104 : insets.bottom + 24 }}>
          <PressableScale onPress={open} accessibilityLabel="Abrir a Cajú, assistente de ajuda" haptic>
            <Orb size={66} />
          </PressableScale>
        </View>
      ) : null}
      <Sheet visible={visible} onClose={() => setVisible(false)} screen={SCREEN_NAMES[route] || route || 'desconhecida'} />
    </Ctx.Provider>
  );
}
