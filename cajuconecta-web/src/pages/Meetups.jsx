import React, { useState } from 'react';
import { Calendar, CirclePlus } from 'lucide-react';
import { LinkButton, ListState, PageHead, Segmented } from '../components/ui';
import { MeetupCard } from '../components/cards';
import { useAuth } from '../lib/auth';
import { useToast } from '../components/Feedback';
import { api } from '../lib/api';
import { useLoad, useTitle } from '../lib/hooks';

export default function Meetups() {
  useTitle('Encontros');
  const { user } = useAuth();
  const toast = useToast();
  const [mode, setMode] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const r = useLoad(() => api(mode === 'mine' ? '/meetups/mine' : '/meetups'), [mode]);
  const toggle = async (m) => {
    setBusyId(m.id);
    try { await api(`/meetups/${m.id}/attendance`, { method: m.confirmed ? 'DELETE' : 'POST' }); toast(m.confirmed ? 'Presença cancelada.' : 'Presença confirmada. Bom encontro!'); r.reload(); }
    catch (e) { toast(e.message, 'error'); } finally { setBusyId(null); }
  };
  return (
    <div className="page">
      <PageHead user={user} title="Encontros" subtitle="Atividades para participar" right={<LinkButton small auto to="/encontro/novo" icon={CirclePlus}>Novo encontro</LinkButton>} />
      <Segmented value={mode} onChange={setMode} options={[{ key: 'all', label: 'Próximos' }, { key: 'mine', label: 'Confirmados' }]} />
      <ListState loading={r.loading} error={r.error} onRetry={r.retry} empty={!r.data?.length}
        emptyProps={{ icon: Calendar, title: mode === 'mine' ? 'Nenhuma presença confirmada' : 'Nenhum encontro marcado', text: mode === 'mine' ? 'Confirme presença em um encontro para ele aparecer aqui.' : 'Seja o primeiro a marcar um encontro.' }}>
        {r.data?.map((m) => <MeetupCard key={m.id} item={m} toggling={busyId === m.id} onToggle={() => toggle(m)} />)}
      </ListState>
    </div>
  );
}
