import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, MessageCircle, Trash2, User, Users, XCircle } from 'lucide-react';
import { Badge, Button, ErrorBanner, InfoRow, LinkButton, PageHead, Skeleton } from '../components/ui';
import { useConfirm, useToast } from '../components/Feedback';
import { api } from '../lib/api';
import { fmtWhen, plural } from '../lib/format';
import { useLoad, useTitle } from '../lib/hooks';

export default function MeetupDetail() {
  const { id } = useParams();
  const nav = useNavigate(), toast = useToast(), confirm = useConfirm();
  const r = useLoad(() => api(`/meetups/${id}`), [id]);
  const [busy, setBusy] = useState(false);
  const m = r.data;
  useTitle(m?.title || 'Encontro');
  const toggle = async () => {
    setBusy(true);
    try { const upd = await api(`/meetups/${id}/attendance`, { method: m.confirmed ? 'DELETE' : 'POST' }); r.setData(upd); toast(upd.confirmed ? 'Presença confirmada. Bom encontro!' : 'Presença cancelada.'); }
    catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };
  const cancel = async () => {
    if (!(await confirm({ title: 'Cancelar encontro', text: 'Tem certeza? As pessoas confirmadas deixarão de ver este encontro.', confirm: 'Cancelar encontro', danger: true }))) return;
    try { await api(`/meetups/${id}`, { method: 'DELETE' }); toast('Encontro cancelado.'); nav('/encontros', { replace: true }); } catch (e) { toast(e.message, 'error'); }
  };
  const full = m && m.maxParticipants != null && m.attendeeCount >= m.maxParticipants && !m.confirmed;
  return (
    <div className="page mid">
      <PageHead back title="Encontro" />
      {r.loading ? <Skeleton h={280} /> : null}
      <ErrorBanner message={r.error} onRetry={r.retry} />
      {m ? (
        <div className="cols two">
          <div>
            {m.cancelled ? <Badge tone="danger" label="Cancelado" /> : null}
            <h2 className="detail-title">{m.title}</h2>
            {m.groupName ? <p className="green bold" style={{ marginBottom: '0.8rem' }}>{m.groupName}</p> : null}
            {m.description ? <p style={{ fontSize: '1.15rem', whiteSpace: 'pre-line', marginBottom: '1.2rem' }}>{m.description}</p> : null}
            <InfoRow icon={Clock}><p className="bold">{fmtWhen(m.startsAt)}</p></InfoRow>
            <InfoRow icon={MapPin}><p>{m.locationName}{m.city ? `, ${m.city}` : ''}</p></InfoRow>
            <InfoRow icon={Users}><p>{m.attendeeCount} {m.attendeeCount === 1 ? 'pessoa confirmada' : 'pessoas confirmadas'}{m.maxParticipants ? ` de ${m.maxParticipants} vagas` : ''}</p></InfoRow>
            <InfoRow icon={User}><p>Organizado por {m.mine ? 'você' : m.creatorName}</p></InfoRow>
          </div>
          <aside className="sticky stack">
            {!m.cancelled ? (full ? <Badge tone="orange" label="Vagas esgotadas" /> : (
              <Button variant={m.confirmed ? undefined : 'primary'} icon={m.confirmed ? XCircle : CheckCircle2} loading={busy} onClick={toggle}>{m.confirmed ? 'Cancelar minha presença' : 'Confirmar presença'}</Button>
            )) : null}
            {!m.mine ? <LinkButton to={`/conversas/${m.creatorId}?nome=${encodeURIComponent(m.creatorName)}`} icon={MessageCircle}>Falar com {m.creatorName.split(' ')[0]}</LinkButton> : null}
            {m.mine && !m.cancelled ? <Button variant="danger" icon={Trash2} onClick={cancel}>Cancelar este encontro</Button> : null}
          </aside>
        </div>
      ) : null}
    </div>
  );
}
