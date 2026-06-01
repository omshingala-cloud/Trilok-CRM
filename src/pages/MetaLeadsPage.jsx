/**
 * MetaLeadsPage — Meta / Facebook Lead Ads ingestion. Three flavours:
 *   1. Live API pull via Meta Graph (`/leadgen/leads`)
 *   2. Demo Sync (uses a small hard-coded dataset)
 *   3. CSV / Excel upload (drag-drop + browse)
 *
 * Staged leads are reviewed in the "Leads" sub-tab and committed via
 * `createLead`. Territory-based salesperson routing uses
 * `assignSalesperson(salesTeam, location)`.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 9
 * monolith breakup. Takes `salesTeam` as a prop so routing works without
 * a back-door to the monolith's SALES_TEAM `let`.
 */
import { useState } from 'react';
import {
  Globe, FileUp, Inbox, Activity, Copy, Upload, FileSpreadsheet,
  Download, Zap, CheckCheck, UserPlus,
} from 'lucide-react';
import { T } from '../theme.js';
import { API_SIMULATE_DELAY_MS } from '../constants.js';
import { parseCSVLine } from '../utils/csv.ts';
import {
  validateFile, ALLOWED_CSV_TYPES, MAX_FILE_SIZE,
} from '../utils/file-validation.js';
import { getSalesperson, assignSalesperson } from '../utils/sales-team.js';
import { guessProduct } from '../utils/indiamart.js';
import { Card } from '../components/ui/primitives.jsx';

const META_MOCK = [
  { id: 'meta_001', full_name: 'Suresh Patel',  phone_number: '+91 9876543211', email: 'suresh.patel@gmail.com',  company_name: 'Patel Constructions',  city: 'Ahmedabad', state_name: 'Gujarat',         created_time: '2026-03-01T08:30:00', ad_name: 'U Shape Drain Ad',         form_name: 'Precast Inquiry Form' },
  { id: 'meta_002', full_name: 'Ramesh Sharma', phone_number: '+91 9812345679', email: 'ramesh@buildquick.com',   company_name: 'BuildQuick India',     city: 'Jaipur',    state_name: 'Rajasthan',       created_time: '2026-03-01T09:15:00', ad_name: 'Box Culvert Campaign',     form_name: 'Drainage Products Inquiry' },
  { id: 'meta_003', full_name: 'Neeta Verma',   phone_number: '+91 9856789012', email: 'neeta@smartinfra.in',     company_name: 'Smart Infra Pvt Ltd',  city: 'Indore',    state_name: 'Madhya Pradesh',  created_time: '2026-03-01T11:00:00', ad_name: 'Compound Wall Ad',         form_name: 'Wall Products Lead Form' },
];

const WEBHOOK_URL = 'https://trilok-crm.app/api/meta-webhook/ti8x92ab';

