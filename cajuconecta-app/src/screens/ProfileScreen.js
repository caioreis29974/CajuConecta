import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, Switch, View } from 'react-native';
import { Avatar, Button, Card, Chip, ErrorBanner, Field, Screen, SectionTitle, TopBar } from '../components/ui';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { getPlace } from '../lib/location';
import { useToast } from '../components/Toast';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

const SCALES = [
  { v: 1, label: 'Normal' },
  { v: 1.15, label: 'Grande' },
  { v: 1.3, label: 'Muito grande' },
];

export default function ProfileScreen() {
  const { c, scale, setScale, speak, setSpeak } = useTheme();
  const { user, setUser, logout } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');
  const [city, setCity] = useState(user.city || '');
  const [neighborhood, setNeighborhood] = useState(user.neighborhood || '');
  const [coords, setCoords] = useState({ latitude: user.latitude ?? null, longitude: user.longitude ?? null });
  const [all, setAll] = useState([]);
  const [selected, setSelected] = useState(user.interests.map((i) => i.id));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    api('/interests', { auth: false }).then(setAll).catch(() => {});
  }, []);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const locate = async () => {
    setLocating(true);
    try {
      const p = await getPlace();
      setCoords({ latitude: p.latitude, longitude: p.longitude });
      if (p.city) setCity(p.city);
      if (p.neighborhood) setNeighborhood(p.neighborhood);
      toast('Localização atualizada. Toque em Salvar.');
    } catch (e) {
      setError(e.message);
    } finally {
      setLocating(false);
    }
  };

  const save = async () => {
    if (name.trim().length < 2) {
      setError('Digite seu nome.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api('/users/me', {
        method: 'PUT',
        body: { name: name.trim(), bio: bio.trim() || null, city: city.trim() || null, neighborhood: neighborhood.trim() || null, latitude: coords.latitude, longitude: coords.longitude },
      });
      const updated = await api('/users/me/interests', { method: 'PUT', body: { interestIds: selected } });
      setUser(updated);
      toast('Perfil salvo.');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmLogout = () =>
    Alert.alert('Sair da conta', 'Deseja sair do aplicativo?', [
      { text: 'Não', style: 'cancel' },
      { text: 'Sair', onPress: logout },
    ]);

  const confirmDelete = () =>
    Alert.alert('Excluir minha conta', 'Seus dados pessoais serão apagados e seus anúncios deixarão de aparecer. Isso não pode ser desfeito.', [
      { text: 'Não', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api('/users/me', { method: 'DELETE' });
            await logout();
          } catch (e) {
            setError(e.message);
          }
        },
      },
    ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <TopBar back title="Meu perfil" />
        <View style={{ alignItems: 'center', marginBottom: 22 }}>
          <Avatar name={user.name} size={92} />
          <Txt v="small" color={c.muted} style={{ marginTop: 10 }}>
            {user.email}
          </Txt>
        </View>
        <ErrorBanner message={error} />

        <Card>
          <Txt v="heading" style={{ marginBottom: 14 }}>
            Tamanho da letra
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {SCALES.map((s) => (
              <Chip key={s.v} label={s.label} selected={scale === s.v} onPress={() => setScale(s.v)} />
            ))}
          </View>
          <Pressable onPress={() => setSpeak(!speak)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 }}>
            <Txt style={{ flex: 1 }}>Cajú fala as respostas em voz alta</Txt>
            <Switch value={speak} onValueChange={setSpeak} trackColor={{ true: c.green }} />
          </Pressable>
        </Card>

        <SectionTitle>Meus dados</SectionTitle>
        <Field label="Nome" value={name} onChangeText={setName} autoCapitalize="words" maxLength={120} />
        <Field label="Sobre mim" value={bio} onChangeText={setBio} multiline placeholder="Conte um pouco sobre você" maxLength={500} inputStyle={{ minHeight: 90 }} />
        <Button title="Atualizar minha localização" icon="locate" variant="secondary" loading={locating} onPress={locate} style={{ marginBottom: 16 }} />
        <Field label="Cidade" value={city} onChangeText={setCity} autoCapitalize="words" />
        <Field label="Bairro" value={neighborhood} onChangeText={setNeighborhood} autoCapitalize="words" />

        <SectionTitle>Meus interesses</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 }}>
          {all.map((i) => (
            <Chip key={i.id} label={i.name} emoji={i.emoji} selected={selected.includes(i.id)} onPress={() => toggle(i.id)} />
          ))}
        </View>

        <Button title="Salvar alterações" icon="checkmark-circle" loading={busy} onPress={save} />
        <View style={{ gap: 12, marginTop: 24 }}>
          <Button title="Sair da conta" icon="log-out-outline" variant="secondary" onPress={confirmLogout} />
          <Button title="Excluir minha conta" icon="trash-outline" variant="danger" onPress={confirmDelete} />
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
