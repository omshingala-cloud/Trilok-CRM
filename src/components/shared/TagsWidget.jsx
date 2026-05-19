import { useState, memo } from "react";
import { Hash, X, Eye } from "lucide-react";
import { T } from "../../theme.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { lsGet, lsSet } from "../../utils/storage.js";
import { LS_KEYS } from "../../constants.js";

const TagsWidget = memo(({ entityType, entityId }) => {
  const { currentUser } = useAuth();
  const [allTags, setAllTags] = useState(() => lsGet(LS_KEYS.tags, {}));
  const [input, setInput] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const key = `${entityType}_${entityId}`;
  const tags = allTags[key] || [];
  const save = (next) => { const t = { ...allTags, [key]: next }; setAllTags(t); lsSet(LS_KEYS.tags, t); };
  const add = () => {
    if (!input.trim()) return;
    save([...tags, { label: input.trim(), color: `hsl(${Math.random() * 360}, 60%, 55%)`, private: isPrivate, createdBy: currentUser.username }]);
    setInput("");
  };
  const remove = (idx) => save(tags.filter((_, i) => i !== idx));
  const visible = tags.filter(t => !t.private || t.createdBy === currentUser.username);
  return (
    <div style={{ marginTop: 10 }}>
      <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}><Hash size={13} /> Tags</p>
      <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 6 }}>
        {visible.map((t, i) => (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: `${t.color}20`, color: t.color, padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>
            {t.private && <Eye size={9} />}{t.label}
            {(t.createdBy === currentUser.username) && <button onClick={() => remove(i)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: t.color, padding: 0, lineHeight: 1 }}><X size={10} /></button>}
          </span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} placeholder="Add tag..." style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", color: T.text, fontSize: 11, fontFamily: "inherit", outline: "none" }} />
        <label style={{ display: "flex", alignItems: "center", gap: 3, cursor: "pointer", color: T.muted, fontSize: 10 }}>
          <input type="checkbox" checked={isPrivate} onChange={e => setIsPrivate(e.target.checked)} style={{ width: 12, height: 12 }} />Private
        </label>
        <button onClick={add} style={{ background: T.accent, border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: "#fff", fontSize: 10, fontWeight: 600 }}>+</button>
      </div>
    </div>
  );
});

export default TagsWidget;
