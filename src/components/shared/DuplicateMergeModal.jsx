import { useState, useMemo } from "react";
import { X } from "lucide-react";
import { T } from "../../theme.js";
import { Card } from "./UIComponents.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { lsGet, lsSet } from "../../utils/storage.js";
import { LS_KEYS, MODAL_Z_INDEX } from "../../constants.js";
import { fmtFull } from "../../utils/format.js";

const DuplicateMergeModal = ({ leads, setLeads, onClose }) => {
  const toast = useToast();
  const groups = useMemo(() => {
    const map = {};
    leads.forEach(l => {
      const key = l.company.toLowerCase().trim();
      if (!map[key]) map[key] = [];
      map[key].push(l);
    });
    return Object.entries(map).filter(([, v]) => v.length > 1);
  }, [leads]);
  const [selected, setSelected] = useState(null);
  const [primary, setPrimary] = useState(null);
  const merge = () => {
    if (!selected || !primary) return;
    const group = selected[1];
    const master = group.find(l => l.id === primary);
    const others = group.filter(l => l.id !== primary);
    // Merge: take highest value, combine notes, keep master's data
    const merged = { ...master, value: Math.max(master.value, ...others.map(o => o.value || 0)), notes: [master.notes, ...others.map(o => o.notes)].filter(Boolean).join(" | ") };
    // Move others to recycle bin
    const bin = lsGet(LS_KEYS.recycleBin, []);
    others.forEach(o => bin.unshift({ module: "Leads", label: `${o.company} (merged)`, data: o, deletedAt: new Date().toISOString(), deletedBy: "merge" }));
    lsSet(LS_KEYS.recycleBin, bin);
    setLeads(leads.map(l => l.id === primary ? merged : l).filter(l => !others.some(o => o.id === l.id)));
    toast?.showToast(`Merged ${others.length + 1} records into one`, "success");
    setSelected(null); setPrimary(null);
  };
  return (
    <div role="dialog" aria-label="Merge duplicate leads" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={onClose}>
      <Card style={{ width: 680, maxHeight: "85vh", overflow: "auto", padding: 28 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>Find & Merge Duplicates</h3><button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button></div>
        {groups.length === 0 ? <p style={{ color: T.muted, fontSize: 13, textAlign: "center", padding: 24 }}>No duplicate records found.</p> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {groups.map((g, i) => (
              <div key={i} style={{ background: T.surface, border: `1px solid ${selected === g ? T.accent : T.border}`, borderRadius: 10, padding: 14, cursor: "pointer" }} onClick={() => { setSelected(g); setPrimary(g[1][0].id); }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ color: T.text, fontWeight: 700, fontSize: 13 }}>{g[0]} <span style={{ color: T.warm, fontSize: 11 }}>({g[1].length} records)</span></span>
                  {selected === g && <span style={{ color: T.accent, fontSize: 11, fontWeight: 600 }}>Selected for merge</span>}
                </div>
                {selected === g && g[1].map(l => (
                  <label key={l.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", cursor: "pointer", borderTop: `1px solid ${T.border}08` }}>
                    <input type="radio" name="primary" checked={primary === l.id} onChange={() => setPrimary(l.id)} style={{ width: 14, height: 14 }} />
                    <span style={{ color: T.text, fontSize: 12 }}><strong>#{l.id}</strong> · {l.contact} · {l.stage} · {fmtFull(l.value)}</span>
                    {primary === l.id && <span style={{ color: T.green, fontSize: 10, fontWeight: 700, background: `${T.green}15`, padding: "1px 6px", borderRadius: 8 }}>PRIMARY</span>}
                  </label>
                ))}
              </div>
            ))}
            {selected && <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
              <button onClick={() => { setSelected(null); setPrimary(null); }} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <button onClick={merge} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700 }}>Merge into Primary</button>
            </div>}
          </div>
        )}
      </Card>
    </div>
  );
};

export default DuplicateMergeModal;
