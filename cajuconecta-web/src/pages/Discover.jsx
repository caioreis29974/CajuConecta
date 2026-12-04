import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CirclePlus, Users } from 'lucide-react';
import { Chip, LinkButton, ListState, PageHead, Segmented, Button } from '../components/ui';
import { GroupCard, PersonCard } from '../components/cards';
import { useAuth } from '../lib/auth';
import { useToast } from '../components/Feedback';
import { api } from '../lib/api';
import { qs } from '../lib/format';
import { useLoad, useTitle } from '../lib/hooks';

const RADII = [5, 15, 30, 100];

function People({ interestId, radius }) {
  const r = useLoad(() => api(`/discover/people${qs({ radiusKm: radius, interestId })}`), [interestId, radius]);
  return (
    <ListState loading={r.loading} error={r.error} onRetry={r.retry} empty={!r.data?.length} emptyProps={{ icon: Users, title: 'Ninguém por perto ainda', text: 'Tente aumentar a distância ou escolher outro interesse.' }}>
      {r.data?.map((p) => <PersonCard key={p.user.id} item={p} />)}
    </ListState>
  );
}

function Groups({ interestId, radius }) {
  const toast = useToast();
  const [joining, setJoining] = useState(null);
  const r = useLoad(() => api(`/discover/groups${qs({ radiusKm: radius, interestId })}`), [interestId, radius]);
  const join = async (g) => {
    setJoining(g.id);
    try { await api(`/groups/${g.id}/join`, { method: 'POST' }); toast(`Você entrou em ${g.name}.`); r.retry(); }
    catch (e) { toast(e.message, 'error'); } finally { setJoining(null); }
  };
  return (
    <ListState loading={r.loading} error={r.error} onRetry={r.retry} empty={!r.data?.length}
      emptyProps={{ icon: Users, title: 'Nenhum grupo por aqui', text: 'Que tal criar o primeiro grupo da sua região?', action: <LinkButton small auto to="/grupo/novo" icon={CirclePlus}>Criar um grupo</LinkButton> }}>
      {r.data?.map((g) => <GroupCard key={g.id} item={g} joining={joining === g.id} onJoin={() => join(g)} />)}
    </ListState>
  );
}

export default function Discover() {
  useTitle('Descobrir');
  const { user } = useAuth();
  const [tab, setTab] = useState('people');
  const [interestId, setInterestId] = useState(null);
  const [radius, setRadius] = useState(30);
  const [interests, setInterests] = useState([]);
  useEffect(() => { api('/interests', { auth: false }).then(setInterests).catch(() => {}); }, []);
  return (
    <div className="page">
      <PageHead user={user} title="Descobrir" subtitle="Pessoas e grupos perto de você" right={tab === 'groups' ? <LinkButton small auto to="/grupo/novo" icon={CirclePlus}>Criar grupo</LinkButton> : null} />
      <Segmented value={tab} onChange={setTab} options={[{ key: 'people', label: 'Pessoas' }, { key: 'groups', label: 'Grupos' }]} />
      <p className="filter-label">Interesse</p>
      <div className="chips scroll">
        <Chip label="Todos" on={interestId == null} onClick={() => setInterestId(null)} />
        {interests.map((i) => <Chip key={i.id} label={i.name} emoji={i.emoji} on={interestId === i.id} onClick={() => setInterestId(interestId === i.id ? null : i.id)} />)}
      </div>
      <p className="filter-label">Distância</p>
      <div className="chips" style={{ marginBottom: '1.4rem' }}>{RADII.map((k) => <Chip key={k} label={`${k} km`} on={radius === k} onClick={() => setRadius(k)} />)}</div>
      {tab === 'people' ? <People interestId={interestId} radius={radius} /> : <Groups interestId={interestId} radius={radius} />}
    </div>
  );
}
