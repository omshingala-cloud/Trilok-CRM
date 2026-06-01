import { useState, useEffect } from "react";
import {
  Search, Download, X, Eye, CheckCircle, Upload,
  ToggleLeft, ToggleRight, Printer,
} from "lucide-react";
import { T, S } from "../theme.js";
import { Card } from "../components/ui/primitives.jsx";
import { useToast } from "../contexts/ToastContext.jsx";
import { lsGet, lsSet, lsSetStrict } from "../utils/storage.js";
import { fmtFull } from "../utils/format.js";
import { exportCSV } from "../utils/csv.js";
import { printDocument, generatePOHTML } from "../utils/print.js";
import { validateFile, ALLOWED_DOC_TYPES } from "../utils/file-validation.js";
import { getLeadProducts, getTotalQty, getLeadUnit } from "../utils/lead-helpers.js";
import {
  LS_KEYS, MODAL_Z_INDEX, DEFAULT_LEAD_STAGES, ORDER_STAGES,
} from "../constants.js";

/**
 * Orders — Confirmed & finalised orders view with payment tracking,
 * PO upload, and per-order activity timeline. Driven entirely off the
 * Leads collection, filtered to the canonical ORDER_STAGES.
 *
 * Prop-driven extraction: `leads`, `payments`, `salesOrders` all come
 * from AppMain, removing the older lsGet fallback path the inline
 * implementation used when no soList was passed.
 */
