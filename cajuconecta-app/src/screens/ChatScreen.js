import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, ErrorBanner, PressableScale, TopBar } from '../components/ui';
import { api } from '../lib/api';
import { timeOf } from '../lib/format';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

export default function ChatScreen({ route }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { userId, name } = route.params;
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  const load = useCallback(async () => {
    try {
      setMsgs(await api(`/chat/${userId}/messages`));
      setError(null);
    } catch (e) {
      setError(e.message);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      load();
      const t = setInterval(load, 4000);
      return () => clearInterval(t);
    }, [load])
  );

  const send = async () => {
    const t = text.trim();
    if (!t || sending) return;
    setSending(true);
    setText('');
    try {
      const m = await api(`/chat/${userId}/messages`, { method: 'POST', body: { content: t } });
      setMsgs((l) => [...l, m]);
      setError(null);
    } catch (e) {
      setText(t);
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaView edges={['top']} style={{ paddingHorizontal: 20 }}>
        <TopBar back title={name} subtitle="Conversa" right={<Avatar name={name} size={46} />} />
      </SafeAreaView>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={{ paddingHorizontal: 20 }}>
          <ErrorBanner message={error} />
        </View>
        <FlatList
          ref={listRef}
          data={msgs}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12, flexGrow: 1, justifyContent: msgs.length ? 'flex-end' : 'center' }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', padding: 24 }}>
              <Ionicons name="hand-left-outline" size={44} color={c.green} />
              <Txt v="heading" style={{ marginTop: 12, textAlign: 'center' }}>
                Diga olá para {name.split(' ')[0]}
              </Txt>
            </View>
          }
          renderItem={({ item }) => (
            <View style={{ alignItems: item.mine ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
              {item.mine ? (
                <LinearGradient colors={[c.btnA, c.btnB]} style={{ maxWidth: '84%', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 22, borderBottomRightRadius: 6 }}>
                  <Txt color={c.onGreen}>{item.content}</Txt>
                  <Txt v="small" color={c.onGreen} style={{ fontSize: 12, opacity: 0.75, alignSelf: 'flex-end' }}>
                    {timeOf(item.createdAt)}
                  </Txt>
                </LinearGradient>
              ) : (
                <View style={{ maxWidth: '84%', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 22, borderBottomLeftRadius: 6, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
                  <Txt>{item.content}</Txt>
                  <Txt v="small" color={c.muted} style={{ fontSize: 12, alignSelf: 'flex-end' }}>
                    {timeOf(item.createdAt)}
                  </Txt>
                </View>
              )}
            </View>
          )}
        />
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 12) }}>
          <View style={{ flex: 1, backgroundColor: c.surface, borderRadius: 22, borderWidth: 2, borderColor: c.line, paddingHorizontal: 16 }}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Escreva uma mensagem"
              placeholderTextColor={c.muted}
              multiline
              maxLength={1000}
              style={{ minHeight: 54, maxHeight: 120, fontFamily: 'DMSans_500Medium', fontSize: 18, color: c.text, paddingVertical: 13 }}
            />
          </View>
          <PressableScale onPress={send} disabled={!text.trim() || sending} accessibilityLabel="Enviar mensagem" style={{ width: 56, height: 56, borderRadius: 22, overflow: 'hidden', opacity: !text.trim() || sending ? 0.45 : 1 }}>
            <LinearGradient colors={[c.btnA, c.btnB]} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="arrow-up" size={28} color={c.onGreen} />
            </LinearGradient>
          </PressableScale>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
