import React, { useState } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Badge, Button, Card, Chip, ErrorBanner, FadeIn, InfoRow, Screen, SectionTitle, Skeleton, TopBar } from '../components/ui';
import { MeetupCard } from '../components/cards';
import { api } from '../lib/api';
import { dist, where } from '../lib/format';
import { useFocusLoad } from '../lib/hooks';
import { useToast } from '../components/Toast';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

export default function GroupDetailScreen({ navigation, route }) {
  const { c } = useTheme();
  const toast = useToast();
  const { id } = route.params;
  const [busy, setBusy] = useState(false);
  const r = useFocusLoad(() => api(`/groups/${id}`), [id]);
  const g = r.data;
  const members = useFocusLoad(() => (g?.member ? api(`/groups/${id}/members`) : Promise.resolve([])), [id, g?.member]);
  const meets = useFocusLoad(() => api(`/meetups?groupId=${id}`), [id]);

  const toggle = async () => {
    setBusy(true);
    try {
      const upd = await api(`/groups/${id}/join`, { method: g.member ? 'DELETE' : 'POST' });
      r.setData(upd);
      toast(upd.member ? `Você entrou em ${upd.name}.` : 'Você saiu do grupo.');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <TopBar back title="Grupo" />
      {r.loading ? <Skeleton h={220} /> : null}
      <ErrorBanner message={r.error} onRetry={r.retry} />
      {g ? (
        <FadeIn>
          <View style={{ width: 72, height: 72, borderRadius: 24, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <Ionicons name="people" size={36} color={c.green} />
          </View>
          <Txt v="title" style={{ marginBottom: 8 }}>
            {g.name}
          </Txt>
          {g.owner ? <Badge label="Você criou este grupo" /> : null}
          {g.description ? <Txt style={{ marginTop: 12, marginBottom: 14 }}>{g.description}</Txt> : null}
          <InfoRow icon="people">
            <Txt>
              {g.memberCount} {g.memberCount === 1 ? 'pessoa' : 'pessoas'} no grupo
            </Txt>
          </InfoRow>
          {where(g.city, g.neighborhood) ? (
            <InfoRow icon="location">
              <Txt>
                {where(g.city, g.neighborhood)}
                {dist(g.distanceKm) ? ` · ${dist(g.distanceKm)} de você` : ''}
              </Txt>
            </InfoRow>
          ) : null}
          {g.interests?.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4, marginBottom: 10 }}>
              {g.interests.map((i) => (
                <Chip key={i.id} small label={i.name} emoji={i.emoji} />
              ))}
            </View>
          ) : null}
          {!g.owner ? (
            <Button
              title={g.member ? 'Sair do grupo' : 'Entrar no grupo'}
              icon={g.member ? 'exit-outline' : 'add-circle'}
              variant={g.member ? 'secondary' : 'primary'}
              loading={busy}
              onPress={toggle}
              style={{ marginTop: 8 }}
            />
          ) : null}

          <SectionTitle>Encontros do grupo</SectionTitle>
          {meets.data?.length ? (
            meets.data.map((m) => <MeetupCard key={m.id} item={m} onPress={() => navigation.navigate('MeetupDetail', { id: m.id })} />)
          ) : (
            <Card>
              <Txt color={c.muted}>Nenhum encontro marcado para este grupo.</Txt>
            </Card>
          )}
          {g.member ? <Button small title="Marcar um encontro" icon="calendar-outline" variant="secondary" onPress={() => navigation.navigate('MeetupForm', { groupId: g.id })} style={{ marginBottom: 8 }} /> : null}

          {g.member && members.data?.length ? (
            <>
              <SectionTitle>Participantes</SectionTitle>
              {members.data.map((u) => (
                <Card key={u.id} onPress={() => navigation.navigate('Person', { id: u.id })} pad={14}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Avatar name={u.name} size={46} />
                    <View style={{ flex: 1 }}>
                      <Txt v="bodyBold" numberOfLines={1}>
                        {u.name}
                      </Txt>
                      <Txt v="small" color={c.muted} numberOfLines={1}>
                        {where(u.city, u.neighborhood)}
                      </Txt>
                    </View>
                  </View>
                </Card>
              ))}
            </>
          ) : null}
        </FadeIn>
      ) : null}
    </Screen>
  );
}
