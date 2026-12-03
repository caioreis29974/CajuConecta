import React, { useEffect, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, View } from 'react-native';
import { Button, Chip, ErrorBanner, FadeIn, Field, Screen, TopBar } from '../components/ui';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { birthIso, maskDate } from '../lib/format';
import { getPlace } from '../lib/location';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

const TITLES = [
  ['Vamos começar', 'Conte um pouco sobre você'],
  ['Do que você gosta?', 'Escolha quantos quiser'],
  ['Onde você mora?', 'Para mostrar quem está perto'],
];

export default function RegisterScreen({ navigation }) {
  const { c } = useTheme();
  const { register } = useAuth();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: '', email: '', birth: '', password: '', city: 'Aracaju', neighborhood: '', latitude: null, longitude: null });
  const [interests, setInterests] = useState([]);
  const [selected, setSelected] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const progress = useRef(new Animated.Value(1 / 3)).current;

  useEffect(() => {
    Animated.spring(progress, { toValue: (step + 1) / 3, useNativeDriver: false, speed: 14 }).start();
  }, [step]);

  useEffect(() => {
    api('/interests', { auth: false }).then(setInterests).catch((e) => setError(e.message));
  }, []);

  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));

  const validate0 = () => {
    const e = {};
    if (f.name.trim().length < 2) e.name = 'Digite seu nome.';
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Digite um e-mail válido.';
    if (!birthIso(f.birth)) e.birth = 'Use o formato dia/mês/ano. Exemplo: 15/03/1962';
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,72}$/.test(f.password)) e.password = 'Mínimo de 8 caracteres, com letras e números.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    setError(null);
    if (step === 0 && !validate0()) return;
    setStep((s) => s + 1);
  };

  const locate = async () => {
    setLocating(true);
    setError(null);
    try {
      const p = await getPlace();
      setF((s) => ({ ...s, latitude: p.latitude, longitude: p.longitude, city: p.city || s.city, neighborhood: p.neighborhood || s.neighborhood }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLocating(false);
    }
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await register({
        name: f.name.trim(),
        email: f.email.trim(),
        password: f.password,
        birthDate: birthIso(f.birth),
        city: f.city.trim() || null,
        neighborhood: f.neighborhood.trim() || null,
        latitude: f.latitude,
        longitude: f.longitude,
        interestIds: selected,
      });
    } catch (e) {
      setError(e.message);
      if (e.fields) {
        setErrors({ name: e.fields.name, email: e.fields.email, birth: e.fields.birthDate, password: e.fields.password });
        setStep(0);
      } else if (e.status === 409 || e.status === 422) {
        setStep(0);
      }
      setBusy(false);
    }
  };

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <TopBar
          back
          title={TITLES[step][0]}
          subtitle={`Passo ${step + 1} de 3 · ${TITLES[step][1]}`}
        />
        <View style={{ height: 8, borderRadius: 4, backgroundColor: c.surface2, marginBottom: 22, overflow: 'hidden' }}>
          <Animated.View style={{ height: 8, borderRadius: 4, backgroundColor: c.green, width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
        </View>
        <ErrorBanner message={error} />

        {step === 0 ? (
          <FadeIn key="s0">
            <Field label="Seu nome" value={f.name} onChangeText={set('name')} placeholder="Como você se chama?" autoCapitalize="words" error={errors.name} />
            <Field label="Seu e-mail" value={f.email} onChangeText={set('email')} placeholder="nome@email.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
            <Field label="Data de nascimento" value={f.birth} onChangeText={(t) => set('birth')(maskDate(t))} placeholder="DD/MM/AAAA" keyboardType="number-pad" maxLength={10} error={errors.birth} />
            <Field label="Crie uma senha" value={f.password} onChangeText={set('password')} secure autoCapitalize="none" placeholder="Letras e números" hint="Mínimo de 8 caracteres, com letras e números." error={errors.password} />
          </FadeIn>
        ) : null}

        {step === 1 ? (
          <FadeIn key="s1">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {interests.map((i) => (
                <Chip key={i.id} label={i.name} emoji={i.emoji} selected={selected.includes(i.id)} onPress={() => toggle(i.id)} />
              ))}
            </View>
            <Txt v="small" color={c.muted} style={{ marginTop: 6 }}>
              {selected.length === 0 ? 'Você pode pular e escolher depois.' : `${selected.length} escolhido${selected.length > 1 ? 's' : ''}`}
            </Txt>
          </FadeIn>
        ) : null}

        {step === 2 ? (
          <FadeIn key="s2">
            <Button title={f.latitude ? 'Localização salva' : 'Usar minha localização'} icon="locate" variant="secondary" loading={locating} onPress={locate} style={{ marginBottom: 18 }} />
            <Field label="Cidade" value={f.city} onChangeText={set('city')} placeholder="Aracaju" autoCapitalize="words" />
            <Field label="Bairro" value={f.neighborhood} onChangeText={set('neighborhood')} placeholder="Seu bairro" autoCapitalize="words" hint="Sua localização exata nunca aparece para outras pessoas." />
          </FadeIn>
        ) : null}

        <View style={{ marginTop: 14, gap: 12 }}>
          {step < 2 ? (
            <Button title={step === 1 && selected.length === 0 ? 'Pular' : 'Continuar'} icon="arrow-forward" onPress={next} />
          ) : (
            <Button title="Criar minha conta" icon="checkmark-circle" loading={busy} onPress={submit} />
          )}
          {step > 0 ? <Button title="Voltar" variant="ghost" onPress={() => setStep((s) => s - 1)} /> : null}
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
