import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUp, Hand, MessageCircle, Users } from 'lucide-react';
import { Avatar, Card, ErrorBanner, LinkButton, PageHead, Skeleton, cx } from '../components/ui';
import { api } from '../lib/api';
import { timeOf } from '../lib/format';
import { useLoad, useTitle } from '../lib/hooks';
import { useAuth } from '../lib/auth';

function Thread({ userId, name }) {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const end = useRef(null);
  const box = useRef(null);
  const count = useRef(0);

  const load = useCallback(async () => {
    try { setMsgs(await api(`/chat/${userId}/messages`)); setError(null); } catch (e) { setError(e.message); }
  }, [userId]);
  useEffect(() => { setMsgs([]); count.current = 0; load(); const t = setInterval(load, 4000); return () => clearInterval(t); }, [load]);
  useEffect(() => { if (msgs.length !== count.current) { count.current = msgs.length; end.current?.scrollIntoView({ block: 'end' }); } }, [msgs]);

  const send = async () => {
    const t = text.trim();
    if (!t || sending) return;
    setSending(true); setText('');
    try { const m = await api(`/chat/${userId}/messages`, { method: 'POST', body: { content: t } }); setMsgs((l) => [...l, m]); setError(null); }
    catch (e) { setText(t); setError(e.message); } finally { setSending(false); box.current?.focus(); }
  };
  const first = (name || '').split(' ')[0];

  return (
    <section className="thread" aria-label={`Conversa com ${name}`}>
      <div className="thread-head">
        <Link to="/conversas" className="round-btn back" aria-label="Voltar para as conversas"><ArrowLeft /></Link>
        <Avatar name={name} size={46} />
        <div className="grow"><h2 className="clamp1">{name}</h2><p className="small muted">Conversa</p></div>
      </div>
      <div className="msgs" aria-live="polite">
        <ErrorBanner message={error} />
        {msgs.length ? <div className="spacer" /> : (
          <div className="thread-empty"><Hand aria-hidden /><h3 className="heading">Diga olá para {first}</h3><p>Escreva a primeira mensagem abaixo.</p></div>
        )}
        {msgs.map((m) => <div key={m.id} className={cx('bubble', m.mine ? 'me' : 'them')}>{m.content}<time>{timeOf(m.createdAt)}</time></div>)}
        <div ref={end} />
      </div>
      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <textarea ref={box} rows={1} value={text} maxLength={1000} placeholder="Escreva uma mensagem" aria-label="Mensagem"
          onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
        <button type="submit" className="send" disabled={!text.trim() || sending} aria-label="Enviar mensagem"><ArrowUp /></button>
      </form>
    </section>
  );
}

export default function Chats() {
  const { userId } = useParams();
  const [sp] = useSearchParams();
  const { user } = useAuth();
  const r = useLoad(() => api('/chat/conversations'), [userId]);
  useEffect(() => { const t = setInterval(r.reload, 15000); return () => clearInterval(t); }, [r.reload]); // eslint-disable-line
  const fromList = r.data?.find((c) => String(c.user.id) === String(userId))?.user.name;
  const name = sp.get('nome') || fromList || 'Conversa';
  useTitle(userId ? name : 'Conversas');
  return (
    <div className="page">
      <div className={userId ? 'only-desktop' : undefined}><PageHead user={user} title="Conversas" subtitle="Suas mensagens" /></div>
      <div className={cx('chat-shell', userId && 'has-thread')}>
        <div className="convo-list">
          {r.loading ? <div className="stack"><Skeleton /><Skeleton /></div> : null}
          <ErrorBanner message={r.error} onRetry={r.retry} />
          {!r.loading && !r.error && !r.data?.length ? (
            <div className="empty"><div className="ico"><MessageCircle /></div><h3 className="heading">Nenhuma conversa ainda</h3><p>Abra o perfil de alguém e toque em Conversar para dizer olá.</p><LinkButton small auto to="/descobrir" icon={Users}>Conhecer pessoas</LinkButton></div>
          ) : null}
          <div className="stack">
            {r.data?.map((cv) => (
              <Card key={cv.user.id} to={`/conversas/${cv.user.id}`} className={cx('convo', String(cv.user.id) === String(userId) && 'sel')}>
                <Avatar name={cv.user.name} size={54} />
                <div className="grow">
                  <div className="row"><h3 className="heading clamp1 grow">{cv.user.name}</h3><span className="small muted">{timeOf(cv.lastAt)}</span></div>
                  <p className={cx('small clamp1', cv.unread ? 'bold' : 'muted')}>{cv.lastMine ? 'Você: ' : ''}{cv.lastMessage}</p>
                </div>
                {cv.unread ? <span className="unread" aria-label={`${cv.unread} não lidas`}>{cv.unread}</span> : null}
              </Card>
            ))}
          </div>
        </div>
        <div className="thread-pane">
          {userId ? <Thread key={userId} userId={userId} name={name} /> : <div className="thread only-desktop"><div className="thread-empty"><MessageCircle aria-hidden /><h3 className="heading">Escolha uma conversa</h3><p>Suas mensagens aparecem aqui.</p></div></div>}
        </div>
      </div>
    </div>
  );
}
