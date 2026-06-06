import { useState } from "react";
import {
  Search, Plus, Download, X, Eye, Edit3, FileText,
} from "lucide-react";
import { T, S } from "../theme.js";
import { Card, Btn, Input, Select } from "../components/ui/primitives.jsx";
import { useAuth } from "../contexts/AuthContext.js";
import { useToast } from "../contexts/ToastContext.jsx";
import { lsGet, lsSet } from "../utils/storage.js";
import { fmtINR } from "../utils/format.js";
import { exportCSV } from "../utils/csv.js";
import { printDocument, generateQuotationHTML, numberToWords } from "../utils/print.js";
import { TRILOK_LOGO } from "../assets/logo.js";
import { LS_KEYS, MODAL_Z_INDEX, DEFAULT_TERMS } from "../constants.js";

// fmt is the short INR formatter (₹1.2L style) used across the page.
const fmt = fmtINR;

// Quotation numbering counter is quote-page specific — it doesn't have
// any other call sites in the monolith, so it lives here next to its
// only consumer rather than in a shared utility.
const getNextQNumber = () => {
  const count = lsGet(LS_KEYS.qCounter, 7);
  const next = count + 1;
  lsSet(LS_KEYS.qCounter, next);
  return `TI-Q-${new Date().getFullYear()}-${String(next).padStart(3, "0")}`;
};

/**
 * Quotations — Quote tracker (create / edit / list / view / print).
 *
 * Prop-driven extraction: `salesTeam` and `productList` are passed in
 * rather than read from the monolith's module-scope `let` globals.
 * That severs the implicit global dependency the inline version had on
 * SALES_TEAM and PRODUCT_LIST and keeps the page testable in isolation.
 */
