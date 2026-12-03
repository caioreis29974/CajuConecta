import React, { useEffect, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Chip, ListState, Screen, Segmented, TopBar } from '../components/ui';
import { ServiceCard } from '../components/cards';
import { api } from '../lib/api';
import { qs } from '../lib/format';
import { useFocusLoad } from '../lib/hooks';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

const RADII = [5, 15, 30, 100];

export default function ServicesScreen({ navigation, route }) {
  const { c, scale } = useTheme();
  const [mode, setMode] = useState(route.params?.mode || 'all');
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [radius, setRadius] = useState(30);
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [cats, setCats] = useState([]);

  useEffect(() => {
    api('/services/categories').then(setCats).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 400);
    return () => clearTimeout(t);
  }, [text]);

  const r = useFocusLoad(
    () => (mode === 'mine' ? api('/services/mine') : api(`/services${qs({ q, category, type, radiusKm: radius })}`)),
    [mode, q, category, type, radius]
  );

  return (
    <Screen tab refreshing={r.refreshing} onRefresh={r.reload}>
      <TopBar avatar title="Serviços" subtitle="O que as pessoas sabem fazer" />
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { key: 'all', label: 'Buscar' },
          { key: 'mine', label: 'Meus anúncios' },
        ]}
      />
      <Button title="Novo anúncio" icon="add-circle" onPress={() => navigation.navigate('ServiceForm')} style={{ marginBottom: 16 }} />

      {mode === 'all' ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: 18, borderWidth: 2, borderColor: c.line, paddingHorizontal: 14, marginBottom: 14 }}>
            <Ionicons name="search" size={24} color={c.muted} />
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Buscar: eletricista, bolo, aula..."
              placeholderTextColor={c.muted}
              returnKeyType="search"
              style={{ flex: 1, minHeight: 54, paddingHorizontal: 10, fontFamily: 'DMSans_500Medium', fontSize: 18 * scale, color: c.text }}
            />
          </View>
          <Segmented
            value={type}
            onChange={setType}
            options={[
              { key: '', label: 'Todos' },
              { key: 'OFFER', label: 'Oferecem' },
              { key: 'REQUEST', label: 'Procuram' },
            ]}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }}>
            <Chip label="Todas" selected={!category} onPress={() => setCategory('')} />
            {cats.map((k) => (
              <Chip key={k} label={k} selected={category === k} onPress={() => setCategory(category === k ? '' : k)} />
            ))}
          </ScrollView>
          <Txt v="small" color={c.muted} style={{ marginTop: 6, marginBottom: 8, marginLeft: 4 }}>
            Distância
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 }}>
            {RADII.map((k) => (
              <Chip key={k} label={`${k} km`} selected={radius === k} onPress={() => setRadius(k)} />
            ))}
          </View>
        </>
      ) : null}

      <ListState
        loading={r.loading}
        error={r.error}
        onRetry={r.retry}
        empty={!r.data?.length}
        emptyProps={{
          icon: 'construct-outline',
          title: mode === 'mine' ? 'Você ainda não publicou nada' : 'Nenhum anúncio encontrado',
          text: mode === 'mine' ? 'Conte o que você sabe fazer. Pode ser conserto, receita, aula ou companhia.' : 'Tente outra palavra, outra categoria ou uma distância maior.',
        }}
      >
        {r.data?.map((s) => (
          <ServiceCard key={s.id} item={s} onPress={() => navigation.navigate('ServiceDetail', { id: s.id })} />
        ))}
      </ListState>
    </Screen>
  );
}
