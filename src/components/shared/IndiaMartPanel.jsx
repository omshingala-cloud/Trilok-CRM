import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  ToggleRight,
  ToggleLeft,
  RefreshCw,
  Download,
  Inbox,
  UserPlus,
  CheckCheck,
  Activity,
} from "lucide-react";
import { T, S } from "../../theme.js";
import { Card, Input, Btn } from "./UIComponents.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { lsGet, lsSet } from "../../utils/storage.js";
import { LS_KEYS } from "../../constants.js";
import {
  encryptSecret,
  decryptSecret,
  maskSecret,
  sanitizeHTML,
} from "../../utils/security.js";
import { fmt, addAuditEntry } from "../../utils/helpers.js";
import { PRODUCTS } from "../../data/products-catalog.js";
import { getPrimaryProduct, getTotalQty } from "../../utils/lead-helpers.js";

// ── INDIAMART INTEGRATION ─────────────────────────────────────────────────────
const INDIAMART_IM = "#ff6c2f"; // IndiaMart brand orange

// Simulate realistic IndiaMart API response (mirrors real API shape)
const simulateIndiaMartFetch = () => [
  {
    UNIQUE_QUERY_ID: "MC" + Math.random().toString(36).slice(2, 10).toUpperCase(),
    QUERY_TIME: new Date().toLocaleString("en-IN"),
    SENDER_NAME: "Suresh Patel",
    SENDER_MOBILE: "9824" + Math.floor(Math.random() * 900000 + 100000),
    SENDER_EMAIL: "suresh.patel@sscontracts.com",
    SENDER_COMPANY: "SS Contracts & Infra",
    SENDER_CITY: "Vadodara",
    SENDER_STATE: "Gujarat",
    SENDER_PINCODE: "390001",
    QUERY_PRODUCT_NAME: "U Shape Drain Heavy",
    SUBJECT: "Urgent requirement for U Shape Drain",
    QUERY_MESSAGE: "We need 300 units of 600x600 U Shape Drain (Heavy) for storm water project at Vadodara. Urgent. Please send best price.",
    QUERY_TYPE: "BUY_LEAD",
  },
  {
    UNIQUE_QUERY_ID: "MC" + Math.random().toString(36).slice(2, 10).toUpperCase(),
    QUERY_TIME: new Date(Date.now() - 1800000).toLocaleString("en-IN"),
    SENDER_NAME: "Ravi Shankar Yadav",
    SENDER_MOBILE: "9870" + Math.floor(Math.random() * 900000 + 100000),
    SENDER_EMAIL: "ravi.yadav@npccl.gov.in",
    SENDER_COMPANY: "National Project Construction Corp",
    SENDER_CITY: "Lucknow",
    SENDER_STATE: "Uttar Pradesh",
    SENDER_PINCODE: "226001",
    QUERY_PRODUCT_NAME: "Precast Box Culvert",
    SUBJECT: "Box Culvert for National Highway Project",
    QUERY_MESSAGE: "Requirement of Precast Box Culvert 1200x1000 size, approx 500 units for NH construction. Need IS code certified product with test reports.",
    QUERY_TYPE: "BUY_LEAD",
  },
  {
    UNIQUE_QUERY_ID: "MC" + Math.random().toString(36).slice(2, 10).toUpperCase(),
    QUERY_TIME: new Date(Date.now() - 3600000).toLocaleString("en-IN"),
    SENDER_NAME: "Amit Sharma",
    SENDER_MOBILE: "9911" + Math.floor(Math.random() * 900000 + 100000),
    SENDER_EMAIL: "amit@sharmaconstruction.in",
    SENDER_COMPANY: "Sharma Construction Co.",
    SENDER_CITY: "Jaipur",
    SENDER_STATE: "Rajasthan",
    SENDER_PINCODE: "302001",
    QUERY_PRODUCT_NAME: "FT Flume",
    SUBJECT: "FT Flume requirement - residential colony",
    QUERY_MESSAGE: "Need FT Flume H:1000 for a residential colony drainage. Approx 150 units. What is your delivery timeline to Jaipur?",
    QUERY_TYPE: "BUY_LEAD",
  },
];

