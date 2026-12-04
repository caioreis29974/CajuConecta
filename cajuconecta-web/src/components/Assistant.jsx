import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUp, Mic, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { api } from '../lib/api';
import { usePrefs } from '../lib/prefs';
import { cx } from './ui';

const Ctx = createContext({ open: () => {} });
export const useAssistant = () => useContext(Ctx);

const SCREENS = [
  [/^\/$/, 'Início'], [/^\/descobrir/, 'Descobrir'], [/^\/servicos/, 'Serviços'], [/^\/encontros/, 'Encontros'], [/^\/conversas/, 'Conversas'],
  [/^\/perfil/, 'Perfil'], [/^\/servico\/novo|\/editar/, 'Novo anúncio'], [/^\/servico\//, 'Anúncio'], [/^\/encontro\/novo/, 'Novo encontro'],
  [/^\/encontro\//, 'Encontro'], [/^\/grupo\/novo/, 'Novo grupo'], [/^\/grupo\//, 'Grupo'], [/^\/pessoa\//, 'Perfil de outra pessoa'],
];
const screenName = (p) => (SCREENS.find(([r]) => r.test(p)) || [])[1] || 'desconhecida';
const SUGGESTIONS = ['Como encontro um grupo?', 'Como publico um serviço?', 'Como confirmo presença?', 'Como edito meu perfil?'];

export const Orb = ({ sm }) => <span className={cx('orb', sm && 'sm', !sm && 'pulse')} aria-hidden><Sparkles /></span>;

const say = (t) => {
  try {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'pt-BR'; u.rate = 0.92;
    speechSynthesis.speak(u);
  } catch {}
};
const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

function Sheet({ onClose, screen }) {
  const { speak, setSpeak } = usePrefs();
  const [msgs, setMsgs] = useState([{ id: 'hi', role: 'bot', text: 'Olá! Eu sou a Cajú. Posso explicar como usar o site. O que você quer fazer?' }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(false);
  const end = useRef(null);
  const input = useRef(null);
  const rec = useRef(null);

  useEffect(() => { input.current?.focus(); return () => { try { speechSynthesis.cancel(); rec.current?.stop(); } catch {} }; }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, busy]);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  const send = async (raw) => {
    const t = (raw ?? text).trim();
    if (!t || busy) return;
    setText(''); setBusy(true);
    setMsgs((m) => [...m, { id: 'u' + Date.now(), role: 'me', text: t }]);
    try {
      const r = await api('/ai/assist', { method: 'POST', body: { message: t, screen }, timeout: 45000 });
      setMsgs((m) => [...m, { id: 'b' + Date.now(), role: 'bot', text: r.reply }]);
      if (speak) say(r.reply);
    } catch (e) {
      setMsgs((m) => [...m, { id: 'e' + Date.now(), role: 'bot', text: e.message, error: true }]);
    } finally { setBusy(false); }
  };

  const dictate = () => {
    if (!SR) { input.current?.focus(); return; }
    if (live) { rec.current?.stop(); return; }
    const r = new SR();
    r.lang = 'pt-BR'; r.interimResults = true; r.continuous = false;
    r.onresult = (e) => setText(Array.from(e.results).map((x) => x[0].transcript).join(' '));
    r.onend = () => setLive(false);
    r.onerror = () => setLive(false);
    rec.current = r; setLive(true); r.start();
  };
  const last = [...msgs].reverse().find((m) => m.role === 'bot');

  return (
    <div className="assistant" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Cajú, assistente de ajuda">
        <div className="sheet-head">
          <Orb sm />
          <div className="grow"><h2>Cajú</h2><p className="small muted">Sua ajudante no site</p></div>
          <button type="button" className="round-btn" onClick={() => { setSpeak(!speak); if (speak) speechSynthesis?.cancel(); }} aria-pressed={speak} aria-label={speak ? 'Desligar voz da Cajú' : 'Ligar voz da Cajú'}>{speak ? <Volume2 /> : <VolumeX />}</button>
          <button type="button" className="round-btn" onClick={onClose} aria-label="Fechar"><X /></button>
        </div>
        <div className="sheet-msgs" aria-live="polite">
          {msgs.map((m) => <div key={m.id} className={cx('bubble', m.role === 'me' ? 'me' : 'them', m.error && 'err')}>{m.text}</div>)}
          {busy ? <div className="bubble them"><span className="typing"><i /><i /><i /></span></div> : null}
          <div ref={end} />
        </div>
        {msgs.length <= 2 ? (
          <div className="suggest">{SUGGESTIONS.map((s) => <button key={s} type="button" className="chip" onClick={() => send(s)}>{s}</button>)}</div>
        ) : last ? (
          <button type="button" className="listen" onClick={() => say(last.text)}><Play />Ouvir a última resposta</button>
        ) : null}
        <form className="sheet-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <button type="button" className={cx('mic', live && 'live')} onClick={dictate} aria-label={live ? 'Parar de ouvir' : 'Falar com a Cajú'}><Mic /></button>
          <textarea ref={input} rows={1} value={text} maxLength={500} placeholder="Escreva sua pergunta" aria-label="Sua pergunta"
            onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
          <button type="submit" className="send" disabled={busy || !text.trim()} aria-label="Enviar"><ArrowUp /></button>
        </form>
      </div>
    </div>
  );
}

export function AssistantProvider({ children }) {
  const [visible, setVisible] = useState(false);
  const { pathname } = useLocation();
  const open = useCallback(() => setVisible(true), []);
  const value = useMemo(() => ({ open }), [open]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {!visible ? <button type="button" className="fab" onClick={open} aria-label="Abrir a Cajú, assistente de ajuda"><Orb /></button> : null}
      {visible ? <Sheet onClose={() => setVisible(false)} screen={screenName(pathname)} /> : null}
    </Ctx.Provider>
  );
}
