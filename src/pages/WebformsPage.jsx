/**
 * WebformsPage — manages embeddable HTML forms that auto-create leads.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 4
 * monolith breakup. Takes `salesTeam` as a prop so the "Assign To" select
 * stays reactive when the roster changes — the legacy inline version read
 * the module-scope `SALES_TEAM` global directly.
 *
 * The page owns its own state (the list of forms, the create/edit modal,
 * the preview-code modal). Generated HTML is hand-rolled per form — see
 * `generateHTML` below.
 */
import { useState } from 'react';
import { Plus, Edit3, Code, Trash, X, Eye, Copy } from 'lucide-react';
import { T, S } from '../theme.js';
import {
  MODAL_Z_INDEX, LS_KEYS, stageColors, SEED_WEBFORMS,
} from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import { printDocument } from '../utils/print.js';
import { useToast } from '../contexts/ToastContext.jsx';
import {
  Card, Btn, Input, Select,
} from '../components/ui/primitives.jsx';

const FIELD_OPTIONS = ["company", "contact", "phone", "email", "location", "product", "qty", "notes", "customerType", "source"];
const FIELD_LABELS = {
  company: "Company Name", contact: "Contact Person", phone: "Phone", email: "Email",
  location: "Location", product: "Product Interest", qty: "Quantity",
  notes: "Notes / Requirements", customerType: "Customer Type",
  source: "How did you hear about us?",
};

// Generates standalone HTML for a configured webform. Returns a fully self-
// contained string that the embedder can drop into any page.
const generateHTML = (wf) => {
  const inputFields = wf.fields.map(f => `<div style="margin-bottom:14px"><label style="display:block;font-weight:600;margin-bottom:4px;color:#333">${FIELD_LABELS[f] || f}</label><input name="${f}" ${f === "email" ? 'type="email"' : f === "phone" ? 'type="tel"' : 'type="text"'} required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;font-size:14px" /></div>`).join("\n");
  return `<!DOCTYPE html>
<html><head><title>${wf.name} - Trilok Infratech</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>*{box-sizing:border-box;margin:0}body{font-family:Arial,sans-serif;background:#f5f7fa;padding:20px}
.form-wrap{max-width:500px;margin:0 auto;background:#fff;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,0.1);padding:32px}
h2{color:#1a6fb5;margin-bottom:4px}p.sub{color:#666;margin-bottom:20px;font-size:14px}
button[type=submit]{width:100%;padding:12px;background:#1a6fb5;color:#fff;border:none;border-radius:8px;font-size:16px;font-weight:700;cursor:pointer}
button[type=submit]:hover{background:#155d96}</style></head>
<body><div class="form-wrap">
<h2>TRILOK INFRATECH</h2><p class="sub">${wf.name}</p>
<form action="${wf.redirect || '#'}" method="POST">
<input type="hidden" name="_assignTo" value="${wf.assignTo}" />
<input type="hidden" name="_stage" value="${wf.stage}" />
${inputFields}
<button type="submit">Submit Inquiry</button>
</form></div></body></html>`;
};

