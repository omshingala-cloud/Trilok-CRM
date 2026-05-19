import { useState } from "react";
import { Plus, Search, X, Edit3, FileText, Download, Eye } from "lucide-react";
import { T, S } from "../../theme.js";
import { Card, Input, Select, Btn } from "../shared/UIComponents.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { lsGet, lsSet } from "../../utils/storage.js";
import { LS_KEYS, MODAL_Z_INDEX, DEFAULT_TERMS } from "../../constants.js";
import { DEFAULT_PRODUCT_LIST } from "../../data/products-catalog.js";
import { fmt, getSalesTeam, exportCSV } from "../../utils/helpers.js";
import { numberToWords, generateQuotationHTML, printDocument } from "../../utils/print.js";
import { fmtINR } from "../../utils/format.js";

/**
 * Generates the next sequential quotation number using a persisted counter.
 * @returns {string} The next quotation id, e.g. "TI-Q-2026-008".
 */
const getNextQNumber = () => {
  const count = lsGet(LS_KEYS.qCounter, 7);
  const next = count + 1;
  lsSet(LS_KEYS.qCounter, next);
  return `TI-Q-${new Date().getFullYear()}-${String(next).padStart(3, "0")}`;
};

/**
 * Returns the current product list, preferring a user-edited list in localStorage
 * and falling back to the seeded PRODUCTS catalog.
 * @returns {Array<{name: string}>} Array of product records.
 */
const getProductList = () => {
  const stored = lsGet(LS_KEYS.products, null);
  if (Array.isArray(stored) && stored.length > 0) return stored;
  return DEFAULT_PRODUCT_LIST;
};

