import { useState, useEffect, useMemo } from "react";
import { Plus, Search, X, Edit3, FileText, Download } from "lucide-react";
import { T, S } from "../../theme.js";
import { Card, Input, Btn } from "../shared/UIComponents.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { lsGet, lsSet } from "../../utils/storage.js";
import { LS_KEYS, MODAL_Z_INDEX, DEFAULT_TERMS } from "../../constants.js";
import { SEED_SALES_ORDERS, SEED_OPPORTUNITIES, SEED_ORGANIZATIONS } from "../../data/seed-data.js";
import { PRODUCTS } from "../../data/products-catalog.js";
import { fmt, getSalesTeam, exportCSV } from "../../utils/helpers.js";
import { generateSOHTML, printDocument } from "../../utils/print.js";
import { fmtINR } from "../../utils/format.js";

// ── SALES ORDERS ─────────────────────────────────────────────────────────────
const SO_STATUSES = [
  { name: "Created", color: "#3b9eff" },
  { name: "Approved", color: "#17a2b8" },
  { name: "In Production", color: "#9b5de5" },
  { name: "Ready to Dispatch", color: "#ff8c00" },
  { name: "Dispatched", color: "#00c8e0" },
  { name: "Delivered", color: "#00d97e" },
  { name: "Invoiced", color: "#10e09a" },
  { name: "Cancelled", color: "#ff4757" },
];
const SO_STATUS_COLOR = Object.fromEntries(SO_STATUSES.map(s => [s.name, s.color]));

const getNextSONumber = () => {
  const counter = lsGet(LS_KEYS.soCounter, 100) + 1;
  lsSet(LS_KEYS.soCounter, counter);
  return `SO${counter}`;
};

// Flattened product list from catalog for select dropdowns
const getProductList = () => Object.keys(PRODUCTS).map(name => ({ name }));

