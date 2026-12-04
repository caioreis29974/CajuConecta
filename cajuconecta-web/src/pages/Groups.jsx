import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, CirclePlus, Calendar, LogOut, MapPin, Users } from 'lucide-react';
import { Avatar, Badge, Button, Card, Chip, ErrorBanner, Field, InfoRow, LinkButton, PageHead, SectionTitle, Skeleton } from '../components/ui';
import { MeetupCard } from '../components/cards';
import { useToast } from '../components/Feedback';
import { api } from '../lib/api';
import { dist, plural, where } from '../lib/format';
import { useLoad, useTitle } from '../lib/hooks';

export function GroupDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const r = useLoad(() => api(`/groups/${id}`), [id]);
  const g = r.data;
  useTitle(g?.name || 'Grupo');
  const members = useLoad(() => (g?.member ? api(`/groups/${id}/members`) : Promise.resolve([])), [id, g?.member]);
  const meets = useLoad(() => api(`/meetups?groupId=${id}`), [id]);
  const toggle = async () => {
    setBusy(true);
    try { const upd = await api(`/groups/${id}/join`, { method: g.member ? 'DELETE' : 'POST' }); r.setData(upd); toast(upd.member ? `Você entrou em ${upd.name}.` : 'Você saiu do grupo.'); }
    catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <div className="page mid">
      <PageHead back title="Grupo" />
      {r.loading ? <Skeleton h={220} /> : null}
      <ErrorBanner message={r.error} onRetry={r.retry} />
      {g ? (
        <div className="cols two">
          <div>
            <div className="icon-tile lg"><Users aria-hidden /></div>
            <h2 className="detail-title">{g.name}</h2>
            {g.owner ? <Badge label="Você criou este grupo" /> : null}
            {g.description ? <p style={{ fontSize: '1.15rem', margin: '1rem 0', whiteSpace: 'pre-line' }}>{g.description}</p> : null}
            <InfoRow icon={Users}><p>{plural(g.memberCount, 'pessoa', 'pessoas')} no grupo</p></InfoRow>
            {where(g.city, g.neighborhood) ? <InfoRow icon={MapPin}><p>{where(g.city, g.neighborhood)}{dist(g.distanceKm) ? ` · ${dist(g.distanceKm)} de você` : ''}</p></InfoRow> : null}
            {g.interests?.length ? <div className="chips" style={{ margin: '0.6rem 0' }}>{g.interests.map((i) => <Chip key={i.id} small label={i.name} emoji={i.emoji} />)}</div> : null}

            <SectionTitle>Encontros do grupo</SectionTitle>
            {meets.data?.length ? <div className="stack">{meets.data.map((m) => <MeetupCard key={m.id} item={m} />)}</div> : <Card><p className="muted">Nenhum encontro marcado para este grupo.</p></Card>}
          </div>
          <aside className="stack">
            {!g.owner ? <Button variant={g.member ? undefined : 'primary'} icon={g.member ? LogOut : CirclePlus} loading={busy} onClick={toggle}>{g.member ? 'Sair do grupo' : 'Entrar no grupo'}</Button> : null}
            {g.member ? <LinkButton to={`/encontro/novo?grupo=${g.id}`} icon={Calendar}>Marcar um encontro</LinkButton> : null}
            {g.member && members.data?.length ? (
              <>
                <h3 className="heading" style={{ marginTop: '1rem' }}>Participantes</h3>
                {members.data.map((u) => (
                  <Card key={u.id} to={`/pessoa/${u.id}`}>
                    <div className="row"><Avatar name={u.name} size={46} /><div className="grow"><p className="bold clamp1">{u.name}</p><p className="small muted clamp1">{where(u.city, u.neighborhood)}</p></div></div>
                  </Card>
                ))}
              </>
            ) : null}
          </aside>
        </div>
      ) : null}
    </div>
  );
}

export function GroupForm() {
  useTitle('Novo grupo');
  const nav = useNavigate(), toast = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [interests, setInterests] = useState([]);
  const [selected, setSelected] = useState([]);
  const [nameError, setNameError] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/interests', { auth: false }).then(setInterests).catch(() => {}); }, []);
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 15 ? [...s, id] : s));
  const save = async (e) => {
    e.preventDefault();
    if (name.trim().length < 3) return setNameError('Escreva o nome do grupo.');
    setNameError(null); setBusy(true); setError(null);
    try {
      const g = await api('/groups', { method: 'POST', body: { name: name.trim(), description: description.trim() || null, interestIds: selected } });
      toast('Grupo criado.'); nav(`/grupo/${g.id}`, { replace: true });
    } catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <div className="page narrow">
      <PageHead back title="Novo grupo" subtitle="Reúna pessoas que gostam do mesmo" />
      <form onSubmit={save} noValidate>
        <ErrorBanner message={error} />
        <Field label="Nome do grupo" placeholder="Ex.: Dominó da praça" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} error={nameError} />
        <Field label="Sobre o grupo (opcional)" multiline placeholder="Quando e onde o grupo se encontra?" maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} />
        <p className="filter-label" style={{ marginTop: 0 }}>Interesses do grupo</p>
        <div className="chips" style={{ marginBottom: '1.4rem' }}>{interests.map((i) => <Chip key={i.id} label={i.name} emoji={i.emoji} on={selected.includes(i.id)} onClick={() => toggle(i.id)} />)}</div>
        <Button type="submit" variant="primary" icon={CheckCircle2} loading={busy}>Criar grupo</Button>
      </form>
    </div>
  );
}
