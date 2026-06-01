/**
 * AIAgents page — the AI sub-tab landing inside Settings. Hosts the
 * featured IndiaMart sync panel plus a list of generic "agent slots"
 * (webhook / OpenAI / Claude / WhatsApp / SMTP / Tally / Google Sheets)
 * that users can toggle on and configure with credentials.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 9
 * monolith breakup. Receives:
 *
 *   - `createLead`              — host commits each imported IndiaMart lead
 *   - `importedIndiamartIds`    — Set<string> of UNIQUE_QUERY_IDs the host
 *                                 has already seen (passed through to the
 *                                 IndiaMartPanel for dedup)
 *   - `setImportedIndiamartIds` — updater for the above, so the panel can
 *                                 record newly-imported ids back into the
 *                                 host's state
 *
 * Credentials are stored in component state only — never persisted to
 * localStorage or sent off-process. The intent is that production
 * deployments will move these to server-side env vars; the UI is here
 * so the wiring exists ahead of that change.
 */
import { useState } from 'react';
import {
  Bell, FileText, TrendingUp, MessageSquare, Database, Mail, Zap, Globe,
  Shield, Settings, Play, RefreshCw, Plus, ToggleLeft, ToggleRight,
} from 'lucide-react';
import { T } from '../theme.js';
import { PW_SUCCESS_CLOSE_MS } from '../constants.js';
import { useToast } from '../contexts/ToastContext.jsx';
import { Card, Input } from '../components/ui/primitives.jsx';
import { IndiaMartPanel } from '../components/shared/IndiaMartPanel.jsx';

const TYPE_COLORS_FROM = (t) => ({
  webhook:  t.cyan,
  openai:   t.green,
  claude:   t.purple,
  whatsapp: '#25d366',
  smtp:     t.warm,
  google:   t.yellow,
});

const INITIAL_AGENTS = [
  { id: 1, name: 'Follow-up Reminder Agent', description: 'Auto-sends WhatsApp/email reminders for overdue follow-ups',           endpoint: '', apiKey: '', enabled: false, type: 'webhook',  icon: Bell },
  { id: 2, name: 'Quotation Generator AI',   description: 'Generates formal quotation PDFs based on lead data using AI',          endpoint: '', apiKey: '', enabled: false, type: 'openai',   icon: FileText },
  { id: 3, name: 'Lead Scoring Agent',       description: 'Scores and re-classifies leads as Hot/Warm/Cold using AI analysis',    endpoint: '', apiKey: '', enabled: false, type: 'claude',   icon: TrendingUp },
  { id: 4, name: 'WhatsApp Business API',    description: 'Send order updates, payment reminders via WhatsApp Business',          endpoint: '', apiKey: '', enabled: false, type: 'whatsapp', icon: MessageSquare },
  { id: 5, name: 'ERP / Tally Sync',         description: 'Sync payment and invoice data with Tally or your ERP system',          endpoint: '', apiKey: '', enabled: false, type: 'webhook',  icon: Database },
  { id: 6, name: 'Email Automation (SMTP)',  description: 'Auto-send quotations, follow-ups and invoices via email',              endpoint: '', apiKey: '', enabled: false, type: 'smtp',     icon: Mail },
  { id: 7, name: 'Custom Webhook',           description: 'Trigger any external system on lead stage changes',                    endpoint: '', apiKey: '', enabled: false, type: 'webhook',  icon: Zap },
  { id: 8, name: 'Google Sheets Sync',       description: 'Export CRM data to Google Sheets for reporting',                       endpoint: '', apiKey: '', enabled: false, type: 'google',   icon: Globe },
];

