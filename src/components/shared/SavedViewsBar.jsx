import { useState, memo } from "react";
import { X, Bookmark, Save } from "lucide-react";
import { T } from "../../theme.js";
import { lsGet, lsSet } from "../../utils/storage.js";
import { LS_KEYS } from "../../constants.js";

const SavedViewsBar = memo(({ module, currentFilters, onApply }) => {
  const [views, setViews] = useState(() => lsGet(LS_KEYS.savedViews, {}));
  const [showSave, setShowSave] = useState(false);
  const [name, setName] = useState("");
  const moduleViews = views[module] || [];
  const save = () => {
    if (!name.trim()) return;
    const next = { ...views, [module]: [...moduleViews, { name: name.trim(), filters: currentFilters, createdAt: new Date().toISOString() }] };
    setViews(next); lsSet(LS_KEYS.savedViews, next);
    setName(""); setShowSave(false);
  };
  const remove = (idx) => {
    const next = { ...views, [module]: moduleViews.filter((_, i) => i !== idx) };
    setViews(next); lsSet(LS_KEYS.savedViews, next);
  };
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
      <Bookmark size={13} color={T.muted} />
      {moduleViews.map((v, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 2 }}>
          <button onClick={() => onApply(v.filters)} style={{ background: `${T.accent}10`, border: `1px solid ${T.accent}20`, borderRadius: 6, padding: "3px 10px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: "inherit" }}>{v.name}</button>
          <button onClick={() => remove(i)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, padding: 0 }}><X size={10} /></button>
        </div>
      ))}
      {showSave ? (
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && save()} placeholder="View name..." style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "3px 8px", color: T.text, fontSize: 11, fontFamily: "inherit", outline: "none", width: 120 }} />
          <button onClick={save} style={{ background: T.accent, border: "none", borderRadius: 4, padding: "3px 8px", cursor: "pointer", color: "#fff", fontSize: 10, fontWeight: 600 }}>Save</button>
          <button onClick={() => setShowSave(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={12} /></button>
        </div>
      ) : (
        <button onClick={() => setShowSave(true)} style={{ display: "flex", alignItems: "center", gap: 4, background: "none", border: `1px dashed ${T.border}`, borderRadius: 6, padding: "3px 8px", cursor: "pointer", color: T.muted, fontSize: 11, fontFamily: "inherit" }}><Save size={10} /> Save View</button>
      )}
    </div>
  );
});

export default SavedViewsBar;
