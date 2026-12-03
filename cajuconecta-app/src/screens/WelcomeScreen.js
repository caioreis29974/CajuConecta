import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, FadeIn } from '../components/ui';
import Txt from '../components/Txt';

function Blob({ size, color, top, left, right, bottom, delay = 0, range = 24 }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(a, { toValue: 1, duration: 4200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(a, { toValue: 0, duration: 4200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        top,
        left,
        right,
        bottom,
        transform: [
          { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, range] }) },
          { translateX: a.interpolate({ inputRange: [0, 1], outputRange: [0, -range / 2] }) },
          { scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) },
        ],
      }}
    />
  );
}

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#101916' }}>
      <Blob size={360} color="#2F7D52" top={-120} right={-130} />
      <Blob size={220} color="#D98438" bottom={140} left={-110} delay={900} range={30} />
      <Blob size={140} color="#4DA66D" top={260} left={40} delay={1800} range={18} />
      <LinearGradient colors={['rgba(16,25,22,0.0)', 'rgba(16,25,22,0.92)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '60%' }} pointerEvents="none" />
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'space-between' }}>
        <FadeIn delay={100} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: '#2F7D52', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="people" size={24} color="#fff" />
          </View>
          <Txt v="heading" color="#F1F5F2">
            caju<Txt v="heading" color="#68C68D">conecta</Txt>
          </Txt>
        </FadeIn>

        <View>
          <FadeIn delay={250}>
            <Txt v="label" color="#68C68D" style={{ marginBottom: 14 }}>
              SILVER ECONOMY · SERGIPE
            </Txt>
          </FadeIn>
          <FadeIn delay={400}>
            <Txt v="display" color="#F1F5F2" style={{ fontSize: 48, lineHeight: 50, letterSpacing: -2 }}>
              Conexões que <Txt v="display" color="#68C68D" style={{ fontSize: 48, lineHeight: 50, letterSpacing: -2 }}>aproximam.</Txt>
            </Txt>
          </FadeIn>
          <FadeIn delay={560}>
            <Txt color="#AEB9B3" style={{ marginTop: 18, fontSize: 19, lineHeight: 28 }}>
              Encontre pessoas, grupos e serviços perto de você. Simples, no seu ritmo, com a Cajú para ajudar.
            </Txt>
          </FadeIn>
        </View>

        <FadeIn delay={720} style={{ paddingBottom: 18, gap: 12 }}>
          <Button title="Criar minha conta" icon="sparkles" onPress={() => navigation.navigate('Register')} />
          <Button title="Já tenho conta" variant="secondary" onPress={() => navigation.navigate('Login')} />
        </FadeIn>
      </SafeAreaView>
    </View>
  );
}