const Quotations = ({ quotations, setQuotations, leads }) => {
  const { currentUser, canEdit } = useAuth();
  const toast = useToast();
  const [searchQ, setSearchQ] = useState("");
  const [filterQStatus, setFilterQStatus] = useState("all");
  const [viewQ, setViewQ] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});

  const SALES_TEAM = getSalesTeam();
  const PRODUCT_LIST = getProductList();

  const statusColor = { Pending: T.warm, "Under Review": T.cold, Negotiating: "#ff6b35", Accepted: T.green, Rejected: T.hot };
  const totalQuoted = quotations.reduce((s, q) => s + (q.grandTotal || q.subtotal || 0), 0);
  const accepted = quotations.filter(q => q.status === "Accepted").reduce((s, q) => s + (q.grandTotal || q.subtotal || 0), 0);

  const filteredQ = quotations.filter(q => {
    const s = searchQ.toLowerCase();
    const matchSearch = !s || q.id?.toLowerCase().includes(s) || q.company?.toLowerCase().includes(s) || q.items?.some(it => it.product?.toLowerCase().includes(s));
    const matchStatus = filterQStatus === "all" || q.status === filterQStatus;
    return matchSearch && matchStatus;
  });

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  /**
   * Recalculates quotation totals from line items and a GST percentage.
   * @param {Array<{qty: number, rate: number}>} items - Array of quotation line items.
   * @param {number} gstPercent - GST percentage to apply (e.g. 18 for 18%).
   * @returns {{ subtotal: number, gstAmount: number, grandTotal: number }} Computed totals.
   */
  const recalcQ = (items, gstPercent) => {
    const subtotal = items.reduce((s, it) => s + (it.qty || 0) * (it.rate || 0), 0);
    const gstAmount = Math.round(subtotal * (gstPercent || 0) / 100);
    const grandTotal = subtotal + gstAmount;
    return { subtotal, gstAmount, grandTotal };
  };

  const updateItem = (idx, key, val) => {
    const newItems = form.items.map((it, i) => {
      if (i !== idx) return it;
      const updated = { ...it, [key]: val };
      updated.amount = (updated.qty || 0) * (updated.rate || 0);
      return updated;
    });
    const calc = recalcQ(newItems, form.gstPercent);
    setForm(p => ({ ...p, items: newItems, ...calc }));
  };

  const addItem = () => setForm(p => ({ ...p, items: [...p.items, { product: "", unit: "RMTR", qty: 1, rate: 0, amount: 0 }] }));

  const removeItem = (idx) => {
    if (form.items.length <= 1) return;
    const newItems = form.items.filter((_, i) => i !== idx);
    const calc = recalcQ(newItems, form.gstPercent);
    setForm(p => ({ ...p, items: newItems, ...calc }));
  };

  const openNew = () => {
    setSelected(null);
    const tc = lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).quotation || DEFAULT_TERMS.quotation;
    setForm({
      company: "", contact: "", phone: "", email: "", location: "",
      items: [{ product: "", unit: "RMTR", qty: 1, rate: 0, amount: 0 }],
      subtotal: 0, gstPercent: 18, gstAmount: 0, grandTotal: 0,
      status: "Pending", date: new Date().toISOString().slice(0, 10),
      validTill: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      assignedTo: currentUser.salesId || "prashant", notes: "",
      termsConditions: tc.join("\n"),
    });
    setShowModal(true);
  };

  const openEdit = (q) => {
    setSelected(q);
    setForm({ ...q, termsConditions: q.termsConditions || "" });
    setShowModal(true);
  };

  const save = () => {
    if (!canEdit("quotations")) return;
    if (!form.company?.trim()) { toast?.showToast("Company is required", "error"); return; }
    const calc = recalcQ(form.items, form.gstPercent);
    const normalized = { ...form, ...calc };
    if (selected) {
      setQuotations(quotations.map(q => q.id === selected.id ? { ...q, ...normalized, updatedDate: new Date().toISOString().slice(0, 10) } : q));
      toast?.showToast(`Quotation ${selected.id} updated`, "success");
    } else {
      const qId = getNextQNumber();
      const newQ = { ...normalized, id: qId, createdDate: new Date().toISOString().slice(0, 10) };
      setQuotations([...quotations, newQ]);
      toast?.showToast(`Quotation ${qId} created`, "success");
    }
    setShowModal(false);
  };

  const del = (id) => {
    if (!canEdit("quotations")) return;
    setQuotations(quotations.filter(q => q.id !== id));
    toast?.showToast("Quotation deleted", "success");
  };

  const getSp = (id) => SALES_TEAM.find(s => s.id === id) || { name: id || "—" };
  const thS = S.th;
  const tdS = S.td;
  const lbl = { color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 };

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Quotation Tracker</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{quotations.length} quotations · Conversion: {totalQuoted > 0 ? Math.round(accepted / totalQuoted * 100) : 0}%</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => { const rows = filteredQ.map(q => [q.id, q.company, q.items?.length || 1, q.subtotal, q.discount, q.gstAmount, q.grandTotal, q.status, q.date, q.validTill, getSp(q.assignedTo).name]); exportCSV("quotations.csv", ["Quote ID","Company","Items","Subtotal","Discount","GST","Grand Total","Status","Date","Valid Till","Salesperson"], rows); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
            <Download size={14} /> Export CSV
          </button>
          <Btn onClick={openNew}><Plus size={14} /> New Quotation</Btn>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ ...S.grid4, marginBottom: 18 }}>
        {[
          { label: "Total Quoted", v: fmt(totalQuoted), c: T.accent },
          { label: "Accepted", v: fmt(accepted), c: T.green },
          { label: "Awaiting Decision", v: quotations.filter(q => !["Accepted", "Rejected"].includes(q.status)).length, c: T.warm },
          { label: "Conversion", v: `${totalQuoted > 0 ? Math.round(accepted / totalQuoted * 100) : 0}%`, c: T.purple },
        ].map(s => (
          <Card key={s.label} style={{ padding: "16px 20px" }}>
            <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>{s.label}</p>
            <p style={{ color: s.c, fontSize: 22, fontWeight: 800, margin: "6px 0 0", fontFamily: "'Space Mono', monospace" }}>{s.v}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search quote ID, company, product..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterQStatus} onChange={e => setFilterQStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Status</option>
          {Object.keys(statusColor).map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Quote ID", "Company", "Items", "Subtotal", "GST", "Grand Total", "Status", "Salesperson", "Valid Till", ""].map(h => (
                <th key={h} style={thS}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredQ.map((q, i) => (
              <tr key={q.id} style={{ background: i % 2 === 0 ? "transparent" : "#ffffff03" }}>
                <td style={{ ...tdS, color: T.accent, fontSize: 11, fontFamily: "Space Mono, monospace" }}>{q.id}</td>
                <td style={{ ...tdS, fontWeight: 700 }}>{q.company}</td>
                <td style={{ ...tdS, fontSize: 12, color: T.muted }}>{q.items?.map(it => it.product).filter(Boolean).join(", ") || "—"}</td>
                <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontSize: 12 }}>{fmt(q.subtotal || 0)}</td>
                <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontSize: 12 }}>{fmt(q.gstAmount || 0)}</td>
                <td style={{ ...tdS, color: T.accent, fontWeight: 800, fontFamily: "Space Mono, monospace" }}>{fmt(q.grandTotal || 0)}</td>
                <td style={tdS}>
                  <span style={{ color: statusColor[q.status], background: `${statusColor[q.status]}18`, padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700 }}>{q.status}</span>
                </td>
                <td style={{ ...tdS, fontSize: 12 }}>{getSp(q.assignedTo).name}</td>
                <td style={{ ...tdS, color: q.validTill && new Date(q.validTill) < new Date() ? T.hot : T.muted, fontSize: 12 }}>{q.validTill}</td>
                <td style={{ ...tdS, padding: "8px 8px" }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button onClick={() => setViewQ(q)} aria-label="View" title="View" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Eye size={13} /></button>
                    <button onClick={() => openEdit(q)} aria-label="Edit" title="Edit" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.muted }}><Edit3 size={13} /></button>
                    <button onClick={() => printDocument(generateQuotationHTML(q))} aria-label="Print" title="Print" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.muted }}><FileText size={13} /></button>
                    <button onClick={() => del(q.id)} aria-label="Delete" title="Delete" style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.hot }}><X size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredQ.length === 0 && <tr><td colSpan={10} style={{ padding: 32, textAlign: "center", color: T.muted }}>No quotations found.</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Create/Edit Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit quotation" style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <Card style={{ width: 820, maxHeight: "92vh", overflow: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 18, fontWeight: 800, margin: 0 }}>{selected ? `Edit ${selected.id}` : "New Quotation"}</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button>
            </div>

            {/* Company Details */}
            <div style={{ ...S.grid2, marginBottom: 16 }}>
              <Input label="Company *" value={form.company} onChange={e => f("company", e.target.value)} placeholder="Organization name" />
              <Input label="Location" value={form.location || ""} onChange={e => f("location", e.target.value)} placeholder="e.g. Saykha, Surat" />
              <Input label="Contact Person" value={form.contact} onChange={e => f("contact", e.target.value)} placeholder="Contact name" />
              <Input label="Phone" value={form.phone} onChange={e => f("phone", e.target.value)} placeholder="+91..." />
              <Input label="Email" value={form.email} onChange={e => f("email", e.target.value)} placeholder="email@co.com" />
            </div>

            {/* Line Items */}
            <p style={lbl}>Line Items</p>
            <div style={{ background: T.surface, borderRadius: 10, border: `1px solid ${T.border}`, padding: 12, marginBottom: 14 }}>
              {form.items?.map((it, idx) => (
                <div key={idx} style={{ display: "grid", gridTemplateColumns: "2fr 0.7fr 1fr 1fr 1fr 36px", gap: 8, marginBottom: 8, alignItems: "end" }}>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>Product</p>}
                    <select value={it.product} onChange={e => updateItem(idx, "product", e.target.value)} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }}>
                      <option value="">Select product</option>
                      {PRODUCT_LIST.map((p, pi) => <option key={`${p.name}_${pi}`} value={p.name}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>Unit</p>}
                    <select value={it.unit || "RMTR"} onChange={e => updateItem(idx, "unit", e.target.value)} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }}>
                      <option value="RMTR">RMTR</option>
                      <option value="NOS">NOS</option>
                      <option value="SQM">SQM</option>
                      <option value="SET">SET</option>
                    </select>
                  </div>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>Selling Price (₹)</p>}
                    <input type="number" value={it.rate} onChange={e => updateItem(idx, "rate", +e.target.value)} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
                  </div>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>Quantity</p>}
                    <input type="number" value={it.qty} onChange={e => updateItem(idx, "qty", +e.target.value)} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
                  </div>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>Total</p>}
                    <div style={{ padding: "8px 10px", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, fontSize: 12, color: T.accent, fontWeight: 700, fontFamily: "Space Mono, monospace" }}>{fmt((it.qty || 0) * (it.rate || 0))}</div>
                  </div>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>&nbsp;</p>}
                    <button onClick={() => removeItem(idx)} aria-label="Close" disabled={form.items.length <= 1} style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "7px", cursor: form.items.length <= 1 ? "not-allowed" : "pointer", color: T.hot, opacity: form.items.length <= 1 ? 0.3 : 1 }}><X size={13} /></button>
                  </div>
                </div>
              ))}
              <button onClick={addItem} style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "6px 14px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: "inherit", marginTop: 4 }}><Plus size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />Add Item</button>
            </div>

            {/* Totals */}
            <div style={{ ...S.grid3, marginBottom: 16, padding: 14, background: T.surface, borderRadius: 10, border: `1px solid ${T.border}` }}>
              <div>
                <p style={lbl}>Net Price without TAX</p>
                <p style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0, fontFamily: "Space Mono, monospace" }}>{fmt(form.subtotal || 0)}</p>
              </div>
              <div>
                <p style={lbl}>Tax ({form.gstPercent || 18}%)</p>
                <p style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0, fontFamily: "Space Mono, monospace" }}>{fmt(form.gstAmount || 0)}</p>
              </div>
              <div>
                <p style={{ ...lbl, color: T.accent }}>Grand Total</p>
                <p style={{ color: T.accent, fontSize: 20, fontWeight: 800, margin: 0, fontFamily: "Space Mono, monospace" }}>{fmt(form.grandTotal || 0)}</p>
              </div>
            </div>

            {/* Status & Details */}
            <div style={{ ...S.grid3, marginBottom: 16 }}>
              <Select label="Status" value={form.status} onChange={e => f("status", e.target.value)}>
                {Object.keys(statusColor).map(s => <option key={s} value={s}>{s}</option>)}
              </Select>
              <Input label="Date" type="date" value={form.date} onChange={e => f("date", e.target.value)} />
              <Input label="Valid Till" type="date" value={form.validTill} onChange={e => f("validTill", e.target.value)} />
            </div>
            <div style={{ ...S.grid2, marginBottom: 16 }}>
              <Select label="Assigned To" value={form.assignedTo} onChange={e => f("assignedTo", e.target.value)}>
                {SALES_TEAM.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
              <Input label="Notes" value={form.notes} onChange={e => f("notes", e.target.value)} placeholder="Additional details..." />
            </div>

            {/* T&C */}
            <p style={lbl}>Terms & Conditions</p>
            <textarea value={form.termsConditions || ""} onChange={e => f("termsConditions", e.target.value)} rows={4} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none", resize: "vertical", marginBottom: 16, boxSizing: "border-box" }} placeholder="One term per line..." />

            {/* Actions */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button onClick={() => setShowModal(false)} style={{ padding: "9px 20px", borderRadius: 8, border: `1px solid ${T.border}`, background: T.surface, cursor: "pointer", color: T.muted, fontSize: 13, fontFamily: "inherit" }}>Cancel</button>
              <Btn onClick={save}>{selected ? "Update Quotation" : "Create Quotation"}</Btn>
            </div>
          </Card>
        </div>
      )}

      {/* View Modal (print-ready) */}
      {viewQ && (
        <div role="dialog" aria-label="View quotation" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 12, width: 750, maxHeight: "90vh", overflow: "auto", padding: 36, color: "#222" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "3px solid #1a6fb5", paddingBottom: 14, marginBottom: 20 }}>
              <div>
                <h2 style={{ color: "#1a6fb5", fontSize: 22, margin: "0 0 2px" }}>TRILOK INFRATECH</h2>
                <p style={{ fontSize: 11, color: "#555", margin: 0 }}>Mfg. of U Shape Drain, Cable Trench, Box Culvert & All Precast Products</p>
                <p style={{ fontSize: 11, color: "#555", margin: 0 }}>Survey No. 18, Nh-8, Kamrej, Surat, Gujarat - 394150</p>
                <p style={{ fontSize: 11, color: "#555", margin: 0 }}>+91 97265 81000 | info@trilokinfratech.com</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <h3 style={{ color: "#1a6fb5", fontSize: 16, margin: "0 0 6px" }}>QUOTATION</h3>
                <p style={{ fontSize: 12, margin: 0 }}><strong>Quote No:</strong> {viewQ.id}</p>
                <p style={{ fontSize: 12, margin: 0 }}><strong>Date:</strong> {viewQ.date}</p>
                <p style={{ fontSize: 12, margin: 0 }}><strong>Valid Till:</strong> {viewQ.validTill}</p>
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 13, color: "#1a6fb5", fontWeight: 700, borderBottom: "1px solid #ddd", paddingBottom: 4, marginBottom: 6 }}>Bill To</p>
              <p style={{ fontWeight: 700, fontSize: 14, margin: "0 0 2px" }}>{viewQ.company}</p>
              {viewQ.location && <p style={{ fontSize: 12, margin: 0, color: "#555" }}>Location: {viewQ.location}</p>}
              {viewQ.contact && <p style={{ fontSize: 12, margin: 0, color: "#555" }}>{viewQ.contact}</p>}
              {viewQ.phone && <p style={{ fontSize: 12, margin: 0, color: "#555" }}>{viewQ.phone} {viewQ.email ? `| ${viewQ.email}` : ""}</p>}
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 14 }}>
              <thead>
                <tr style={{ background: "#1a6fb5" }}>
                  {["Sr.", "Description", "Unit", "Selling Price", "Quantity", "Total"].map(h => (
                    <th key={h} style={{ padding: "8px 10px", color: "#fff", fontSize: 11, textAlign: "left" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(viewQ.items || []).map((it, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid #e0e0e0" }}>
                    <td style={{ padding: "8px 10px", fontSize: 12 }}>{idx + 1}</td>
                    <td style={{ padding: "8px 10px", fontSize: 12, fontWeight: 600 }}>{it.product || "—"}</td>
                    <td style={{ padding: "8px 10px", fontSize: 12 }}>{it.unit || "RMTR"}</td>
                    <td style={{ padding: "8px 10px", fontSize: 12 }}>{fmtINR(it.rate)}</td>
                    <td style={{ padding: "8px 10px", fontSize: 12 }}>{it.qty}</td>
                    <td style={{ padding: "8px 10px", fontSize: 12, fontWeight: 700 }}>{fmtINR((it.qty || 0) * (it.rate || 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ textAlign: "right", marginBottom: 14 }}>
              <p style={{ fontSize: 12 }}>Net Price without TAX: <strong>{fmtINR(viewQ.subtotal || 0)}</strong></p>
              <p style={{ fontSize: 12 }}>Tax {viewQ.gstPercent || 18}%: <strong>{fmtINR(viewQ.gstAmount || 0)}</strong></p>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#1a6fb5", borderTop: "2px solid #1a6fb5", display: "inline-block", paddingTop: 4 }}>Grand Total: {fmtINR(viewQ.grandTotal || 0)}</p>
            </div>
            <div style={{ background: "#f5f8fc", padding: "10px 14px", borderRadius: 4, fontSize: 12, marginBottom: 18 }}>
              <strong>Amount in Words:</strong> {numberToWords(viewQ.grandTotal || 0)}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }}>
              <button onClick={() => setViewQ(null)} style={{ padding: "8px 18px", borderRadius: 6, border: "1px solid #ddd", background: "#f5f5f5", cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>Close</button>
              <button onClick={() => printDocument(generateQuotationHTML(viewQ))} style={{ padding: "8px 18px", borderRadius: 6, border: "none", background: "#1a6fb5", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}><FileText size={14} /> Print / Save PDF</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quotations;
