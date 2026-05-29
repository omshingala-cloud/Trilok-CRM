/**
 * SettingsPage — admin-only container for every system-wide configuration
 * surface: company profile, appearance, lead pipeline, notifications,
 * users, terms & conditions, email, roles, auto-numbering, login history,
 * recurring invoices, and the AI integrations.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 8
 * monolith breakup. By the time this page extracts, every sub-tab is
 * already in `src/pages/` (rounds 5 + 7), so this file is mostly the
 * container UI — the tab nav, the per-tab forms that are still inline
 * (Company / Appearance / Pipeline / Notifications / Terms / Roles), and
 * the wiring to the extracted children.
 *
 * Two boundary cleanups
 * ---------------------
 *   1. **`SALES_TEAM = next` → `onTeamChange` prop.** UserManagement
 *      already takes `onTeamChange`; SettingsPage forwards the same prop
 *      from AppMain so the legacy global write still happens but at the
 *      monolith boundary instead of mid-render.
 *
 *   2. **AI sub-tab content → `renderAITab(aiSubTab)` render prop.** The
 *      four AI components (AIAgents, ElevenLabsPage, IndiaMart,
 *      MetaLeadsPage) are still in the monolith — they each have their
 *      own dependencies and will extract in later rounds. For now,
 *      AppMain hands SettingsPage a `renderAITab` function that maps the
 *      sub-tab id to the right component. SettingsPage owns the sub-tab
 *      state and tab nav UI; the host owns the page mapping.
 */
import { useState } from 'react';
import {
  Building, Palette, Layers, Bell, UserCog, FileText, Mail, Crown, Hash,
  Shield, Repeat, Bot, X, Image, Upload, CheckCircle, Moon, Sun, Plus,
  ToggleLeft, ToggleRight, Headphones, ShoppingBag, Globe,
} from 'lucide-react';
import { T, S, _savedTheme } from '../theme.js';
import {
  LS_KEYS, DEFAULT_COMPANY_PROFILE, DEFAULT_NOTIFICATION_PREFS,
  DEFAULT_LEAD_STAGES, DEFAULT_TERMS, FEEDBACK_MSG_DURATION_MS,
  USER_ROLES_HIERARCHY, DEFAULT_PERMISSIONS_V2,
} from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import {
  validateFile, ALLOWED_IMAGE_TYPES, MAX_LOGO_SIZE,
} from '../utils/file-validation.js';
import { useAuth } from '../contexts/AuthContext.js';
import { Card, Btn, Input } from '../components/ui/primitives.jsx';
import { UserManagement } from './UserManagement.jsx';
import { EmailSettingsTab } from './EmailSettingsTab.jsx';
import { ModuleNumberingSettings } from './ModuleNumberingSettings.jsx';
import { LoginHistoryTab } from './LoginHistoryTab.jsx';
import { RecurringInvoicesTab } from './RecurringInvoicesTab.jsx';
// Phase 4 R9 — AI sub-tabs extracted. SettingsPage now imports them
// directly instead of going through the round-8 `renderAITab` render
// prop. The host (AppMain) hands them their data via `aiProps`.
import { AIAgents } from './AIAgents.jsx';
import { ElevenLabsPage } from './ElevenLabsPage.jsx';
import { IndiaMart } from './IndiaMart.jsx';
import { MetaLeadsPage } from './MetaLeadsPage.jsx';

const TABS = [
  { id: 'company',       label: 'Company Profile',     icon: Building },
  { id: 'appearance',    label: 'Appearance',          icon: Palette },
  { id: 'pipeline',      label: 'Lead Pipeline',       icon: Layers },
  { id: 'notifications', label: 'Notifications',       icon: Bell },
  { id: 'users',         label: 'User Management',     icon: UserCog },
  { id: 'terms',         label: 'Terms & Conditions',  icon: FileText },
  { id: 'email',         label: 'Email',               icon: Mail },
  { id: 'roles',         label: 'Roles & Hierarchy',   icon: Crown },
  { id: 'numbering',     label: 'Auto-Numbering',      icon: Hash },
  { id: 'loginhistory',  label: 'Login History',       icon: Shield },
  { id: 'recurring',     label: 'Recurring Invoices',  icon: Repeat },
  { id: 'ai',            label: 'AI',                  icon: Bot },
];

const AI_SUB_TABS = [
  { id: 'agents',     icon: Bot,         label: 'AI Agents' },
  { id: 'elevenlabs', icon: Headphones,  label: 'AI Calling' },
  { id: 'indiamart',  icon: ShoppingBag, label: 'IndiaMart' },
  { id: 'meta',       icon: Globe,       label: 'Meta Leads' },
];

