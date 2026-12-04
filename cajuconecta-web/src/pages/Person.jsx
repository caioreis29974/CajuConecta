import React from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, MessageCircle, Quote } from 'lucide-react';
import { Avatar, Chip, ErrorBanner, InfoRow, LinkButton, PageHead, Skeleton } from '../components/ui';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { where } from '../lib/format';
import { useLoad, useTitle } from '../lib/hooks';

export default function Person() {
  const { id } = useParams();
  const { user } = useAuth();
  const r = useLoad(() => api(`/users/${id}`), [id]);
  const p = r.data;
  useTitle(p?.name || 'Perfil');
  return (
    <div className="page narrow">
      <PageHead back title="Perfil" />
      {r.loading ? <Skeleton h={260} /> : null}
      <ErrorBanner message={r.error} onRetry={r.retry} />
      {p ? (
        <>
          <div className="profile-top"><Avatar name={p.name} size={112} /><h2 className="title">{p.name}</h2><p className="muted">{p.age ? `${p.age} anos` : ''}</p></div>
          {where(p.city, p.neighborhood) ? <InfoRow icon={MapPin}><p>{where(p.city, p.neighborhood)}</p></InfoRow> : null}
          {p.bio ? <InfoRow icon={Quote}><p>{p.bio}</p></InfoRow> : null}
          {p.interests?.length ? <div style={{ margin: '1rem 0 1.4rem' }}><h3 className="heading" style={{ marginBottom: '0.8rem' }}>Gosta de</h3><div className="chips">{p.interests.map((i) => <Chip key={i.id} label={i.name} emoji={i.emoji} />)}</div></div> : null}
          {user.id !== p.id ? <LinkButton variant="primary" icon={MessageCircle} to={`/conversas/${p.id}?nome=${encodeURIComponent(p.name)}`}>Conversar com {p.name.split(' ')[0]}</LinkButton> : null}
        </>
      ) : null}
    </div>
  );
}