const SalesOrdersPage = ({ leads, quotations }) => {
  const { currentUser, canEdit } = useAuth();
  const toast = useToast();
  const SALES_TEAM = getSalesTeam();
  const PRODUCT_LIST = getProductList();
  const [salesOrders, setSalesOrders] = useState(() => lsGet(LS_KEYS.salesOrders, SEED_SALES_ORDERS));
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSales, setFilterSales] = useState("all");
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => { lsSet(LS_KEYS.salesOrders, salesOrders); }, [salesOrders]);

  const opps = lsGet(LS_KEYS.opportunities, SEED_OPPORTUNITIES);
  const orgs = useMemo(() => {
    const map = {};
    // From explicitly created organizations (lead conversion)
    lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS).forEach(o => { if (o.company) map[o.company] = { id: o.id, company: o.company, phone: o.phone || "", email: o.email || "", location: o.location || "" }; });
    // From leads (all companies)
    leads.forEach(l => { if (l.company && !map[l.company]) map[l.company] = { id: `lead_org_${l.company}`, company: l.company, phone: l.phone || "", email: l.email || "", location: l.location || "" }; });
    // From opportunities
    opps.forEach(o => { if (o.company && !map[o.company]) map[o.company] = { id: `opp_org_${o.company}`, company: o.company, phone: o.phone || "", email: o.email || "", location: "" }; });
    return Object.values(map).sort((a, b) => a.company.localeCompare(b.company));
  }, [leads, opps]);

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = salesOrders.filter(so => {
    const s = search.toLowerCase();
    const matchSearch = !s || so.soNumber?.toLowerCase().includes(s) || so.company?.toLowerCase().includes(s) || so.contact?.toLowerCase().includes(s) || so.items?.some(it => it.product?.toLowerCase().includes(s));
    const matchStatus = filterStatus === "all" || so.status === filterStatus;
    const matchSales = filterSales === "all" || so.assignedTo === filterSales;
    return matchSearch && matchStatus && matchSales;
  });

  const activeOrders = filtered.filter(so => so.status !== "Cancelled");
  const totalValue = activeOrders.reduce((s, so) => s + (so.grandTotal || 0), 0);
  const totalPaid = activeOrders.reduce((s, so) => s + (so.paidAmount || 0), 0);

  const openNew = () => {
    setSelected(null);
    setForm({
      company: "", contact: "", phone: "", email: "", location: "",
      items: [{ product: "", size: "", qty: 1, rate: 0 }],
      subtotal: 0, discount: 0, gstPercent: 18, gstAmount: 0, grandTotal: 0,
      status: "Created", assignedTo: currentUser.salesId || "prashant",
      opportunityId: "", quotationId: "", organizationId: "",
      poNumber: "", poDate: "", deliveryDate: "", paymentTerms: "",
      notes: "", paidAmount: 0,
      termsConditions: (lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).salesOrder || DEFAULT_TERMS.salesOrder).join("\n"),
    });
    setShowModal(true);
  };

  const openEdit = (so) => { setSelected(so); setForm({ ...so }); setShowModal(true); };

  const recalc = (items, discountPercent, gstPercent) => {
    const subtotal = items.reduce((s, it) => s + (it.qty || 0) * (it.rate || 0), 0);
    const discountAmt = Math.round(subtotal * (discountPercent || 0) / 100);
    const discounted = subtotal - discountAmt;
    const gstAmount = Math.round(discounted * (gstPercent || 0) / 100);
    const grandTotal = discounted + gstAmount;
    return { subtotal, discountAmt, gstAmount, grandTotal };
  };

  const updateItem = (idx, key, val) => {
    const newItems = form.items.map((it, i) => i === idx ? { ...it, [key]: val } : it);
    const calc = recalc(newItems, form.discount, form.gstPercent);
    setForm(p => ({ ...p, items: newItems, ...calc }));
  };

  const addItem = () => {
    const newItems = [...form.items, { product: "", size: "", qty: 1, rate: 0 }];
    setForm(p => ({ ...p, items: newItems }));
  };

  const removeItem = (idx) => {
    if (form.items.length <= 1) return;
    const newItems = form.items.filter((_, i) => i !== idx);
    const calc = recalc(newItems, form.discount, form.gstPercent);
    setForm(p => ({ ...p, items: newItems, ...calc }));
  };

  const save = () => {
    if (!canEdit("salesorders")) return;
    if (!form.company?.trim()) { toast?.showToast("Company is required", "error"); return; }
    const calc = recalc(form.items, form.discount, form.gstPercent);
    const normalized = { ...form, ...calc };
    if (selected) {
      setSalesOrders(salesOrders.map(so => so.id === selected.id ? { ...so, ...normalized, updatedDate: new Date().toISOString().slice(0, 10) } : so));
      toast?.showToast(`Sales Order ${selected.soNumber} updated`, "success");
    } else {
      const soNumber = getNextSONumber();
      const newSO = { ...normalized, id: `so_${Date.now()}`, soNumber, createdDate: new Date().toISOString().slice(0, 10), updatedDate: new Date().toISOString().slice(0, 10) };
      setSalesOrders([...salesOrders, newSO]);
      toast?.showToast(`Sales Order ${soNumber} created`, "success");
    }
    setShowModal(false);
  };

  const del = (id) => {
    if (!canEdit("salesorders")) return;
    setSalesOrders(salesOrders.filter(so => so.id !== id));
    toast?.showToast("Sales Order deleted", "success");
  };

  const getSp = (id) => SALES_TEAM.find(s => s.id === id) || { name: id || "Unassigned" };

  const thS = S.th;
  const tdS = S.td;

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Sales Orders</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{salesOrders.length} total · Active Value: {fmt(totalValue)}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => { const rows = filtered.map(so => [so.soNumber, so.company, so.contact, so.items?.map(i => `${i.product} x${i.qty}`).join("; "), so.subtotal, so.discount, so.gstAmount, so.grandTotal, so.paidAmount, (so.grandTotal || 0) - (so.paidAmount || 0), so.status, so.poNumber || "—", so.assignedTo ? getSp(so.assignedTo).name : "—", so.createdDate]); exportCSV("sales-orders.csv", ["SO#","Company","Contact","Items","Subtotal","Discount","GST","Grand Total","Paid","Pending","Status","PO#","Salesperson","Created"], rows); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
            <Download size={14} /> Export
          </button>
          {canEdit("salesorders") && <Btn onClick={openNew}><Plus size={15} /> New Sales Order</Btn>}
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 18 }}>
        {[
          { label: "TOTAL ORDERS", value: activeOrders.length, sub: `${filtered.filter(s => s.status === "Cancelled").length} cancelled`, accent: T.accent },
          { label: "ORDER VALUE", value: fmt(totalValue), sub: "Active orders", accent: "#00d97e" },
          { label: "AMOUNT RECEIVED", value: fmt(totalPaid), sub: `${totalValue > 0 ? Math.round(totalPaid / totalValue * 100) : 0}% collected`, accent: "#00c8e0" },
          { label: "PENDING", value: fmt(totalValue - totalPaid), sub: "Outstanding balance", accent: "#ff8c00" },
        ].map((kpi, i) => (
          <Card key={i} style={{ padding: 16 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: 0 }}>{kpi.label}</p>
            <p style={{ color: kpi.accent, fontSize: 22, fontWeight: 800, margin: "6px 0 2px" }}>{kpi.value}</p>
            <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>{kpi.sub}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search SO#, company, product..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Status</option>
          {SO_STATUSES.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
        </select>
        <select value={filterSales} onChange={e => setFilterSales(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Salespersons</option>
          {SALES_TEAM.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Orders Table */}
      <Card style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>
            <th style={thS}>SO #</th>
            <th style={thS}>Company</th>
            <th style={thS}>Items</th>
            <th style={thS}>Grand Total</th>
            <th style={thS}>Paid</th>
            <th style={thS}>Pending</th>
            <th style={thS}>Status</th>
            <th style={thS}>PO #</th>
            <th style={thS}>Salesperson</th>
            <th style={thS}>Created</th>
            <th style={thS}></th>
          </tr></thead>
          <tbody>
            {filtered.map(so => {
              const pending = (so.grandTotal || 0) - (so.paidAmount || 0);
              const statusColor = SO_STATUS_COLOR[so.status] || T.accent;
              return (
                <tr key={so.id}>
                  <td style={{ ...tdS, fontWeight: 700, color: T.accent, cursor: "pointer" }} onClick={() => openEdit(so)}>{so.soNumber}</td>
                  <td style={{ ...tdS, cursor: "pointer" }} onClick={() => openEdit(so)}><span style={{ fontWeight: 600 }}>{so.company}</span>{so.contact && <><br/><span style={{ color: T.muted, fontSize: 11 }}>{so.contact}</span></>}</td>
                  <td style={{ ...tdS, fontSize: 12 }}>{so.items?.map(i => `${i.product} ×${i.qty}`).join(", ") || "—"}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontWeight: 600 }}>{fmt(so.grandTotal || 0)}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", color: so.paidAmount > 0 ? "#00c8e0" : T.muted }}>{fmt(so.paidAmount || 0)}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", color: pending > 0 ? "#ff8c00" : "#00d97e" }}>{fmt(pending)}</td>
                  <td style={tdS}><span style={{ background: `${statusColor}20`, color: statusColor, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{so.status}</span></td>
                  <td style={{ ...tdS, fontSize: 12 }}>{so.poNumber || "—"}</td>
                  <td style={{ ...tdS, fontSize: 12 }}>{getSp(so.assignedTo).name}</td>
                  <td style={{ ...tdS, fontSize: 12, color: T.muted }}>{so.createdDate}</td>
                  <td style={{ ...tdS, padding: "8px 8px" }}>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button onClick={() => openEdit(so)} aria-label="Edit" title="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Edit3 size={13} /></button>
                      <button onClick={() => printDocument(generateSOHTML(so))} aria-label="Print PDF" title="Print PDF" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.muted }}><FileText size={13} /></button>
                      <button onClick={() => del(so.id)} aria-label="Delete" title="Delete" style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.hot }}><X size={13} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={11} style={{ padding: 40, textAlign: "center", color: T.muted }}>No sales orders yet. Create one to get started.</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Create / Edit Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit sales order" style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX }}>
          <Card style={{ width: 900, maxHeight: "92vh", overflow: "auto", padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{selected ? `Edit ${selected.soNumber}` : "New Sales Order"}</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, padding: 4 }}><X size={16} /></button>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {/* Link to Opportunity / Quote / Org */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Link Opportunity</label>
                  <select value={form.opportunityId || ""} disabled={!!(form.quotationId || form.organizationId)} onChange={e => { const opp = opps.find(o => o.id === e.target.value); if (opp) { setForm(p => ({ ...p, opportunityId: e.target.value, quotationId: "", organizationId: "", company: opp.company, contact: opp.contact || "", phone: opp.phone || "", email: opp.email || "", assignedTo: opp.assignedTo || p.assignedTo })); } else { setForm(p => ({ ...p, opportunityId: "", company: "", contact: "", phone: "", email: "", location: "" })); } }} style={{ width: "100%", background: (form.quotationId || form.organizationId) ? T.card : T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 10px", color: (form.quotationId || form.organizationId) ? T.muted : T.text, fontSize: 12, fontFamily: "inherit", opacity: (form.quotationId || form.organizationId) ? 0.5 : 1 }}>
                    <option value="">— None —</option>
                    {opps.filter(o => o.stage !== "Closed Lost").map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Link Quotation</label>
                  <select value={form.quotationId || ""} disabled={!!(form.opportunityId || form.organizationId)} onChange={e => { const qt = quotations.find(q => q.id === e.target.value); if (qt) { const newItems = qt.items?.map(it => ({ product: it.product || "", qty: it.qty || 1, rate: it.rate || 0 })) || [{ product: "", qty: 1, rate: 0 }]; const calc = recalc(newItems, qt.discount || 0, qt.gstPercent || 18); setForm(p => ({ ...p, quotationId: e.target.value, opportunityId: "", organizationId: "", company: qt.company || "", contact: qt.contact || "", phone: qt.phone || "", email: qt.email || "", items: newItems, discount: qt.discount || 0, gstPercent: qt.gstPercent || 18, ...calc })); } else { setForm(p => ({ ...p, quotationId: "", company: "", items: [{ product: "", qty: 1, rate: 0 }], subtotal: 0, gstAmount: 0, grandTotal: 0 })); } }} style={{ width: "100%", background: (form.opportunityId || form.organizationId) ? T.card : T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 10px", color: (form.opportunityId || form.organizationId) ? T.muted : T.text, fontSize: 12, fontFamily: "inherit", opacity: (form.opportunityId || form.organizationId) ? 0.5 : 1 }}>
                    <option value="">— None —</option>
                    {quotations.map(q => <option key={q.id} value={q.id}>{q.id} — {q.company}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Link Organization</label>
                  <select value={form.organizationId || ""} disabled={!!(form.opportunityId || form.quotationId)} onChange={e => { const org = orgs.find(o => o.id === e.target.value); if (org) { setForm(p => ({ ...p, organizationId: e.target.value, opportunityId: "", quotationId: "", company: org.company, phone: org.phone || "", email: org.email || "", location: org.location || "" })); } else { setForm(p => ({ ...p, organizationId: "", company: "", phone: "", email: "", location: "" })); } }} style={{ width: "100%", background: (form.opportunityId || form.quotationId) ? T.card : T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 10px", color: (form.opportunityId || form.quotationId) ? T.muted : T.text, fontSize: 12, fontFamily: "inherit", opacity: (form.opportunityId || form.quotationId) ? 0.5 : 1 }}>
                    <option value="">— None —</option>
                    {orgs.map(o => <option key={o.id} value={o.id}>{o.company}</option>)}
                  </select>
                </div>
              </div>

              {/* Company details - compact 5-col row */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr 1fr 1.5fr 1fr", gap: 10 }}>
                <Input label="Company *" value={form.company || ""} onChange={e => f("company", e.target.value)} placeholder="Organization name" />
                <Input label="Contact Person" value={form.contact || ""} onChange={e => f("contact", e.target.value)} placeholder="Contact name" />
                <Input label="Phone" value={form.phone || ""} onChange={e => f("phone", e.target.value)} placeholder="+91..." />
                <Input label="Email" value={form.email || ""} onChange={e => f("email", e.target.value)} placeholder="email@co.com" />
                <Input label="Location" value={form.location || ""} onChange={e => f("location", e.target.value)} placeholder="City / Site" />
              </div>

              {/* Line Items */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <label style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Line Items</label>
                  <button onClick={addItem} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4 }}><Plus size={12} /> Add Item</button>
                </div>
                <div style={{ display: "grid", gap: 6 }}>
                  {form.items?.map((item, idx) => (
                    <div key={idx} style={{ display: "grid", gridTemplateColumns: "3fr 80px 100px 32px", gap: 6, alignItems: "center" }}>
                      <select value={item.product || ""} onChange={e => updateItem(idx, "product", e.target.value)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit" }}>
                        <option value="">Select product</option>
                        {PRODUCT_LIST.map((p, pi) => <option key={`${p.name}_${pi}`} value={p.name}>{p.name}</option>)}
                      </select>
                      <input type="number" value={item.qty || ""} onChange={e => updateItem(idx, "qty", Number(e.target.value) || 0)} placeholder="Qty" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }} />
                      <input type="number" value={item.rate || ""} onChange={e => updateItem(idx, "rate", Number(e.target.value) || 0)} placeholder="Rate ₹" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }} />
                      <button onClick={e => { e.preventDefault(); e.stopPropagation(); removeItem(idx); }} aria-label="Close" style={{ background: `${T.hot}20`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "4px 7px", cursor: "pointer", color: T.hot, display: "flex", alignItems: "center", justifyContent: "center" }}><X size={12} /></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, background: T.surface, borderRadius: 8, padding: 12, border: `1px solid ${T.border}` }}>
                <div>
                  <label style={{ color: T.muted, fontSize: 10, fontWeight: 600, textTransform: "uppercase" }}>Subtotal</label>
                  <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: "4px 0 0" }}>{fmt(form.subtotal || 0)}</p>
                </div>
                <div>
                  <label style={{ color: T.muted, fontSize: 10, fontWeight: 600, textTransform: "uppercase" }}>Discount (%)</label>
                  <input type="number" value={form.discount || ""} min={0} max={100} onChange={e => { const d = Number(e.target.value) || 0; const calc = recalc(form.items, d, form.gstPercent); setForm(p => ({ ...p, discount: d, ...calc })); }} placeholder="0%" style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 8px", color: T.text, fontSize: 13, fontFamily: "inherit", outline: "none", marginTop: 4 }} />
                  {form.discount > 0 && <p style={{ margin: "3px 0 0", fontSize: 11, color: "#e65100", fontWeight: 600, fontFamily: "Space Mono, monospace" }}>= {fmtINR(Math.round((form.subtotal || 0) * form.discount / 100))}</p>}
                </div>
                <div>
                  <label style={{ color: T.muted, fontSize: 10, fontWeight: 600, textTransform: "uppercase" }}>GST ({form.gstPercent || 0}%)</label>
                  <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: "4px 0 0" }}>{fmt(form.gstAmount || 0)}</p>
                </div>
                <div>
                  <label style={{ color: T.accent, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>Grand Total</label>
                  <p style={{ color: T.accent, fontSize: 18, fontWeight: 800, margin: "4px 0 0" }}>{fmt(form.grandTotal || 0)}</p>
                </div>
              </div>

              {/* Status, PO, Delivery, Payment - compact 2 rows */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Status</label>
                  <select value={form.status || "Created"} onChange={e => f("status", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: "inherit" }}>
                    {SO_STATUSES.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <Input label="PO Number" value={form.poNumber || ""} onChange={e => f("poNumber", e.target.value)} placeholder="e.g. PO/2026/045" />
                <Input label="PO Date" type="date" value={form.poDate || ""} onChange={e => f("poDate", e.target.value)} />
                <Input label="Delivery Date" type="date" value={form.deliveryDate || ""} onChange={e => f("deliveryDate", e.target.value)} />
                <Input label="Amount Paid (₹)" type="number" value={form.paidAmount || ""} onChange={e => f("paidAmount", Number(e.target.value) || 0)} placeholder="0" />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Assigned To</label>
                  <select value={form.assignedTo || ""} onChange={e => f("assignedTo", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: "inherit" }}>
                    {SALES_TEAM.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <Input label="Payment Terms" value={form.paymentTerms || ""} onChange={e => f("paymentTerms", e.target.value)} placeholder="e.g. 30 days" />
                <Input label="Notes" value={form.notes || ""} onChange={e => f("notes", e.target.value)} placeholder="Additional details..." />
              </div>

              {/* Terms & Conditions */}
              <div style={{ marginTop: 10 }}>
                <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px" }}>Terms & Conditions</p>
                <textarea value={form.termsConditions || ""} onChange={e => f("termsConditions", e.target.value)} rows={5} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none", resize: "vertical" }} placeholder="One term per line..." />
                <p style={{ color: T.muted, fontSize: 10, margin: "4px 0 0" }}>Auto-populated from Settings → Terms & Conditions. Edit per-order if needed.</p>
              </div>

              {/* Linked records info */}
              {(form.opportunityId || form.quotationId || form.organizationId) && (
                <div style={{ background: `${T.accent}08`, border: `1px solid ${T.accent}20`, borderRadius: 8, padding: 10, display: "flex", gap: 12, flexWrap: "wrap" }}>
                  {form.opportunityId && <span style={{ color: T.accent, fontSize: 11, fontWeight: 600 }}>🎯 Opportunity: {opps.find(o => o.id === form.opportunityId)?.name || form.opportunityId}</span>}
                  {form.quotationId && <span style={{ color: T.accent, fontSize: 11, fontWeight: 600 }}>📋 Quote: {form.quotationId}</span>}
                  {form.organizationId && <span style={{ color: T.accent, fontSize: 11, fontWeight: 600 }}>🏢 Org: {orgs.find(o => o.id === form.organizationId)?.company || form.organizationId}</span>}
                </div>
              )}
            </div>

            {/* Actions */}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, gap: 10 }}>
              {selected && canEdit("salesorders") && (
                <button onClick={() => { del(selected.id); setShowModal(false); }} style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 8, padding: "10px 16px", cursor: "pointer", color: T.hot, fontSize: 13, fontWeight: 600, fontFamily: "inherit" }}>Delete</button>
              )}
              <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
                <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600, fontFamily: "inherit" }}>Cancel</button>
                {canEdit("salesorders") && <Btn onClick={save}>{selected ? "Update" : "Create SO"}</Btn>}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SalesOrdersPage;