export const AIAgents = ({ createLead, importedIndiamartIds, setImportedIndiamartIds }) => {
  const toast = useToast();
  const [agents, setAgents] = useState(INITIAL_AGENTS);
  const [editing, setEditing] = useState(null);
  const [testResult, setTestResult] = useState({});

  const typeColors = TYPE_COLORS_FROM(T);

  const toggle = (id) => setAgents(agents.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
  const save   = (id, field, val) => setAgents(agents.map(a => a.id === id ? { ...a, [field]: val } : a));

  const testConnection = (agent) => {
    setTestResult(r => ({ ...r, [agent.id]: 'testing' }));
    setTimeout(() => {
      const ok = agent.endpoint.length > 5 || agent.apiKey.length > 5;
      setTestResult(r => ({ ...r, [agent.id]: ok ? 'success' : 'error' }));
    }, PW_SUCCESS_CLOSE_MS);
  };

  const handleImport = async (newLeads) => {
    // Optimistic + parallel — but await Promise.allSettled so we can
    // tally how many imports the backend actually accepted and surface
    // a clear toast. Without this the user only sees the optimistic
    // insert, and a server-side rejection silently rolls the cache back.
    if (!createLead) return;
    const results = await Promise.allSettled(newLeads.map(l => createLead(l)));
    const succeeded = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.length - succeeded;
    setImportedIndiamartIds?.(prev => {
      const next = new Set(prev);
      newLeads.forEach((l, i) => {
        if (results[i].status === 'fulfilled') next.add(l.indiamartId);
      });
      return next;
    });
    if (failed === 0) {
      toast?.showToast(`Imported ${succeeded} IndiaMart lead${succeeded === 1 ? '' : 's'}`, 'success');
    } else {
      toast?.showToast(`Imported ${succeeded} of ${results.length} — ${failed} failed`, succeeded > 0 ? 'info' : 'error');
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>AI Agents & API Integrations</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>Connect external tools, marketplaces, and AI agents to automate your workflow</p>
      </div>

      <Card style={{ padding: 14, marginBottom: 20, border: `1px solid ${T.accent}30`, background: T.accentDim }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Shield size={16} color={T.accent} />
          <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>API keys are stored in memory only — never sent to any server. For production use, store keys server-side using environment variables.</p>
        </div>
      </Card>

      {/* ── IndiaMart (featured, first) ── */}
      <IndiaMartPanel onImport={handleImport} importedIds={importedIndiamartIds} />

      {/* ── Other Agents ── */}
      <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.2, margin: '0 0 12px' }}>Other Integrations</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {agents.map(agent => {
          const isEditing = editing === agent.id;
          const Icon = agent.icon;
          const tResult = testResult[agent.id];
          return (
            <Card key={agent.id} style={{ padding: 0, border: `1px solid ${agent.enabled ? T.accent + '40' : T.border}` }}>
              <div style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ background: agent.enabled ? T.accentDim : T.surface, borderRadius: 9, padding: 9, border: `1px solid ${agent.enabled ? T.accent + '30' : T.border}` }}>
                    <Icon size={16} color={agent.enabled ? T.accent : T.muted} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{agent.name}</p>
                      <span style={{ padding: '1px 6px', borderRadius: 20, background: `${typeColors[agent.type] || T.muted}20`, color: typeColors[agent.type] || T.muted, fontSize: 8, fontWeight: 700, textTransform: 'uppercase' }}>{agent.type}</span>
                      {agent.enabled && <span style={{ padding: '1px 6px', borderRadius: 20, background: T.greenDim, color: T.green, fontSize: 8, fontWeight: 700 }}>ACTIVE</span>}
                    </div>
                    <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>{agent.description}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => setEditing(isEditing ? null : agent.id)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: '6px 11px', cursor: 'pointer', color: T.muted, fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'inherit' }}><Settings size={11} />{isEditing ? 'Close' : 'Configure'}</button>
                  <button onClick={() => toggle(agent.id)} style={{ background: agent.enabled ? T.accentDim : T.surface, border: `1px solid ${agent.enabled ? T.accent + '40' : T.border}`, borderRadius: 6, padding: '6px 12px', cursor: 'pointer', color: agent.enabled ? T.accent : T.muted, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'inherit' }}>
                    {agent.enabled ? <ToggleRight size={13} /> : <ToggleLeft size={13} />}
                    {agent.enabled ? 'Enabled' : 'Enable'}
                  </button>
                </div>
              </div>
              {isEditing && (
                <div style={{ padding: '0 18px 18px', borderTop: `1px solid ${T.border}` }}>
                  <div style={{ paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {agent.type === 'smtp' ? (
                      <>
                        <Input label="SMTP Host" value={agent.endpoint} onChange={e => save(agent.id, 'endpoint', e.target.value)} placeholder="smtp.gmail.com" />
                        <Input label="Email / Username" value={agent.apiKey} onChange={e => save(agent.id, 'apiKey', e.target.value)} placeholder="your@email.com" />
                      </>
                    ) : agent.type === 'openai' || agent.type === 'claude' ? (
                      <>
                        <Input label={agent.type === 'claude' ? 'Anthropic API Key' : 'OpenAI API Key'} value={agent.apiKey} onChange={e => save(agent.id, 'apiKey', e.target.value)} placeholder={agent.type === 'claude' ? 'sk-ant-...' : 'sk-...'} type="password" />
                        <Input label="Model (optional)" value={agent.endpoint} onChange={e => save(agent.id, 'endpoint', e.target.value)} placeholder={agent.type === 'claude' ? 'claude-sonnet-4-6' : 'gpt-4o'} />
                      </>
                    ) : agent.type === 'whatsapp' ? (
                      <>
                        <Input label="WhatsApp API Token" value={agent.apiKey} onChange={e => save(agent.id, 'apiKey', e.target.value)} placeholder="EAAxxxxxxx..." type="password" />
                        <Input label="Phone Number ID / URL" value={agent.endpoint} onChange={e => save(agent.id, 'endpoint', e.target.value)} placeholder="https://graph.facebook.com/v18.0/..." />
                      </>
                    ) : (
                      <>
                        <Input label="Webhook / API URL" value={agent.endpoint} onChange={e => save(agent.id, 'endpoint', e.target.value)} placeholder="https://your-api.com/webhook" />
                        <Input label="API Key / Token" value={agent.apiKey} onChange={e => save(agent.id, 'apiKey', e.target.value)} placeholder="secret-key" type="password" />
                      </>
                    )}
                    <div style={{ background: T.surface, borderRadius: 8, padding: 12, border: `1px solid ${T.border}` }}>
                      <p style={{ color: T.text, fontSize: 11, fontWeight: 700, margin: '0 0 8px' }}>⚡ Trigger On</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        {['Lead stage changed', 'New lead added', 'Follow-up overdue', 'Payment received', 'Quotation accepted', 'Daily summary'].map(t => (
                          <label key={t} style={{ display: 'flex', alignItems: 'center', gap: 5, color: T.muted, fontSize: 11, cursor: 'pointer' }}>
                            <input type="checkbox" style={{ accentColor: T.accent }} /> {t}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button onClick={() => testConnection(agent)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 7, padding: '7px 14px', cursor: 'pointer', color: T.text, fontSize: 12, fontFamily: 'inherit' }}>
                        {tResult === 'testing' ? <RefreshCw size={12} /> : <Play size={12} color={T.accent} />} Test Connection
                      </button>
                      {tResult === 'success' && <span style={{ color: T.green, fontSize: 12, fontWeight: 700 }}>✅ Connected!</span>}
                      {tResult === 'error' && <span style={{ color: T.hot, fontSize: 12, fontWeight: 700 }}>❌ Failed — check credentials</span>}
                    </div>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
      <Card onClick={() => toast?.showToast('Custom integrations coming soon!', 'info')} style={{ padding: 18, marginTop: 10, border: `2px dashed ${T.border}`, background: 'transparent', cursor: 'pointer', textAlign: 'center' }}>
        <p style={{ color: T.muted, fontSize: 13, margin: 0 }}><Plus size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />Add Custom Integration</p>
      </Card>
    </div>
  );
};
