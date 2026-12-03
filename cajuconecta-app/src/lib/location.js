import * as Location from 'expo-location';

export async function getPlace() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Sem permissão de localização. Você pode preencher cidade e bairro à mão.');
  }
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  let city = '';
  let neighborhood = '';
  try {
    const [p] = await Location.reverseGeocodeAsync(pos.coords);
    city = p?.city || p?.subregion || '';
    neighborhood = p?.district || '';
  } catch {}
  return { latitude: pos.coords.latitude, longitude: pos.coords.longitude, city, neighborhood };
}
