import React, { useEffect, useState } from 'react';
import { CheckCircle2, LocateFixed, LogOut, Trash2 } from 'lucide-react';
import { Avatar, Button, Card, Chip, ErrorBanner, Field, PageHead, SectionTitle } from '../components/ui';
import { useConfirm, useToast } from '../components/Feedback';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { usePrefs, SCALES, THEMES } from '../lib/prefs';
import { getPlace } from '../lib/location';
import { useTitle } from '../lib/hooks';

export default function Profile() {
  useTitle('Meu perfil');
  const { scale, setScale, speak, setSpeak, theme, setTheme } = usePrefs();
  const { user, setUser, logout } = useAuth();
  const toast = useToast(), confirm = useConfirm();
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');
  const [city, setCity] = useState(user.city || '');
  const [neighborhood, setNeighborhood] = useState(user.neighborhood || '');
  const [coords, setCoords] = useState({ latitude: user.latitude ?? null, longitude: user.longitude ?? null });
  const [all, setAll] = useState([]);
  const [selected, setSelected] = useState((user.interests || []).map((i) => i.id));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  useEffect(() => { api('/interests', { auth: false }).then(setAll).catch(() => {}); }, []);
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const locate = async () => {
    setLocating(true);
    try { const p = await getPlace(); setCoords({ latitude: p.latitude, longitude: p.longitude }); if (p.city) setCity(p.city); if (p.neighborhood) setNeighborhood(p.neighborhood); toast('Localização atualizada. Toque em Salvar.'); }
    catch (e) { setError(e.message); } finally { setLocating(false); }
  };
  const save = async (ev) => {
    ev.preventDefault();
    if (name.trim().length < 2) return setError('Digite seu nome.');
    setBusy(true); setError(null);
    try {
      await api('/users/me', { method: 'PUT', body: { name: name.trim(), bio: bio.trim() || null, city: city.trim() || null, neighborhood: neighborhood.trim() || null, latitude: coords.latitude, longitude: coords.longitude } });
      setUser(await api('/users/me/interests', { method: 'PUT', body: { interestIds: selected } }));
      toast('Perfil salvo.');
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const out = async () => { if (await confirm({ title: 'Sair da conta', text: 'Deseja sair do site?', confirm: 'Sair' })) logout(); };
  const del = async () => {
    if (!(await confirm({ title: 'Excluir minha conta', text: 'Seus dados pessoais serão apagados e seus anúncios deixarão de aparecer. Isso não pode ser desfeito.', confirm: 'Excluir', danger: true }))) return;
    try { await api('/users/me', { method: 'DELETE' }); await logout(); } catch (e) { setError(e.message); }
  };

  return (
    <div className="page mid">
      <PageHead back title="Meu perfil" />
      <div className="profile-top"><Avatar name={user.name} size={96} /><p className="muted">{user.email}</p></div>
      <ErrorBanner message={error} />
      <div className="cols two">
        <form onSubmit={save} noValidate>
          <h3 className="heading" style={{ marginBottom: '1rem' }}>Meus dados</h3>
          <Field label="Nome" autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
          <Field label="Sobre mim" multiline placeholder="Conte um pouco sobre você" maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} />
          <Button icon={LocateFixed} loading={locating} onClick={locate} style={{ marginBottom: '1.1rem' }}>Atualizar minha localização</Button>
          <div className="two-fields" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Field label="Cidade" value={city} onChange={(e) => setCity(e.target.value)} />
            <Field label="Bairro" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} />
          </div>
          <h3 className="heading" style={{ margin: '1.2rem 0 0.9rem' }}>Meus interesses</h3>
          <div className="chips" style={{ marginBottom: '1.4rem' }}>{all.map((i) => <Chip key={i.id} label={i.name} emoji={i.emoji} on={selected.includes(i.id)} onClick={() => toggle(i.id)} />)}</div>
          <Button type="submit" variant="primary" icon={CheckCircle2} loading={busy}>Salvar alterações</Button>
        </form>
        <aside className="stack sticky">
          <Card>
            <h3 className="heading" style={{ marginBottom: '0.9rem' }}>Tamanho da letra</h3>
            <div className="chips">{SCALES.map((s) => <Chip key={s.v} label={s.label} on={scale === s.v} onClick={() => setScale(s.v)} />)}</div>
            <h3 className="heading" style={{ margin: '1.3rem 0 0.9rem' }}>Aparência</h3>
            <div className="chips">{THEMES.map((t) => <Chip key={t.v} label={t.label} on={theme === t.v} onClick={() => setTheme(t.v)} />)}</div>
            <div className="settings-row" style={{ marginTop: '0.8rem' }}>
              <span className="grow" id="voz">Cajú fala as respostas em voz alta</span>
              <button type="button" role="switch" aria-checked={speak} aria-labelledby="voz" className="switch" onClick={() => setSpeak(!speak)} />
            </div>
          </Card>
          <Button icon={LogOut} onClick={out}>Sair da conta</Button>
          <Button variant="danger" icon={Trash2} onClick={del}>Excluir minha conta</Button>
        </aside>
      </div>
    </div>
  );
}
