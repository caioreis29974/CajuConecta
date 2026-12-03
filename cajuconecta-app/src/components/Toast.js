import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import Txt from './Txt';

const Ctx = createContext(() => {});

export function ToastProvider({ children }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [msg, setMsg] = useState(null);
  const a = useRef(new Animated.Value(0)).current;
  const timer = useRef();

  const show = useCallback((m, type = 'ok') => {
    clearTimeout(timer.current);
    setMsg({ m, type });
    Animated.spring(a, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 8 }).start();
    timer.current = setTimeout(() => {
      Animated.timing(a, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setMsg(null));
    }, 3000);
  }, []);

  return (
    <Ctx.Provider value={show}>
      {children}
      {msg ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: insets.top + 8,
            left: 16,
            right: 16,
            opacity: a,
            transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }) }],
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              backgroundColor: c.hero,
              padding: 16,
              borderRadius: 20,
              shadowColor: '#000',
              shadowOpacity: 0.25,
              shadowRadius: 20,
              shadowOffset: { width: 0, height: 10 },
              elevation: 8,
            }}
          >
            <Ionicons name={msg.type === 'error' ? 'alert-circle' : 'checkmark-circle'} size={26} color={msg.type === 'error' ? '#FF8A80' : '#68C68D'} />
            <Txt v="small" color="#F1F5F2" style={{ flex: 1, fontSize: 16 }}>
              {msg.m}
            </Txt>
          </View>
        </Animated.View>
      ) : null}
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