export const Quotations = ({
  quotations = [],
  createQuotation,
  updateQuotation,
  removeQuotation,
  leads = [],
  salesTeam = [],
  productList = [],
}) => {
  const { currentUser, canEdit } = useAuth();
  const toast = useToast();
  const [searchQ, setSearchQ] = useState("");
  const [filterQStatus, setFilterQStatus] = useState("all");
  const [viewQ, setViewQ] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});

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

  /** Resolve sales-team member details for the Prepared By section. */
  const getSpDetails = (id) => {
    const member = salesTeam.find(s => s.id === id);
    return member ? { name: member.name || "", phone: member.phone || "", email: member.email || "" } : { name: "", phone: "", email: "" };
  };

  const openNew = () => {
    setSelected(null);
    const sp = getSpDetails(currentUser?.salesId || "prashant");
    setForm({
      company: "", contact: "", phone: "", email: "", location: "",
      items: [{ product: "", unit: "RMTR", qty: 1, rate: 0, amount: 0 }],
      subtotal: 0, gstPercent: 18, gstAmount: 0, grandTotal: 0,
      status: "Pending", date: new Date().toISOString().slice(0, 10),
      validTill: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      assignedTo: currentUser?.salesId || "prashant", notes: "",
      preparedByName: sp.name, preparedByPhone: sp.phone, preparedByEmail: sp.email,
    });
    setShowModal(true);
  };

  const openEdit = (q) => {
    setSelected(q);
    setForm({ ...q });
    setShowModal(true);
  };

  const save = async () => {
    if (!canEdit("quotations")) { toast?.showToast("You do not have permission to edit quotations", "error"); return; }
    if (!form.company?.trim()) { toast?.showToast("Company is required", "error"); return; }
    const calc = recalcQ(form.items, form.gstPercent);
    const normalized = { ...form, ...calc };
    // Instant close + background sync (user-chosen save behaviour): the
    // optimistic cache write already shows the row, so close now instead of
    // blocking on the round-trip. A failed push rolls the row back (hook
    // onError) and the catch explains it.
    setShowModal(false);
    try {
      if (selected) {
        await updateQuotation({ ...selected, ...normalized, updatedDate: new Date().toISOString().slice(0, 10) });
        toast?.showToast(`Quotation ${selected.id} updated`, "success");
      } else {
        const qId = getNextQNumber();
        const newQ = { ...normalized, id: qId, createdDate: new Date().toISOString().slice(0, 10) };
        await createQuotation(newQ);
        toast?.showToast(`Quotation ${qId} created`, "success");
      }
    } catch (err) {
      toast?.showToast(`Not saved — ${err?.message || "quotation sync failed"}`, "error");
    }
  };

  const del = async (id) => {
    if (!canEdit("quotations")) return;
    try {
      await removeQuotation(id);
      toast?.showToast("Quotation deleted", "success");
    } catch (err) {
      toast?.showToast(err?.message || "Failed to delete quotation", "error");
    }
  };

  const getSp = (id) => salesTeam.find(s => s.id === id) || { name: id || "—" };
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
          <button onClick={() => { const rows = filteredQ.map(q => [q.id, q.company, q.items?.length || 1, q.subtotal, q.gstAmount, q.grandTotal, q.status, q.date, q.validTill, getSp(q.assignedTo).name]); exportCSV("quotations.csv", ["Quote ID","Company","Items","Subtotal","GST","Grand Total","Status","Date","Valid Till","Salesperson"], rows); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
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
                      {productList.map((p, pi) => <option key={`${p.name}_${pi}`} value={p.name}>{p.name}</option>)}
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
              <Select label="Assigned To" value={form.assignedTo} onChange={e => {
                const id = e.target.value;
                const sp = getSpDetails(id);
                setForm(p => ({ ...p, assignedTo: id, preparedByName: sp.name, preparedByPhone: sp.phone, preparedByEmail: sp.email }));
              }}>
                {salesTeam.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
              <Input label="Notes" value={form.notes} onChange={e => f("notes", e.target.value)} placeholder="Additional details..." />
            </div>

            {/* Prepared By */}
            <p style={lbl}>Prepared By (Quotation Creator)</p>
            <div style={{ ...S.grid3, marginBottom: 16 }}>
              <Input label="Name" value={form.preparedByName || ""} onChange={e => f("preparedByName", e.target.value)} placeholder="Salesperson name" />
              <Input label="Phone" value={form.preparedByPhone || ""} onChange={e => f("preparedByPhone", e.target.value)} placeholder="+91..." />
              <Input label="Email" value={form.preparedByEmail || ""} onChange={e => f("preparedByEmail", e.target.value)} placeholder="email@trilokinfratech.com" />
            </div>

            {/* Terms info */}
            <p style={{ color: T.muted, fontSize: 11, marginBottom: 16, fontStyle: "italic" }}>Terms & Conditions are managed from Settings → Terms & Conditions and auto-applied to all quotations.</p>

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
          <div style={{ background: "#fff", borderRadius: 12, width: 780, maxHeight: "90vh", overflow: "auto", color: "#1a1d23" }}>
            {/* Accent bar */}
            <div style={{ height: 6, borderRadius: "12px 12px 0 0", background: "linear-gradient(90deg,#0a4d8c 0%,#1a8cff 50%,#00b8d4 100%)" }} />
            <div style={{ padding: "28px 36px 24px" }}>
              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", gap: 18, paddingBottom: 16, borderBottom: "2px solid #0a4d8c" }}>
                <img src={TRILOK_LOGO} alt="Trilok Infratech" style={{ width: 140, height: "auto" }} />
                <div style={{ flex: 1, textAlign: "right" }}>
                  <p style={{ fontSize: 11, color: "#444", margin: 0, lineHeight: 1.7 }}>401, Vikas Shopper, Vraj Chowk Road,<br/>Opp. Rushikesh Residency, Sarthana Jakatnaka,<br/>Varaccha Road, Surat – 395006</p>
                  <p style={{ fontSize: 11, color: "#0a4d8c", fontWeight: 700, margin: "4px 0 0" }}>GST No. 24AAMCT7058C1Z9</p>
                  <p style={{ fontSize: 10.5, color: "#444", margin: "3px 0 0" }}>+91 97265 81000 <span style={{ margin: "0 6px" }}>|</span> sales@trilokinfratech.com <span style={{ margin: "0 6px" }}>|</span> www.trilokinfratech.com</p>
                </div>
              </div>

              {/* Title */}
              <div style={{ background: "#0a4d8c", color: "#fff", textAlign: "center", padding: "10px 0", margin: "16px 0 14px", borderRadius: 4, fontSize: 18, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>Sales Quotation</div>

              {/* Meta row */}
              <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
                <div style={{ flex: 1, background: "#f7f9fc", border: "1px solid #dce3ed", borderRadius: 6, padding: "12px 16px" }}>
                  <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1, color: "#0a4d8c", fontWeight: 700, margin: "0 0 8px", borderBottom: "1px solid #dce3ed", paddingBottom: 4 }}>Quotation Details</p>
                  <p style={{ fontSize: 12, margin: "3px 0" }}><strong>Quotation No :</strong> {viewQ.id}</p>
                  <p style={{ fontSize: 12, margin: "3px 0" }}><strong>Date :</strong> {viewQ.date}</p>
                  {viewQ.validTill && <p style={{ fontSize: 12, margin: "3px 0" }}><strong>Valid Till :</strong> {viewQ.validTill}</p>}
                </div>
                <div style={{ flex: 1, background: "#f7f9fc", border: "1px solid #dce3ed", borderRadius: 6, padding: "12px 16px" }}>
                  <p style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1, color: "#0a4d8c", fontWeight: 700, margin: "0 0 8px", borderBottom: "1px solid #dce3ed", paddingBottom: 4 }}>Client Details</p>
                  <p style={{ fontSize: 12, margin: "3px 0" }}><strong>To :</strong> {viewQ.company}</p>
                  {viewQ.location && <p style={{ fontSize: 12, margin: "3px 0", color: "#555" }}>Location: {viewQ.location}</p>}
                  {viewQ.contact && <p style={{ fontSize: 12, margin: "3px 0", color: "#555" }}>{viewQ.contact}</p>}
                  {viewQ.phone && <p style={{ fontSize: 12, margin: "3px 0", color: "#555" }}>{viewQ.phone} {viewQ.email ? `| ${viewQ.email}` : ""}</p>}
                </div>
              </div>

              {/* Items table */}
              <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 0, border: "1px solid #c8d0da" }}>
                <thead>
                  <tr style={{ background: "#0a4d8c" }}>
                    {[{ l: "Sr.", w: 34 }, { l: "Description", w: null }, { l: "Unit", w: 60 }, { l: "Rate", w: 100 }, { l: "Qty", w: 80 }, { l: "Amount", w: 120 }].map(h => (
                      <th key={h.l} style={{ padding: "9px 10px", color: "#fff", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, textAlign: h.l === "Description" ? "left" : "center", width: h.w || "auto", border: "1px solid #08406f" }}>{h.l}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(viewQ.items || []).map((it, idx) => (
                    <tr key={idx} style={{ background: idx % 2 === 1 ? "#f4f7fb" : "#fff" }}>
                      <td style={{ padding: "9px 10px", fontSize: 11.5, textAlign: "center", border: "1px solid #dce3ed" }}>{idx + 1}</td>
                      <td style={{ padding: "9px 10px", fontSize: 11.5, fontWeight: 600, border: "1px solid #dce3ed" }}>{it.product || "—"}</td>
                      <td style={{ padding: "9px 10px", fontSize: 11.5, textAlign: "center", border: "1px solid #dce3ed" }}>{it.unit || "RMTR"}</td>
                      <td style={{ padding: "9px 10px", fontSize: 11.5, textAlign: "right", border: "1px solid #dce3ed", fontVariantNumeric: "tabular-nums" }}>{fmtINR(it.rate)}</td>
                      <td style={{ padding: "9px 10px", fontSize: 11.5, textAlign: "right", border: "1px solid #dce3ed", fontVariantNumeric: "tabular-nums" }}>{it.qty}</td>
                      <td style={{ padding: "9px 10px", fontSize: 11.5, textAlign: "right", fontWeight: 700, border: "1px solid #dce3ed", fontVariantNumeric: "tabular-nums" }}>{fmtINR((it.qty || 0) * (it.rate || 0))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #c8d0da", borderTop: "none" }}>
                <tbody>
                  <tr><td style={{ textAlign: "right", padding: "8px 10px", fontSize: 12, color: "#555", width: "75%", border: "1px solid #dce3ed" }}>Net Price without TAX</td><td style={{ textAlign: "right", padding: "8px 10px", fontSize: 12, fontWeight: 700, border: "1px solid #dce3ed", fontVariantNumeric: "tabular-nums" }}>{fmtINR(viewQ.subtotal || 0)}</td></tr>
                  <tr><td style={{ textAlign: "right", padding: "8px 10px", fontSize: 12, color: "#555", border: "1px solid #dce3ed" }}>GST @ {viewQ.gstPercent || 18}%</td><td style={{ textAlign: "right", padding: "8px 10px", fontSize: 12, fontWeight: 700, border: "1px solid #dce3ed", fontVariantNumeric: "tabular-nums" }}>{fmtINR(viewQ.gstAmount || 0)}</td></tr>
                  <tr style={{ background: "#0a4d8c" }}><td style={{ textAlign: "right", padding: "8px 10px", fontSize: 13, fontWeight: 800, color: "#d0e3ff", border: "1px solid #08406f" }}>Grand Total</td><td style={{ textAlign: "right", padding: "8px 10px", fontSize: 13, fontWeight: 800, color: "#fff", border: "1px solid #08406f", fontVariantNumeric: "tabular-nums" }}>{fmtINR(viewQ.grandTotal || 0)}</td></tr>
                </tbody>
              </table>

              {/* Amount in words */}
              <div style={{ background: "#f0f6ff", border: "1px solid #b8d4f5", borderRadius: 4, padding: "8px 14px", margin: "12px 0", fontSize: 11, color: "#0a4d8c" }}>
                <strong style={{ color: "#08406f" }}>Amount in Words:</strong> {numberToWords(viewQ.grandTotal || 0)}
              </div>

              {/* Terms & Conditions — bullet points from Settings */}
              {(() => {
                const tc = (lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).quotation || DEFAULT_TERMS.quotation).filter(t => t.trim());
                return tc.length > 0 && (
                  <div style={{ marginTop: 16, pageBreakInside: "avoid" }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: "#0a4d8c", borderBottom: "1px solid #dce3ed", paddingBottom: 4, marginBottom: 10 }}>Terms & Conditions</p>
                    <ul style={{ paddingLeft: 18, margin: 0, listStyleType: "disc" }}>
                      {tc.map((t, i) => (
                        <li key={i} style={{ fontSize: 11, color: "#444", lineHeight: 1.65, marginBottom: 3 }}>{t}</li>
                      ))}
                    </ul>
                  </div>
                );
              })()}

              {/* Prepared By */}
              {(viewQ.preparedByName || viewQ.assignedTo) && (
                <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-end", pageBreakInside: "avoid" }}>
                  <div style={{ fontSize: 12, color: "#333" }}>
                    <p style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 1, color: "#0a4d8c", fontWeight: 700, marginBottom: 6 }}>Prepared By</p>
                    <p style={{ margin: "2px 0", fontWeight: 600 }}>{viewQ.preparedByName || getSp(viewQ.assignedTo).name}</p>
                    {viewQ.preparedByPhone && <p style={{ margin: "2px 0", color: "#555" }}>{viewQ.preparedByPhone}</p>}
                    {viewQ.preparedByEmail && <p style={{ margin: "2px 0", color: "#555" }}>{viewQ.preparedByEmail}</p>}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: "#1a1d23" }}>For Trilok Infratech Pvt Ltd.</p>
                    <div style={{ marginTop: 40, borderTop: "1px solid #333", display: "inline-block", paddingTop: 4, fontSize: 11, color: "#555" }}>Authorized Signature</div>
                  </div>
                </div>
              )}

              {/* Footer bar */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "2px solid #0a4d8c", paddingTop: 10, marginTop: 20, fontSize: 9, color: "#888" }}>
                <span>Trilok Infratech Pvt Ltd &bull; Survey No. 18, NH 8 To Velanja Road, Antroli &bull; 394150 Surat &bull; Gujarat</span>
                <span style={{ color: "#0a4d8c", fontWeight: 700 }}>Smart Concrete &bull; An ISO 9001:2015 Certified Company</span>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
                <button onClick={() => setViewQ(null)} style={{ padding: "8px 18px", borderRadius: 6, border: "1px solid #ddd", background: "#f5f5f5", cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>Close</button>
                <button onClick={() => printDocument(generateQuotationHTML(viewQ))} style={{ padding: "8px 18px", borderRadius: 6, border: "none", background: "#0a4d8c", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}><FileText size={14} /> Print / Save PDF</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
