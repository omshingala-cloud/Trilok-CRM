import React, { useState, useEffect } from "react";
import {
  ShoppingBag, Clock, Settings, Inbox, Activity, Download, Upload,
  Copy, Wifi, WifiOff, RefreshCw, Zap, UserPlus, CheckCheck,
  Phone, Mail, MapPin,
} from "lucide-react";
import { T } from "../../theme.js";
import { Card } from "../shared/UIComponents.jsx";
import { API_SIMULATE_DELAY_MS } from "../../constants.js";
import { maskSecret } from "../../utils/security.ts";
import { leadTypeConfig } from "../shared/Badges.jsx";

// ── INDIAMART INTEGRATION ─────────────────────────────────────────────────────
const INDIAMART_API_URL = "https://mapi.indiamart.com/wservce/crm/crmListing/v2/";

// Classify lead temperature based on product query keywords
const classifyLeadType = (subject = "", msg = "") => {
  const text = (subject + " " + msg).toLowerCase();
  const hotWords = ["urgent", "immediately", "asap", "today", "confirm", "finalize", "order", "purchase", "buy now", "ready to buy"];
  const coldWords = ["enquiry only", "just checking", "information", "brochure", "catalogue", "price list"];
  if (hotWords.some(w => text.includes(w))) return "hot";
  if (coldWords.some(w => text.includes(w))) return "cold";
  return "warm";
};

// Map IndiaMart product keywords to Trilok products
const guessProduct = (subject = "", msg = "") => {
  const text = (subject + " " + msg).toLowerCase();
  if (text.includes("u shape") || text.includes("u-shape") || text.includes("drain")) return "U Shape Drain (Heavy)";
  if (text.includes("ft flume") || text.includes("flume")) return "FT Flume";
  if (text.includes("retaining wall") || text.includes("earth retaining")) return "Earth Retaining Wall";
  if (text.includes("box culvert") || text.includes("culvert")) return "Precast Box Culvert";
  if (text.includes("compound wall") || text.includes("boundary wall")) return "Compound Wall (RCC Prestressed)";
  return "Custom Precast Product";
};

// Mock IndiaMart leads for demo mode
const MOCK_IM_LEADS = [
  { UNIQUE_QUERY_ID: "IM-2026-5531", QUERY_TYPE: "BuyLead", QUERY_TIME: "2026-03-01 09:12:33", SENDER_NAME: "Mahesh Patel", SENDER_MOBILE: "9876543210", SENDER_EMAIL: "mahesh.patel@example.com", SENDER_COMPANY: "Patel Infra Projects", SENDER_ADDRESS: "Plot 45, GIDC Vatva", SENDER_CITY: "Ahmedabad", SENDER_STATE: "Gujarat", SENDER_PINCODE: "382445", SUBJECT: "Requirement for U Shape Drain 600x600", QUERY_MESSAGE: "We need 500 nos of U shape drain urgently for our road drainage project. Please send best price." },
  { UNIQUE_QUERY_ID: "IM-2026-5532", QUERY_TYPE: "BuyLead", QUERY_TIME: "2026-03-01 10:45:11", SENDER_NAME: "Rajendra Singh", SENDER_MOBILE: "9812345678", SENDER_EMAIL: "rsingh@buildwell.co.in", SENDER_COMPANY: "Buildwell Infra Ltd", SENDER_ADDRESS: "NH-8, Sector 14", SENDER_CITY: "Gurugram", SENDER_STATE: "Haryana", SENDER_PINCODE: "122001", SUBJECT: "Box Culvert requirement for highway project", QUERY_MESSAGE: "Looking for precast box culvert 1000x1000 and 1200x1000 sizes. Approx 200 nos. Need quote with delivery to Gurugram site." },
  { UNIQUE_QUERY_ID: "IM-2026-5533", QUERY_TYPE: "BuyLead", QUERY_TIME: "2026-03-01 11:22:05", SENDER_NAME: "Pradeep Sharma", SENDER_MOBILE: "9856781234", SENDER_EMAIL: "pradeep@smartcityworks.gov.in", SENDER_COMPANY: "Smart City Works - Indore", SENDER_ADDRESS: "Collector Office, MG Road", SENDER_CITY: "Indore", SENDER_STATE: "Madhya Pradesh", SENDER_PINCODE: "452001", SUBJECT: "FT Flume H:1200 for storm water drain", QUERY_MESSAGE: "Municipal storm water drain project. Need FT Flume H:1200 width 1000. Quantity approx 600 nos. Government project, L1 basis." },
  { UNIQUE_QUERY_ID: "IM-2026-5534", QUERY_TYPE: "BuyLead", QUERY_TIME: "2026-03-01 13:05:44", SENDER_NAME: "Ankit Shah", SENDER_MOBILE: "9898989898", SENDER_EMAIL: "ankit@ahmedabadindustries.com", SENDER_COMPANY: "Ahmedabad Textile Industries", SENDER_ADDRESS: "GIDC Phase 2", SENDER_CITY: "Naroda", SENDER_STATE: "Gujarat", SENDER_PINCODE: "382330", SUBJECT: "Compound boundary wall for factory", QUERY_MESSAGE: "Need compound wall for our new factory. Site approx 400m perimeter. Please share catalogue and price." },
  { UNIQUE_QUERY_ID: "IM-2026-5535", QUERY_TYPE: "BuyLead", QUERY_TIME: "2026-03-01 14:30:22", SENDER_NAME: "V. Krishnamurthy", SENDER_MOBILE: "9444556677", SENDER_EMAIL: "vk.infra@gmail.com", SENDER_COMPANY: "VK Infrastructure", SENDER_ADDRESS: "Anna Nagar", SENDER_CITY: "Chennai", SENDER_STATE: "Tamil Nadu", SENDER_PINCODE: "600040", SUBJECT: "Earth retaining wall for embankment", QUERY_MESSAGE: "Road embankment project. Need earth retaining wall H:1200 and H:1800. Just checking price and availability." },
];

