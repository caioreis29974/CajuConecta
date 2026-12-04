import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { Calendar, Hammer, House, MessageCircle, Sparkles, Users } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { Avatar } from './ui';
import { AssistantProvider, useAssistant } from './Assistant';

export const Logo = ({ size = 38 }) => (
  <svg className="brand-mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden>
    <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F5A347" /><stop offset="1" stopColor="#E2552B" /></linearGradient></defs>
    <rect width="48" height="48" rx="15" fill="#1D6A45" />
    <circle cx="17" cy="19" r="7" fill="url(#lg)" /><circle cx="31" cy="19" r="7" fill="#EAF6EE" opacity=".95" /><path d="M10 35c4-6 9-6 14-1 5-5 10-5 14 1" stroke="#EAF6EE" strokeWidth="3" strokeLinecap="round" fill="none" />
  </svg>
);

const TABS = [
  { to: '/', label: 'Início', icon: House, end: true },
  { to: '/descobrir', label: 'Descobrir', icon: Users },
  { to: '/servicos', label: 'Serviços', icon: Hammer },
  { to: '/encontros', label: 'Encontros', icon: Calendar },
  { to: '/conversas', label: 'Conversas', icon: MessageCircle },
];

function useUnread() {
  const [n, setN] = useState(0);
  const { pathname } = useLocation();
  useEffect(() => {
    let on = true;
    const load = () => api('/chat/conversations').then((l) => on && setN(l.reduce((a, c) => a + (c.unread || 0), 0))).catch(() => {});
    load();
    const t = setInterval(load, 20000);
    return () => { on = false; clearInterval(t); };
  }, [pathname]);
  return n;
}

function Shell() {
  const { user } = useAuth();
  const { open } = useAssistant();
  const unread = useUnread();
  const { pathname } = useLocation();
  useEffect(() => { document.body.classList.toggle('in-thread', /^\/conversas\/.+/.test(pathname)); window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="app">
      <a href="#conteudo" className="skip">Pular para o conteúdo</a>
      <aside className="sidebar" aria-label="Menu principal">
        <Link to="/" className="brand"><Logo /><span>caju<b>conecta</b></span></Link>
        <nav className="stack" style={{ gap: '0.25rem' }}>
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className="nav-link"><t.icon aria-hidden />{t.label}{t.to === '/conversas' && unread ? <span className="badge-count" aria-label={`${unread} não lidas`}>{unread}</span> : null}</NavLink>
          ))}
        </nav>
        <div className="side-spacer" />
        <button type="button" className="ask-caju" onClick={open}><Sparkles /><span>Falar com a Cajú<small>Tire dúvidas na hora</small></span></button>
        <NavLink to="/perfil" className="me-chip"><Avatar name={user.name} size={40} /><span className="grow"><b className="clamp1" style={{ display: 'block' }}>{user.name}</b><span className="small muted">Meu perfil</span></span></NavLink>
      </aside>
      <main className="main" id="conteudo"><Outlet /></main>
      <nav className="tabbar" aria-label="Menu principal">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className="tab"><t.icon aria-hidden />{t.label}{t.to === '/conversas' && unread ? <span className="badge-dot">{unread}</span> : null}</NavLink>
        ))}
      </nav>
    </div>
  );
}

export default function Layout() {
  return <AssistantProvider><Shell /></AssistantProvider>;
}
