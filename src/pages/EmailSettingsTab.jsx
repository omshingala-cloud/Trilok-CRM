/**
 * EmailSettingsTab — SMTP config editor, email-template editor, and the
 * email-log viewer (toggled inline in the same Card).
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 7
 * monolith breakup. Lives under `src/pages/` even though it's a tab
 * (rather than a full page) — same level of self-containment as the
 * other pages and the SettingsPage extraction in a later round will
 * just import it.
 *
 * `resolveTemplate` + `simulateSendEmail` come from `email-engine.js`
 * so the in-file `executeWorkflows` runtime and this UI share one
 * implementation of merge-tag rendering and log writes.
 */
import { useState } from 'react';
import { MailOpen, ChevronRight, X } from 'lucide-react';
import { T, S } from '../theme.js';
import {
  LS_KEYS, MODAL_Z_INDEX, DEFAULT_SMTP_CONFIG, DEFAULT_EMAIL_TEMPLATES,
} from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import { sanitizeHTML } from '../utils/security.js';
import { resolveTemplate, simulateSendEmail } from '../utils/email-engine.js';
import { useToast } from '../contexts/ToastContext.jsx';
import { Card, Btn } from '../components/ui/primitives.jsx';

// Merge-tag chip palette + sample data used by the preview/test buttons.
// Kept local because they're presentation defaults specific to this UI,
// not config the rest of the app needs to see.
const MERGE_TAGS = ['company', 'contact', 'amount', 'date', 'salesperson', 'phone', 'email', 'quotationNo', 'soNumber', 'title', 'priority', 'source'];
const SAMPLE_DATA = {
  company: 'NHAI - NH48 Project', contact: 'Rajesh Kumar', amount: '₹34,00,000',
  date: '2026-03-22', salesperson: 'Prashant Bhai', phone: '+91 98765 00001',
  email: 'rajesh@nhai.gov.in', quotationNo: 'TI-Q-2026-001',
  soNumber: 'TI-SO-2026-001', title: 'Follow-up call', priority: 'High',
  source: 'IndiaMart',
};

