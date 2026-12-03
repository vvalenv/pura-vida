import { createContext, useContext, useState, useCallback } from 'react';

const NoticeContext = createContext(null);

export function NoticeProvider({ children }) {
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  return (
    <NoticeContext.Provider value={{ show }}>
      {children}
      {open && (
        <div className="notice-overlay" onClick={close}>
          <div
            className="notice-box"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Reservas aún no habilitadas</h3>
            <p>Estamos preparando todo. Muy pronto vas a poder reservar.</p>
            <button onClick={close}>Entendido</button>
          </div>
        </div>
      )}
    </NoticeContext.Provider>
  );
}

export const useNotice = () => useContext(NoticeContext);