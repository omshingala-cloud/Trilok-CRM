/**
 * ElevenLabsPage — AI voice-calling console (cold calls + payment reminders)
 * powered by ElevenLabs Conversational AI. Provides:
 *   - Configuration form (API key, agent ids, from-number)
 *   - Cold-call list (filtered from leads with `type === "cold"`)
 *   - Payment-reminder list (filtered from overdue payments)
 *   - Call log
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 9
 * monolith breakup. Lives under `src/pages/` even though it's rendered
 * inside SettingsPage's AI tab — same pattern as the other AI pages.
 *
 * No backend wiring yet — `mockCall` adds simulated entries to the
 * in-memory `callLog`. Real ElevenLabs SDK integration hooks in here
 * later; the page contract (props + state) doesn't need to change.
 *
 * Takes `salesTeam` as a prop so `<SpAvatar>` can render the assigned
 * salesperson without reading the monolith's SALES_TEAM `let`.
 */
import { useState } from 'react';
import {
  Headphones, Settings, PhoneCall, CreditCard, Activity, Radio,
  Volume2, CheckCircle,
} from 'lucide-react';
import { T } from '../theme.js';
import { Card, Badge } from '../components/ui/primitives.jsx';
import { SpAvatar } from '../components/shared/SpAvatar.jsx';
import { SourceBadge } from '../components/shared/SourceBadge.jsx';
import { fmtFull as fmt } from '../utils/format.ts';

const COLD_CALL_SCRIPT = `Hi, I'm calling on behalf of Trilok Infratech, a leading precast concrete manufacturer from Surat, Gujarat — operating across 18 states since 2005.\n\nWe manufacture U Shape Drains, Box Culverts, FT Flumes, Earth Retaining Walls, and compound walls used in drainage, road, and infrastructure projects.\n\nMajor clients include L&T, NHAI, Reliance, NTPC, and several government bodies.\n\nI noticed you had an inquiry with us — would it be convenient to discuss your current project requirements this week?`;

const PAYMENT_SCRIPT = `Hi, this is an automated reminder from Trilok Infratech accounts team.\n\nThis is regarding invoice [INVOICE_ID] for ₹[AMOUNT], which was due on [DUE_DATE] and is currently outstanding.\n\nKindly arrange the payment at your earliest. For queries, call +91 97265 81000.\n\nThank you for your business.`;