export const Orders = ({ leads = [], payments = [], salesOrders: soList = [] }) => {
  const stages = lsGet(LS_KEYS.leadStages, DEFAULT_LEAD_STAGES);
  const stageColor = Object.fromEntries(stages.map(s => [s.name, s.color]));
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState("all");
  const [filterPay, setFilterPay] = useState("all");
  const [orderMeta, setOrderMeta] = useState(() => lsGet(LS_KEYS.orderData, {}));
  const [selected, setSelected] = useState(null);
  useEffect(() => { lsSet(LS_KEYS.orderData, orderMeta); }, [orderMeta]);

  const orders = leads.filter(l => ORDER_STAGES.includes(l.stage));
  const filtered = orders.filter(o => {
    const s = search.toLowerCase();
    const meta = orderMeta[o.id] || {};
    const matchSearch = !s || o.company.toLowerCase().includes(s) || (o.product || "").toLowerCase().includes(s);
    const matchStage = filterStage === "all" || o.stage === filterStage;
    const matchPay = filterPay === "all" || (filterPay === "yes" ? meta.paymentConfirmed : !meta.paymentConfirmed);
    return matchSearch && matchStage && matchPay;
  });

  const getMeta = (id) => orderMeta[id] || {};
  const getActual = (o) => getMeta(o.id).actualAmount || o.value || 0;
  const getAdvance = (o) => getMeta(o.id).advanceAmount || 0;

  const totalValue = orders.reduce((s, o) => s + getActual(o), 0);
  const totalAdvance = orders.reduce((s, o) => s + getAdvance(o), 0);
  const totalPending = totalValue - totalAdvance;

  const updateMeta = (id, updates) => {
    setOrderMeta(prev => ({ ...prev, [id]: { ...prev[id], ...updates } }));
  };

  const addEvent = (id, type, detail) => {
    const prev = getMeta(id).events || [];
    updateMeta(id, { events: [...prev, { type, detail, date: new Date().toISOString() }] });
  };

  const allSOs = soList;
  const getLinkedSO = (order) => allSOs.find(so => so.company === order.company && so.status !== "Cancelled") || null;

  const toast = useToast();
  // Detail/Edit modal state
  const [editForm, setEditForm] = useState({});
  const openDetail = (o) => {
    const m = getMeta(o.id);
    setEditForm({ actualAmount: m.actualAmount || o.value || 0, advanceAmount: m.advanceAmount || 0, paymentConfirmed: m.paymentConfirmed || false });
    setSelected(o);
  };
  const saveDetail = () => {
    const prev = getMeta(selected.id);
    const newAmt = Number(editForm.actualAmount) || 0;
    const newAdv = Number(editForm.advanceAmount) || 0;
    if (newAmt !== (prev.actualAmount || 0)) addEvent(selected.id, "amount", `Actual amount updated to ${fmtFull(newAmt)}`);
    if (newAdv !== (prev.advanceAmount || 0)) addEvent(selected.id, "advance", `Advance payment updated to ${fmtFull(newAdv)}`);
    if (editForm.paymentConfirmed !== (prev.paymentConfirmed || false)) addEvent(selected.id, "payment", `Payment ${editForm.paymentConfirmed ? "confirmed" : "unconfirmed"}`);
    updateMeta(selected.id, { actualAmount: newAmt, advanceAmount: newAdv, paymentConfirmed: editForm.paymentConfirmed });
    toast?.showToast("Order details saved", "success");
    setSelected(null);
  };

  // PO files are inlined as base64 into the same localStorage blob as the
  // rest of the order meta. The 5-10MB origin quota fills quickly with
  // even modest PDFs (base64 inflates by ~33%), so we cap PO uploads to
  // 1MB here — below the global MAX_FILE_SIZE — and surface quota
  // failures explicitly instead of letting `lsSet` swallow them.
  const PO_MAX_SIZE = 1 * 1024 * 1024;
  const handlePoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFile(file, { allowedTypes: ALLOWED_DOC_TYPES, maxSize: PO_MAX_SIZE, label: "PO document" });
    if (err) { toast?.showToast(err, "error"); e.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => {
      // Probe storage capacity by writing the proposed blob through
      // `lsSetStrict` before committing to state. If localStorage rejects
      // it with a quota error we keep the existing meta intact and tell
      // the user to clear old POs.
      const proposed = {
        ...orderMeta,
        [selected.id]: {
          ...(orderMeta[selected.id] || {}),
          poDocument: reader.result,
          poFileName: file.name,
        },
      };
      try {
        lsSetStrict(LS_KEYS.orderData, proposed);
      } catch (quotaErr) {
        const isQuota = quotaErr?.name === "QuotaExceededError"
          || /quota/i.test(quotaErr?.message || "");
        toast?.showToast(
          isQuota
            ? "Browser storage is full — remove PO documents from older orders before uploading a new one."
            : (quotaErr?.message || "Failed to save PO document"),
          "error",
        );
        return;
      }
      // Storage accepted the new blob; mirror it into state.
      setOrderMeta(proposed);
      addEvent(selected.id, "po", `PO uploaded: ${file.name}`);
      toast?.showToast("Purchase order uploaded", "success");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const thS = S.th;
  const tdS = S.td;

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Orders</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Confirmed & finalized orders with payment tracking</p>
        </div>
        <button onClick={() => { const rows = filtered.map(o => { const m = getMeta(o.id); const so = getLinkedSO(o); return [so?.soNumber || "—", o.company, o.contact, getLeadProducts(o).map(p => p.product).join("; "), getTotalQty(o), m.actualAmount || o.value || 0, m.advanceAmount || 0, (m.actualAmount || o.value || 0) - (m.advanceAmount || 0), o.stage, m.paymentConfirmed ? "Yes" : "No", m.poFileName || "—"]; }); exportCSV("orders.csv", ["SO #","Company","Contact","Products","Qty","Order Value","Advance Paid","Pending","Stage","Payment Confirmed","PO File"], rows); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.accent}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Total Orders</p>
          <p style={{ color: T.accent, fontSize: 26, fontWeight: 800, margin: "8px 0 0" }}>{orders.length}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.green}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Total Order Value</p>
          <p style={{ color: T.green, fontSize: 20, fontWeight: 800, margin: "8px 0 0", fontFamily: "Space Mono, monospace" }}>{fmtFull(totalValue)}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid #00c8e0` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Advance Received</p>
          <p style={{ color: "#00c8e0", fontSize: 20, fontWeight: 800, margin: "8px 0 0", fontFamily: "Space Mono, monospace" }}>{fmtFull(totalAdvance)}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.warm}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Pending Amount</p>
          <p style={{ color: T.warm, fontSize: 20, fontWeight: 800, margin: "8px 0 0", fontFamily: "Space Mono, monospace" }}>{fmtFull(totalPending)}</p>
        </Card>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company, product..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Stages</option>
          {ORDER_STAGES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={filterPay} onChange={e => setFilterPay(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Payments</option>
          <option value="yes">Payment Confirmed</option>
          <option value="no">Payment Pending</option>
        </select>
      </div>

      {/* Orders Table */}
      <Card style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>
            <th style={thS}>SO #</th>
            <th style={thS}>Company</th>
            <th style={thS}>Products</th>
            <th style={thS}>Qty</th>
            <th style={thS}>Order Value</th>
            <th style={thS}>Advance Paid</th>
            <th style={thS}>Pending</th>
            <th style={thS}>Stage</th>
            <th style={thS}>PO</th>
            <th style={thS}>Payment</th>
            <th style={thS}>Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(o => {
              const m = getMeta(o.id);
              const actual = m.actualAmount || o.value || 0;
              const advance = m.advanceAmount || 0;
              const pending = actual - advance;
              const prods = getLeadProducts(o);
              return (
                <tr key={o.id} style={{ cursor: "pointer" }} onClick={() => openDetail(o)}>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontSize: 11 }}>{(() => { const so = getLinkedSO(o); return so ? <span style={{ color: T.accent, fontWeight: 600 }}>{so.soNumber}</span> : <span style={{ color: T.muted }}>—</span>; })()}</td>
                  <td style={tdS}><span style={{ fontWeight: 600 }}>{o.company}</span><br/><span style={{ color: T.muted, fontSize: 11 }}>{o.contact}</span></td>
                  <td style={tdS}>{prods.map(p => p.product).join(", ") || "—"}</td>
                  <td style={tdS}>{getTotalQty(o)} {getLeadUnit(o)}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontWeight: 600 }}>{fmtFull(actual)}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", color: advance > 0 ? "#00c8e0" : T.muted }}>{fmtFull(advance)}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", color: pending > 0 ? T.warm : T.green }}>{fmtFull(pending)}</td>
                  <td style={tdS}><span style={{ background: `${stageColor[o.stage] || T.accent}20`, color: stageColor[o.stage] || T.accent, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{o.stage}</span></td>
                  <td style={tdS}>{m.poDocument ? <CheckCircle size={16} color={T.green} /> : <span style={{ color: T.muted, fontSize: 11 }}>—</span>}</td>
                  <td style={tdS}>{m.paymentConfirmed ? <span style={{ background: `${T.green}20`, color: T.green, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>Yes</span> : <span style={{ background: `${T.warm}20`, color: T.warm, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>No</span>}</td>
                  <td style={tdS}><button onClick={e => { e.stopPropagation(); openDetail(o); }} aria-label="View" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Eye size={13} /></button></td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={11} style={{ padding: 32, textAlign: "center", color: T.muted }}>No orders found.</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Detail / Edit Modal */}
      {selected && (
        <div role="dialog" aria-label="Order detail" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setSelected(null)}>
          <Card style={{ width: 680, maxHeight: "90vh", overflow: "auto", padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <h3 style={{ color: T.text, fontSize: 18, fontWeight: 800, margin: 0 }}>{selected.company}</h3>
                <p style={{ color: T.muted, fontSize: 12, margin: "4px 0 0" }}>Order #{selected.id} · {selected.stage}{(() => { const so = getLinkedSO(selected); return so ? <span style={{ color: T.accent, marginLeft: 8 }}> · SO: {so.soNumber}</span> : null; })()}</p>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={20} /></button>
            </div>

            {/* Order Info */}
            <div style={{ ...S.grid2, marginBottom: 20, fontSize: 13 }}>
              <div><span style={{ color: T.muted }}>Contact:</span> <span style={{ color: T.text }}>{selected.contact}</span></div>
              <div><span style={{ color: T.muted }}>Phone:</span> <span style={{ color: T.text }}>{selected.phone}</span></div>
              <div><span style={{ color: T.muted }}>Location:</span> <span style={{ color: T.text }}>{selected.location}</span></div>
              <div><span style={{ color: T.muted }}>Source:</span> <span style={{ color: T.text }}>{selected.source}</span></div>
              <div><span style={{ color: T.muted }}>Created:</span> <span style={{ color: T.text }}>{selected.createdDate}</span></div>
              <div><span style={{ color: T.muted }}>Last Contact:</span> <span style={{ color: T.text }}>{selected.lastContact}</span></div>
            </div>

            {/* Linked Sales Order */}
            {(() => { const so = getLinkedSO(selected); return so ? (
              <div style={{ background: `${T.accent}08`, border: `1px solid ${T.accent}20`, borderRadius: 8, padding: 14, marginBottom: 16, display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10 }}>
                <div><span style={{ color: T.muted, fontSize: 10, textTransform: "uppercase", fontWeight: 600 }}>Sales Order</span><br/><span style={{ color: T.accent, fontSize: 13, fontWeight: 700, fontFamily: "Space Mono, monospace" }}>{so.soNumber}</span></div>
                <div><span style={{ color: T.muted, fontSize: 10, textTransform: "uppercase", fontWeight: 600 }}>SO Status</span><br/><span style={{ color: T.text, fontSize: 13, fontWeight: 600 }}>{so.status}</span></div>
                <div><span style={{ color: T.muted, fontSize: 10, textTransform: "uppercase", fontWeight: 600 }}>Grand Total</span><br/><span style={{ color: T.green, fontSize: 13, fontWeight: 700, fontFamily: "Space Mono, monospace" }}>{fmtFull(so.grandTotal || 0)}</span></div>
                <div><span style={{ color: T.muted, fontSize: 10, textTransform: "uppercase", fontWeight: 600 }}>PO Number</span><br/><span style={{ color: T.text, fontSize: 13 }}>{so.poNumber || "—"}</span></div>
              </div>
            ) : null; })()}

            {/* Products */}
            <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px" }}>Products</p>
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 20 }}>
              <thead><tr>
                <th style={{ ...thS, padding: "6px 10px" }}>Product</th>
                <th style={{ ...thS, padding: "6px 10px" }}>Size</th>
                <th style={{ ...thS, padding: "6px 10px" }}>Qty</th>
              </tr></thead>
              <tbody>
                {getLeadProducts(selected).map((p, i) => (
                  <tr key={i}>
                    <td style={{ ...tdS, padding: "6px 10px" }}>{p.product}</td>
                    <td style={{ ...tdS, padding: "6px 10px" }}>{p.size || "—"}</td>
                    <td style={{ ...tdS, padding: "6px 10px" }}>{p.qty} {getLeadUnit(selected)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Financial Section */}
            <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 12px" }}>Payment Details</p>
            <div style={{ ...S.grid2, marginBottom: 20 }}>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Actual Amount (₹)</label>
                <input type="number" value={editForm.actualAmount} onChange={e => setEditForm({ ...editForm, actualAmount: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", color: T.text, fontSize: 14, fontFamily: "Space Mono, monospace", outline: "none" }} />
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Advance Payment Received (₹)</label>
                <input type="number" value={editForm.advanceAmount} onChange={e => setEditForm({ ...editForm, advanceAmount: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", color: T.text, fontSize: 14, fontFamily: "Space Mono, monospace", outline: "none" }} />
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Pending Amount</label>
                <div style={{ padding: "10px 12px", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, color: T.warm, fontSize: 14, fontWeight: 700, fontFamily: "Space Mono, monospace" }}>{fmtFull((Number(editForm.actualAmount) || 0) - (Number(editForm.advanceAmount) || 0))}</div>
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Payment Confirmed</label>
                <button onClick={() => setEditForm({ ...editForm, paymentConfirmed: !editForm.paymentConfirmed })} style={{ display: "flex", alignItems: "center", gap: 8, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", cursor: "pointer", color: editForm.paymentConfirmed ? T.green : T.warm, fontSize: 14, fontWeight: 600 }}>
                  {editForm.paymentConfirmed ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                  {editForm.paymentConfirmed ? "Yes" : "No"}
                </button>
              </div>
            </div>

            {/* PO Upload */}
            <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 12px" }}>Purchase Order</p>
            <div style={{ marginBottom: 20 }}>
              {getMeta(selected.id).poDocument ? (
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <CheckCircle size={16} color={T.green} />
                  <span style={{ color: T.text, fontSize: 13 }}>{getMeta(selected.id).poFileName || "PO Document"}</span>
                  <button onClick={() => { const poData = getMeta(selected.id).poDocument; if (poData) window.open(poData, "_blank"); }} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.accent, fontSize: 12 }} aria-label="View purchase order document">View PO</button>
                  <button onClick={() => updateMeta(selected.id, { poDocument: null, poFileName: null })} style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.hot, fontSize: 12 }}>Remove</button>
                </div>
              ) : (
                <label style={{ display: "inline-flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 16px", cursor: "pointer", color: T.accent, fontSize: 13, fontWeight: 600 }}>
                  <Upload size={14} /> Upload PO
                  <input type="file" accept="image/*,.pdf" style={{ display: "none" }} onChange={handlePoUpload} />
                </label>
              )}
              <p style={{ color: T.muted, fontSize: 11, margin: "6px 0 0" }}>PDF, JPG or PNG. Max 2MB.</p>
            </div>

            {/* Related Payments */}
            {payments.filter(p => p.company === selected.company).length > 0 && (
              <>
                <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px" }}>Related Payments</p>
                <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 20 }}>
                  <thead><tr>
                    <th style={{ ...thS, padding: "6px 10px" }}>Invoice</th>
                    <th style={{ ...thS, padding: "6px 10px" }}>Amount</th>
                    <th style={{ ...thS, padding: "6px 10px" }}>Type</th>
                    <th style={{ ...thS, padding: "6px 10px" }}>Status</th>
                  </tr></thead>
                  <tbody>
                    {payments.filter(p => p.company === selected.company).map(p => (
                      <tr key={p.id}>
                        <td style={{ ...tdS, padding: "6px 10px" }}>{p.id}</td>
                        <td style={{ ...tdS, padding: "6px 10px", fontFamily: "Space Mono, monospace" }}>{fmtFull(p.amount)}</td>
                        <td style={{ ...tdS, padding: "6px 10px" }}>{p.type}</td>
                        <td style={{ ...tdS, padding: "6px 10px" }}><span style={{ color: p.status === "Received" ? T.green : T.warm, fontWeight: 600, fontSize: 12 }}>{p.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* Activity Timeline */}
            {(() => { const events = (getMeta(selected.id).events || []).slice().reverse(); if (events.length === 0) return null; const eventIcon = { amount: "💰", advance: "💳", payment: "✅", po: "📄", stage: "📊" }; const eventColor = { amount: T.accent, advance: "#00c8e0", payment: T.green, po: T.purple || "#a855f7", stage: T.warm }; return (<>
              <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 12px" }}>Activity Timeline</p>
              <div style={{ marginBottom: 20, maxHeight: 200, overflow: "auto", paddingRight: 4 }}>
                {events.map((ev, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, position: "relative", paddingBottom: i < events.length - 1 ? 16 : 0 }}>
                    {i < events.length - 1 && <div style={{ position: "absolute", left: 13, top: 28, bottom: 0, width: 2, background: T.border }} />}
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: `${eventColor[ev.type] || T.accent}20`, border: `2px solid ${eventColor[ev.type] || T.accent}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 12 }}>
                      {eventIcon[ev.type] || "📌"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ color: T.text, fontSize: 12, fontWeight: 600, margin: 0 }}>{ev.detail}</p>
                      <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>{new Date(ev.date).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>); })()}

            {/* Save / Close */}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => { const so = getLinkedSO(selected); printDocument(generatePOHTML(selected, getMeta(selected.id), so)); }} style={{ display: "flex", alignItems: "center", gap: 6, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 8, padding: "10px 16px", cursor: "pointer", color: T.green, fontSize: 13, fontWeight: 600 }}><Printer size={14} /> Print PO</button>
              <button onClick={() => setSelected(null)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <button onClick={saveDetail} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700 }}>Save Changes</button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