const IndiaMart = ({ leads, setLeads }) => {
  const [config, setConfig] = useState({ mobile: "", apiKey: "", mode: "pull", webhookGenerated: false, autoSync: false, syncInterval: 30, proxyUrl: "" });
  const [step, setStep] = useState("setup"); // setup | sync | logs
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [staged, setStaged] = useState([]);       // fetched from IM, not yet imported
  const [imported, setImported] = useState([]);   // query IDs already imported
  const [logs, setLogs] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [webhookUrl] = useState(`https://trilok-crm.app/api/indiamart-webhook/${Math.random().toString(36).slice(2, 10)}`);
  const [autoTimer, setAutoTimer] = useState(null);

  const addLog = (msg, type = "info") => {
    setLogs(l => [{ time: new Date().toLocaleTimeString("en-IN"), msg, type }, ...l.slice(0, 49)]);
  };

  // Build start/end time for last N minutes
  const getTimeRange = (minutesBack = 60) => {
    const end = new Date();
    const start = new Date(end - minutesBack * 60 * 1000);
    const fmt = d => d.toISOString().replace("T", " ").slice(0, 19);
    return { start: fmt(start), end: fmt(end) };
  };

  const fetchLeads = async (demo = false) => {
    setSyncing(true);
    addLog("🔄 Connecting to IndiaMart Pull API...", "info");
    try {
      if (demo) {
        await new Promise(r => setTimeout(r, API_SIMULATE_DELAY_MS));
        const newLeads = MOCK_IM_LEADS.filter(l => !imported.includes(l.UNIQUE_QUERY_ID));
        setStaged(newLeads);
        setLastSync(new Date());
        addLog(`✅ Demo mode: fetched ${newLeads.length} new leads from IndiaMart`, "success");
        setIsDemoMode(true);
      } else {
        const { start, end } = getTimeRange(config.syncInterval);
        // Direct API call – works if CORS is open or via proxy
        const base = config.proxyUrl || INDIAMART_API_URL;
        const url = `${base}?glusr_crm_key=${encodeURIComponent(config.apiKey)}&start_time=${encodeURIComponent(start)}&end_time=${encodeURIComponent(end)}`;
        addLog(`📡 Fetching IndiaMart leads (key: ${maskSecret(config.apiKey)})...`, "info");
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const items = Array.isArray(data) ? data : (data.Response || []);
        const newItems = items.filter(l => !imported.includes(l.UNIQUE_QUERY_ID));
        setStaged(newItems);
        setLastSync(new Date());
        addLog(`✅ Fetched ${items.length} leads, ${newItems.length} new (${items.length - newItems.length} already imported)`, "success");
      }
    } catch (err) {
      addLog(`❌ Fetch failed: ${err.message}. Try enabling Demo Mode or check your proxy URL.`, "error");
    } finally {
      setSyncing(false);
    }
  };

  // Convert IndiaMart lead to CRM lead format
  const convertLead = (im) => ({
    id: Date.now() + Math.random(),
    company: im.SENDER_COMPANY || im.SENDER_NAME,
    contact: im.SENDER_NAME,
    phone: im.SENDER_MOBILE,
    email: im.SENDER_EMAIL,
    location: `${im.SENDER_CITY}, ${im.SENDER_STATE}`,
    product: guessProduct(im.SUBJECT, im.QUERY_MESSAGE),
    products: [{ product: guessProduct(im.SUBJECT, im.QUERY_MESSAGE), qty: 0 }],
    qty: 0,
    value: 0,
    type: classifyLeadType(im.SUBJECT, im.QUERY_MESSAGE),
    stage: "Inquiry",
    customerType: "Contractors & Builders",
    lastContact: im.QUERY_TIME?.slice(0, 10) || new Date().toISOString().slice(0, 10),
    nextFollowUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    notes: `[IndiaMart Lead ${im.UNIQUE_QUERY_ID}]\n${im.SUBJECT}\n\n${im.QUERY_MESSAGE}`,
    source: "IndiaMart",
    imQueryId: im.UNIQUE_QUERY_ID,
  });

  const importSelected = () => {
    const toImport = staged.filter(l => selected.has(l.UNIQUE_QUERY_ID));
    const converted = toImport.map(convertLead);
    setLeads(prev => [...converted, ...prev]);
    setImported(prev => [...prev, ...toImport.map(l => l.UNIQUE_QUERY_ID)]);
    setStaged(prev => prev.filter(l => !selected.has(l.UNIQUE_QUERY_ID)));
    setSelected(new Set());
    addLog(`✅ Imported ${converted.length} leads into CRM`, "success");
  };

  const importAll = () => {
    const converted = staged.map(convertLead);
    setLeads(prev => [...converted, ...prev]);
    setImported(prev => [...prev, ...staged.map(l => l.UNIQUE_QUERY_ID)]);
    addLog(`✅ Auto-imported all ${converted.length} IndiaMart leads`, "success");
    setStaged([]);
  };

  const toggleSelect = (id) => setSelected(prev => {
    const n = new Set(prev);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  const toggleAll = () => {
    if (selected.size === staged.length) setSelected(new Set());
    else setSelected(new Set(staged.map(l => l.UNIQUE_QUERY_ID)));
  };

  // Auto-sync
  useEffect(() => {
    if (config.autoSync && config.apiKey) {
      const t = setInterval(() => {
        addLog(`⏰ Auto-sync triggered (every ${config.syncInterval} min)`, "info");
        fetchLeads(isDemoMode);
      }, config.syncInterval * 60 * 1000);
      setAutoTimer(t);
      return () => clearInterval(t);
    } else {
      if (autoTimer) { clearInterval(autoTimer); setAutoTimer(null); }
    }
  }, [config.autoSync, config.syncInterval, config.apiKey]);

  const isConfigured = config.apiKey.length > 5 && config.mobile.length === 10;
  const logColor = { info: T.muted, success: T.green, error: T.hot, warn: T.warm };

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ background: "#ff6b00", borderRadius: 8, padding: "6px 10px" }}>
              <ShoppingBag size={18} color="#fff" />
            </div>
            <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>IndiaMart Integration</h2>
          </div>
          <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>Auto-import leads from your IndiaMart Lead Manager directly into this CRM</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {lastSync && (
            <span style={{ color: T.muted, fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
              <Clock size={12} /> Last sync: {lastSync.toLocaleTimeString("en-IN")}
            </span>
          )}
          {config.autoSync && (
            <span style={{ background: T.greenDim, color: T.green, border: `1px solid ${T.green}30`, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700 }}>
              ● AUTO SYNC ON
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 22, background: T.surface, borderRadius: 10, padding: 4, width: "fit-content", border: `1px solid ${T.border}` }}>
        {[["setup", Settings, "Setup"], ["sync", Inbox, "Sync Leads"], ["logs", Activity, "Sync Logs"]].map(([id, Icon, label]) => (
          <button key={id} onClick={() => setStep(id)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 16px", borderRadius: 8, border: "none", cursor: "pointer", background: step === id ? T.card : "transparent", color: step === id ? T.text : T.muted, fontWeight: step === id ? 700 : 400, fontSize: 13, fontFamily: "inherit" }}>
            <Icon size={14} /> {label}
            {id === "sync" && staged.length > 0 && <span style={{ background: T.hot, color: "#fff", borderRadius: 10, fontSize: 9, fontWeight: 800, padding: "1px 6px" }}>{staged.length}</span>}
          </button>
        ))}
      </div>

      {/* ── SETUP TAB ── */}
      {step === "setup" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {/* Pull API Config */}
          <Card style={{ padding: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <div style={{ background: T.accentDim, borderRadius: 8, padding: 8 }}><Download size={16} color={T.accent} /></div>
              <div>
                <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>Pull API (Recommended)</p>
                <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>CRM polls IndiaMart every X minutes</p>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ color: T.muted, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>
                  Registered Mobile Number
                </label>
                <input value={config.mobile} onChange={e => setConfig(c => ({ ...c, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
                  placeholder="10-digit IndiaMart registered mobile"
                  style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                <p style={{ color: T.muted, fontSize: 11, marginTop: 5 }}>Same number used to login to seller.indiamart.com</p>
              </div>

              <div>
                <label style={{ color: T.muted, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>
                  IndiaMart CRM API Key
                </label>
                <input value={config.apiKey} onChange={e => setConfig(c => ({ ...c, apiKey: e.target.value.trim() }))}
                  placeholder="Paste your glusr_crm_key here"
                  type="password"
                  style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
              </div>

              <div style={{ background: T.surface, borderRadius: 10, padding: 14, border: `1px solid ${T.border}` }}>
                <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: "0 0 10px" }}>📋 How to get your API Key</p>
                {["Login to seller.indiamart.com", "Go to Settings → Account Settings", "Find 'Lead Management with CRM' section", "Click Generate Key → OTP sent to your mobile", "Copy the key and paste above"].map((step, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, marginBottom: 7, alignItems: "flex-start" }}>
                    <span style={{ background: T.accent, color: "#fff", borderRadius: "50%", width: 18, height: 18, fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>{i + 1}</span>
                    <span style={{ color: T.muted, fontSize: 12 }}>{step}</span>
                  </div>
                ))}
                <p style={{ color: T.warm, fontSize: 11, marginTop: 10, padding: "8px 10px", background: T.warmDim, borderRadius: 6, margin: "10px 0 0" }}>
                  ⚠️ Available for paid IndiaMart sellers (Leader/Star plan or paid add-on)
                </p>
              </div>

              <div>
                <label style={{ color: T.muted, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>
                  CORS Proxy URL <span style={{ color: T.muted, fontWeight: 400 }}>(optional, for browser use)</span>
                </label>
                <input value={config.proxyUrl} onChange={e => setConfig(c => ({ ...c, proxyUrl: e.target.value }))}
                  placeholder="https://your-proxy.com/indiamart/ (leave blank for direct)"
                  style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                <p style={{ color: T.muted, fontSize: 11, marginTop: 5 }}>
                  Browsers block direct IndiaMart API calls (CORS). Set up a simple proxy or use a server-side backend for production.
                </p>
              </div>

              {/* Auto-sync settings */}
              <div style={{ border: `1px solid ${T.border}`, borderRadius: 10, padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div>
                    <p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: 0 }}>Auto-Sync</p>
                    <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>Automatically fetch new leads on a schedule</p>
                  </div>
                  <button onClick={() => setConfig(c => ({ ...c, autoSync: !c.autoSync }))} style={{ background: config.autoSync ? T.accentDim : T.surface, border: `1px solid ${config.autoSync ? T.accent : T.border}`, borderRadius: 20, padding: "5px 14px", cursor: "pointer", color: config.autoSync ? T.accent : T.muted, fontSize: 12, fontWeight: 700, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
                    {config.autoSync ? <Wifi size={13} /> : <WifiOff size={13} />}
                    {config.autoSync ? "ON" : "OFF"}
                  </button>
                </div>
                {config.autoSync && (
                  <div>
                    <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Sync every</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      {[15, 30, 60, 120].map(m => (
                        <button key={m} onClick={() => setConfig(c => ({ ...c, syncInterval: m }))} style={{ flex: 1, padding: "7px 0", borderRadius: 7, border: `1px solid ${config.syncInterval === m ? T.accent : T.border}`, background: config.syncInterval === m ? T.accentDim : T.surface, color: config.syncInterval === m ? T.accent : T.muted, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                          {m >= 60 ? `${m / 60}h` : `${m}m`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Push API / Webhook */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card style={{ padding: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
                <div style={{ background: T.greenDim, borderRadius: 8, padding: 8 }}><Upload size={16} color={T.green} /></div>
                <div>
                  <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>Push API / Webhook (Real-time)</p>
                  <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>IndiaMart pushes leads to your URL instantly</p>
                </div>
              </div>

              <div style={{ background: T.greenDim, border: `1px solid ${T.green}25`, borderRadius: 8, padding: 12, marginBottom: 14 }}>
                <p style={{ color: T.green, fontSize: 12, fontWeight: 700, margin: "0 0 6px" }}>Your Webhook Listener URL</p>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <code style={{ color: T.text, fontSize: 11, background: T.surface, padding: "6px 10px", borderRadius: 6, flex: 1, border: `1px solid ${T.border}`, wordBreak: "break-all", fontFamily: "Space Mono, monospace" }}>
                    {webhookUrl}
                  </code>
                  <button onClick={() => navigator.clipboard?.writeText(webhookUrl)} aria-label="Copy" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", cursor: "pointer", color: T.muted, flexShrink: 0 }}><Copy size={13} /></button>
                </div>
              </div>

              <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: "0 0 10px" }}>Setup steps in IndiaMart:</p>
              {["Go to Lead Manager → ⋮ menu → Import/Export Leads → Push API", "Select 'Other' as your CRM platform", "Enter CRM Name: Trilok Infratech CRM", "Paste the webhook URL above", "Verify OTP sent to your registered mobile", "Push API is now active — leads arrive instantly!"].map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 7, alignItems: "flex-start" }}>
                  <span style={{ background: T.greenDim, color: T.green, border: `1px solid ${T.green}30`, borderRadius: "50%", width: 18, height: 18, fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ color: T.muted, fontSize: 12 }}>{s}</span>
                </div>
              ))}

              <div style={{ marginTop: 14, background: T.accentDim, border: `1px solid ${T.accent}25`, borderRadius: 8, padding: 12 }}>
                <p style={{ color: T.accent, fontSize: 11, margin: 0, fontWeight: 600 }}>💡 For production: your webhook URL needs to be hosted on a public HTTPS server. Contact your IT team or use services like Vercel, Railway, or Render to host the webhook receiver.</p>
              </div>
            </Card>

            {/* Auto-classify rules */}
            <Card style={{ padding: 22 }}>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "0 0 14px" }}>🤖 Auto-Classification Rules</p>
              <p style={{ color: T.muted, fontSize: 12, margin: "0 0 12px" }}>Leads are automatically classified based on their inquiry message:</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[
                  { label: "🔥 Hot", color: T.hot, bg: T.hotDim, keywords: "urgent, order, buy now, confirm, immediately, finalize, asap" },
                  { label: "🌡 Warm", color: T.warm, bg: T.warmDim, keywords: "requirement, need, looking for, interested, quote" },
                  { label: "💧 Cold", color: T.cold, bg: T.coldDim, keywords: "brochure, catalogue, just checking, information only, price list" },
                ].map(r => (
                  <div key={r.label} style={{ background: r.bg, border: `1px solid ${r.color}25`, borderRadius: 8, padding: "10px 14px" }}>
                    <p style={{ color: r.color, fontSize: 12, fontWeight: 700, margin: "0 0 4px" }}>{r.label}</p>
                    <p style={{ color: T.muted, fontSize: 11, margin: 0, fontFamily: "Space Mono, monospace" }}>{r.keywords}</p>
                  </div>
                ))}
              </div>

              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "18px 0 12px" }}>🗺 Auto Product Mapping</p>
              {[
                ["U shape drain, drain", "U Shape Drain (Heavy)"],
                ["FT flume, flume", "FT Flume"],
                ["Retaining wall, earth retaining", "Earth Retaining Wall"],
                ["Box culvert, culvert", "Precast Box Culvert"],
                ["Compound wall, boundary wall", "Compound Wall (RCC Prestressed)"],
              ].map(([kw, prod]) => (
                <div key={prod} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid ${T.border}`, fontSize: 12 }}>
                  <span style={{ color: T.cyan, fontFamily: "Space Mono, monospace" }}>{kw}</span>
                  <span style={{ color: T.text, fontWeight: 600 }}>→ {prod}</span>
                </div>
              ))}
            </Card>
          </div>
        </div>
      )}

      {/* ── SYNC TAB ── */}
      {step === "sync" && (
        <div>
          {/* Sync controls */}
          <Card style={{ padding: 18, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => fetchLeads(false)} disabled={syncing || !isConfigured}
                  style={{ display: "flex", alignItems: "center", gap: 8, background: isConfigured && !syncing ? T.accent : T.surface, color: isConfigured && !syncing ? "#fff" : T.muted, border: `1px solid ${isConfigured ? T.accent : T.border}`, borderRadius: 8, padding: "9px 18px", cursor: isConfigured && !syncing ? "pointer" : "not-allowed", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                  {syncing ? <RefreshCw size={14} /> : <Download size={14} />}
                  {syncing ? "Syncing..." : "Sync Now (Live API)"}
                </button>
                <button onClick={() => fetchLeads(true)} disabled={syncing}
                  style={{ display: "flex", alignItems: "center", gap: 8, background: T.yellowDim, color: T.yellow, border: `1px solid ${T.yellow}40`, borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                  {syncing ? <RefreshCw size={14} /> : <Zap size={14} />}
                  Demo Sync (Mock Data)
                </button>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {staged.length > 0 && (
                  <>
                    <button onClick={importSelected} disabled={selected.size === 0}
                      style={{ display: "flex", alignItems: "center", gap: 7, background: selected.size > 0 ? T.greenDim : T.surface, color: selected.size > 0 ? T.green : T.muted, border: `1px solid ${selected.size > 0 ? T.green + "40" : T.border}`, borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                      <UserPlus size={14} /> Import Selected ({selected.size})
                    </button>
                    <button onClick={importAll}
                      style={{ display: "flex", alignItems: "center", gap: 7, background: T.accent, color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                      <CheckCheck size={14} /> Import All ({staged.length})
                    </button>
                  </>
                )}
              </div>
            </div>

            {!isConfigured && (
              <div style={{ marginTop: 12, background: T.warmDim, border: `1px solid ${T.warm}30`, borderRadius: 8, padding: 10 }}>
                <p style={{ color: T.warm, fontSize: 12, margin: 0 }}>⚠️ Configure your mobile number and API key in the Setup tab first. Use <strong>Demo Sync</strong> to preview the feature without a real key.</p>
              </div>
            )}
          </Card>

          {/* Staged leads table */}
          {staged.length > 0 ? (
            <Card>
              <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>
                  {isDemoMode && <span style={{ color: T.yellow, fontSize: 11, background: T.yellowDim, padding: "2px 8px", borderRadius: 20, marginRight: 8, fontWeight: 700 }}>DEMO</span>}
                  {staged.length} New Leads from IndiaMart — Ready to Import
                </p>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", color: T.muted, fontSize: 13 }}>
                  <input type="checkbox" checked={selected.size === staged.length} onChange={toggleAll} style={{ accentColor: T.accent }} />
                  Select All
                </label>
              </div>
              {staged.map((im, i) => {
                const leadType = classifyLeadType(im.SUBJECT, im.QUERY_MESSAGE);
                const product = guessProduct(im.SUBJECT, im.QUERY_MESSAGE);
                const cfg = leadTypeConfig[leadType];
                return (
                  <div key={im.UNIQUE_QUERY_ID} style={{ padding: "14px 18px", borderBottom: i < staged.length - 1 ? `1px solid ${T.border}` : "none", display: "grid", gridTemplateColumns: "30px 2fr 2.5fr 1.2fr 1.2fr 80px", gap: 14, alignItems: "start" }}>
                    <input type="checkbox" checked={selected.has(im.UNIQUE_QUERY_ID)} onChange={() => toggleSelect(im.UNIQUE_QUERY_ID)} style={{ accentColor: T.accent, marginTop: 4 }} />
                    <div>
                      <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{im.SENDER_COMPANY || im.SENDER_NAME}</p>
                      <p style={{ color: T.muted, fontSize: 12, margin: "3px 0" }}>{im.SENDER_NAME}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>
                        <Phone size={9} style={{ verticalAlign: "middle", marginRight: 3 }} />{im.SENDER_MOBILE}
                        {im.SENDER_EMAIL && <><Mail size={9} style={{ verticalAlign: "middle", marginLeft: 8, marginRight: 3 }} />{im.SENDER_EMAIL}</>}
                      </p>
                    </div>
                    <div>
                      <p style={{ color: T.text, fontWeight: 600, fontSize: 12, margin: "0 0 4px" }}>{im.SUBJECT}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: 0, lineHeight: 1.5 }}>{im.QUERY_MESSAGE?.slice(0, 120)}{im.QUERY_MESSAGE?.length > 120 ? "..." : ""}</p>
                    </div>
                    <div>
                      <p style={{ color: T.cyan, fontSize: 11, fontWeight: 600, margin: "0 0 4px" }}>→ {product}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: 0 }}><MapPin size={9} style={{ verticalAlign: "middle" }} /> {im.SENDER_CITY}, {im.SENDER_STATE}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: "3px 0 0" }}><Clock size={9} style={{ verticalAlign: "middle" }} /> {im.QUERY_TIME?.slice(0, 16)}</p>
                    </div>
                    <div>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 9px", borderRadius: 20, background: cfg.bg, color: cfg.color, fontSize: 10, fontWeight: 700 }}>
                        <cfg.icon size={9} /> {cfg.label}
                      </span>
                      <p style={{ color: T.muted, fontSize: 10, margin: "5px 0 0", fontFamily: "Space Mono, monospace" }}>{im.UNIQUE_QUERY_ID}</p>
                    </div>
                    <button onClick={() => { const c = convertLead(im); setLeads(l => [c, ...l]); setImported(p => [...p, im.UNIQUE_QUERY_ID]); setStaged(s => s.filter(x => x.UNIQUE_QUERY_ID !== im.UNIQUE_QUERY_ID)); addLog(`✅ Imported: ${im.SENDER_COMPANY || im.SENDER_NAME}`, "success"); }}
                      style={{ background: T.accentDim, border: `1px solid ${T.accent}40`, borderRadius: 7, padding: "6px 12px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 700, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 5 }}>
                      <UserPlus size={12} /> Import
                    </button>
                  </div>
                );
              })}
            </Card>
          ) : (
            <Card style={{ padding: 60, textAlign: "center" }}>
              <ShoppingBag size={40} color={T.border} style={{ margin: "0 auto 14px" }} />
              <p style={{ color: T.muted, fontSize: 14, fontWeight: 600, margin: 0 }}>No pending leads</p>
              <p style={{ color: T.muted, fontSize: 13, margin: "6px 0 20px" }}>
                {imported.length > 0 ? `${imported.length} leads already imported. Click Sync Now to fetch newer ones.` : "Click Sync Now or Demo Sync to fetch IndiaMart leads."}
              </p>
              <button onClick={() => fetchLeads(true)} style={{ background: T.yellowDim, color: T.yellow, border: `1px solid ${T.yellow}40`, borderRadius: 8, padding: "9px 20px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Zap size={14} /> Try Demo Sync
              </button>
            </Card>
          )}

          {imported.length > 0 && (
            <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <CheckCheck size={15} color={T.green} />
              <span style={{ color: T.green, fontSize: 13, fontWeight: 600 }}>{imported.length} leads successfully imported into CRM</span>
            </div>
          )}
        </div>
      )}

      {/* ── LOGS TAB ── */}
      {step === "logs" && (
        <Card style={{ padding: 0 }}>
          <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between" }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>Sync Activity Log</p>
            <button onClick={() => setLogs([])} style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "4px 12px", cursor: "pointer", color: T.hot, fontSize: 12, fontFamily: "inherit" }}>Clear Logs</button>
          </div>
          {logs.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center", color: T.muted, fontSize: 13 }}>No logs yet. Sync to see activity.</div>
          ) : logs.map((l, i) => (
            <div key={i} style={{ padding: "10px 18px", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 16, alignItems: "center" }}>
              <span style={{ color: T.muted, fontSize: 11, fontFamily: "Space Mono, monospace", flexShrink: 0 }}>{l.time}</span>
              <span style={{ color: logColor[l.type] || T.muted, fontSize: 13 }}>{l.msg}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};

export default IndiaMart;
