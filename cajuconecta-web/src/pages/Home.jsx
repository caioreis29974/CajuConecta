import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CirclePlus, Hammer, MessageCircle, Search, Sparkles, Users } from 'lucide-react';
import { Avatar, Button, Card, LinkButton, SectionTitle, Skeleton } from '../components/ui';
import { MeetupCard, PersonCard } from '../components/cards';
import { useAssistant } from '../components/Assistant';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { firstName, greeting, plural } from '../lib/format';
import { useLoad, useTitle } from '../lib/hooks';

const ACTIONS = [
  { to: '/descobrir', icon: Users, label: 'Conhecer pessoas', color: '#1D6A45' },
  { to: '/servicos', icon: Hammer, label: 'Serviços', color: '#C9732B' },
  { to: '/encontros', icon: Calendar, label: 'Encontros', color: '#2F5F9E' },
  { to: '/conversas', icon: MessageCircle, label: 'Conversas', color: '#7A3E9D' },
];

export default function Home() {
  useTitle('Início');
  const { user } = useAuth();
  const { open } = useAssistant();
  const people = useLoad(() => api('/discover/people'), []);
  const meets = useLoad(() => api('/meetups/mine'), []);
  const groups = useLoad(() => api('/groups/mine'), []);
  return (
    <div className="page">
      <div className="hello">
        <div className="grow"><small>{greeting()},</small><h1 className="clamp1">{firstName(user.name)}</h1></div>
        <Link to="/perfil" className="me" aria-label="Abrir meu perfil"><Avatar name={user.name} size={56} /></Link>
      </div>

      <div className="home-top">
        <section className="hero-panel">
          <p>O que vamos fazer hoje?</p>
          <h2>Pergunte qualquer coisa à Cajú</h2>
          <Button variant="light" icon={Sparkles} auto onClick={open}>Falar com a Cajú</Button>
        </section>
        <div className="quick">
          {ACTIONS.map((a) => (
            <Link key={a.to} to={a.to}><span className="qi" style={{ background: a.color }}><a.icon aria-hidden /></span>{a.label}</Link>
          ))}
        </div>
      </div>

      <div className="cols two">
        <section>
          <SectionTitle action="Ver todos" to="/descobrir">Pessoas para conhecer</SectionTitle>
          {people.loading ? <Skeleton h={130} /> : people.data?.length ? (
            <div className="stack">{people.data.slice(0, 3).map((p) => <PersonCard key={p.user.id} item={p} />)}</div>
          ) : <Card><p className="muted">Ainda não encontramos pessoas por perto. Escolha seus interesses no perfil e convide amigos.</p></Card>}
        </section>
        <section>
          <SectionTitle action="Ver todos" to="/encontros">Seus próximos encontros</SectionTitle>
          {meets.loading ? <Skeleton h={110} /> : meets.data?.length ? (
            <div className="stack">{meets.data.slice(0, 3).map((m) => <MeetupCard key={m.id} item={m} />)}</div>
          ) : (
            <Card><p className="muted">Você ainda não confirmou presença em nenhum encontro.</p><LinkButton small to="/encontros" icon={Calendar}>Ver encontros</LinkButton></Card>
          )}
        </section>
      </div>

      <SectionTitle action="Criar grupo" to="/grupo/novo">Seus grupos</SectionTitle>
      {groups.loading ? <Skeleton h={90} /> : groups.data?.length ? (
        <div className="hscroll">
          {groups.data.map((g) => (
            <Card key={g.id} to={`/grupo/${g.id}`}>
              <div className="icon-tile" style={{ marginBottom: '0.8rem' }}><Users aria-hidden /></div>
              <h3 className="heading clamp2">{g.name}</h3>
              <p className="small muted">{plural(g.memberCount, 'pessoa', 'pessoas')}</p>
            </Card>
          ))}
        </div>
      ) : (
        <Card><p className="muted">Entre em um grupo ou crie o seu para se encontrar com quem gosta do mesmo que você.</p><LinkButton small to="/descobrir" icon={Search}>Encontrar grupos</LinkButton></Card>
      )}
    </div>
  );
}
