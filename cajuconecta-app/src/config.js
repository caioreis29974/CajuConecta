import Constants from 'expo-constants';

const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost || '';
const host = hostUri.split(':')[0];

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || (host ? `http://${host}:8080/api` : 'http://localhost:8080/api');
