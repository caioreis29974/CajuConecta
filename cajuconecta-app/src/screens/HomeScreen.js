import React from 'react';
import { ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, FadeIn, PressableScale, Screen, SectionTitle, Skeleton } from '../components/ui';
import { MeetupCard, PersonCard } from '../components/cards';
import { useAssistant } from '../components/Assistant';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { firstName, greeting } from '../lib/format';
import { useFocusLoad } from '../lib/hooks';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';
import { Avatar } from '../components/ui';

const ACTIONS = [
  { key: 'Discover', icon: 'people', label: 'Conhecer pessoas', color: '#2F7D52' },
  { key: 'Services', icon: 'construct', label: 'Serviços', color: '#C9732B' },
  { key: 'Meetups', icon: 'calendar', label: 'Encontros', color: '#3B6EA5' },
  { key: 'Chats', icon: 'chatbubbles', label: 'Conversas', color: '#8A4FA0' },
];

export default function HomeScreen({ navigation }) {
  const { c } = useTheme();
  const { user } = useAuth();
  const { open } = useAssistant();
  const people = useFocusLoad(() => api('/discover/people'), []);
  const meets = useFocusLoad(() => api('/meetups/mine'), []);
  const groups = useFocusLoad(() => api('/groups/mine'), []);
  const refreshing = people.refreshing || meets.refreshing || groups.refreshing;

  return (
    <Screen
      tab
      refreshing={refreshing}
      onRefresh={() => {
        people.reload();
        meets.reload();
        groups.reload();
      }}
    >
      <FadeIn y={-10} style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 10, paddingBottom: 18 }}>
        <View style={{ flex: 1 }}>
          <Txt v="small" color={c.muted}>
            {greeting()},
          </Txt>
          <Txt v="display" numberOfLines={1}>
            {firstName(user.name)}
          </Txt>
        </View>
        <PressableScale onPress={() => navigation.navigate('Profile')} accessibilityLabel="Abrir meu perfil">
          <Avatar name={user.name} size={54} />
        </PressableScale>
      </FadeIn>

      <FadeIn delay={100}>
        <LinearGradient colors={[c.hero, '#1E3A2D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 30, padding: 24, overflow: 'hidden', marginBottom: 18 }}>
          <View style={{ position: 'absolute', right: -50, top: -60, width: 190, height: 190, borderRadius: 95, backgroundColor: '#2F7D52', opacity: 0.85 }} />
          <View style={{ position: 'absolute', left: -40, bottom: -70, width: 140, height: 140, borderRadius: 70, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' }} />
          <Txt v="label" color="#8AE0A8">
            O QUE VAMOS FAZER HOJE?
          </Txt>
          <Txt v="title" color="#F1F5F2" style={{ marginTop: 8, marginBottom: 18, maxWidth: '85%' }}>
            Pergunte qualquer coisa à Cajú
          </Txt>
          <Button title="Falar com a Cajú" icon="sparkles" variant="secondary" onPress={open} />
        </LinearGradient>
      </FadeIn>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 10 }}>
        {ACTIONS.map((a, i) => (
          <FadeIn key={a.key} delay={180 + i * 70} style={{ width: '48%', flexGrow: 1 }}>
            <PressableScale
              onPress={() => navigation.navigate(a.key)}
              style={{ backgroundColor: c.surface, borderRadius: 24, borderWidth: 1, borderColor: c.line, padding: 16, minHeight: 112, justifyContent: 'space-between' }}
            >
              <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={a.icon} size={26} color="#fff" />
              </View>
              <Txt v="bodyBold" style={{ marginTop: 12 }}>
                {a.label}
              </Txt>
            </PressableScale>
          </FadeIn>
        ))}
      </View>

      <SectionTitle action="Ver todos" onAction={() => navigation.navigate('Discover')}>
        Pessoas para conhecer
      </SectionTitle>
      {people.loading ? (
        <Skeleton h={120} />
      ) : people.data?.length ? (
        people.data.slice(0, 3).map((p) => <PersonCard key={p.user.id} item={p} onPress={() => navigation.navigate('Person', { id: p.user.id })} />)
      ) : (
        <Card>
          <Txt color={c.muted}>Ainda não encontramos pessoas por perto. Escolha seus interesses no perfil e convide amigos.</Txt>
        </Card>
      )}

      <SectionTitle action="Ver todos" onAction={() => navigation.navigate('Meetups')}>
        Seus próximos encontros
      </SectionTitle>
      {meets.loading ? (
        <Skeleton h={110} />
      ) : meets.data?.length ? (
        meets.data.slice(0, 3).map((m) => <MeetupCard key={m.id} item={m} onPress={() => navigation.navigate('MeetupDetail', { id: m.id })} />)
      ) : (
        <Card>
          <Txt color={c.muted} style={{ marginBottom: 12 }}>
            Você ainda não confirmou presença em nenhum encontro.
          </Txt>
          <Button small title="Ver encontros" icon="calendar-outline" variant="secondary" onPress={() => navigation.navigate('Meetups')} />
        </Card>
      )}

      <SectionTitle action="Criar grupo" onAction={() => navigation.navigate('GroupForm')}>
        Seus grupos
      </SectionTitle>
      {groups.loading ? (
        <Skeleton h={80} />
      ) : groups.data?.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {groups.data.map((g) => (
            <PressableScale key={g.id} onPress={() => navigation.navigate('GroupDetail', { id: g.id })} style={{ width: 200, backgroundColor: c.surface, borderRadius: 24, borderWidth: 1, borderColor: c.line, padding: 16 }}>
              <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                <Ionicons name="people" size={24} color={c.green} />
              </View>
              <Txt v="bodyBold" numberOfLines={2}>
                {g.name}
              </Txt>
              <Txt v="small" color={c.muted}>
                {g.memberCount} {g.memberCount === 1 ? 'pessoa' : 'pessoas'}
              </Txt>
            </PressableScale>
          ))}
        </ScrollView>
      ) : (
        <Card>
          <Txt color={c.muted} style={{ marginBottom: 12 }}>
            Entre em um grupo ou crie o seu para se encontrar com quem gosta do mesmo que você.
          </Txt>
          <Button small title="Encontrar grupos" icon="search" variant="secondary" onPress={() => navigation.navigate('Discover')} />
        </Card>
      )}
    </Screen>
  );
}