export const SettingsPage = ({ onTeamChange, aiProps = {} }) => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('company');
  const [aiSubTab, setAiSubTab] = useState('agents');
  const [companyProfile, setCompanyProfile] = useState(() => lsGet(LS_KEYS.companyProfile, DEFAULT_COMPANY_PROFILE));
  const [companySaveMsg, setCompanySaveMsg] = useState('');
  const [notifPrefs, setNotifPrefs] = useState(() => lsGet(LS_KEYS.notificationPrefs, DEFAULT_NOTIFICATION_PREFS));
  const [notifSaveMsg, setNotifSaveMsg] = useState('');
  const [stages, setStages] = useState(() => lsGet(LS_KEYS.leadStages, DEFAULT_LEAD_STAGES));
  const [editingStage, setEditingStage] = useState(null);
  const [newStageName, setNewStageName] = useState('');
  const [newStageColor, setNewStageColor] = useState('#1a8cff');
  const [pipelineSaveMsg, setPipelineSaveMsg] = useState('');
  const [tcQuote, setTcQuote] = useState(() => lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).quotation || DEFAULT_TERMS.quotation);
  const [tcSO, setTcSO] = useState(() => lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).salesOrder || DEFAULT_TERMS.salesOrder);
  const [tcSaveMsg, setTcSaveMsg] = useState('');

  if (currentUser?.role !== 'admin') {
    return <div style={{ padding: 48, textAlign: 'center', color: T.muted }}>Access denied. Admin only.</div>;
  }

  const saveCompanyProfile = () => {
    lsSet(LS_KEYS.companyProfile, companyProfile);
    setCompanySaveMsg('Company profile saved!');
    setTimeout(() => setCompanySaveMsg(''), FEEDBACK_MSG_DURATION_MS);
  };

  const saveNotifPrefs = () => {
    lsSet(LS_KEYS.notificationPrefs, notifPrefs);
    setNotifSaveMsg('Notification preferences saved!');
    setTimeout(() => setNotifSaveMsg(''), FEEDBACK_MSG_DURATION_MS);
  };

  const updateStage = (index, field, value) => {
    const updated = stages.map((s, i) => i === index ? { ...s, [field]: value } : s);
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
  };

  const moveStage = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= stages.length) return;
    const updated = [...stages];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
  };

  const addStage = () => {
    if (!newStageName.trim()) return;
    const updated = [...stages, { name: newStageName.trim(), color: newStageColor }];
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
    setNewStageName('');
    setNewStageColor('#1a8cff');
    setPipelineSaveMsg('Stage added!');
    setTimeout(() => setPipelineSaveMsg(''), FEEDBACK_MSG_DURATION_MS);
  };

  const removeStage = (index) => {
    if (stages.length <= 2) return;
    const updated = stages.filter((_, i) => i !== index);
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
  };

  const toggleNotif = (key) => {
    const updated = { ...notifPrefs, [key]: !notifPrefs[key] };
    setNotifPrefs(updated);
    lsSet(LS_KEYS.notificationPrefs, updated);
  };

  const notifToggleBtn = (key, on) => ({
    display: 'flex', alignItems: 'center', gap: 6,
    background: on ? `${T.green}15` : T.surface, border: `1px solid ${on ? T.green + '40' : T.border}`,
    borderRadius: 8, padding: '6px 14px', cursor: 'pointer', color: on ? T.green : T.muted,
    fontSize: 11, fontWeight: 700, fontFamily: 'inherit',
  });

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 18 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Settings</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>Manage company profile, pipeline, notifications, users, and AI integrations</p>
      </div>

      {/* Tab Bar */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: `1px solid ${T.border}` }}>
        {TABS.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '10px 18px', border: 'none', cursor: 'pointer',
              background: 'transparent', color: active ? T.accent : T.muted, fontSize: 13, fontWeight: active ? 700 : 500,
              fontFamily: 'inherit', borderBottom: active ? `2px solid ${T.accent}` : '2px solid transparent', marginBottom: -1,
            }}><Icon size={15} /> {tab.label}</button>
          );
        })}
      </div>

      {/* ─── Company Profile Tab ─── */}
      {activeTab === 'company' && (
        <Card style={{ padding: 24, maxWidth: 640 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 16px' }}>Company Information</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input label="Company Name" value={companyProfile.name} onChange={e => setCompanyProfile(p => ({ ...p, name: e.target.value }))} placeholder="Your company name" />
            <Input label="Address" value={companyProfile.address} onChange={e => setCompanyProfile(p => ({ ...p, address: e.target.value }))} placeholder="Street address" />
            <div style={S.grid2g14}>
              <Input label="City" value={companyProfile.city} onChange={e => setCompanyProfile(p => ({ ...p, city: e.target.value }))} placeholder="e.g. Surat" />
              <Input label="State" value={companyProfile.state} onChange={e => setCompanyProfile(p => ({ ...p, state: e.target.value }))} placeholder="e.g. Gujarat" />
            </div>
            <div style={S.grid2g14}>
              <Input label="GST Number" value={companyProfile.gst} onChange={e => setCompanyProfile(p => ({ ...p, gst: e.target.value }))} placeholder="e.g. 24AAACT1234F1ZH" />
              <Input label="Phone" value={companyProfile.phone} onChange={e => setCompanyProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+91 97265 81000" />
            </div>
            <Input label="Email" value={companyProfile.email} onChange={e => setCompanyProfile(p => ({ ...p, email: e.target.value }))} placeholder="sales@trilokinfratech.com" />
            <div>
              <label style={{ display: 'block', color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 6 }}>Company Logo</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 72, height: 72, borderRadius: 10, border: `2px dashed ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: T.surface, flexShrink: 0 }}>
                  {companyProfile.logoData ? (
                    <img src={companyProfile.logoData} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  ) : (
                    <Image size={24} style={{ color: T.muted }} />
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: T.accentDim, color: T.accent, border: `1px solid ${T.accent}30`, borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    <Upload size={13} /> Upload Logo
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const err = validateFile(file, { allowedTypes: ALLOWED_IMAGE_TYPES, maxSize: MAX_LOGO_SIZE, label: 'Logo' });
                      if (err) { alert(err); return; }
                      const reader = new FileReader();
                      reader.onload = () => setCompanyProfile(p => ({ ...p, logoData: reader.result }));
                      reader.readAsDataURL(file);
                    }} />
                  </label>
                  {companyProfile.logoData && (
                    <button onClick={() => setCompanyProfile(p => ({ ...p, logoData: '' }))} style={{ background: 'none', border: 'none', color: T.hot, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', padding: 0 }}>Remove logo</button>
                  )}
                  <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>PNG, JPG or SVG. Max 500KB.</p>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 4 }}>
              <Btn onClick={saveCompanyProfile}>Save Profile</Btn>
              {companySaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>{companySaveMsg}</span>}
            </div>
          </div>
        </Card>
      )}

      {/* ─── Appearance Tab ─── */}
      {activeTab === 'appearance' && (
        <Card style={{ padding: 24, maxWidth: 640 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 16px' }}>Theme</p>
          <div style={S.grid2g14}>
            {[
              { id: 'dark',  label: 'Dark Mode',  icon: Moon, desc: 'Dark background with light text',  colors: { bg: '#080b12', card: '#111927', text: '#e8eef6', accent: '#1a8cff' } },
              { id: 'light', label: 'Light Mode', icon: Sun,  desc: 'Light background with dark text',  colors: { bg: '#f0f2f5', card: '#ffffff', text: '#1a1d23', accent: '#1a8cff' } },
            ].map(theme => {
              const active = _savedTheme === theme.id;
              const Icon = theme.icon;
              return (
                <div key={theme.id} onClick={() => { localStorage.setItem('trilok_theme', theme.id); window.location.reload(); }}
                  style={{ padding: 16, borderRadius: 10, border: `2px solid ${active ? T.accent : T.border}`, background: active ? T.accentDim : T.surface, cursor: 'pointer', transition: 'all 0.15s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <Icon size={16} style={{ color: active ? T.accent : T.muted }} />
                    <span style={{ color: active ? T.accent : T.text, fontSize: 14, fontWeight: 700 }}>{theme.label}</span>
                    {active && <CheckCircle size={14} style={{ color: T.accent, marginLeft: 'auto' }} />}
                  </div>
                  <div style={{ width: '100%', height: 48, borderRadius: 6, background: theme.colors.bg, border: `1px solid ${T.border}`, overflow: 'hidden', display: 'flex', alignItems: 'center', padding: '0 8px', gap: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: theme.colors.accent }} />
                    <div style={{ flex: 1, height: 6, borderRadius: 3, background: theme.colors.card, border: `1px solid ${theme.id === 'dark' ? '#1e2d42' : '#dce1e8'}` }} />
                    <div style={{ width: 24, height: 6, borderRadius: 3, background: theme.colors.text, opacity: 0.3 }} />
                  </div>
                  <p style={{ color: T.muted, fontSize: 11, margin: '8px 0 0' }}>{theme.desc}</p>
                </div>
              );
            })}
          </div>
          {companyProfile.logoData && (
            <>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '24px 0 12px' }}>Logo Preview</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                <img src={companyProfile.logoData} alt="Logo" style={{ width: 40, height: 40, objectFit: 'contain', borderRadius: 6 }} />
                <span style={{ color: T.text, fontSize: 13, fontWeight: 700 }}>{companyProfile.name || 'Your Company'}</span>
              </div>
            </>
          )}
        </Card>
      )}

      {/* ─── Lead Pipeline Tab ─── */}
      {activeTab === 'pipeline' && (
        <div style={{ maxWidth: 640 }}>
          <Card style={{ padding: 24 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 16px' }}>Pipeline Stages</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {stages.map((stage, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                  <span style={{ color: T.muted, fontSize: 12, fontWeight: 700, width: 20, textAlign: 'center' }}>{idx + 1}</span>
                  <input type="color" value={stage.color} onChange={e => updateStage(idx, 'color', e.target.value)} style={{ width: 28, height: 28, border: 'none', borderRadius: 4, cursor: 'pointer', background: 'transparent' }} />
                  {editingStage === idx ? (
                    <input value={stage.name} onChange={e => updateStage(idx, 'name', e.target.value)} onBlur={() => setEditingStage(null)} onKeyDown={e => e.key === 'Enter' && setEditingStage(null)} autoFocus
                      style={{ flex: 1, background: T.card, border: `1px solid ${T.accent}`, borderRadius: 6, padding: '5px 10px', color: T.text, fontSize: 13, fontFamily: 'inherit', outline: 'none' }} />
                  ) : (
                    <span onClick={() => setEditingStage(idx)} style={{ flex: 1, color: T.text, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>{stage.name}</span>
                  )}
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => moveStage(idx, -1)} disabled={idx === 0} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 4, padding: '4px 8px', cursor: idx === 0 ? 'not-allowed' : 'pointer', color: T.muted, fontSize: 11, fontFamily: 'inherit', opacity: idx === 0 ? 0.3 : 1 }}>Up</button>
                    <button onClick={() => moveStage(idx, 1)} disabled={idx === stages.length - 1} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 4, padding: '4px 8px', cursor: idx === stages.length - 1 ? 'not-allowed' : 'pointer', color: T.muted, fontSize: 11, fontFamily: 'inherit', opacity: idx === stages.length - 1 ? 0.3 : 1 }}>Down</button>
                    <button onClick={() => removeStage(idx)} aria-label="Close" disabled={stages.length <= 2} style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 4, padding: '4px 8px', cursor: stages.length <= 2 ? 'not-allowed' : 'pointer', color: T.hot, fontSize: 11, fontFamily: 'inherit', opacity: stages.length <= 2 ? 0.3 : 1 }}><X size={11} /></button>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 14, alignItems: 'flex-end' }}>
              <input type="color" value={newStageColor} onChange={e => setNewStageColor(e.target.value)} style={{ width: 28, height: 28, border: 'none', borderRadius: 4, cursor: 'pointer', background: 'transparent', marginBottom: 2 }} />
              <div style={{ flex: 1 }}>
                <Input label="New Stage Name" value={newStageName} onChange={e => setNewStageName(e.target.value)} placeholder="e.g. Quality Check" />
              </div>
              <Btn variant="ghost" onClick={addStage} style={{ padding: '9px 14px' }}><Plus size={13} /> Add</Btn>
            </div>
            {pipelineSaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600, marginTop: 8, display: 'block' }}>{pipelineSaveMsg}</span>}
          </Card>
          <p style={{ color: T.muted, fontSize: 11, marginTop: 10 }}>Note: Renaming or reordering stages affects display only. Existing leads retain their current stage values.</p>
        </div>
      )}

      {/* ─── Notifications Tab ─── */}
      {activeTab === 'notifications' && (
        <Card style={{ padding: 24, maxWidth: 640 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 16px' }}>Notification Preferences</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { key: 'followUpReminder',   label: 'Follow-up Reminders', desc: 'Show reminders for upcoming follow-up dates' },
              { key: 'overdueAlert',       label: 'Overdue Task Alerts', desc: 'Highlight overdue tasks and show alerts' },
              { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive email alerts (requires SMTP setup in AI Agents)' },
            ].map(({ key, label, desc }) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                <div>
                  <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{label}</p>
                  <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>{desc}</p>
                </div>
                <button onClick={() => toggleNotif(key)} style={notifToggleBtn(key, notifPrefs[key])}>
                  {notifPrefs[key] ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                  {notifPrefs[key] ? 'ON' : 'OFF'}
                </button>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <div>
                <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>Reminder Days Before Due</p>
                <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>How many days before due date to show reminder</p>
              </div>
              <select value={notifPrefs.reminderDaysBefore} onChange={e => { const updated = { ...notifPrefs, reminderDaysBefore: Number(e.target.value) }; setNotifPrefs(updated); lsSet(LS_KEYS.notificationPrefs, updated); }}
                style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '6px 12px', color: T.text, fontSize: 13, fontFamily: 'inherit' }}>
                {[1, 2, 3, 5, 7].map(d => <option key={d} value={d}>{d} day{d > 1 ? 's' : ''}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 4 }}>
              <Btn onClick={saveNotifPrefs}>Save Preferences</Btn>
              {notifSaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>{notifSaveMsg}</span>}
            </div>
          </div>
        </Card>
      )}

      {/* ─── User Management Tab ─── */}
      {activeTab === 'users' && <UserManagement onTeamChange={onTeamChange} />}

      {/* ─── Terms & Conditions Tab ─── */}
      {activeTab === 'terms' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <Card style={{ padding: 24 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 6px' }}>Quotation Terms & Conditions</p>
            <p style={{ color: T.muted, fontSize: 12, margin: '0 0 14px' }}>These terms auto-populate on every new quotation PDF. One term per line.</p>
            {tcQuote.map((term, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                <span style={{ color: T.muted, fontSize: 11, fontWeight: 700, minWidth: 20 }}>{i + 1}.</span>
                <input value={term} onChange={e => { const u = [...tcQuote]; u[i] = e.target.value; setTcQuote(u); }} style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 12, fontFamily: 'inherit', outline: 'none' }} />
                <button onClick={() => setTcQuote(tcQuote.filter((_, j) => j !== i))} aria-label="Remove" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: '6px 8px', cursor: 'pointer', color: T.hot, fontFamily: 'inherit' }} title="Remove"><X size={12} /></button>
              </div>
            ))}
            <button onClick={() => setTcQuote([...tcQuote, ''])} style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: '6px 14px', cursor: 'pointer', color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: 'inherit', marginTop: 4 }}><Plus size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />Add Term</button>
          </Card>

          <Card style={{ padding: 24 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 6px' }}>Sales Order Terms & Conditions</p>
            <p style={{ color: T.muted, fontSize: 12, margin: '0 0 14px' }}>These terms auto-populate on every new Sales Order. One term per line.</p>
            {tcSO.map((term, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                <span style={{ color: T.muted, fontSize: 11, fontWeight: 700, minWidth: 20 }}>{i + 1}.</span>
                <input value={term} onChange={e => { const u = [...tcSO]; u[i] = e.target.value; setTcSO(u); }} style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 12, fontFamily: 'inherit', outline: 'none' }} />
                <button onClick={() => setTcSO(tcSO.filter((_, j) => j !== i))} aria-label="Remove" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: '6px 8px', cursor: 'pointer', color: T.hot, fontFamily: 'inherit' }} title="Remove"><X size={12} /></button>
              </div>
            ))}
            <button onClick={() => setTcSO([...tcSO, ''])} style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: '6px 14px', cursor: 'pointer', color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: 'inherit', marginTop: 4 }}><Plus size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />Add Term</button>
          </Card>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button onClick={() => {
              lsSet(LS_KEYS.termsConditions, { quotation: tcQuote.filter(t => t.trim()), salesOrder: tcSO.filter(t => t.trim()) });
              setTcSaveMsg('Terms & Conditions saved!');
              setTimeout(() => setTcSaveMsg(''), FEEDBACK_MSG_DURATION_MS);
            }} style={{ background: T.accent, border: 'none', borderRadius: 8, padding: '10px 24px', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Save Terms</button>
            <button onClick={() => { setTcQuote(DEFAULT_TERMS.quotation); setTcSO(DEFAULT_TERMS.salesOrder); }} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 24px', color: T.muted, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Reset to Defaults</button>
            {tcSaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>{tcSaveMsg}</span>}
          </div>
        </div>
      )}

      {/* ─── Email Tab ─── */}
      {activeTab === 'email' && <EmailSettingsTab />}

      {/* ─── Roles & Hierarchy Tab ─── */}
      {activeTab === 'roles' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card style={{ padding: 24 }}>
            <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: '0 0 16px' }}>User Roles Hierarchy</h3>
            <p style={{ color: T.muted, fontSize: 12, marginBottom: 16 }}>Define who can see what. Higher roles can see all data from lower roles.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {Object.entries(USER_ROLES_HIERARCHY).map(([key, role]) => (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 14, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: '14px 18px' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: `${T.accent}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Crown size={16} color={role.level === 1 ? '#ffd700' : role.level === 2 ? '#c0c0c0' : T.accent} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>{role.label}</p>
                    <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>Level {role.level} · {role.canSeeAll ? 'Can see all team data' : 'Can see own data only'}</p>
                  </div>
                  <span style={{ color: T.muted, fontSize: 11, fontFamily: 'Space Mono, monospace' }}>{key}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: 14, background: `${T.accent}08`, border: `1px solid ${T.accent}20`, borderRadius: 8 }}>
              <p style={{ color: T.accent, fontSize: 12, fontWeight: 600, margin: '0 0 6px' }}>Sharing Rules</p>
              <ul style={{ color: T.muted, fontSize: 11, margin: 0, paddingLeft: 16, lineHeight: 1.8 }}>
                <li><strong>CEO</strong> sees all leads, orders, reports across entire organization</li>
                <li><strong>Sales Manager</strong> sees their team's data + shared records</li>
                <li><strong>Sales Person</strong> sees only their own assigned leads and records</li>
                <li>Records can be shared up the hierarchy automatically</li>
                <li>Admin can override visibility per user in User Management</li>
              </ul>
            </div>
          </Card>
          <Card style={{ padding: 24 }}>
            <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: '0 0 12px' }}>Profile Templates</h3>
            <p style={{ color: T.muted, fontSize: 12, marginBottom: 14 }}>Default permission sets for each role. Customize per user in User Management.</p>
            {Object.entries(DEFAULT_PERMISSIONS_V2).map(([key, perms]) => (
              <div key={key} style={{ marginBottom: 12, padding: 12, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8 }}>
                <p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: '0 0 4px', textTransform: 'capitalize' }}>{key}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>View: {perms.viewPages.join(', ')}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: '2px 0 0' }}>Edit: {perms.editPages.join(', ')}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: '2px 0 0' }}>Export: {perms.canExport ? 'Yes' : 'No'} · Role: {perms.role}</p>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* ─── Auto-Numbering Tab ─── */}
      {activeTab === 'numbering' && <ModuleNumberingSettings />}

      {/* ─── Login History Tab ─── */}
      {activeTab === 'loginhistory' && <LoginHistoryTab />}

      {/* ─── Recurring Invoices Tab ─── */}
      {activeTab === 'recurring' && <RecurringInvoicesTab />}

      {/* ─── AI Tab ─── */}
      {activeTab === 'ai' && (
        <div>
          <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: `1px solid ${T.border}` }}>
            {AI_SUB_TABS.map(tab => {
              const Icon = tab.icon;
              const active = aiSubTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setAiSubTab(tab.id)} style={{
                  display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', border: 'none', cursor: 'pointer',
                  background: active ? `${T.accent}15` : 'transparent', color: active ? T.accent : T.muted,
                  fontSize: 12, fontWeight: active ? 700 : 500, fontFamily: 'inherit', borderRadius: 8,
                  borderBottom: active ? `2px solid ${T.accent}` : '2px solid transparent',
                }}><Icon size={14} /> {tab.label}</button>
              );
            })}
          </div>
          {/* Each AI sub-tab renders the matching extracted page. AppMain
              supplies the shared data + mutations through `aiProps`. */}
          {aiSubTab === 'agents'     && <AIAgents createLead={aiProps.createLead} importedIndiamartIds={aiProps.importedIndiamartIds} setImportedIndiamartIds={aiProps.setImportedIndiamartIds} />}
          {aiSubTab === 'elevenlabs' && <ElevenLabsPage leads={aiProps.leads} payments={aiProps.payments} salesTeam={aiProps.salesTeam} />}
          {aiSubTab === 'indiamart'  && <IndiaMart leads={aiProps.leads} createLead={aiProps.createLead} />}
          {aiSubTab === 'meta'       && <MetaLeadsPage leads={aiProps.leads} createLead={aiProps.createLead} salesTeam={aiProps.salesTeam} />}
        </div>
      )}
    </div>
  );
};
