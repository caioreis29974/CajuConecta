import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';

const META = {
  Home: { label: 'Início', icon: 'home' },
  Discover: { label: 'Descobrir', icon: 'people' },
  Services: { label: 'Serviços', icon: 'construct' },
  Meetups: { label: 'Encontros', icon: 'calendar' },
  Chats: { label: 'Conversas', icon: 'chatbubbles' },
};

function Item({ name, focused, onPress }) {
  const { c, scale } = useTheme();
  const a = useRef(new Animated.Value(focused ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: focused ? 1 : 0, useNativeDriver: true, speed: 18, bounciness: 10 }).start();
  }, [focused]);
  const m = META[name];
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={m.label} style={{ flex: 1, alignItems: 'center' }}>
      <Animated.View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 8,
          paddingHorizontal: 2,
          borderRadius: 22,
          width: '100%',
          backgroundColor: focused ? c.tint : 'transparent',
          transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }],
        }}
      >
        <Animated.View style={{ transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) }] }}>
          <Ionicons name={focused ? m.icon : `${m.icon}-outline`} size={26} color={focused ? c.green : c.muted} />
        </Animated.View>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ fontFamily: focused ? 'DMSans_700Bold' : 'DMSans_500Medium', fontSize: 12.5 * Math.min(scale, 1.1), color: focused ? c.green : c.muted, marginTop: 2 }}
        >
          {m.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export default function TabBar({ state, navigation }) {
  const { c, dark } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 12, right: 12, bottom: Math.max(insets.bottom, 12) }}>
      <BlurView
        intensity={dark ? 50 : 80}
        tint={dark ? 'dark' : 'light'}
        style={{
          borderRadius: 32,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: c.line,
        }}
      >
        <View style={{ flexDirection: 'row', padding: 8, backgroundColor: c.glass }}>
          {state.routes.map((route, i) => {
            const focused = state.index === i;
            return (
              <Item
                key={route.key}
                name={route.name}
                focused={focused}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  const ev = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                  if (!focused && !ev.defaultPrevented) navigation.navigate(route.name);
                }}
              />
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}
