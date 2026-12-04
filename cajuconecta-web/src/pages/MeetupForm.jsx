import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Button, Chip, ErrorBanner, Field, PageHead } from '../components/ui';
import { useToast } from '../components/Feedback';
import { api } from '../lib/api';
import { maskDate, maskTime, meetupInstant } from '../lib/format';
import { useTitle } from '../lib/hooks';

export default function MeetupForm() {
  useTitle('Novo encontro');
  const nav = useNavigate(), toast = useToast();
  const [sp] = useSearchParams();
  const [f, setF] = useState({ title: '', description: '', place: '', date: '', time: '', max: '' });
  const [groupId, setGroupId] = useState(sp.get('grupo') ? Number(sp.get('grupo')) || sp.get('grupo') : null);
  const [groups, setGroups] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/groups/mine').then(setGroups).catch(() => {}); }, []);
  const set = (k, fn = (v) => v) => (e) => setF((s) => ({ ...s, [k]: fn(e.target.value) }));

  const save = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (f.title.trim().length < 3) e.title = 'Escreva o nome do encontro.';
    if (!f.place.trim()) e.place = 'Diga onde vai ser.';
    const iso = meetupInstant(f.date, f.time);
    if (!iso) e.when = 'Preencha a data (DD/MM/AAAA) e a hora (HH:MM).';
    else if (new Date(iso) <= new Date()) e.when = 'Escolha uma data e hora no futuro.';
    const n = f.max ? parseInt(f.max, 10) : null;
    if (f.max && (!n || n < 2)) e.max = 'Use um número a partir de 2.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true); setError(null);
    try {
      await api('/meetups', { method: 'POST', body: { title: f.title.trim(), description: f.description.trim() || null, locationName: f.place.trim(), startsAt: iso, groupId: groupId || null, maxParticipants: n } });
      toast('Encontro criado. Você já está confirmado.');
      nav('/encontros', { replace: true });
    } catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <div className="page narrow">
      <PageHead back title="Novo encontro" subtitle="Marque um momento para conviver" />
      <form onSubmit={save} noValidate>
        <ErrorBanner message={error} />
        <Field label="Nome do encontro" placeholder="Ex.: Tarde de dominó" maxLength={120} value={f.title} onChange={set('title')} error={errors.title} />
        <Field label="Onde vai ser?" placeholder="Ex.: Praça da igreja, Atalaia" maxLength={160} value={f.place} onChange={set('place')} error={errors.place} />
        <div className="two-fields">
          <Field label="Data" inputMode="numeric" placeholder="DD/MM/AAAA" maxLength={10} value={f.date} onChange={set('date', maskDate)} error={errors.when ? ' ' : null} />
          <Field label="Hora" inputMode="numeric" placeholder="HH:MM" maxLength={5} value={f.time} onChange={set('time', maskTime)} error={errors.when ? ' ' : null} />
        </div>
        {errors.when ? <p className="small" style={{ color: 'var(--danger)', fontWeight: 600, margin: '-0.7rem 0 1rem 0.3rem' }}>{errors.when}</p> : null}
        <Field label="Número de vagas (opcional)" inputMode="numeric" placeholder="Sem limite" maxLength={3} value={f.max} onChange={set('max', (v) => v.replace(/\D/g, ''))} error={errors.max} />
        <Field label="Detalhes (opcional)" multiline placeholder="O que levar, como chegar..." maxLength={1000} value={f.description} onChange={set('description')} />
        {groups.length ? (
          <>
            <p className="filter-label" style={{ marginTop: 0 }}>Para qual grupo?</p>
            <div className="chips" style={{ marginBottom: '1.2rem' }}>
              <Chip label="Aberto a todos" on={!groupId} onClick={() => setGroupId(null)} />
              {groups.map((g) => <Chip key={g.id} label={g.name} on={String(groupId) === String(g.id)} onClick={() => setGroupId(g.id)} />)}
            </div>
          </>
        ) : null}
        <Button type="submit" variant="primary" icon={CheckCircle2} loading={busy}>Criar encontro</Button>
      </form>
    </div>
  );
}
