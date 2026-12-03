import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { Badge, Button, ErrorBanner, FadeIn, InfoRow, Screen, Skeleton, TopBar } from '../components/ui';
import { api } from '../lib/api';
import { fmtWhen } from '../lib/format';
import { useFocusLoad } from '../lib/hooks';
import { useToast } from '../components/Toast';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

export default function MeetupDetailScreen({ navigation, route }) {
  const { c } = useTheme();
  const toast = useToast();
  const { id } = route.params;
  const r = useFocusLoad(() => api(`/meetups/${id}`), [id]);
  const [busy, setBusy] = useState(false);
  const m = r.data;

  const toggle = async () => {
    setBusy(true);
    try {
      const upd = await api(`/meetups/${id}/attendance`, { method: m.confirmed ? 'DELETE' : 'POST' });
      r.setData(upd);
      toast(upd.confirmed ? 'Presença confirmada. Bom encontro!' : 'Presença cancelada.');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const cancel = () =>
    Alert.alert('Cancelar encontro', 'Tem certeza? As pessoas confirmadas deixarão de ver este encontro.', [
      { text: 'Não', style: 'cancel' },
      {
        text: 'Cancelar encontro',
        style: 'destructive',
        onPress: async () => {
          try {
            await api(`/meetups/${id}`, { method: 'DELETE' });
            toast('Encontro cancelado.');
            navigation.goBack();
          } catch (e) {
            toast(e.message, 'error');
          }
        },
      },
    ]);

  const full = m && m.maxParticipants != null && m.attendeeCount >= m.maxParticipants && !m.confirmed;

  return (
    <Screen>
      <TopBar back title="Encontro" />
      {r.loading ? <Skeleton h={280} /> : null}
      <ErrorBanner message={r.error} onRetry={r.retry} />
      {m ? (
        <FadeIn>
          {m.cancelled ? <Badge label="Cancelado" tone="danger" /> : null}
          <Txt v="title" style={{ marginBottom: 6 }}>
            {m.title}
          </Txt>
          {m.groupName ? (
            <Txt color={c.green} style={{ fontFamily: 'DMSans_700Bold', marginBottom: 10 }}>
              {m.groupName}
            </Txt>
          ) : null}
          {m.description ? <Txt style={{ marginBottom: 18 }}>{m.description}</Txt> : null}
          <InfoRow icon="time">
            <Txt v="bodyBold">{fmtWhen(m.startsAt)}</Txt>
          </InfoRow>
          <InfoRow icon="location">
            <Txt>
              {m.locationName}
              {m.city ? `, ${m.city}` : ''}
            </Txt>
          </InfoRow>
          <InfoRow icon="people">
            <Txt>
              {m.attendeeCount} {m.attendeeCount === 1 ? 'pessoa confirmada' : 'pessoas confirmadas'}
              {m.maxParticipants ? ` de ${m.maxParticipants} vagas` : ''}
            </Txt>
          </InfoRow>
          <InfoRow icon="person">
            <Txt>Organizado por {m.mine ? 'você' : m.creatorName}</Txt>
          </InfoRow>
          <View style={{ gap: 12, marginTop: 12 }}>
            {!m.cancelled ? (
              full ? (
                <Badge label="Vagas esgotadas" tone="orange" />
              ) : (
                <Button
                  title={m.confirmed ? 'Cancelar minha presença' : 'Confirmar presença'}
                  icon={m.confirmed ? 'close-circle-outline' : 'checkmark-circle'}
                  variant={m.confirmed ? 'secondary' : 'primary'}
                  loading={busy}
                  onPress={toggle}
                />
              )
            ) : null}
            {!m.mine ? <Button title={`Falar com ${m.creatorName.split(' ')[0]}`} icon="chatbubble-ellipses-outline" variant="secondary" onPress={() => navigation.navigate('Chat', { userId: m.creatorId, name: m.creatorName })} /> : null}
            {m.mine && !m.cancelled ? <Button title="Cancelar este encontro" icon="trash-outline" variant="danger" onPress={cancel} /> : null}
          </View>
        </FadeIn>
      ) : null}
    </Screen>
  );
}