export const ElevenLabsPage = ({ leads = [], payments = [], salesTeam = [] }) => {
  const [cfg, setCfg] = useState({ apiKey: '', coldAgentId: '', paymentAgentId: '', fromNumber: '' });
  const [tab, setTab] = useState('config');
  const [callLog, setCallLog] = useState([
    { id: 1, company: 'Surat Municipal Corp', contact: 'IAS Priya Sharma', phone: '+91 261 000 1234', callType: 'cold_call', status: 'completed', duration: '2m 34s', outcome: 'Interested - requested callback', time: '2026-02-28 10:12' },
    { id: 2, company: 'Tata Motors - Sanand',  contact: 'Rohan Shah',       phone: '+91 79345 67890', callType: 'cold_call', status: 'no_answer', duration: '—',     outcome: 'No answer - retry scheduled',   time: '2026-02-28 11:05' },
    { id: 3, company: 'L&T Construction',      contact: 'Kavita Patel',     phone: '+91 22987 65432', callType: 'payment_reminder', status: 'completed', duration: '1m 18s', outcome: 'Payment promised by 15 Mar', time: '2026-02-28 14:30' },
  ]);
  const [calling, setCalling] = useState(null);

  const coldLeads = leads.filter(l => l.type === 'cold' || l.stage === 'Inquiry / Lead');
  const overduePayments = payments.filter(p => p.status === 'Pending' && p.dueDate && new Date(p.dueDate) < new Date());

  const mockCall = (item, callType) => {
    setCalling(item.id || item.company);
    setTimeout(() => {
      setCalling(null);
      setCallLog(prev => [{
        id: Date.now(), company: item.company, contact: item.contact || '—',
        phone: item.phone || '—', callType, status: 'completed',
        duration: `${Math.floor(Math.random() * 3 + 1)}m ${Math.floor(Math.random() * 59)}s`,
        outcome: callType === 'cold_call' ? 'Lead interested — follow-up scheduled' : 'Payment reminder acknowledged',
        time: new Date().toLocaleString('en-IN'),
      }, ...prev]);
    }, 3000);
  };

  const statusC = { completed: T.green, no_answer: T.warm, failed: T.hot };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <div style={{ background: '#7c3aed', borderRadius: 8, padding: '6px 10px' }}><Headphones size={18} color="#fff" /></div>
            <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>ElevenLabs AI Calling</h2>
            <span style={{ background: '#7c3aed20', color: '#a855f7', border: '1px solid #7c3aed40', borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>AI VOICE</span>
          </div>
          <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>Automated AI voice calls for cold leads and payment reminders · Powered by ElevenLabs Conversational AI</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 8, padding: '8px 16px', textAlign: 'center' }}>
            <p style={{ color: T.hot, fontWeight: 800, fontSize: 20, margin: 0, fontFamily: 'Space Mono, monospace' }}>{overduePayments.length}</p>
            <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Overdue Payments</p>
          </div>
          <div style={{ background: T.coldDim, border: `1px solid ${T.cold}30`, borderRadius: 8, padding: '8px 16px', textAlign: 'center' }}>
            <p style={{ color: T.cold, fontWeight: 800, fontSize: 20, margin: 0, fontFamily: 'Space Mono, monospace' }}>{coldLeads.length}</p>
            <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Cold Leads</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: T.surface, borderRadius: 10, padding: 4, width: 'fit-content', border: `1px solid ${T.border}` }}>
        {[['config', Settings, 'Configuration'], ['cold', PhoneCall, 'Cold Calls'], ['payment', CreditCard, 'Payment Calls'], ['logs', Activity, 'Call Logs']].map(([id, Icon, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', background: tab === id ? T.card : 'transparent', color: tab === id ? T.text : T.muted, fontWeight: tab === id ? 700 : 400, fontSize: 13, fontFamily: 'inherit' }}>
            <Icon size={14} />{label}
            {id === 'payment' && overduePayments.length > 0 && <span style={{ background: T.hot, color: '#fff', borderRadius: 10, fontSize: 9, fontWeight: 800, padding: '1px 6px' }}>{overduePayments.length}</span>}
          </button>
        ))}
      </div>

      {tab === 'config' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Card style={{ padding: 22 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: '0 0 18px' }}>🔑 ElevenLabs API Setup</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[['ElevenLabs API Key', 'apiKey', 'xi_...', 'password'], ['Cold Call Agent ID', 'coldAgentId', 'agent_xxxxxxxxxxxxxxxx', 'text'], ['Payment Reminder Agent ID', 'paymentAgentId', 'agent_xxxxxxxxxxxxxxxx', 'text'], ['From Phone Number', 'fromNumber', '+91xxxxxxxxxx', 'text']].map(([label, key, ph, type]) => (
                <div key={key}>
                  <label style={{ color: T.muted, fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>{label}</label>
                  <input value={cfg[key]} onChange={e => setCfg(c => ({ ...c, [key]: e.target.value }))} type={type} placeholder={ph} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 12px', color: T.text, fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: 14, background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: '0 0 10px' }}>📋 Setup Steps</p>
              {['Sign up at elevenlabs.io', 'Go to Conversational AI → Agents', 'Create two agents: Cold Call + Payment Reminder', 'Copy each Agent ID above', 'Link Twilio phone number in ElevenLabs dashboard', 'Test a call from the tabs above'].map((s, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                  <span style={{ background: '#7c3aed20', color: '#a855f7', borderRadius: '50%', width: 18, height: 18, fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ color: T.muted, fontSize: 12 }}>{s}</span>
                </div>
              ))}
            </div>
          </Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Card style={{ padding: 22 }}>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: '0 0 12px' }}>📝 Cold Call Script</p>
              <textarea defaultValue={COLD_CALL_SCRIPT} rows={9} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 12px', color: T.text, fontSize: 12, outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit', lineHeight: 1.6 }} />
            </Card>
            <Card style={{ padding: 22 }}>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: '0 0 12px' }}>💳 Payment Reminder Script</p>
              <textarea defaultValue={PAYMENT_SCRIPT} rows={6} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 12px', color: T.text, fontSize: 12, outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit', lineHeight: 1.6 }} />
              <p style={{ color: T.muted, fontSize: 11, marginTop: 8 }}>Variables: [INVOICE_ID], [AMOUNT], [DUE_DATE] auto-filled per call</p>
            </Card>
          </div>
        </div>
      )}

      {tab === 'cold' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>{coldLeads.length} Cold & Inquiry Leads</p>
            <button onClick={() => coldLeads.slice(0, 3).forEach((l, i) => setTimeout(() => mockCall(l, 'cold_call'), i * 4000))} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
              <Radio size={14} /> Call All Cold Leads
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {coldLeads.map(lead => (
              <Card key={lead.id} style={{ padding: '14px 18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <SpAvatar salesTeam={salesTeam} spId={lead.assignedTo} size={36} />
                    <div>
                      <div style={{ display: 'flex', gap: 8, marginBottom: 3 }}>
                        <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{lead.company}</p>
                        <Badge type={lead.type} /><SourceBadge source={lead.source} />
                      </div>
                      <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>{lead.contact} · {lead.phone || 'No phone'} · {lead.location}</p>
                    </div>
                  </div>
                  {calling === lead.id ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: T.accent, fontSize: 13, fontWeight: 700 }}><Volume2 size={15} /> AI Calling...</span>
                  ) : (
                    <button onClick={() => mockCall(lead, 'cold_call')} style={{ display: 'flex', alignItems: 'center', gap: 7, background: '#7c3aed20', color: '#a855f7', border: '1px solid #7c3aed40', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>
                      <PhoneCall size={13} /> Call Now
                    </button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'payment' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>{overduePayments.length} Overdue Payments</p>
            <button style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.hotDim, color: T.hot, border: `1px solid ${T.hot}40`, borderRadius: 8, padding: '9px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
              <PhoneCall size={14} /> Remind All
            </button>
          </div>
          {overduePayments.length === 0 ? (
            <Card style={{ padding: 48, textAlign: 'center' }}><CheckCircle size={36} color={T.green} style={{ margin: '0 auto 12px' }} /><p style={{ color: T.green, fontWeight: 700, margin: 0 }}>No overdue payments!</p></Card>
          ) : overduePayments.map(p => {
            const days = Math.floor((new Date() - new Date(p.dueDate)) / 86400000);
            return (
              <Card key={p.id} style={{ padding: '14px 18px', marginBottom: 8, borderLeft: `3px solid ${T.hot}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{p.company}</p>
                    <p style={{ color: T.hot, fontSize: 12, margin: '3px 0 0', fontWeight: 600 }}>⚠️ {days} days overdue · Due: {p.dueDate}</p>
                    <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>{p.id} · {p.type}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <p style={{ color: T.hot, fontWeight: 800, fontSize: 15, fontFamily: 'Space Mono, monospace', margin: 0 }}>{fmt(p.amount)}</p>
                    <button onClick={() => mockCall({ id: p.id, company: p.company, contact: '—', phone: '—' }, 'payment_reminder')} style={{ display: 'flex', alignItems: 'center', gap: 7, background: T.hotDim, color: T.hot, border: `1px solid ${T.hot}40`, borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>
                      {calling === p.id ? <Volume2 size={13} /> : <PhoneCall size={13} />}
                      {calling === p.id ? 'Calling...' : 'Call Now'}
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'logs' && (
        <Card>
          <div style={{ padding: '14px 18px', borderBottom: `1px solid ${T.border}` }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>Call History ({callLog.length})</p>
          </div>
          {callLog.map((c, i) => (
            <div key={c.id} style={{ padding: '12px 18px', borderBottom: i < callLog.length - 1 ? `1px solid ${T.border}` : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ background: c.callType === 'cold_call' ? T.coldDim : T.hotDim, borderRadius: 8, padding: 8 }}>
                  <PhoneCall size={14} color={c.callType === 'cold_call' ? T.cold : T.hot} />
                </div>
                <div>
                  <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{c.company} · {c.contact}</p>
                  <p style={{ color: T.muted, fontSize: 12, margin: '2px 0 0' }}>{c.phone}</p>
                  <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0', fontStyle: 'italic' }}>{c.outcome}</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: statusC[c.status] || T.muted, background: `${statusC[c.status] || T.muted}18`, padding: '2px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700, display: 'block', marginBottom: 4 }}>{c.status.replace('_', ' ').toUpperCase()}</span>
                <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>{c.duration} · {c.time}</p>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};