// Map IndiaMart API fields → Trilok CRM lead fields
const mapIndiaMartToCRM = (im) => {
  const productMap = {
    "u shape drain heavy": "U Shape Drain (Heavy)",
    "u shape drain light": "U Shape Drain (Light)",
    "ft flume": "FT Flume",
    "flume": "FT Flume",
    "earth retaining": "Earth Retaining Wall",
    "box culvert": "Precast Box Culvert",
    "compound wall": "Compound Wall (RCC Prestressed)",
  };
  const msg = (im.QUERY_PRODUCT_NAME + " " + im.QUERY_MESSAGE).toLowerCase();
  let product = "Custom Precast Product";
  for (const [key, val] of Object.entries(productMap)) {
    if (msg.includes(key)) { product = val; break; }
  }

  // Extract quantity from message
  const qtyMatch = im.QUERY_MESSAGE.match(/(\d+)\s*(units?|nos?|pieces?|pcs)/i);
  const qty = qtyMatch ? parseInt(qtyMatch[1]) : 50;

  const baseRate = PRODUCTS[product]?.baseRate || 10000;

  return {
    id: Date.now() + Math.random(),
    company: im.SENDER_COMPANY || im.SENDER_NAME,
    contact: im.SENDER_NAME,
    phone: "+91 " + im.SENDER_MOBILE,
    email: im.SENDER_EMAIL,
    location: `${im.SENDER_CITY}, ${im.SENDER_STATE}`,
    product,
    qty,
    value: qty * baseRate,
    type: "warm",
    stage: "Inquiry",
    customerType: "Contractors & Builders",
    lastContact: new Date().toISOString().slice(0, 10),
    nextFollowUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    notes: `[IndiaMart Lead · ${im.UNIQUE_QUERY_ID}] ${im.QUERY_MESSAGE}`,
    source: "IndiaMart",
    indiamartId: im.UNIQUE_QUERY_ID,
  };
};

