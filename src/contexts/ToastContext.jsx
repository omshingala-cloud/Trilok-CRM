/**
 * Toast notification context.
 *
 * Self-contained — owns its own state, so unlike `AuthContext` we can
 * extract the provider too. Pages call `useToast()` to get
 * `{ showToast }` and fire info/success/error messages from anywhere.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 monolith
 * breakup. Same behaviour as before; the toast auto-dismisses after
 * `TOAST_DURATION_MS` (config in `src/constants.js`).
 */
import { createContext, useContext, useState } from 'react';
import { T } from '../theme.js';
import { TOAST_DURATION_MS, TOAST_Z_INDEX } from '../constants.js';

const ToastContext = createContext(null);

/**
 * Consume the toast context. Returns `{ showToast(message, type?) }`.
 * `type` is one of `'success' | 'error' | 'info'` (defaults to success).
 */
export const useToast = () => useContext(ToastContext);

const typeStyles = {
  success: { bg: '#00d97e20', border: '#00d97e', color: '#00d97e', icon: '✓' },
  error:   { bg: '#ff4d4f20', border: '#ff4d4f', color: '#ff4d4f', icon: '✕' },
  info:    { bg: '#3b9eff20', border: '#3b9eff', color: '#3b9eff', icon: 'ℹ' },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, TOAST_DURATION_MS);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: TOAST_Z_INDEX,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        {toasts.map(t => {
          const s = typeStyles[t.type] || typeStyles.success;
          return (
            <div
              key={t.id}
              style={{
                background: T.card,
                border: `1px solid ${s.border}`,
                borderLeft: `4px solid ${s.border}`,
                borderRadius: 8,
                padding: '12px 18px',
                color: T.text,
                fontSize: 13,
                fontFamily: "'Outfit', sans-serif",
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                minWidth: 280,
                boxShadow: '0 4px 20px #00000040',
                animation: 'slideIn 0.3s ease',
              }}
            >
              <span style={{ color: s.color, fontWeight: 800, fontSize: 16 }}>{s.icon}</span>
              <span>{t.message}</span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
