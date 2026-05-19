import { useState, createContext, useContext } from "react";
import { T } from "../theme.js";
import { TOAST_DURATION_MS, TOAST_Z_INDEX } from "../constants.js";

export const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const showToast = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), TOAST_DURATION_MS);
  };
  const typeStyles = { success: { bg: "#00d97e20", border: "#00d97e", color: "#00d97e", icon: "\u2713" }, error: { bg: "#ff4d4f20", border: "#ff4d4f", color: "#ff4d4f", icon: "\u2715" }, info: { bg: "#3b9eff20", border: "#3b9eff", color: "#3b9eff", icon: "\u2139" } };
  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div role="status" aria-live="polite" aria-atomic="true" style={{ position: "fixed", bottom: 20, right: 20, zIndex: TOAST_Z_INDEX, display: "flex", flexDirection: "column", gap: 8 }}>
        {toasts.map(t => { const s = typeStyles[t.type] || typeStyles.success; return (
          <div key={t.id} style={{ background: T.card, border: `1px solid ${s.border}`, borderLeft: `4px solid ${s.border}`, borderRadius: 8, padding: "12px 18px", color: T.text, fontSize: 13, fontFamily: "'Outfit', sans-serif", display: "flex", alignItems: "center", gap: 10, minWidth: 280, boxShadow: "0 4px 20px #00000040", animation: "slideIn 0.3s ease" }}>
            <span style={{ color: s.color, fontWeight: 800, fontSize: 16 }}>{s.icon}</span>
            <span>{t.message}</span>
          </div>
        ); })}
      </div>
    </ToastContext.Provider>
  );
};