export const EmailSettingsTab = () => {
  const toast = useToast();
  const [smtp, setSmtp] = useState(() => lsGet(LS_KEYS.smtpConfig, DEFAULT_SMTP_CONFIG));
  const [templates, setTemplates] = useState(() => lsGet(LS_KEYS.emailTemplates, DEFAULT_EMAIL_TEMPLATES));
  const [expandedTpl, setExpandedTpl] = useState(null);
  const [editTpl, setEditTpl] = useState({});
  const [previewTpl, setPreviewTpl] = useState(null);
  const [showLog, setShowLog] = useState(false);
  const emailLog = lsGet(LS_KEYS.emailLog, []);

  const saveSmtp = () => { lsSet(LS_KEYS.smtpConfig, smtp); toast?.showToast('SMTP configuration saved', 'success'); };
  const testConnection = () => { toast?.showToast('Testing connection...', 'info'); setTimeout(() => toast?.showToast('Connection successful (simulated)', 'success'), 1200); };

  const openEdit = (tpl) => { setExpandedTpl(tpl.id === expandedTpl ? null : tpl.id); setEditTpl({ ...tpl }); };
  const saveTpl = () => {
    const updated = templates.map(t => t.id === editTpl.id ? { ...editTpl, lastEdited: new Date().toISOString() } : t);
    setTemplates(updated); lsSet(LS_KEYS.emailTemplates, updated);
    toast?.showToast('Template saved', 'success'); setExpandedTpl(null);
  };
  const toggleTpl = (id) => {
    const updated = templates.map(t => t.id === id ? { ...t, enabled: !t.enabled } : t);
    setTemplates(updated); lsSet(LS_KEYS.emailTemplates, updated);
  };
  const sendTest = () => {
    const tpl = templates.find(t => t.id === editTpl.id);
    if (!tpl) return;
    const resolved = resolveTemplate(editTpl, SAMPLE_DATA);
    simulateSendEmail('test@example.com', resolved.subject, resolved.body, { triggeredBy: 'manual', templateId: tpl.id });
    toast?.showToast('Test email sent (simulated) to test@example.com', 'success');
  };

  const smtpField = (label, key, type = 'text') => (
    <div>
      <label style={{ color: T.muted, fontSize: 11, display: 'block', marginBottom: 4 }}>{label}</label>
      <input type={type} value={smtp[key] || ''} onChange={e => setSmtp({ ...smtp, [key]: type === 'number' ? Number(e.target.value) : e.target.value })} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
    </div>
  );

  return (
    <div>
      {/* SMTP Configuration */}
      <Card style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ color: T.text, fontSize: 15, fontWeight: 700, margin: '0 0 14px' }}>SMTP Configuration</h3>
        <div style={{ ...S.grid3, marginBottom: 14 }}>
          {smtpField('SMTP Host', 'host')}
          {smtpField('Port', 'port', 'number')}
          <div>
            <label style={{ color: T.muted, fontSize: 11, display: 'block', marginBottom: 4 }}>Encryption</label>
            <select value={smtp.encryption} onChange={e => setSmtp({ ...smtp, encryption: e.target.value })} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
              <option value="tls">TLS</option><option value="ssl">SSL</option><option value="none">None</option>
            </select>
          </div>
        </div>
        <div style={{ ...S.grid2, marginBottom: 14 }}>
          {smtpField('Username / Email', 'username')}
          {smtpField('Password', 'password', 'password')}
        </div>
        <div style={{ ...S.grid2, marginBottom: 14 }}>
          {smtpField('From Name', 'fromName')}
          {smtpField('From Email', 'fromEmail')}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Btn onClick={saveSmtp}>Save SMTP Config</Btn>
          <Btn variant="ghost" onClick={testConnection}>Test Connection</Btn>
        </div>
      </Card>

      {/* Email Templates */}
      <Card style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ color: T.text, fontSize: 15, fontWeight: 700, margin: 0 }}>Email Templates ({templates.length})</h3>
          <button onClick={() => setShowLog(!showLog)} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: '6px 14px', cursor: 'pointer', color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: 'inherit' }}>
            {showLog ? 'Templates' : `Email Log (${emailLog.length})`}
          </button>
        </div>

        {showLog ? (
          <div>
            {emailLog.length === 0 ? <p style={{ color: T.muted, fontSize: 13, textAlign: 'center', padding: 20 }}>No emails sent yet.</p> : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>
                  {['Time', 'Template', 'To', 'Subject', 'Status', 'Triggered By'].map(h => <th key={h} style={{ padding: '8px 10px', textAlign: 'left', fontSize: 10, fontWeight: 700, color: T.muted, textTransform: 'uppercase', borderBottom: `1px solid ${T.border}` }}>{h}</th>)}
                </tr></thead>
                <tbody>{emailLog.slice(0, 50).map(log => (
                  <tr key={log.id}>
                    <td style={{ padding: '6px 10px', fontSize: 11, color: T.muted, borderBottom: `1px solid ${T.border}08` }}>{new Date(log.timestamp).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                    <td style={{ padding: '6px 10px', fontSize: 12, color: T.text, borderBottom: `1px solid ${T.border}08` }}>{log.templateId || '—'}</td>
                    <td style={{ padding: '6px 10px', fontSize: 12, color: T.text, borderBottom: `1px solid ${T.border}08` }}>{log.to}</td>
                    <td style={{ padding: '6px 10px', fontSize: 12, color: T.text, borderBottom: `1px solid ${T.border}08`, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.subject}</td>
                    <td style={{ padding: '6px 10px', borderBottom: `1px solid ${T.border}08` }}><span style={{ background: `${T.green}20`, color: T.green, padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 600 }}>{log.status}</span></td>
                    <td style={{ padding: '6px 10px', fontSize: 11, color: T.muted, borderBottom: `1px solid ${T.border}08` }}>{log.triggeredBy}</td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {templates.map(tpl => (
              <div key={tpl.id}>
                <div onClick={() => openEdit(tpl)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: expandedTpl === tpl.id ? `${T.accent}08` : T.surface, border: `1px solid ${expandedTpl === tpl.id ? T.accent + '30' : T.border}`, borderRadius: 8, cursor: 'pointer' }}>
                  <MailOpen size={14} color={tpl.enabled ? T.accent : T.muted} />
                  <div style={{ flex: 1 }}>
                    <span style={{ color: T.text, fontSize: 13, fontWeight: 600 }}>{tpl.name}</span>
                    <span style={{ color: T.muted, fontSize: 11, marginLeft: 10 }}>{tpl.subject.substring(0, 50)}{tpl.subject.length > 50 ? '...' : ''}</span>
                  </div>
                  <button onClick={e => { e.stopPropagation(); toggleTpl(tpl.id); }} style={{ background: tpl.enabled ? `${T.green}20` : `${T.hot}20`, border: 'none', borderRadius: 12, padding: '3px 10px', cursor: 'pointer', color: tpl.enabled ? T.green : T.hot, fontSize: 10, fontWeight: 700 }}>{tpl.enabled ? 'ON' : 'OFF'}</button>
                  <ChevronRight size={14} color={T.muted} style={{ transform: expandedTpl === tpl.id ? 'rotate(90deg)' : 'none', transition: '0.2s' }} />
                </div>
                {expandedTpl === tpl.id && (
                  <div style={{ padding: 16, marginTop: 4, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8 }}>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ color: T.muted, fontSize: 11, display: 'block', marginBottom: 4 }}>Subject</label>
                      <input value={editTpl.subject || ''} onChange={e => setEditTpl({ ...editTpl, subject: e.target.value })} style={{ width: '100%', background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <label style={{ color: T.muted, fontSize: 11, display: 'block', marginBottom: 4 }}>Merge Tags</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {MERGE_TAGS.map(tag => <button key={tag} onClick={() => setEditTpl({ ...editTpl, body: (editTpl.body || '') + `{{${tag}}}` })} style={{ background: T.accentDim, border: `1px solid ${T.accent}20`, borderRadius: 4, padding: '2px 8px', cursor: 'pointer', color: T.accent, fontSize: 10, fontFamily: 'monospace' }}>{`{{${tag}}}`}</button>)}
                      </div>
                    </div>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ color: T.muted, fontSize: 11, display: 'block', marginBottom: 4 }}>Body (HTML)</label>
                      <textarea value={editTpl.body || ''} onChange={e => setEditTpl({ ...editTpl, body: e.target.value })} rows={10} style={{ width: '100%', background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 12, outline: 'none', fontFamily: 'monospace', resize: 'vertical' }} />
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Btn onClick={saveTpl}>Save Template</Btn>
                      <Btn variant="ghost" onClick={() => setPreviewTpl(editTpl)}>Preview</Btn>
                      <Btn variant="ghost" onClick={sendTest}>Send Test</Btn>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Preview Modal */}
      {previewTpl && (
        <div role="dialog" aria-label="Email template preview" style={{ position: 'fixed', inset: 0, background: '#00000099', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setPreviewTpl(null)}>
          <Card style={{ width: 700, maxHeight: '85vh', overflow: 'auto', padding: 0 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderBottom: `1px solid ${T.border}` }}>
              <div><p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>Email Preview</p><p style={{ color: T.muted, fontSize: 12, margin: '2px 0 0' }}>Subject: {resolveTemplate(previewTpl, SAMPLE_DATA).subject}</p></div>
              <button onClick={() => setPreviewTpl(null)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><X size={18} /></button>
            </div>
            <div style={{ padding: 20, background: '#fff', color: '#222', fontSize: 14, lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: sanitizeHTML(resolveTemplate(previewTpl, SAMPLE_DATA).body) }} />
          </Card>
        </div>
      )}
    </div>
  );
};
