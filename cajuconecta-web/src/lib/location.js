export function getPlace() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Este aparelho não informa a localização. Preencha cidade e bairro à mão.'));
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let city = '', neighborhood = '';
        try {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 6000);
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&accept-language=pt-BR&lat=${latitude}&lon=${longitude}`, { signal: ctrl.signal });
          clearTimeout(t);
          const a = (await r.json()).address || {};
          city = a.city || a.town || a.municipality || a.village || '';
          neighborhood = a.suburb || a.neighbourhood || a.quarter || a.city_district || '';
        } catch {}
        resolve({ latitude, longitude, city, neighborhood });
      },
      () => reject(new Error('Sem permissão de localização. Você pode preencher cidade e bairro à mão.')),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 }
    );
  });
}
