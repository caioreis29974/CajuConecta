import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { Avatar, Badge, Button, Card, Chip, ErrorBanner, FadeIn, InfoRow, Screen, Skeleton, TopBar } from '../components/ui';
import { api } from '../lib/api';
import { dist, where } from '../lib/format';
import { useFocusLoad } from '../lib/hooks';
import { useToast } from '../components/Toast';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

export default function ServiceDetailScreen({ navigation, route }) {
  const { c } = useTheme();
  const toast = useToast();
  const { id } = route.params;
  const r = useFocusLoad(() => api(`/services/${id}`), [id]);
  const [busy, setBusy] = useState(false);
  const s = r.data;

  const remove = () =>
    Alert.alert('Remover anúncio', 'Tem certeza que quer remover este anúncio?', [
      { text: 'Não', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            await api(`/services/${id}`, { method: 'DELETE' });
            toast('Anúncio removido.');
            navigation.goBack();
          } catch (e) {
            toast(e.message, 'error');
            setBusy(false);
          }
        },
      },
    ]);

  return (
    <Screen>
      <TopBar back title="Anúncio" />
      {r.loading ? <Skeleton h={260} /> : null}
      <ErrorBanner message={r.error} onRetry={r.retry} />
      {s ? (
        <FadeIn>
          <Badge label={s.type === 'OFFER' ? 'Oferece' : 'Procura ajuda'} tone={s.type === 'OFFER' ? 'green' : 'orange'} />
          <Txt v="title" style={{ marginTop: 10, marginBottom: 14 }}>
            {s.title}
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
            <Chip small label={s.category} />
          </View>
          <Txt style={{ marginBottom: 18 }}>{s.description}</Txt>
          {where(s.city, s.neighborhood) ? <InfoRow icon="location">
            <Txt>{where(s.city, s.neighborhood)}{dist(s.distanceKm) ? ` · ${dist(s.distanceKm)} de você` : ''}</Txt>
          </InfoRow> : null}
          <Card onPress={() => navigation.navigate('Person', { id: s.author.id })} style={{ marginTop: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Avatar name={s.author.name} size={56} />
              <View style={{ flex: 1 }}>
                <Txt v="small" color={c.muted}>
                  {s.mine ? 'Publicado por você' : 'Publicado por'}
                </Txt>
                <Txt v="heading">{s.author.name}</Txt>
              </View>
            </View>
          </Card>
          {s.mine ? (
            <View style={{ gap: 12, marginTop: 8 }}>
              <Button title="Editar anúncio" icon="create-outline" variant="secondary" onPress={() => navigation.navigate('ServiceForm', { service: s })} />
              <Button title="Remover anúncio" icon="trash-outline" variant="danger" loading={busy} onPress={remove} />
            </View>
          ) : (
            <Button title={`Conversar com ${s.author.name.split(' ')[0]}`} icon="chatbubble-ellipses" onPress={() => navigation.navigate('Chat', { userId: s.author.id, name: s.author.name })} style={{ marginTop: 8 }} />
          )}
        </FadeIn>
      ) : null}
    </Screen>
  );
}
