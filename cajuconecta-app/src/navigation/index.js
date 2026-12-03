import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../lib/auth';
import { AssistantProvider } from '../components/Assistant';
import { navigationRef } from './ref';
import TabBar from './TabBar';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import DiscoverScreen from '../screens/DiscoverScreen';
import ServicesScreen from '../screens/ServicesScreen';
import MeetupsScreen from '../screens/MeetupsScreen';
import ChatsScreen from '../screens/ChatsScreen';
import ChatScreen from '../screens/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PersonScreen from '../screens/PersonScreen';
import GroupDetailScreen from '../screens/GroupDetailScreen';
import GroupFormScreen from '../screens/GroupFormScreen';
import ServiceDetailScreen from '../screens/ServiceDetailScreen';
import ServiceFormScreen from '../screens/ServiceFormScreen';
import MeetupDetailScreen from '../screens/MeetupDetailScreen';
import MeetupFormScreen from '../screens/MeetupFormScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function Tabs() {
  return (
    <Tab.Navigator tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Services" component={ServicesScreen} />
      <Tab.Screen name="Meetups" component={MeetupsScreen} />
      <Tab.Screen name="Chats" component={ChatsScreen} />
    </Tab.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Tabs" component={Tabs} options={{ animation: 'fade' }} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Person" component={PersonScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="GroupDetail" component={GroupDetailScreen} />
      <Stack.Screen name="GroupForm" component={GroupFormScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="ServiceDetail" component={ServiceDetailScreen} />
      <Stack.Screen name="ServiceForm" component={ServiceFormScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="MeetupDetail" component={MeetupDetailScreen} />
      <Stack.Screen name="MeetupForm" component={MeetupFormScreen} options={{ animation: 'slide_from_bottom' }} />
    </Stack.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

export default function Root() {
  const { c, dark } = useTheme();
  const { user, ready } = useAuth();
  const base = dark ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: c.bg, card: c.bg, text: c.text, primary: c.green, border: c.line } };

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={c.green} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} theme={theme}>
      {user ? (
        <AssistantProvider>
          <MainStack />
        </AssistantProvider>
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}
