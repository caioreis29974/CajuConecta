import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from './ui';

const ToastCtx = createContext(() => {});
const ConfirmCtx = createContext(() => Promise.resolve(false));
export const useToast = () => useContext(ToastCtx);
export const useConfirm = () => useContext(ConfirmCtx);

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dlg, setDlg] = useState(null);
  const id = useRef(0);

  const toast = useCallback((m, type = 'ok') => {
    const k = ++id.current;
    setToasts((t) => [...t.slice(-2), { k, m, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.k !== k)), 3200);
  }, []);
  const confirm = useCallback((o) => new Promise((res) => setDlg({ ...o, res })), []);
  const close = (v) => { dlg.res(v); setDlg(null); };

  return (
    <ToastCtx.Provider value={toast}>
      <ConfirmCtx.Provider value={confirm}>
        {children}
        <div className="toasts" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.k} className={`toast ${t.type}`}>{t.type === 'error' ? <AlertCircle /> : <CheckCircle2 />}<span>{t.m}</span></div>
          ))}
        </div>
        {dlg ? (
          <div className="scrim" onClick={() => close(false)}>
            <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === 'Escape' && close(false)}>
              <h3 id="dlg-t">{dlg.title}</h3>
              <p>{dlg.text}</p>
              <div className="actions">
                <Button variant={dlg.danger ? 'danger' : 'primary'} onClick={() => close(true)} autoFocus={!dlg.danger}>{dlg.confirm || 'Confirmar'}</Button>
                <Button variant="ghost" onClick={() => close(false)} autoFocus={!!dlg.danger}>Não</Button>
              </div>
            </div>
          </div>
        ) : null}
      </ConfirmCtx.Provider>
    </ToastCtx.Provider>
  );
}
