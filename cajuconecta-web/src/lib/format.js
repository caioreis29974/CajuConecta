const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const ABR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const two = (n) => String(n).padStart(2, '0');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const maskDate = (t) => {
  const d = t.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};
export const maskTime = (t) => {
  const d = t.replace(/\D/g, '').slice(0, 4);
  return d.length <= 2 ? d : `${d.slice(0, 2)}:${d.slice(2)}`;
};
export function parseDate(s) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || '');
  if (!m) return null;
  const d = +m[1], mo = +m[2], y = +m[3];
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return { d, mo, y };
}
export function birthIso(s) {
  const p = parseDate(s);
  return p ? `${p.y}-${two(p.mo)}-${two(p.d)}` : null;
}
export function meetupInstant(ds, ts) {
  const p = parseDate(ds);
  const m = /^(\d{2}):(\d{2})$/.exec(ts || '');
  if (!p || !m) return null;
  const h = +m[1], mi = +m[2];
  if (h > 23 || mi > 59) return null;
  return new Date(p.y, p.mo - 1, p.d, h, mi).toISOString();
}
export function fmtWhen(iso) {
  const d = new Date(iso);
  return `${cap(DIAS[d.getDay()])}, ${d.getDate()} de ${MESES[d.getMonth()]} às ${two(d.getHours())}:${two(d.getMinutes())}`;
}
export const dayNum = (iso) => two(new Date(iso).getDate());
export const monAbr = (iso) => ABR[new Date(iso).getMonth()];
export const timeOf = (iso) => `${two(new Date(iso).getHours())}:${two(new Date(iso).getMinutes())}`;
export function dist(km) {
  if (km == null) return null;
  if (km < 1) return 'Menos de 1 km';
  return `${String(km).replace('.', ',')} km`;
}
export function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}
export const firstName = (n) => (n || '').trim().split(/\s+/)[0];
export function initials(n) {
  const p = (n || '?').trim().split(/\s+/);
  return ((p[0]?.[0] || '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}
export const where = (city, neighborhood) => [neighborhood, city].filter(Boolean).join(', ');
export function qs(obj) {
  const parts = Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
  return parts.length ? `?${parts.join('&')}` : '';
}
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