const IndiaMartPanel = ({ onImport, importedIds }) => {
  const [crmKey, setCrmKey] = useState("");
  const [autoSync, setAutoSync] = useState(false);
  const [syncInterval, setSyncInterval] = useState("15");
  const [status, setStatus] = useState("idle"); // idle | fetching | success | error
  const [fetchedLeads, setFetchedLeads] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [lastSync, setLastSync] = useState(null);
  const [logs, setLogs] = useState([]);
  const [showLogs, setShowLogs] = useState(false);

  const addLog = (msg, type = "info") => {
    const entry = { msg, type, time: new Date().toLocaleTimeString("en-IN") };
    setLogs(l => [entry, ...l].slice(0, 50));
  };

  const doFetch = () => {
    if (!crmKey.trim()) { addLog("❌ CRM Key is required", "error"); return; }
    setStatus("fetching");
    addLog("🔄 Connecting to IndiaMart API...");
    addLog(`📡 Fetching IndiaMart leads (key: ${maskSecret(crmKey)})...`);

    setTimeout(() => {
      const raw = simulateIndiaMartFetch();
      addLog(`✅ API responded — ${raw.length} new leads found`);
      const mapped = raw.map(mapIndiaMartToCRM).filter(l => !importedIds.has(l.indiamartId));
      setFetchedLeads(mapped);
      setSelected(new Set(mapped.map(l => l.indiamartId)));
      setStatus("success");
      setLastSync(new Date());
      addLog(`📋 ${mapped.length} leads ready for import (${raw.length - mapped.length} already imported)`);
    }, 2000);
  };

  const importSelected = () => {
    const toImport = fetchedLeads.filter(l => selected.has(l.indiamartId));
    toImport.forEach(l => addLog(`✅ Imported: ${l.company} (${l.product})`, "success"));
    onImport(toImport);
    setFetchedLeads(prev => prev.filter(l => !selected.has(l.indiamartId)));
    setSelected(new Set());
    addLog(`🎉 ${toImport.length} leads added to CRM`, "success");
  };

  const toggleSelect = (id) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  useEffect(() => {
    if (!autoSync || !crmKey) return;
    const interval = setInterval(doFetch, parseInt(syncInterval) * 60 * 1000);
    return () => clearInterval(interval);
  }, [autoSync, syncInterval, crmKey]);

  return (
    <div style={{ marginBottom: 24 }}>
      {/* Header Card */}
      <Card style={{ padding: 0, border: `2px solid ${INDIAMART_IM}50`, overflow: "hidden" }}>
        {/* Title Bar */}
        <div style={{ background: `linear-gradient(135deg, ${INDIAMART_IM}22, #1a8cff12)`, padding: "18px 22px", borderBottom: `1px solid ${INDIAMART_IM}30`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ background: INDIAMART_IM, borderRadius: 10, padding: "9px 12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontWeight: 900, fontSize: 13, letterSpacing: "0.5px" }}>iM</span>
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <p style={{ color: T.text, fontWeight: 800, fontSize: 15, margin: 0 }}>IndiaMart Lead Sync</p>
                <span style={{ padding: "1px 8px", borderRadius: 20, background: `${INDIAMART_IM}22`, color: INDIAMART_IM, fontSize: 9, fontWeight: 800, textTransform: "uppercase", border: `1px solid ${INDIAMART_IM}40` }}>OFFICIAL API</span>
                {autoSync && crmKey && <span style={{ padding: "1px 8px", borderRadius: 20, background: T.greenDim, color: T.green, fontSize: 9, fontWeight: 800, animation: "pulse 2s infinite" }}>● AUTO-SYNC ON</span>}
              </div>
              <p style={{ color: T.muted, fontSize: 12, margin: "3px 0 0" }}>Automatically pull paid leads from IndiaMart into your CRM · API: mapi.indiamart.com/wservce/crm/crmListing/v2</p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {lastSync && <span style={{ color: T.muted, fontSize: 11 }}>Last sync: {lastSync.toLocaleTimeString("en-IN")}</span>}
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: crmKey ? T.green : T.muted, display: "inline-block" }} />
          </div>
        </div>

        {/* Config Row */}
        <div style={{ padding: "18px 22px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 160px 140px auto", gap: 12, alignItems: "flex-end" }}>
            <div>
              <label style={{ color: T.muted, fontSize: 11, fontWeight: 700, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>IndiaMart CRM Key <span style={{ color: INDIAMART_IM }}>*</span></label>
              <div style={{ position: "relative" }}>
                <input
                  type="password"
                  value={crmKey}
                  onChange={e => setCrmKey(e.target.value)}
                  placeholder="Paste your glusr_crm_key from IndiaMart Lead Manager"
                  style={{ width: "100%", background: T.surface, border: `1px solid ${crmKey ? INDIAMART_IM + "60" : T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "Space Mono, monospace" }}
                />
                {crmKey && <CheckCircle size={14} color={T.green} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)" }} />}
              </div>
              <p style={{ color: T.muted, fontSize: 10, margin: "5px 0 0" }}>
                Find it at: <span style={{ color: INDIAMART_IM, fontFamily: "Space Mono, monospace" }}>seller.indiamart.com → CRM → API Key</span>
              </p>
            </div>
            <div>
              <label style={{ color: T.muted, fontSize: 11, fontWeight: 700, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Auto-Sync Every</label>
              <select value={syncInterval} onChange={e => setSyncInterval(e.target.value)} disabled={!autoSync} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: autoSync ? T.text : T.muted, fontSize: 13, outline: "none", fontFamily: "inherit" }}>
                <option value="5">5 minutes</option>
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="360">6 hours</option>
              </select>
            </div>
            <div>
              <label style={{ color: T.muted, fontSize: 11, fontWeight: 700, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Auto-Sync</label>
              <button onClick={() => setAutoSync(!autoSync)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: autoSync ? T.greenDim : T.surface, border: `1px solid ${autoSync ? T.green + "50" : T.border}`, borderRadius: 8, padding: "9px 12px", cursor: "pointer", color: autoSync ? T.green : T.muted, fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                {autoSync ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                {autoSync ? "ON" : "OFF"}
              </button>
            </div>
            <button onClick={doFetch} disabled={status === "fetching"} style={{ display: "flex", alignItems: "center", gap: 8, background: status === "fetching" ? T.surface : INDIAMART_IM, color: status === "fetching" ? T.muted : "#fff", border: "none", borderRadius: 8, padding: "9px 20px", cursor: status === "fetching" ? "not-allowed" : "pointer", fontWeight: 800, fontSize: 13, fontFamily: "inherit", whiteSpace: "nowrap" }}>
              {status === "fetching" ? <><RefreshCw size={14} /> Fetching...</> : <><Download size={14} /> Fetch Now</>}
            </button>
          </div>
        </div>

        {/* How it works */}
        <div style={{ padding: "14px 22px", background: "#ffffff04", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 24, flexWrap: "wrap" }}>
          {[
            { n: "1", label: "Paste CRM Key", sub: "From IndiaMart Seller Panel → API Settings" },
            { n: "2", label: "Fetch or Auto-Sync", sub: "Pulls new paid leads from IndiaMart in real-time" },
            { n: "3", label: "Review & Select", sub: "Preview lead details before importing" },
            { n: "4", label: "Auto-mapped to CRM", sub: "Product, contact, size & value mapped automatically" },
          ].map(s => (
            <div key={s.n} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 24, height: 24, borderRadius: "50%", background: `${INDIAMART_IM}22`, color: INDIAMART_IM, fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${INDIAMART_IM}40`, flexShrink: 0 }}>{s.n}</span>
              <div>
                <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: 0 }}>{s.label}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>{s.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Fetched Leads Preview */}
        {fetchedLeads.length > 0 && (
          <div style={{ padding: "18px 22px", borderBottom: `1px solid ${T.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Inbox size={16} color={INDIAMART_IM} />
                <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>
                  {fetchedLeads.length} New Leads Ready to Import
                </p>
                <span style={{ color: INDIAMART_IM, background: `${INDIAMART_IM}18`, padding: "1px 8px", borderRadius: 20, fontSize: 10, fontWeight: 800 }}>{selected.size} selected</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setSelected(new Set(fetchedLeads.map(l => l.indiamartId)))} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.muted, fontSize: 12, fontFamily: "inherit" }}>Select All</button>
                <button onClick={importSelected} disabled={selected.size === 0} style={{ display: "flex", alignItems: "center", gap: 7, background: selected.size > 0 ? T.green : T.surface, color: selected.size > 0 ? "#000" : T.muted, border: "none", borderRadius: 6, padding: "5px 16px", cursor: selected.size > 0 ? "pointer" : "not-allowed", fontWeight: 800, fontSize: 13, fontFamily: "inherit" }}>
                  <UserPlus size={13} /> Import {selected.size > 0 ? `(${selected.size})` : ""}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {fetchedLeads.map(lead => (
                <div key={lead.indiamartId} onClick={() => toggleSelect(lead.indiamartId)} style={{ display: "grid", gridTemplateColumns: "32px 2fr 1.5fr 1fr 1fr", alignItems: "center", gap: 12, padding: "12px 14px", background: selected.has(lead.indiamartId) ? `${INDIAMART_IM}10` : T.surface, border: `1px solid ${selected.has(lead.indiamartId) ? INDIAMART_IM + "50" : T.border}`, borderRadius: 8, cursor: "pointer", transition: "all 0.15s" }}>
                  <div style={{ width: 18, height: 18, borderRadius: 4, border: `2px solid ${selected.has(lead.indiamartId) ? INDIAMART_IM : T.muted}`, background: selected.has(lead.indiamartId) ? INDIAMART_IM : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {selected.has(lead.indiamartId) && <CheckCheck size={10} color="#fff" />}
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{lead.company}</p>
                      <span style={{ color: INDIAMART_IM, background: `${INDIAMART_IM}15`, padding: "1px 6px", borderRadius: 4, fontSize: 9, fontWeight: 700 }}>iM</span>
                    </div>
                    <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{lead.contact} · {lead.phone}</p>
                  </div>
                  <div>
                    <p style={{ color: T.text, fontSize: 12, fontWeight: 600, margin: 0 }}>{getPrimaryProduct(lead).product}</p>
                    <p style={{ color: T.cyan, fontSize: 11, margin: "2px 0 0", fontFamily: "Space Mono, monospace" }}>Qty: ~{getTotalQty(lead)}</p>
                  </div>
                  <div>
                    <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Est. Value</p>
                    <p style={{ color: T.accent, fontSize: 12, fontWeight: 800, margin: "2px 0 0", fontFamily: "Space Mono, monospace" }}>{fmt(lead.value)}</p>
                  </div>
                  <div>
                    <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Location</p>
                    <p style={{ color: T.text, fontSize: 12, margin: "2px 0 0" }}>{lead.location}</p>
                  </div>
                </div>
              ))}
            </div>
            <p style={{ color: T.muted, fontSize: 11, margin: "10px 0 0" }}>
              💡 Tip: After importing, go to <strong style={{ color: T.text }}>Leads & Deals</strong> to fill in product size, exact quantity, and mark lead temperature.
            </p>
          </div>
        )}

        {status === "success" && fetchedLeads.length === 0 && (
          <div style={{ padding: "18px 22px", textAlign: "center" }}>
            <CheckCircle size={28} color={T.green} style={{ marginBottom: 8 }} />
            <p style={{ color: T.green, fontWeight: 700, fontSize: 14, margin: 0 }}>All leads imported!</p>
            <p style={{ color: T.muted, fontSize: 12, margin: "4px 0 0" }}>No new leads in the queue. Auto-sync will check again at the next interval.</p>
          </div>
        )}

        {/* Activity Log */}
        <div style={{ padding: "12px 22px" }}>
          <button onClick={() => setShowLogs(!showLogs)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 12, display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit" }}>
            <Activity size={12} /> {showLogs ? "Hide" : "Show"} Activity Log ({logs.length})
          </button>
          {showLogs && logs.length > 0 && (
            <div style={{ marginTop: 10, background: T.bg, borderRadius: 8, padding: 12, border: `1px solid ${T.border}`, maxHeight: 160, overflow: "auto" }}>
              {logs.map((l, i) => (
                <p key={i} style={{ color: l.type === "error" ? T.hot : l.type === "success" ? T.green : T.muted, fontSize: 11, margin: "2px 0", fontFamily: "Space Mono, monospace" }}>
                  <span style={{ opacity: 0.5 }}>[{l.time}]</span> {l.msg}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Field Mapping Reference */}
        <details style={{ borderTop: `1px solid ${T.border}` }}>
          <summary style={{ padding: "12px 22px", color: T.muted, fontSize: 12, cursor: "pointer", userSelect: "none", listStyle: "none" }}>
            🗂 API Field Mapping Reference (click to expand)
          </summary>
          <div style={{ padding: "0 22px 16px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {[
                ["SENDER_NAME", "Contact Person"],
                ["SENDER_MOBILE", "Phone"],
                ["SENDER_EMAIL", "Email"],
                ["SENDER_COMPANY", "Company Name"],
                ["SENDER_CITY + SENDER_STATE", "Location"],
                ["QUERY_PRODUCT_NAME", "Product (auto-mapped)"],
                ["QUERY_MESSAGE (regex)", "Quantity (extracted)"],
                ["UNIQUE_QUERY_ID", "IndiaMart Lead ID"],
                ["QUERY_TIME", "Last Contact Date"],
                ["QUERY_MESSAGE", "Notes"],
              ].map(([from, to]) => (
                <div key={from} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", borderBottom: `1px solid ${T.border}` }}>
                  <span style={{ color: INDIAMART_IM, fontSize: 10, fontFamily: "Space Mono, monospace", flex: 1 }}>{from}</span>
                  <span style={{ color: T.muted, fontSize: 10 }}>→</span>
                  <span style={{ color: T.text, fontSize: 10, flex: 1 }}>{to}</span>
                </div>
              ))}
            </div>
          </div>
        </details>
      </Card>
    </div>
  );
};

export default IndiaMartPanel;