export const MetaLeadsPage = ({ /* leads — unused; preserved for parity */ createLead, salesTeam = [] }) => {
  const [tab, setTab] = useState('api');
  const [cfg, setCfg] = useState({ accessToken: '', formId: '', pageId: '', autoSync: false });
  const [staged, setStaged] = useState([]);
  const [imported, setImported] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [logs, setLogs] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [parseStatus, setParseStatus] = useState(null);

  const addLog = (msg, type = 'info') =>
    setLogs(l => [{ time: new Date().toLocaleTimeString(), msg, type }, ...l.slice(0, 49)]);

  const convertMetaLead = (ml) => ({
    // Phase 3 — UUID instead of `Date.now() + Math.random()` (which was a
    // float and would never survive a Postgres INT4 round-trip).
    id: crypto.randomUUID(),
    company: ml.company_name || ml.full_name,
    contact: ml.full_name,
    phone: ml.phone_number,
    email: ml.email,
    location: `${ml.city || ''}, ${ml.state_name || ''}`.replace(/^,\s*|,\s*$/g, ''),
    product: guessProduct('', (ml.ad_name || '') + ' ' + (ml.form_name || '')),
    products: [{ product: guessProduct('', (ml.ad_name || '') + ' ' + (ml.form_name || '')), qty: 0 }],
    qty: 0, value: 0,
    type: 'warm', stage: 'Inquiry',
    customerType: 'Contractors & Builders',
    lastContact: (ml.created_time || new Date().toISOString()).slice(0, 10),
    nextFollowUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    notes: `[Meta Lead · ${ml.form_name || 'Lead Form'}]\nAd: ${ml.ad_name || '—'}`,
    source: 'meta',
    assignedTo: assignSalesperson(salesTeam, `${ml.city || ''} ${ml.state_name || ''}`),
    metaLeadId: ml.id,
  });

  const syncMeta = async (demo = false) => {
    setSyncing(true);
    addLog('🔄 Connecting to Meta Graph API...');
    await new Promise(r => setTimeout(r, API_SIMULATE_DELAY_MS));
    if (demo) {
      const nl = META_MOCK.filter(l => !imported.includes(l.id));
      setStaged(nl);
      setLastSync(new Date());
      addLog(`✅ Demo: fetched ${nl.length} new leads`, 'success');
    } else {
      try {
        const url = `https://graph.facebook.com/v19.0/${cfg.formId}/leads?fields=full_name,phone_number,email,company_name,city,state_name,created_time`;
        const res = await fetch(url, { headers: { Authorization: `Bearer ${cfg.accessToken}` } });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error.message);
        const nl = (data.data || []).filter(l => !imported.includes(l.id));
        setStaged(nl);
        setLastSync(new Date());
        addLog(`✅ Fetched ${data.data?.length || 0}, ${nl.length} new`, 'success');
      } catch (err) {
        addLog(`❌ Meta API error: ${err.message}`, 'error');
      }
    }
    setSyncing(false);
  };

  const importAll = async () => {
    if (!createLead) return;
    const conv = staged.map(convertMetaLead);
    const results = await Promise.allSettled(conv.map(l => createLead(l)));
    const okIds = staged.filter((_, i) => results[i].status === 'fulfilled').map(l => l.id);
    const failed = results.length - okIds.length;
    setImported(prev => [...prev, ...okIds]);
    setStaged(prev => prev.filter(l => !okIds.includes(l.id)));
    if (failed === 0) addLog(`✅ Imported ${okIds.length} Meta leads`, 'success');
    else addLog(`⚠️ Imported ${okIds.length} of ${results.length}; ${failed} failed`, okIds.length > 0 ? 'info' : 'error');
  };

  const parseFile = (file) => {
    const err = validateFile(file, { allowedTypes: ALLOWED_CSV_TYPES, maxSize: MAX_FILE_SIZE, label: 'CSV file' });
    if (err) { setParseStatus({ status: 'error', msg: err }); return; }
    setParseStatus({ status: 'parsing' });
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const lines = e.target.result.split(/\r?\n/).filter(l => l.trim());
        const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase());
        const findCol = (aliases) => {
          for (const a of aliases) {
            const i = headers.findIndex(h => h.includes(a));
            if (i >= 0) return i;
          }
          return -1;
        };
        const cols = {
          company:  findCol(['company', 'organization', 'firm']),
          contact:  findCol(['name', 'full name', 'contact']),
          phone:    findCol(['phone', 'mobile', 'contact no']),
          email:    findCol(['email']),
          location: findCol(['city', 'location', 'place']),
          product:  findCol(['product', 'requirement', 'interested']),
          notes:    findCol(['message', 'query', 'remarks']),
        };
        const rows = lines.slice(1).map(line => {
          const v = parseCSVLine(line);
          const g = k => cols[k] >= 0 ? v[cols[k]] || '' : '';
          const loc = g('location');
          const prod = guessProduct('', g('product') + ' ' + g('notes'));
          return {
            id: crypto.randomUUID(),
            company: g('company') || g('contact'),
            contact: g('contact'),
            phone: g('phone'),
            email: g('email'),
            location: loc,
            product: prod,
            products: [{ product: prod, qty: 0 }],
            qty: 0, value: 0,
            type: 'warm', stage: 'Inquiry',
            customerType: 'Contractors & Builders',
            lastContact: new Date().toISOString().slice(0, 10),
            nextFollowUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
            notes: `[Meta Excel]\n${g('notes')}`.trim(),
            source: 'meta',
            assignedTo: assignSalesperson(salesTeam, loc),
          };
        }).filter(r => r.company);
        setParseStatus({ status: 'done', count: rows.length });
        setStaged(rows);
        addLog(`✅ Parsed ${rows.length} leads from file`, 'success');
        setTab('sync');
      } catch (err) {
        setParseStatus({ status: 'error', msg: err.message });
      }
    };
    reader.readAsText(file);
  };

  const isConfigured = cfg.accessToken.length > 10;

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <div style={{ background: '#1877f2', borderRadius: 8, padding: '6px 12px' }}><span style={{ color: '#fff', fontWeight: 900, fontSize: 16 }}>f</span></div>
            <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Meta Leads (Facebook / Instagram Ads)</h2>
          </div>
          <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>Real-time API + Excel/CSV upload · Leads auto-assigned by territory</p>
        </div>
        {lastSync && <span style={{ color: T.muted, fontSize: 12 }}>Last sync: {lastSync.toLocaleTimeString()}</span>}
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: T.surface, borderRadius: 10, padding: 4, width: 'fit-content', border: `1px solid ${T.border}` }}>
        {[['api', Globe, 'API Setup'], ['upload', FileUp, 'Excel Upload'], ['sync', Inbox, 'Leads'], ['logs', Activity, 'Logs']].map(([id, Icon, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', background: tab === id ? T.card : 'transparent', color: tab === id ? T.text : T.muted, fontWeight: tab === id ? 700 : 400, fontSize: 13, fontFamily: 'inherit' }}>
            <Icon size={14} />{label}
            {id === 'sync' && staged.length > 0 && <span style={{ background: T.hot, color: '#fff', borderRadius: 10, fontSize: 9, fontWeight: 800, padding: '1px 6px' }}>{staged.length}</span>}
          </button>
        ))}
      </div>

      {tab === 'api' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Card style={{ padding: 22 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: '0 0 16px' }}>🔑 Meta Graph API</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[['Page Access Token', 'accessToken', 'EAAxxxxxx...', 'password'], ['Lead Form ID', 'formId', 'xxxxxxxxxx', 'text'], ['Page ID', 'pageId', 'xxxxxxxxxx', 'text']].map(([label, key, ph, type]) => (
                <div key={key}>
                  <label style={{ color: T.muted, fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>{label}</label>
                  <input value={cfg[key]} onChange={e => setCfg(c => ({ ...c, [key]: e.target.value }))} type={type} placeholder={ph} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 12px', color: T.text, fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
                </div>
              ))}
              <div style={{ border: `1px solid ${T.border}`, borderRadius: 8, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: 0 }}>Auto-Sync (every 15 min)</p></div>
                <button onClick={() => setCfg(c => ({ ...c, autoSync: !c.autoSync }))} style={{ background: cfg.autoSync ? T.accentDim : T.surface, border: `1px solid ${cfg.autoSync ? T.accent : T.border}`, borderRadius: 20, padding: '5px 14px', cursor: 'pointer', color: cfg.autoSync ? T.accent : T.muted, fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>{cfg.autoSync ? 'ON' : 'OFF'}</button>
              </div>
            </div>
          </Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Card style={{ padding: 20 }}>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: '0 0 12px' }}>📋 Setup Steps</p>
              {['Meta Business Suite → Business Settings', 'Create System User → Ads + Pages permission', 'Generate Long-Lived Page Access Token', 'Ads Manager → Lead Gen Forms → Copy Form ID', 'Paste all values on left, click Sync'].map((s, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                  <span style={{ background: '#1877f220', color: '#1877f2', borderRadius: '50%', width: 18, height: 18, fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ color: T.muted, fontSize: 12 }}>{s}</span>
                </div>
              ))}
            </Card>
            <Card style={{ padding: 20 }}>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: '0 0 10px' }}>🔗 Webhook URL</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <code style={{ color: T.text, fontSize: 11, background: T.surface, padding: '8px 10px', borderRadius: 6, flex: 1, border: `1px solid ${T.border}`, fontFamily: 'Space Mono, monospace', wordBreak: 'break-all' }}>{WEBHOOK_URL}</code>
                <button onClick={() => navigator.clipboard?.writeText(WEBHOOK_URL)} aria-label="Copy" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: '6px 10px', cursor: 'pointer', color: T.muted }}><Copy size={13} /></button>
              </div>
              <p style={{ color: T.muted, fontSize: 11, marginTop: 8 }}>Add in Meta Business Suite → Webhooks → leadgen subscription</p>
            </Card>
          </div>
        </div>
      )}

      {tab === 'upload' && (
        <div>
          <Card style={{ padding: 22, marginBottom: 14 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 15, margin: '0 0 8px' }}>📊 Upload Meta Lead Ads CSV / Excel</p>
            <p style={{ color: T.muted, fontSize: 13, margin: '0 0 18px' }}>Download from Meta Ads Manager → Your Ad → Lead Ads Forms → Download → Upload here</p>
            <div onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={e => { e.preventDefault(); setDragOver(false); e.dataTransfer.files[0] && parseFile(e.dataTransfer.files[0]); }}
              style={{ border: `2px dashed ${dragOver ? '#1877f2' : T.border}`, borderRadius: 12, padding: 48, textAlign: 'center', background: dragOver ? '#1877f210' : T.surface, transition: 'all 0.2s' }}>
              <FileSpreadsheet size={40} color={dragOver ? '#1877f2' : T.muted} style={{ margin: '0 auto 12px' }} />
              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: '0 0 6px' }}>Drag & Drop your CSV / Excel file here</p>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#1877f2', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 20px', cursor: 'pointer', fontSize: 13, fontWeight: 700, marginTop: 12 }}>
                <Upload size={14} /> Browse File
                <input type="file" accept=".csv,.xlsx,.xls,.txt" style={{ display: 'none' }} onChange={e => e.target.files[0] && parseFile(e.target.files[0])} />
              </label>
            </div>
            {parseStatus && (
              <div style={{ marginTop: 14, padding: 14, borderRadius: 8, background: parseStatus.status === 'done' ? T.greenDim : parseStatus.status === 'error' ? T.hotDim : T.accentDim }}>
                {parseStatus.status === 'done' && <p style={{ color: T.green, margin: 0, fontWeight: 700 }}>✅ Parsed {parseStatus.count} leads! Check the Leads tab to review and import.</p>}
                {parseStatus.status === 'error' && <p style={{ color: T.hot, margin: 0, fontWeight: 700 }}>❌ {parseStatus.msg}</p>}
                {parseStatus.status === 'parsing' && <p style={{ color: T.accent, margin: 0, fontWeight: 700 }}>⏳ Parsing...</p>}
              </div>
            )}
          </Card>
          <Card style={{ padding: 20 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: '0 0 12px' }}>📋 Supported Column Names (auto-mapped)</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {[['Company', 'company, organization, firm name'], ['Name', 'name, full name, contact person'], ['Phone', 'phone, mobile, contact no'], ['Email', 'email, email id, email address'], ['City / Location', 'city, location, address, place'], ['Product Interest', 'product, requirement, interested in']].map(([f, a]) => (
                <div key={f} style={{ background: T.surface, borderRadius: 8, padding: '10px 14px', border: `1px solid ${T.border}` }}>
                  <p style={{ color: T.text, fontWeight: 700, fontSize: 12, margin: '0 0 4px' }}>{f}</p>
                  <p style={{ color: T.muted, fontSize: 11, fontFamily: 'Space Mono, monospace', margin: 0 }}>{a}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'sync' && (
        <div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
            <button onClick={() => syncMeta(false)} disabled={syncing || !isConfigured} style={{ display: 'flex', alignItems: 'center', gap: 8, background: isConfigured ? '#1877f2' : T.surface, color: isConfigured ? '#fff' : T.muted, border: 'none', borderRadius: 8, padding: '9px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
              <Download size={14} />{syncing ? 'Syncing...' : 'Sync from Meta'}
            </button>
            <button onClick={() => syncMeta(true)} disabled={syncing} style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.yellowDim, color: T.yellow, border: `1px solid ${T.yellow}40`, borderRadius: 8, padding: '9px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
              <Zap size={14} />Demo Sync
            </button>
            {staged.length > 0 && (
              <button onClick={importAll} style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, background: '#1877f2', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
                <CheckCheck size={14} />Import All ({staged.length})
              </button>
            )}
          </div>
          {staged.length > 0 ? (
            <Card>{staged.map((ml, i) => {
              const conv = convertMetaLead(ml);
              const sp = getSalesperson(salesTeam, conv.assignedTo);
              return (
                <div key={ml.id || i} style={{ padding: '14px 18px', borderBottom: i < staged.length - 1 ? `1px solid ${T.border}` : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ fontSize: 24 }}>📘</span>
                    <div>
                      <div style={{ display: 'flex', gap: 8, marginBottom: 3 }}>
                        <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{ml.company_name || ml.full_name}</p>
                        {sp && <span style={{ color: sp.color, background: sp.color + '18', padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700 }}>{sp.name}</span>}
                      </div>
                      <p style={{ color: T.muted, fontSize: 12, margin: '0 0 2px' }}>{ml.full_name} · {ml.phone_number}</p>
                      <p style={{ color: T.cyan, fontSize: 11, margin: 0 }}>→ {conv.product} · {ml.city}, {ml.state_name}</p>
                    </div>
                  </div>
                  <button onClick={async () => {
                    if (!createLead) return;
                    try {
                      await createLead(conv);
                      setImported(p => [...p, ml.id]);
                      setStaged(s => s.filter(x => (x.id || x) !== ml.id));
                      addLog(`✅ Imported: ${ml.company_name || ml.full_name}`, 'success');
                    } catch (err) {
                      addLog(`❌ Import failed: ${err?.message || 'unknown error'}`, 'error');
                    }
                  }} style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#1877f218', color: '#1877f2', border: '1px solid #1877f240', borderRadius: 7, padding: '6px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>
                    <UserPlus size={12} />Import
                  </button>
                </div>
              );
            })}</Card>
          ) : (
            <Card style={{ padding: 60, textAlign: 'center' }}>
              <span style={{ fontSize: 40 }}>📘</span>
              <p style={{ color: T.muted, fontSize: 14, margin: '12px 0 6px', fontWeight: 600 }}>No pending Meta leads</p>
              <button onClick={() => syncMeta(true)} style={{ background: T.yellowDim, color: T.yellow, border: `1px solid ${T.yellow}40`, borderRadius: 8, padding: '9px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 8 }}><Zap size={14} />Demo Sync</button>
            </Card>
          )}
        </div>
      )}

      {tab === 'logs' && (
        <Card>
          {logs.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: T.muted }}>No logs yet.</div>
          ) : logs.map((l, i) => (
            <div key={i} style={{ padding: '10px 18px', borderBottom: `1px solid ${T.border}`, display: 'flex', gap: 14 }}>
              <span style={{ color: T.muted, fontSize: 11, fontFamily: 'Space Mono', flexShrink: 0 }}>{l.time}</span>
              <span style={{ color: { info: T.muted, success: T.green, error: T.hot }[l.type] || T.muted, fontSize: 13 }}>{l.msg}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};
