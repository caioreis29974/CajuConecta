import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, LocateFixed, LogIn } from 'lucide-react';
import { Button, Chip, ErrorBanner, Field } from '../components/ui';
import { Logo } from '../components/Layout';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { birthIso, maskDate } from '../lib/format';
import { getPlace } from '../lib/location';
import { useTitle } from '../lib/hooks';

function Frame({ title, sub, children, step }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Link to="/bem-vindo" className="w-top"><Logo /><span className="w-name">caju<b>conecta</b></span></Link>
        <p className="auth-quote">Conexão começa com uma conversa.</p>
      </aside>
      <main className="auth-main">
        <div className="auth-box">
          <Link to="/bem-vindo" className="auth-back"><ArrowLeft aria-hidden />Voltar</Link>
          <h1 className="title">{title}</h1>
          <p className="muted" style={{ margin: '0.4rem 0 1.4rem' }}>{sub}</p>
          {step ? <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step}><i style={{ width: `${(step / 3) * 100}%` }} /></div> : null}
          {children}
        </div>
      </main>
    </div>
  );
}

export function Login() {
  useTitle('Entrar');
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError('Preencha o e-mail e a senha.');
    setBusy(true); setError(null);
    try { await login(email, password); nav('/', { replace: true }); } catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <Frame title="Entrar" sub="Que bom ver você de novo.">
      <form onSubmit={submit} noValidate>
        <ErrorBanner message={error} />
        <Field label="Seu e-mail" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="nome@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Sua senha" secure autoComplete="current-password" placeholder="Digite sua senha" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" variant="primary" icon={LogIn} loading={busy}>Entrar</Button>
        <p className="auth-alt muted">Ainda não tem conta? <Link to="/cadastro" className="green bold">Criar agora</Link></p>
      </form>
    </Frame>
  );
}

const TITLES = [['Vamos começar', 'Conte um pouco sobre você.'], ['Do que você gosta?', 'Escolha quantos quiser.'], ['Onde você mora?', 'Para mostrar quem está perto.']];

export function Register() {
  useTitle('Criar conta');
  const { register } = useAuth();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: '', email: '', birth: '', password: '', city: 'Aracaju', neighborhood: '', latitude: null, longitude: null });
  const [interests, setInterests] = useState([]);
  const [selected, setSelected] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const top = useRef(null);

  useEffect(() => { api('/interests', { auth: false }).then(setInterests).catch((e) => setError(e.message)); }, []);
  useEffect(() => { top.current?.scrollIntoView({ block: 'start' }); }, [step]);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const validate0 = () => {
    const e = {};
    if (f.name.trim().length < 2) e.name = 'Digite seu nome.';
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Digite um e-mail válido.';
    if (!birthIso(f.birth)) e.birth = 'Use o formato dia/mês/ano. Exemplo: 15/03/1962';
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,72}$/.test(f.password)) e.password = 'Mínimo de 8 caracteres, com letras e números.';
    setErrors(e);
    return !Object.keys(e).length;
  };
  const next = () => { setError(null); if (step === 0 && !validate0()) return; setStep((s) => s + 1); };
  const locate = async () => {
    setLocating(true); setError(null);
    try { const p = await getPlace(); setF((s) => ({ ...s, latitude: p.latitude, longitude: p.longitude, city: p.city || s.city, neighborhood: p.neighborhood || s.neighborhood })); }
    catch (e) { setError(e.message); } finally { setLocating(false); }
  };
  const submit = async () => {
    setBusy(true); setError(null);
    try {
      await register({ name: f.name.trim(), email: f.email.trim(), password: f.password, birthDate: birthIso(f.birth), city: f.city.trim() || null, neighborhood: f.neighborhood.trim() || null, latitude: f.latitude, longitude: f.longitude, interestIds: selected });
      nav('/', { replace: true });
    } catch (e) {
      setError(e.message);
      if (e.fields) { setErrors({ name: e.fields.name, email: e.fields.email, birth: e.fields.birthDate, password: e.fields.password }); setStep(0); }
      else if (e.status === 409 || e.status === 422) setStep(0);
      setBusy(false);
    }
  };
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <Frame title={TITLES[step][0]} sub={`Passo ${step + 1} de 3 · ${TITLES[step][1]}`} step={step + 1}>
      <div ref={top} />
      <ErrorBanner message={error} />
      {step === 0 ? (
        <form onSubmit={(e) => { e.preventDefault(); next(); }} noValidate>
          <Field label="Seu nome" autoComplete="name" placeholder="Como você se chama?" value={f.name} onChange={set('name')} error={errors.name} />
          <Field label="Seu e-mail" type="email" inputMode="email" autoComplete="email" placeholder="nome@email.com" value={f.email} onChange={set('email')} error={errors.email} />
          <Field label="Data de nascimento" inputMode="numeric" placeholder="DD/MM/AAAA" maxLength={10} autoComplete="bday" value={f.birth} onChange={(e) => setF((s) => ({ ...s, birth: maskDate(e.target.value) }))} error={errors.birth} />
          <Field label="Crie uma senha" secure autoComplete="new-password" placeholder="Letras e números" value={f.password} onChange={set('password')} hint="Mínimo de 8 caracteres, com letras e números." error={errors.password} />
          <Button type="submit" variant="primary" icon={ArrowRight}>Continuar</Button>
        </form>
      ) : null}
      {step === 1 ? (
        <>
          <div className="chips">{interests.map((i) => <Chip key={i.id} label={i.name} emoji={i.emoji} on={selected.includes(i.id)} onClick={() => toggle(i.id)} />)}</div>
          <p className="small muted" style={{ margin: '0.9rem 0 0.4rem' }}>{selected.length === 0 ? 'Você pode pular e escolher depois.' : `${selected.length} escolhido${selected.length > 1 ? 's' : ''}`}</p>
          <div className="actions"><Button variant="primary" icon={ArrowRight} onClick={next}>{selected.length === 0 ? 'Pular' : 'Continuar'}</Button><Button variant="ghost" onClick={() => setStep(0)}>Voltar</Button></div>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <Button icon={LocateFixed} loading={locating} onClick={locate} style={{ marginBottom: '1.2rem' }}>{f.latitude ? 'Localização salva' : 'Usar minha localização'}</Button>
          <Field label="Cidade" autoComplete="address-level2" placeholder="Aracaju" value={f.city} onChange={set('city')} />
          <Field label="Bairro" placeholder="Seu bairro" value={f.neighborhood} onChange={set('neighborhood')} hint="Sua localização exata nunca aparece para outras pessoas." />
          <div className="actions"><Button variant="primary" icon={CheckCircle2} loading={busy} onClick={submit}>Criar minha conta</Button><Button variant="ghost" onClick={() => setStep(1)}>Voltar</Button></div>
        </>
      ) : null}
      {step === 0 ? <p className="auth-alt muted">Já tem conta? <Link to="/entrar" className="green bold">Entrar</Link></p> : null}
    </Frame>
  );
}
