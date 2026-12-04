import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { MapPin, MessageCircle, Pencil, Trash2 } from 'lucide-react';
import { Avatar, Badge, Button, Card, Chip, ErrorBanner, InfoRow, LinkButton, PageHead, Skeleton } from '../components/ui';
import { useConfirm, useToast } from '../components/Feedback';
import { api } from '../lib/api';
import { dist, where } from '../lib/format';
import { useLoad, useTitle } from '../lib/hooks';

export default function ServiceDetail() {
  const { id } = useParams();
  const nav = useNavigate(), toast = useToast(), confirm = useConfirm();
  const r = useLoad(() => api(`/services/${id}`), [id]);
  const [busy, setBusy] = useState(false);
  const s = r.data;
  useTitle(s?.title || 'Anúncio');
  const remove = async () => {
    if (!(await confirm({ title: 'Remover anúncio', text: 'Tem certeza que quer remover este anúncio?', confirm: 'Remover', danger: true }))) return;
    setBusy(true);
    try { await api(`/services/${id}`, { method: 'DELETE' }); toast('Anúncio removido.'); nav('/servicos', { replace: true }); } catch (e) { toast(e.message, 'error'); setBusy(false); }
  };
  return (
    <div className="page mid">
      <PageHead back title="Anúncio" />
      {r.loading ? <Skeleton h={260} /> : null}
      <ErrorBanner message={r.error} onRetry={r.retry} />
      {s ? (
        <div className="cols two">
          <div>
            <Badge label={s.type === 'OFFER' ? 'Oferece' : 'Procura ajuda'} tone={s.type === 'OFFER' ? undefined : 'orange'} />
            <h2 className="detail-title">{s.title}</h2>
            <div className="chips" style={{ marginBottom: '1rem' }}><Chip small label={s.category} /></div>
            <p style={{ fontSize: '1.15rem', whiteSpace: 'pre-line', marginBottom: '1.2rem' }}>{s.description}</p>
            {where(s.city, s.neighborhood) ? <InfoRow icon={MapPin}><p>{where(s.city, s.neighborhood)}{dist(s.distanceKm) ? ` · ${dist(s.distanceKm)} de você` : ''}</p></InfoRow> : null}
          </div>
          <aside className="sticky stack">
            <Card to={`/pessoa/${s.author.id}`}>
              <div className="row"><Avatar name={s.author.name} size={58} /><div className="grow"><p className="small muted">{s.mine ? 'Publicado por você' : 'Publicado por'}</p><h3 className="heading">{s.author.name}</h3></div></div>
            </Card>
            {s.mine ? (
              <>
                <LinkButton to={`/servico/${id}/editar`} icon={Pencil}>Editar anúncio</LinkButton>
                <Button variant="danger" icon={Trash2} loading={busy} onClick={remove}>Remover anúncio</Button>
              </>
            ) : <LinkButton to={`/conversas/${s.author.id}?nome=${encodeURIComponent(s.author.name)}`} variant="primary" icon={MessageCircle}>Conversar com {s.author.name.split(' ')[0]}</LinkButton>}
          </aside>
        </div>
      ) : null}
    </div>
  );
}
