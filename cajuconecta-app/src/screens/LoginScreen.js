import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { Button, ErrorBanner, FadeIn, Field, Screen, TopBar } from '../components/ui';
import { useAuth } from '../lib/auth';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

export default function LoginScreen({ navigation }) {
  const { c } = useTheme();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError('Preencha o e-mail e a senha.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <TopBar back title="Entrar" subtitle="Que bom ver você de novo" />
        <FadeIn delay={120}>
          <ErrorBanner message={error} />
          <Field label="Seu e-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="nome@email.com" />
          <Field label="Sua senha" value={password} onChangeText={setPassword} secure autoCapitalize="none" placeholder="Digite sua senha" onSubmitEditing={submit} />
          <Button title="Entrar" icon="log-in-outline" loading={busy} onPress={submit} style={{ marginTop: 6 }} />
          <Pressable onPress={() => navigation.replace('Register')} style={{ paddingVertical: 22, alignItems: 'center' }}>
            <Txt color={c.muted}>
              Ainda não tem conta? <Txt v="bodyBold" color={c.green}>Criar agora</Txt>
            </Txt>
          </Pressable>
        </FadeIn>
      </Screen>
    </KeyboardAvoidingView>
  );
}