export const WebformsPage = ({ salesTeam = [] }) => {
  const [forms, setForms] = useState(() => lsGet(LS_KEYS.webforms, SEED_WEBFORMS));
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});
  const [preview, setPreview] = useState(null);
  const toast = useToast();

  const openNew = () => {
    setForm({ name: "", fields: ["company", "contact", "phone", "email"], assignTo: salesTeam[0]?.id || "", stage: "Inquiry", redirect: "", active: true });
    setShowModal(true);
  };

  const saveForm = () => {
    if (!form.name) return;
    const id = form.id || `wf_${Date.now()}`;
    const entry = { ...form, id, updatedAt: new Date().toISOString() };
    const next = form.id ? forms.map(f => f.id === form.id ? entry : f) : [...forms, entry];
    setForms(next); lsSet(LS_KEYS.webforms, next); setShowModal(false);
    toast?.showToast("Webform saved", "success");
  };

  const remove = (id) => {
    const next = forms.filter(f => f.id !== id);
    setForms(next); lsSet(LS_KEYS.webforms, next);
  };

  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div><h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Web Forms</h2><p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Embeddable HTML forms that auto-create leads</p></div>
        <button onClick={openNew} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accent, border: "none", borderRadius: 8, padding: "10px 18px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}><Plus size={16} /> New Form</button>
      </div>
      <Card style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th style={thS}>Form Name</th><th style={thS}>Fields</th><th style={thS}>Assign To</th><th style={thS}>Status</th><th style={thS}>Actions</th></tr></thead>
          <tbody>
            {forms.map(wf => (
              <tr key={wf.id}>
                <td style={tdS}><span style={{ fontWeight: 600 }}>{wf.name}</span></td>
                <td style={tdS}>{wf.fields?.length || 0} fields</td>
                <td style={tdS}>{wf.assignTo}</td>
                <td style={tdS}><span style={{ background: wf.active ? `${T.green}20` : `${T.muted}20`, color: wf.active ? T.green : T.muted, padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{wf.active ? "Active" : "Inactive"}</span></td>
                <td style={tdS}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => { setForm(wf); setShowModal(true); }} aria-label="Edit" title="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Edit3 size={13} /></button>
                    <button onClick={() => setPreview(wf)} aria-label="Preview / Get Code" title="Preview / Get Code" style={{ background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.green }}><Code size={13} /></button>
                    <button onClick={() => remove(wf.id)} aria-label="Delete" title="Delete" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.hot }}><Trash size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {forms.length === 0 && <tr><td colSpan={5} style={{ padding: 32, textAlign: "center", color: T.muted }}>No webforms yet. Create one to embed on your website.</td></tr>}
          </tbody>
        </table>
      </Card>
      {/* Create/Edit Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit web form" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setShowModal(false)}>
          <Card style={{ width: 540, maxHeight: "85vh", overflow: "auto", padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{form.id ? "Edit" : "New"} Web Form</h3><button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button></div>
            <div style={{ marginBottom: 14 }}><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Form Name *</label><Input value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Website Inquiry Form" /></div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 6 }}>Fields (check to include)</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                {FIELD_OPTIONS.map(f => (
                  <label key={f} style={{ display: "flex", alignItems: "center", gap: 6, color: T.text, fontSize: 12, cursor: "pointer" }}>
                    <input type="checkbox" checked={form.fields?.includes(f)} onChange={e => { const next = e.target.checked ? [...(form.fields || []), f] : (form.fields || []).filter(x => x !== f); setForm({ ...form, fields: next }); }} style={{ width: 14, height: 14 }} />{f}
                  </label>
                ))}
              </div>
            </div>
            <div style={{ ...S.grid2, marginBottom: 14 }}>
              <div><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Assign To</label><Select value={form.assignTo || salesTeam[0]?.id || ""} onChange={e => setForm({ ...form, assignTo: e.target.value })}>{salesTeam.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></div>
              <div><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Initial Stage</label><Select value={form.stage || "Inquiry"} onChange={e => setForm({ ...form, stage: e.target.value })}>{Object.keys(stageColors).map(s => <option key={s}>{s}</option>)}</Select></div>
            </div>
            <div style={{ marginBottom: 14 }}><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Redirect URL (after submit)</label><Input value={form.redirect || ""} onChange={e => setForm({ ...form, redirect: e.target.value })} placeholder="https://yoursite.com/thankyou" /></div>
            <label style={{ display: "flex", alignItems: "center", gap: 6, color: T.text, fontSize: 12, marginBottom: 16, cursor: "pointer" }}><input type="checkbox" checked={form.active !== false} onChange={e => setForm({ ...form, active: e.target.checked })} style={{ width: 14, height: 14 }} />Active</label>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <Btn onClick={saveForm}>Save Form</Btn>
            </div>
          </Card>
        </div>
      )}
      {/* Preview / Code Modal */}
      {preview && (
        <div role="dialog" aria-label="Web form embed code" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setPreview(null)}>
          <Card style={{ width: 700, maxHeight: "85vh", overflow: "auto", padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>Embed Code: {preview.name}</h3><button onClick={() => setPreview(null)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button></div>
            <p style={{ color: T.muted, fontSize: 12, marginBottom: 8 }}>Copy the HTML below and paste it into your website:</p>
            <textarea readOnly value={generateHTML(preview)} style={{ width: "100%", height: 300, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12, color: T.text, fontSize: 11, fontFamily: "Space Mono, monospace", resize: "vertical", outline: "none" }} onClick={e => e.target.select()} />
            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <button onClick={() => { navigator.clipboard?.writeText(generateHTML(preview)); toast?.showToast("HTML copied to clipboard", "success"); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accent, border: "none", borderRadius: 8, padding: "10px 18px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700 }}><Copy size={14} /> Copy HTML</button>
              <button onClick={() => printDocument(generateHTML(preview))} style={{ display: "flex", alignItems: "center", gap: 6, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 8, padding: "10px 18px", cursor: "pointer", color: T.green, fontSize: 13, fontWeight: 600 }}><Eye size={14} /> Preview</button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
