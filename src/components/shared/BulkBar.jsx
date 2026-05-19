import { useState, memo } from "react";
import { Edit3, X, FileDown, Trash } from "lucide-react";
import { T } from "../../theme.js";

const BulkBar = memo(({ count, onDelete, onExport, onClearSelection, onBulkEdit, editFields }) => {
  const [showEdit, setShowEdit] = useState(false);
  const [editField, setEditField] = useState("");
  const [editValue, setEditValue] = useState("");
  return (
    <div style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 10, padding: "10px 16px", marginBottom: 12, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <span style={{ color: T.accent, fontSize: 13, fontWeight: 700 }}>{count} selected</span>
      <button onClick={onClearSelection} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 12, fontFamily: "inherit" }}>Clear</button>
      <div style={{ width: 1, height: 20, background: T.border }} />
      {onBulkEdit && (
        showEdit ? (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <select value={editField} onChange={e => setEditField(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", color: T.text, fontSize: 11, fontFamily: "inherit" }}>
              <option value="">Field...</option>
              {editFields.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}
            </select>
            {editField && (
              editFields.find(f => f.key === editField)?.options ? (
                <select value={editValue} onChange={e => setEditValue(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", color: T.text, fontSize: 11, fontFamily: "inherit" }}>
                  <option value="">Value...</option>
                  {editFields.find(f => f.key === editField).options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : <input value={editValue} onChange={e => setEditValue(e.target.value)} placeholder="Value..." style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", color: T.text, fontSize: 11, fontFamily: "inherit", outline: "none", width: 100 }} />
            )}
            <button onClick={() => { if (editField && editValue) { onBulkEdit(editField, editValue); setShowEdit(false); setEditField(""); setEditValue(""); } }} style={{ background: T.accent, border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: "#fff", fontSize: 11, fontWeight: 600 }}>Apply</button>
            <button onClick={() => setShowEdit(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={14} /></button>
          </div>
        ) : <button onClick={() => setShowEdit(true)} style={{ display: "flex", alignItems: "center", gap: 4, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><Edit3 size={12} /> Bulk Edit</button>
      )}
      <button onClick={onExport} style={{ display: "flex", alignItems: "center", gap: 4, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.green, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><FileDown size={12} /> Export Selected</button>
      <button onClick={onDelete} style={{ display: "flex", alignItems: "center", gap: 4, background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.hot, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><Trash size={12} /> Delete</button>
    </div>
  );
});

export default BulkBar;
