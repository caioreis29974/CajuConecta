import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, Chip, ListState, Screen, Segmented, TopBar } from '../components/ui';
import { GroupCard, PersonCard } from '../components/cards';
import { api } from '../lib/api';
import { qs } from '../lib/format';
import { useFocusLoad } from '../lib/hooks';
import { useToast } from '../components/Toast';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

const RADII = [5, 15, 30, 100];

function People({ navigation, interestId, radius }) {
  const r = useFocusLoad(() => api(`/discover/people${qs({ radiusKm: radius, interestId })}`), [interestId, radius]);
  return (
    <ListState
      loading={r.loading}
      error={r.error}
      onRetry={r.retry}
      empty={!r.data?.length}
      emptyProps={{ icon: 'people-outline', title: 'Ninguém por perto ainda', text: 'Tente aumentar a distância ou escolher outro interesse.' }}
    >
      {r.data?.map((p) => (
        <PersonCard key={p.user.id} item={p} onPress={() => navigation.navigate('Person', { id: p.user.id })} />
      ))}
    </ListState>
  );
}

function Groups({ navigation, interestId, radius }) {
  const toast = useToast();
  const [joining, setJoining] = useState(null);
  const r = useFocusLoad(() => api(`/discover/groups${qs({ radiusKm: radius, interestId })}`), [interestId, radius]);
  const join = async (g) => {
    setJoining(g.id);
    try {
      await api(`/groups/${g.id}/join`, { method: 'POST' });
      toast(`Você entrou em ${g.name}.`);
      r.retry();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setJoining(null);
    }
  };
  return (
    <ListState
      loading={r.loading}
      error={r.error}
      onRetry={r.retry}
      empty={!r.data?.length}
      emptyProps={{
        icon: 'people-circle-outline',
        title: 'Nenhum grupo por aqui',
        text: 'Que tal criar o primeiro grupo da sua região?',
        action: <Button small title="Criar um grupo" icon="add" onPress={() => navigation.navigate('GroupForm')} />,
      }}
    >
      {r.data?.map((g) => (
        <GroupCard key={g.id} item={g} joining={joining === g.id} onPress={() => navigation.navigate('GroupDetail', { id: g.id })} onJoin={() => join(g)} />
      ))}
    </ListState>
  );
}

export default function DiscoverScreen({ navigation }) {
  const { c } = useTheme();
  const [tab, setTab] = useState('people');
  const [interestId, setInterestId] = useState(null);
  const [radius, setRadius] = useState(30);
  const [interests, setInterests] = useState([]);

  useEffect(() => {
    api('/interests', { auth: false }).then(setInterests).catch(() => {});
  }, []);

  return (
    <Screen tab>
      <TopBar avatar title="Descobrir" subtitle="Pessoas e grupos perto de você" />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { key: 'people', label: 'Pessoas' },
          { key: 'groups', label: 'Grupos' },
        ]}
      />
      <Txt v="small" color={c.muted} style={{ marginBottom: 8, marginLeft: 4 }}>
        Interesse
      </Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }}>
        <Chip label="Todos" selected={interestId == null} onPress={() => setInterestId(null)} />
        {interests.map((i) => (
          <Chip key={i.id} label={i.name} emoji={i.emoji} selected={interestId === i.id} onPress={() => setInterestId(interestId === i.id ? null : i.id)} />
        ))}
      </ScrollView>
      <Txt v="small" color={c.muted} style={{ marginTop: 6, marginBottom: 8, marginLeft: 4 }}>
        Distância
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 }}>
        {RADII.map((r) => (
          <Chip key={r} label={`${r} km`} selected={radius === r} onPress={() => setRadius(r)} />
        ))}
      </View>
      {tab === 'groups' ? <Button small variant="secondary" icon="add-circle-outline" title="Criar um grupo" onPress={() => navigation.navigate('GroupForm')} style={{ marginBottom: 14 }} /> : null}
      {tab === 'people' ? (
        <People navigation={navigation} interestId={interestId} radius={radius} />
      ) : (
        <Groups navigation={navigation} interestId={interestId} radius={radius} />
      )}
    </Screen>
  );
}
