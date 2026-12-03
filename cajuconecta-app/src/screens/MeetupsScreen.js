import React, { useState } from 'react';
import { Button, ListState, Screen, Segmented, TopBar } from '../components/ui';
import { MeetupCard } from '../components/cards';
import { api } from '../lib/api';
import { useFocusLoad } from '../lib/hooks';
import { useToast } from '../components/Toast';

export default function MeetupsScreen({ navigation }) {
  const toast = useToast();
  const [mode, setMode] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const r = useFocusLoad(() => api(mode === 'mine' ? '/meetups/mine' : '/meetups'), [mode]);

  const toggle = async (m) => {
    setBusyId(m.id);
    try {
      await api(`/meetups/${m.id}/attendance`, { method: m.confirmed ? 'DELETE' : 'POST' });
      toast(m.confirmed ? 'Presença cancelada.' : 'Presença confirmada. Bom encontro!');
      r.retry();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Screen tab refreshing={r.refreshing} onRefresh={r.reload}>
      <TopBar avatar title="Encontros" subtitle="Atividades para participar" />
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { key: 'all', label: 'Próximos' },
          { key: 'mine', label: 'Confirmados' },
        ]}
      />
      <Button title="Novo encontro" icon="add-circle" onPress={() => navigation.navigate('MeetupForm')} style={{ marginBottom: 16 }} />
      <ListState
        loading={r.loading}
        error={r.error}
        onRetry={r.retry}
        empty={!r.data?.length}
        emptyProps={{
          icon: 'calendar-outline',
          title: mode === 'mine' ? 'Nenhuma presença confirmada' : 'Nenhum encontro marcado',
          text: mode === 'mine' ? 'Confirme presença em um encontro para ele aparecer aqui.' : 'Seja o primeiro a marcar um encontro.',
        }}
      >
        {r.data?.map((m) => (
          <MeetupCard key={m.id} item={m} toggling={busyId === m.id} onPress={() => navigation.navigate('MeetupDetail', { id: m.id })} onToggle={() => toggle(m)} />
        ))}
      </ListState>
    </Screen>
  );
}
