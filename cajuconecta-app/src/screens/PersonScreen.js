import React from 'react';
import { View } from 'react-native';
import { Avatar, Button, Chip, ErrorBanner, FadeIn, InfoRow, Screen, Skeleton, TopBar } from '../components/ui';
import { api } from '../lib/api';
import { where } from '../lib/format';
import { useFocusLoad } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

export default function PersonScreen({ navigation, route }) {
  const { c } = useTheme();
  const { user } = useAuth();
  const { id } = route.params;
  const r = useFocusLoad(() => api(`/users/${id}`), [id]);
  const p = r.data;
  return (
    <Screen>
      <TopBar back title="Perfil" />
      {r.loading ? <Skeleton h={260} /> : null}
      <ErrorBanner message={r.error} onRetry={r.retry} />
      {p ? (
        <FadeIn>
          <View style={{ alignItems: 'center', marginBottom: 20 }}>
            <Avatar name={p.name} size={104} />
            <Txt v="title" style={{ marginTop: 16, textAlign: 'center' }}>
              {p.name}
            </Txt>
            <Txt color={c.muted}>{p.age ? `${p.age} anos` : ''}</Txt>
          </View>
          {where(p.city, p.neighborhood) ? (
            <InfoRow icon="location">
              <Txt>{where(p.city, p.neighborhood)}</Txt>
            </InfoRow>
          ) : null}
          {p.bio ? (
            <InfoRow icon="chatbox-ellipses">
              <Txt>{p.bio}</Txt>
            </InfoRow>
          ) : null}
          {p.interests?.length ? (
            <View style={{ marginTop: 6, marginBottom: 14 }}>
              <Txt v="heading" style={{ marginBottom: 12 }}>
                Gosta de
              </Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {p.interests.map((i) => (
                  <Chip key={i.id} label={i.name} emoji={i.emoji} />
                ))}
              </View>
            </View>
          ) : null}
          {user.id !== p.id ? (
            <Button title={`Conversar com ${p.name.split(' ')[0]}`} icon="chatbubble-ellipses" onPress={() => navigation.navigate('Chat', { userId: p.id, name: p.name })} />
          ) : null}
        </FadeIn>
      ) : null}
    </Screen>
  );
}
