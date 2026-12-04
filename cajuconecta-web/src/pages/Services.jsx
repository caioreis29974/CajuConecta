import React, { useEffect, useState } from 'react';
import { Hammer, CirclePlus, Search } from 'lucide-react';
import { Chip, LinkButton, ListState, PageHead, Segmented } from '../components/ui';
import { ServiceCard } from '../components/cards';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { qs } from '../lib/format';
import { useDebounced, useLoad, useTitle } from '../lib/hooks';

const RADII = [5, 15, 30, 100];

export default function Services() {
  useTitle('Serviços');
  const { user } = useAuth();
  const [mode, setMode] = useState('all');
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [radius, setRadius] = useState(30);
  const [text, setText] = useState('');
  const q = useDebounced(text.trim());
  const [cats, setCats] = useState([]);
  useEffect(() => { api('/services/categories').then(setCats).catch(() => {}); }, []);
  const r = useLoad(() => (mode === 'mine' ? api('/services/mine') : api(`/services${qs({ q, category, type, radiusKm: radius })}`)), [mode, q, category, type, radius]);
  return (
    <div className="page">
      <PageHead user={user} title="Serviços" subtitle="O que as pessoas sabem fazer" right={<LinkButton small auto to="/servico/novo" icon={CirclePlus}>Novo anúncio</LinkButton>} />
      <Segmented value={mode} onChange={setMode} options={[{ key: 'all', label: 'Buscar' }, { key: 'mine', label: 'Meus anúncios' }]} />
      {mode === 'all' ? (
        <>
          <div className="search" style={{ marginBottom: '1rem', maxWidth: '40rem' }}>
            <Search aria-hidden />
            <input className="input" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Buscar: eletricista, bolo, aula..." aria-label="Buscar serviços" />
          </div>
          <Segmented value={type} onChange={setType} options={[{ key: '', label: 'Todos' }, { key: 'OFFER', label: 'Oferecem' }, { key: 'REQUEST', label: 'Procuram' }]} />
          <div className="chips scroll">
            <Chip label="Todas" on={!category} onClick={() => setCategory('')} />
            {cats.map((k) => <Chip key={k} label={k} on={category === k} onClick={() => setCategory(category === k ? '' : k)} />)}
          </div>
          <p className="filter-label">Distância</p>
          <div className="chips" style={{ marginBottom: '1.4rem' }}>{RADII.map((k) => <Chip key={k} label={`${k} km`} on={radius === k} onClick={() => setRadius(k)} />)}</div>
        </>
      ) : <div style={{ height: '0.5rem' }} />}
      <ListState loading={r.loading} error={r.error} onRetry={r.retry} empty={!r.data?.length}
        emptyProps={{ icon: Hammer, title: mode === 'mine' ? 'Você ainda não publicou nada' : 'Nenhum anúncio encontrado', text: mode === 'mine' ? 'Conte o que você sabe fazer. Pode ser conserto, receita, aula ou companhia.' : 'Tente outra palavra, outra categoria ou uma distância maior.' }}>
        {r.data?.map((s) => <ServiceCard key={s.id} item={s} />)}
      </ListState>
    </div>
  );
}
