import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { Button, Chip, ErrorBanner, Field, Screen, TopBar } from '../components/ui';
import { api } from '../lib/api';
import { maskDate, maskTime, meetupInstant } from '../lib/format';
import { useToast } from '../components/Toast';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

export default function MeetupFormScreen({ navigation, route }) {
  const { c } = useTheme();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [place, setPlace] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [max, setMax] = useState('');
  const [groupId, setGroupId] = useState(route.params?.groupId || null);
  const [groups, setGroups] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/groups/mine').then(setGroups).catch(() => {});
  }, []);

  const save = async () => {
    const e = {};
    if (title.trim().length < 3) e.title = 'Escreva o nome do encontro.';
    if (!place.trim()) e.place = 'Diga onde vai ser.';
    const iso = meetupInstant(date, time);
    if (!iso) e.when = 'Preencha a data (DD/MM/AAAA) e a hora (HH:MM).';
    else if (new Date(iso) <= new Date()) e.when = 'Escolha uma data e hora no futuro.';
    const n = max ? parseInt(max, 10) : null;
    if (max && (!n || n < 2)) e.max = 'Use um número a partir de 2.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setError(null);
    try {
      await api('/meetups', {
        method: 'POST',
        body: {
          title: title.trim(),
          description: description.trim() || null,
          locationName: place.trim(),
          startsAt: iso,
          groupId: groupId || null,
          maxParticipants: n,
        },
      });
      toast('Encontro criado. Você já está confirmado.');
      navigation.goBack();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <TopBar back title="Novo encontro" subtitle="Marque um momento para conviver" />
        <ErrorBanner message={error} />
        <Field label="Nome do encontro" value={title} onChangeText={setTitle} placeholder="Ex.: Tarde de dominó" maxLength={120} error={errors.title} />
        <Field label="Onde vai ser?" value={place} onChangeText={setPlace} placeholder="Ex.: Praça da igreja, Atalaia" maxLength={160} error={errors.place} />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Field style={{ flex: 1.4 }} label="Data" value={date} onChangeText={(t) => setDate(maskDate(t))} placeholder="DD/MM/AAAA" keyboardType="number-pad" maxLength={10} />
          <Field style={{ flex: 1 }} label="Hora" value={time} onChangeText={(t) => setTime(maskTime(t))} placeholder="HH:MM" keyboardType="number-pad" maxLength={5} />
        </View>
        {errors.when ? (
          <Txt v="small" color={c.danger} style={{ marginTop: -8, marginBottom: 14, marginLeft: 4 }}>
            {errors.when}
          </Txt>
        ) : null}
        <Field label="Número de vagas (opcional)" value={max} onChangeText={(t) => setMax(t.replace(/\D/g, ''))} placeholder="Sem limite" keyboardType="number-pad" maxLength={3} error={errors.max} />
        <Field label="Detalhes (opcional)" value={description} onChangeText={setDescription} multiline placeholder="O que levar, como chegar..." maxLength={1000} inputStyle={{ minHeight: 90 }} />
        {groups.length ? (
          <>
            <Txt v="small" color={c.muted} style={{ marginBottom: 8, marginLeft: 4 }}>
              Para qual grupo?
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 }}>
              <Chip label="Aberto a todos" selected={!groupId} onPress={() => setGroupId(null)} />
              {groups.map((g) => (
                <Chip key={g.id} label={g.name} selected={groupId === g.id} onPress={() => setGroupId(g.id)} />
              ))}
            </View>
          </>
        ) : null}
        <Button title="Criar encontro" icon="checkmark-circle" loading={busy} onPress={save} style={{ marginTop: 8 }} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
