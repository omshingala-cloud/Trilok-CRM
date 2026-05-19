import { memo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { T } from "../../theme.js";

const RecordNav = memo(({ current, list, idKey, onNavigate }) => {
  const idx = list.findIndex(item => (idKey ? item[idKey] : item.id) === (idKey ? current[idKey] : current.id));
  const prev = idx > 0 ? list[idx - 1] : null;
  const next = idx < list.length - 1 ? list[idx + 1] : null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <button disabled={!prev} onClick={() => prev && onNavigate(prev)} aria-label="Back" style={{ background: prev ? T.accentDim : T.surface, border: `1px solid ${prev ? T.accent + "30" : T.border}`, borderRadius: 6, padding: "4px 8px", cursor: prev ? "pointer" : "default", color: prev ? T.accent : T.muted, opacity: prev ? 1 : 0.4 }}><ChevronLeft size={16} /></button>
      <span style={{ color: T.muted, fontSize: 11 }}>{idx + 1} / {list.length}</span>
      <button disabled={!next} onClick={() => next && onNavigate(next)} aria-label="Forward" style={{ background: next ? T.accentDim : T.surface, border: `1px solid ${next ? T.accent + "30" : T.border}`, borderRadius: 6, padding: "4px 8px", cursor: next ? "pointer" : "default", color: next ? T.accent : T.muted, opacity: next ? 1 : 0.4 }}><ChevronRight size={16} /></button>
    </div>
  );
});

export default RecordNav;
