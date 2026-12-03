import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { dayNum, dist, monAbr, timeOf, where } from '../lib/format';
import { Avatar, Badge, Button, Card, Chip } from './ui';
import Txt from './Txt';

export function PersonCard({ item, onPress }) {
  const { c } = useTheme();
  const u = item.user;
  const d = dist(item.distanceKm);
  return (
    <Card onPress={onPress}>
      <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <Avatar name={u.name} size={60} />
        <View style={{ flex: 1 }}>
          <Txt v="heading" numberOfLines={1}>
            {u.name}
          </Txt>
          <Txt v="small" color={c.muted} numberOfLines={1}>
            {[u.age ? `${u.age} anos` : null, where(u.city, u.neighborhood)].filter(Boolean).join(' · ')}
          </Txt>
          {d ? (
            <Txt v="small" color={c.green} style={{ fontFamily: 'DMSans_700Bold' }}>
              {d} de você
            </Txt>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={22} color={c.muted} />
      </View>
      {item.sharedInterests?.length ? (
        <View style={{ marginTop: 14 }}>
          <Txt v="small" color={c.muted} style={{ marginBottom: 8 }}>
            Gostam das mesmas coisas
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {item.sharedInterests.slice(0, 4).map((i) => (
              <Chip key={i.id} small label={i.name} emoji={i.emoji} />
            ))}
          </View>
        </View>
      ) : null}
    </Card>
  );
}

export function GroupCard({ item, onPress, onJoin, joining }) {
  const { c } = useTheme();
  const d = dist(item.distanceKm);
  return (
    <Card onPress={onPress}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 60, height: 60, borderRadius: 20, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="people" size={30} color={c.green} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt v="heading" numberOfLines={2}>
            {item.name}
          </Txt>
          <Txt v="small" color={c.muted} numberOfLines={1}>
            {[`${item.memberCount} ${item.memberCount === 1 ? 'pessoa' : 'pessoas'}`, where(item.city, item.neighborhood), d].filter(Boolean).join(' · ')}
          </Txt>
        </View>
      </View>
      {item.description ? (
        <Txt color={c.muted} numberOfLines={2} style={{ marginTop: 12 }}>
          {item.description}
        </Txt>
      ) : null}
      {item.interests?.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 }}>
          {item.interests.slice(0, 4).map((i) => (
            <Chip key={i.id} small label={i.name} emoji={i.emoji} />
          ))}
        </View>
      ) : null}
      {onJoin ? (
        <View style={{ marginTop: 6 }}>
          {item.member ? (
            <Badge label="Você participa" />
          ) : (
            <Button small title="Entrar no grupo" icon="add-circle-outline" loading={joining} onPress={onJoin} />
          )}
        </View>
      ) : null}
    </Card>
  );
}

export function ServiceCard({ item, onPress }) {
  const { c } = useTheme();
  const offer = item.type === 'OFFER';
  const d = dist(item.distanceKm);
  return (
    <Card onPress={onPress}>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10, alignItems: 'center' }}>
        <Badge label={offer ? 'Oferece' : 'Procura ajuda'} tone={offer ? 'green' : 'orange'} />
        <Txt v="small" color={c.muted} numberOfLines={1} style={{ flex: 1 }}>
          {item.category}
        </Txt>
      </View>
      <Txt v="heading" numberOfLines={2}>
        {item.title}
      </Txt>
      <Txt color={c.muted} numberOfLines={2} style={{ marginTop: 6 }}>
        {item.description}
      </Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}>
        <Avatar name={item.author.name} size={34} />
        <Txt v="small" style={{ flex: 1 }} numberOfLines={1}>
          {item.mine ? 'Você' : item.author.name}
          {d ? ` · ${d}` : ''}
        </Txt>
        <Ionicons name="chevron-forward" size={20} color={c.muted} />
      </View>
    </Card>
  );
}

export function MeetupCard({ item, onPress, onToggle, toggling }) {
  const { c } = useTheme();
  const full = item.maxParticipants != null && item.attendeeCount >= item.maxParticipants && !item.confirmed;
  return (
    <Card onPress={onPress}>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        <View style={{ width: 64, borderRadius: 20, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 }}>
          <Txt v="small" color={c.green} style={{ fontFamily: 'DMSans_700Bold', fontSize: 13, lineHeight: 16 }}>
            {monAbr(item.startsAt)}
          </Txt>
          <Txt v="title" color={c.green} style={{ fontSize: 28, lineHeight: 32 }}>
            {dayNum(item.startsAt)}
          </Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt v="heading" numberOfLines={2}>
            {item.title}
          </Txt>
          <Txt v="small" color={c.muted} numberOfLines={1}>
            {timeOf(item.startsAt)} · {item.locationName}
          </Txt>
          <Txt v="small" color={c.muted}>
            {item.attendeeCount} {item.attendeeCount === 1 ? 'confirmado' : 'confirmados'}
            {item.groupName ? ` · ${item.groupName}` : ''}
          </Txt>
        </View>
      </View>
      {onToggle ? (
        <View style={{ marginTop: 14 }}>
          {full ? (
            <Badge label="Vagas esgotadas" tone="orange" />
          ) : (
            <Button
              small
              variant={item.confirmed ? 'secondary' : 'primary'}
              icon={item.confirmed ? 'checkmark-circle' : 'hand-right-outline'}
              title={item.confirmed ? 'Presença confirmada' : 'Confirmar presença'}
              loading={toggling}
              onPress={onToggle}
            />
          )}
        </View>
      ) : null}
    </Card>
  );
}
