import React from 'react';
import { Link } from 'react-router-dom';
import { CirclePlus, ChevronRight, CheckCircle2, Hand, Users } from 'lucide-react';
import { Avatar, Badge, Button, Card, Chip } from './ui';
import { dayNum, dist, monAbr, plural, timeOf, where } from '../lib/format';

export function PersonCard({ item }) {
  const u = item.user, d = dist(item.distanceKm);
  return (
    <Card to={`/pessoa/${u.id}`} className="person">
      <div className="row">
        <Avatar name={u.name} size={60} />
        <div className="grow">
          <h3 className="heading clamp1">{u.name}</h3>
          <p className="small muted clamp1">{[u.age ? `${u.age} anos` : null, where(u.city, u.neighborhood)].filter(Boolean).join(' · ')}</p>
          {d ? <p className="small green bold">{d} de você</p> : null}
        </div>
        <ChevronRight className="muted" aria-hidden style={{ width: 22 }} />
      </div>
      {item.sharedInterests?.length ? (
        <div className="shared">
          <p className="small muted">Gostam das mesmas coisas</p>
          <div className="chips">{item.sharedInterests.slice(0, 4).map((i) => <Chip key={i.id} small label={i.name} emoji={i.emoji} />)}</div>
        </div>
      ) : null}
    </Card>
  );
}

export function GroupCard({ item, onJoin, joining }) {
  const d = dist(item.distanceKm);
  return (
    <Card className="rel lift" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="row">
        <div className="icon-tile"><Users aria-hidden /></div>
        <div className="grow">
          <h3 className="heading clamp2"><Link to={`/grupo/${item.id}`} className="stretch">{item.name}</Link></h3>
          <p className="small muted clamp1">{[plural(item.memberCount, 'pessoa', 'pessoas'), where(item.city, item.neighborhood), d].filter(Boolean).join(' · ')}</p>
        </div>
      </div>
      {item.description ? <p className="muted clamp2" style={{ marginTop: '0.8rem' }}>{item.description}</p> : null}
      {item.interests?.length ? <div className="chips" style={{ marginTop: '0.8rem' }}>{item.interests.slice(0, 4).map((i) => <Chip key={i.id} small label={i.name} emoji={i.emoji} />)}</div> : null}
      <div style={{ marginTop: 'auto', paddingTop: '0.4rem' }}>
        {item.member ? <div style={{ marginTop: '1rem' }}><Badge label="Você participa" /></div> : <Button small icon={CirclePlus} loading={joining} onClick={onJoin}>Entrar no grupo</Button>}
      </div>
    </Card>
  );
}

export function ServiceCard({ item }) {
  const offer = item.type === 'OFFER', d = dist(item.distanceKm);
  return (
    <Card to={`/servico/${item.id}`}>
      <div className="row" style={{ marginBottom: '0.7rem' }}>
        <Badge label={offer ? 'Oferece' : 'Procura ajuda'} tone={offer ? undefined : 'orange'} />
        <span className="small muted clamp1 grow">{item.category}</span>
      </div>
      <h3 className="heading clamp2">{item.title}</h3>
      <p className="muted clamp2" style={{ marginTop: '0.4rem' }}>{item.description}</p>
      <div className="row" style={{ marginTop: '1rem' }}>
        <Avatar name={item.author.name} size={36} />
        <span className="small grow clamp1">{item.mine ? 'Você' : item.author.name}{d ? ` · ${d}` : ''}</span>
        <ChevronRight className="muted" aria-hidden style={{ width: 20 }} />
      </div>
    </Card>
  );
}

export function MeetupCard({ item, onToggle, toggling }) {
  const full = item.maxParticipants != null && item.attendeeCount >= item.maxParticipants && !item.confirmed;
  return (
    <Card className="rel lift">
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div className="date-tile"><small>{monAbr(item.startsAt)}</small><b>{dayNum(item.startsAt)}</b></div>
        <div className="grow">
          <h3 className="heading clamp2"><Link to={`/encontro/${item.id}`} className="stretch">{item.title}</Link></h3>
          <p className="small muted clamp1">{timeOf(item.startsAt)} · {item.locationName}</p>
          <p className="small muted">{plural(item.attendeeCount, 'confirmado', 'confirmados')}{item.groupName ? ` · ${item.groupName}` : ''}</p>
        </div>
      </div>
      {onToggle ? (
        <div>
          {full ? <div style={{ marginTop: '1rem' }}><Badge tone="orange" label="Vagas esgotadas" /></div> : (
            <Button small variant={item.confirmed ? undefined : 'primary'} icon={item.confirmed ? CheckCircle2 : Hand} loading={toggling} onClick={onToggle}>
              {item.confirmed ? 'Presença confirmada' : 'Confirmar presença'}
            </Button>
          )}
        </div>
      ) : null}
    </Card>
  );
}
