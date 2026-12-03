import React from 'react';
import { View } from 'react-native';
import { Avatar, Button, Card, ListState, Screen, TopBar } from '../components/ui';
import { api } from '../lib/api';
import { timeOf } from '../lib/format';
import { useFocusLoad } from '../lib/hooks';
import { useTheme } from '../theme/ThemeContext';
import Txt from '../components/Txt';

export default function ChatsScreen({ navigation }) {
  const { c } = useTheme();
  const r = useFocusLoad(() => api('/chat/conversations'), []);
  return (
    <Screen tab refreshing={r.refreshing} onRefresh={r.reload}>
      <TopBar avatar title="Conversas" subtitle="Suas mensagens" />
      <ListState
        loading={r.loading}
        error={r.error}
        onRetry={r.retry}
        empty={!r.data?.length}
        emptyProps={{
          icon: 'chatbubbles-outline',
          title: 'Nenhuma conversa ainda',
          text: 'Abra o perfil de alguém e toque em Conversar para dizer olá.',
          action: <Button small title="Conhecer pessoas" icon="people" onPress={() => navigation.navigate('Discover')} />,
        }}
      >
        {r.data?.map((cv) => (
          <Card key={cv.user.id} onPress={() => navigation.navigate('Chat', { userId: cv.user.id, name: cv.user.name })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Avatar name={cv.user.name} size={56} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Txt v="heading" numberOfLines={1} style={{ flex: 1 }}>
                    {cv.user.name}
                  </Txt>
                  <Txt v="small" color={c.muted}>
                    {timeOf(cv.lastAt)}
                  </Txt>
                </View>
                <Txt v="small" color={cv.unread ? c.text : c.muted} numberOfLines={1} style={cv.unread ? { fontFamily: 'DMSans_700Bold' } : null}>
                  {cv.lastMine ? 'Você: ' : ''}
                  {cv.lastMessage}
                </Txt>
              </View>
              {cv.unread ? (
                <View style={{ minWidth: 28, height: 28, borderRadius: 14, backgroundColor: c.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
                  <Txt v="small" color={c.onGreen} style={{ fontFamily: 'DMSans_700Bold', fontSize: 14, lineHeight: 18 }}>
                    {cv.unread}
                  </Txt>
                </View>
              ) : null}
            </View>
          </Card>
        ))}
      </ListState>
    </Screen>
  );
}
