import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { Button, Chip, ErrorBanner, Field, Screen, Segmented, TopBar } from '../components/ui';
import { api } from '../lib/api';
import { useToast } from '../components/Toast';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

export default function ServiceFormScreen({ navigation, route }) {
  const { c } = useTheme();
  const toast = useToast();
  const editing = route.params?.service;
  const [type, setType] = useState(editing?.type || 'OFFER');
  const [title, setTitle] = useState(editing?.title || '');
  const [description, setDescription] = useState(editing?.description || '');
  const [category, setCategory] = useState(editing?.category || '');
  const [cats, setCats] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [improving, setImproving] = useState(false);

  useEffect(() => {
    api('/services/categories').then(setCats).catch(() => {});
  }, []);

  const improve = async () => {
    if (title.trim().length < 3 || description.trim().length < 10) {
      setError('Escreva o título e um pouco sobre o serviço para a Cajú ajudar.');
      return;
    }
    setImproving(true);
    setError(null);
    try {
      const r = await api('/ai/improve-description', { method: 'POST', body: { title: title.trim(), text: description.trim(), type }, timeout: 45000 });
      setDescription(r.reply);
      toast('A Cajú reescreveu o texto. Confira e ajuste se quiser.');
    } catch (e) {
      setError(e.message);
    } finally {
      setImproving(false);
    }
  };

  const save = async () => {
    const e = {};
    if (title.trim().length < 3) e.title = 'Escreva um título.';
    if (!category) e.category = 'Escolha uma categoria.';
    if (description.trim().length < 10) e.description = 'Conte um pouco mais (mínimo de 10 letras).';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setError(null);
    try {
      const body = { type, title: title.trim(), description: description.trim(), category };
      if (editing) await api(`/services/${editing.id}`, { method: 'PUT', body });
      else await api('/services', { method: 'POST', body });
      toast(editing ? 'Anúncio atualizado.' : 'Anúncio publicado.');
      navigation.goBack();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <TopBar back title={editing ? 'Editar anúncio' : 'Novo anúncio'} subtitle="Conte o que você sabe fazer ou precisa" />
        <ErrorBanner message={error} />
        <Segmented
          value={type}
          onChange={setType}
          options={[
            { key: 'OFFER', label: 'Quero oferecer' },
            { key: 'REQUEST', label: 'Preciso de ajuda' },
          ]}
        />
        <Field label="Título" value={title} onChangeText={setTitle} placeholder="Ex.: Conserto de tomadas e chuveiros" maxLength={120} error={errors.title} />
        <Txt v="small" color={c.muted} style={{ marginBottom: 8, marginLeft: 4 }}>
          Categoria
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: errors.category ? 4 : 12 }}>
          {cats.map((k) => (
            <Chip key={k} label={k} selected={category === k} onPress={() => setCategory(k)} />
          ))}
        </View>
        {errors.category ? (
          <Txt v="small" color={c.danger} style={{ marginBottom: 12, marginLeft: 4 }}>
            {errors.category}
          </Txt>
        ) : null}
        <Field label="Descrição" value={description} onChangeText={setDescription} multiline placeholder="Conte o que você faz, onde e quando está disponível." maxLength={2000} error={errors.description} />
        <Button title="Melhorar com a Cajú" icon="sparkles" variant="secondary" loading={improving} onPress={improve} style={{ marginBottom: 14 }} />
        <Button title={editing ? 'Salvar alterações' : 'Publicar anúncio'} icon="checkmark-circle" loading={busy} onPress={save} />
        <Txt v="small" color={c.muted} style={{ marginTop: 12, textAlign: 'center' }}>
          Valores e pagamentos são combinados direto com a outra pessoa. O aplicativo não faz pagamentos.
        </Txt>
      </Screen>
    </KeyboardAvoidingView>
  );
}
