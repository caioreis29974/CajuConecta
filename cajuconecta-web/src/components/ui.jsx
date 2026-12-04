import React, { forwardRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Eye, EyeOff, Leaf, RefreshCw } from 'lucide-react';
import { initials } from '../lib/format';

export const cx = (...a) => a.filter(Boolean).join(' ');

export function Button({ children, icon: Icon, variant, loading, small, auto, className, ...p }) {
  return (
    <button className={cx('btn', variant, small && 'sm', auto && 'auto', className)} disabled={p.disabled || loading} {...p}>
      {loading ? <span className="spinner" aria-hidden /> : Icon ? <Icon aria-hidden /> : null}
      <span>{children}</span>
    </button>
  );
}

export function LinkButton({ to, children, icon: Icon, variant, small, auto, className }) {
  return (
    <Link to={to} className={cx('btn', variant, small && 'sm', auto && 'auto', className)}>
      {Icon ? <Icon aria-hidden /> : null}
      <span>{children}</span>
    </Link>
  );
}

const PAL = [['#1D6A45', '#4FB57C'], ['#E2552B', '#F5A347'], ['#2F5F9E', '#6BA3E0'], ['#7A3E9D', '#C07BE0'], ['#B8741A', '#EFB958'], ['#0E7C86', '#4BC7C0']];
export function Avatar({ name, size = 52 }) {
  let h = 0;
  for (const ch of name || '?') h = (h * 31 + ch.charCodeAt(0)) % PAL.length;
  const [a, b] = PAL[h];
  return (
    <div className="avatar" aria-hidden style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg, ${a}, ${b})` }}>
      {initials(name)}
    </div>
  );
}

export const Chip = ({ label, emoji, on, onClick, small }) => {
  const inner = (<>{emoji ? <span className="emoji" aria-hidden>{emoji}</span> : null}{label}</>);
  if (!onClick) return <span className={cx('chip', small && 'sm')}>{inner}</span>;
  return <button type="button" className={cx('chip', on && 'on')} aria-pressed={!!on} onClick={onClick}>{inner}</button>;
};

export const Badge = ({ label, tone }) => <span className={cx('badge', tone)}>{label}</span>;

export function Segmented({ options, value, onChange }) {
  return (
    <div className="seg" role="tablist">
      {options.map((o) => (
        <button key={o.key} type="button" role="tab" aria-selected={value === o.key} className={value === o.key ? 'on' : ''} onClick={() => onChange(o.key)}>{o.label}</button>
      ))}
    </div>
  );
}

export const Field = forwardRef(function Field({ label, error, hint, secure, multiline, className, style, ...p }, ref) {
  const [hidden, setHidden] = useState(!!secure);
  const id = React.useId();
  const msg = error || hint;
  const El = multiline ? 'textarea' : 'input';
  const input = <El ref={ref} id={id} className="input" aria-invalid={!!error} aria-describedby={msg ? id + 'm' : undefined} type={secure ? (hidden ? 'password' : 'text') : p.type} {...p} />;
  return (
    <div className={cx('field', error && 'err', className)} style={style}>
      {label ? <label className="lbl" htmlFor={id} style={{ display: 'block', fontWeight: 650, fontSize: '0.95rem', color: 'var(--muted)', margin: '0 0 0.4rem 0.3rem' }}>{label}</label> : null}
      {secure ? (
        <div className="input-wrap">
          {input}
          <button type="button" className="eye" onClick={() => setHidden(!hidden)} aria-label={hidden ? 'Mostrar senha' : 'Esconder senha'}>{hidden ? <Eye /> : <EyeOff />}</button>
        </div>
      ) : input}
      {msg ? <p className="msg" id={id + 'm'}>{msg}</p> : null}
    </div>
  );
});

export function Card({ children, to, onClick, className, ...p }) {
  if (to) return <Link to={to} className={cx('card', className)} {...p}>{children}</Link>;
  if (onClick) return <button type="button" className={cx('card', className)} onClick={onClick} {...p}>{children}</button>;
  return <div className={cx('card', className)} {...p}>{children}</div>;
}

export function PageHead({ title, subtitle, back, right, user }) {
  return (
    <header className="pagehead">
      {back ? <button type="button" className="round-btn" onClick={() => history.length > 1 ? history.back() : (location.href = '/')} aria-label="Voltar"><ArrowLeft /></button> : null}
      <div className="grow"><h1>{title}</h1>{subtitle ? <p>{subtitle}</p> : null}</div>
      {right}
      {user ? <Link to="/perfil" className="me" aria-label="Abrir meu perfil"><Avatar name={user.name} size={48} /></Link> : null}
    </header>
  );
}

export const SectionTitle = ({ children, action, to }) => (
  <div className="section-title"><h2>{children}</h2>{action && to ? <Link to={to} className="link-btn">{action}</Link> : null}</div>
);

export const InfoRow = ({ icon: Icon, children }) => (
  <div className="infrow"><div className="ico"><Icon aria-hidden /></div><div className="grow">{children}</div></div>
);

export const Skeleton = ({ h = 96 }) => <div className="skeleton" style={{ height: h }} aria-hidden />;

export function EmptyState({ icon: Icon = Leaf, title, text, action }) {
  return (
    <div className="empty">
      <div className="ico"><Icon aria-hidden /></div>
      <h3 className="heading">{title}</h3>
      {text ? <p>{text}</p> : null}
      {action}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="banner" role="alert">
      <AlertCircle aria-hidden /><span>{message}</span>
      {onRetry ? <button type="button" onClick={onRetry}><RefreshCw style={{ width: 16, height: 16, display: 'inline', verticalAlign: '-3px' }} /> Tentar de novo</button> : null}
    </div>
  );
}

export function ListState({ loading, error, onRetry, empty, emptyProps, children, count = 3 }) {
  if (loading) return <div className="grid">{Array.from({ length: count }, (_, i) => <Skeleton key={i} />)}</div>;
  if (error) return <ErrorBanner message={error} onRetry={onRetry} />;
  if (empty) return <div className="grid"><EmptyState {...emptyProps} /></div>;
  return <div className="grid">{children}</div>;
}
