import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { Button, Chip, ErrorBanner, Field, Screen, TopBar } from '../components/ui';
import { api } from '../lib/api';
import { useToast } from '../components/Toast';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

export default function GroupFormScreen({ navigation }) {
  const { c } = useTheme();
  const toast = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [interests, setInterests] = useState([]);
  const [selected, setSelected] = useState([]);
  const [nameError, setNameError] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/interests', { auth: false }).then(setInterests).catch(() => {});
  }, []);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 15 ? [...s, id] : s));

  const save = async () => {
    if (name.trim().length < 3) {
      setNameError('Escreva o nome do grupo.');
      return;
    }
    setNameError(null);
    setBusy(true);
    setError(null);
    try {
      const g = await api('/groups', { method: 'POST', body: { name: name.trim(), description: description.trim() || null, interestIds: selected } });
      toast('Grupo criado.');
      navigation.replace('GroupDetail', { id: g.id });
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <TopBar back title="Novo grupo" subtitle="Reúna pessoas que gostam do mesmo" />
        <ErrorBanner message={error} />
        <Field label="Nome do grupo" value={name} onChangeText={setName} placeholder="Ex.: Dominó da praça" maxLength={100} error={nameError} />
        <Field label="Sobre o grupo (opcional)" value={description} onChangeText={setDescription} multiline placeholder="Quando e onde o grupo se encontra?" maxLength={1000} inputStyle={{ minHeight: 90 }} />
        <Txt v="small" color={c.muted} style={{ marginBottom: 8, marginLeft: 4 }}>
          Interesses do grupo
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
          {interests.map((i) => (
            <Chip key={i.id} label={i.name} emoji={i.emoji} selected={selected.includes(i.id)} onPress={() => toggle(i.id)} />
          ))}
        </View>
        <Button title="Criar grupo" icon="checkmark-circle" loading={busy} onPress={save} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
