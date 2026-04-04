import { memo, useId } from 'react';
import { T } from '../../theme';

export const Card = memo(({ children, style = {}, ...rest }) => (
  <div {...rest} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, ...style }}>{children}</div>
));

export const Input = memo(({ label, id: propId, ...props }) => {
  const autoId = useId();
  const inputId = propId || autoId;
  return (
    <div>
      {label && <label htmlFor={inputId} style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>{label}</label>}
      <input id={inputId} {...props} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit", ...props.style }} />
    </div>
  );
});

export const Select = memo(({ label, id: propId, children, ...props }) => {
  const autoId = useId();
  const selectId = propId || autoId;
  return (
    <div>
      {label && <label htmlFor={selectId} style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>{label}</label>}
      <select id={selectId} {...props} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", fontFamily: "inherit" }}>
        {children}
      </select>
    </div>
  );
});

export const Btn = memo(({ children, onClick, variant = "primary", style = {} }) => {
  const styles = {
    primary: { background: T.accent, color: "#fff", border: "none" },
    ghost: { background: T.surface, color: T.text, border: `1px solid ${T.border}` },
    danger: { background: T.hotDim, color: T.hot, border: `1px solid ${T.hot}30` },
  };
  return (
    <button onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 7, borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit", ...styles[variant], ...style }}>
      {children}
    </button>
  );
});
