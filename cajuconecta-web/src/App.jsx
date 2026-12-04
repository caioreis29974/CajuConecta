import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './lib/auth';
import Layout, { Logo } from './components/Layout';
import Welcome from './pages/Welcome';
import { Login, Register } from './pages/Auth';
import Home from './pages/Home';
import Discover from './pages/Discover';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import ServiceForm from './pages/ServiceForm';
import Meetups from './pages/Meetups';
import MeetupDetail from './pages/MeetupDetail';
import MeetupForm from './pages/MeetupForm';
import { GroupDetail, GroupForm } from './pages/Groups';
import Person from './pages/Person';
import Chats from './pages/Chats';
import Profile from './pages/Profile';

function Splash() {
  return <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}><div style={{ animation: 'pulse 1.6s ease-out infinite' }}><Logo size={64} /></div></div>;
}

export default function App() {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <Splash />;
  if (!user) {
    return (
      <Routes>
        <Route path="/bem-vindo" element={<Welcome />} />
        <Route path="/entrar" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
        <Route path="*" element={<Navigate to="/bem-vindo" replace state={{ from: loc.pathname }} />} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="descobrir" element={<Discover />} />
        <Route path="servicos" element={<Services />} />
        <Route path="servico/novo" element={<ServiceForm />} />
        <Route path="servico/:id" element={<ServiceDetail />} />
        <Route path="servico/:id/editar" element={<ServiceForm />} />
        <Route path="encontros" element={<Meetups />} />
        <Route path="encontro/novo" element={<MeetupForm />} />
        <Route path="encontro/:id" element={<MeetupDetail />} />
        <Route path="grupo/novo" element={<GroupForm />} />
        <Route path="grupo/:id" element={<GroupDetail />} />
        <Route path="pessoa/:id" element={<Person />} />
        <Route path="conversas" element={<Chats />} />
        <Route path="conversas/:userId" element={<Chats />} />
        <Route path="perfil" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
      <Route path="/bem-vindo" element={<Navigate to="/" replace />} />
      <Route path="/entrar" element={<Navigate to="/" replace />} />
      <Route path="/cadastro" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
