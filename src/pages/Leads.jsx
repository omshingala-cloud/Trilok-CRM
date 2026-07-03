import { useState, useEffect, useMemo, useRef, memo } from "react";
import {
  Search, Plus, X, AlertCircle, Copy, Upload, Edit3, Trash2,
  UserCheck, MapPin, Building, ChevronDown,
} from "lucide-react";
import { T, S } from "../theme.js";
import { Card, Btn, Input, Select, Badge, StageDot } from "../components/ui/primitives.jsx";
import { useAuth } from "../contexts/AuthContext.js";
import { useToast } from "../contexts/ToastContext.jsx";
import { lsGet, lsSet } from "../utils/storage.js";
import { apiCreateOpportunity } from "../utils/api.js";
import { isAtOrAfterOrgStage } from "../utils/org-sync.js";
import { fmtINR } from "../utils/format.js";
import { exportCSV } from "../utils/csv.js";
import { assignSalesperson, getSalesperson } from "../utils/sales-team.js";
import {
  getLeadProducts, getPrimaryProduct, getTotalQty,
  leadHasProduct, leadProductMatchesSearch,
} from "../utils/lead-helpers.js";
import { SpAvatar } from "../components/shared/SpAvatar.jsx";
import { SourceBadge } from "../components/shared/SourceBadge.jsx";
import { CommentsPanel } from "../components/shared/CommentsPanel.jsx";
import { CSVImportModal } from "../components/shared/CSVImportModal.jsx";
import { DuplicateMergeModal } from "../components/shared/DuplicateMergeModal.jsx";
import {
  RecordNav, MapButton, SavedViewsBar, BulkBar, TagsWidget, FollowButton,
} from "../components/shared/widgets.jsx";
import { PRODUCTS } from "../data/products-catalog.js";
import {
  LS_KEYS, MODAL_Z_INDEX, DROPDOWN_Z_INDEX, stageColors, SOURCES,
  SEED_ORGANIZATIONS, OPP_STAGE_MAP,
} from "../constants.js";

// fmt is the short INR formatter (₹1.2L style) used across the page.
const fmt = fmtINR;

// ── Duplicate-detection helpers (Leads-only) ──────────────────────────────────
const normalizePhone = (p) => (p || "").replace(/[\s\-+()]/g, "");

const findDuplicateIds = (leads) => {
  const dupes = new Set();
  for (let i = 0; i < leads.length; i++) {
    for (let j = i + 1; j < leads.length; j++) {
      const a = leads[i], b = leads[j];
      if (a.company && b.company && a.company.toLowerCase() === b.company.toLowerCase()) { dupes.add(a.id); dupes.add(b.id); }
      else if (normalizePhone(a.phone) && normalizePhone(a.phone) === normalizePhone(b.phone)) { dupes.add(a.id); dupes.add(b.id); }
      else if (a.email && b.email && a.email.toLowerCase() === b.email.toLowerCase()) { dupes.add(a.id); dupes.add(b.id); }
    }
  }
  return dupes;
};

const findDuplicateMatches = (form, leads, excludeId) => {
  const matches = [];
  const fCompany = (form.company || "").toLowerCase().trim();
  const fPhone = normalizePhone(form.phone);
  const fEmail = (form.email || "").toLowerCase().trim();
  leads.forEach((l) => {
    if (l.id === excludeId) return;
    if (fCompany && l.company.toLowerCase() === fCompany) matches.push({ lead: l, field: "company" });
    else if (fPhone && fPhone.length > 5 && normalizePhone(l.phone) === fPhone) matches.push({ lead: l, field: "phone" });
    else if (fEmail && l.email && l.email.toLowerCase() === fEmail) matches.push({ lead: l, field: "email" });
  });
  return matches;
};

// ── Searchable Product Dropdown (uses productList prop) ───────────────────────
const SearchableProductDropdown = memo(({ value, onChange, productList }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  const term = search.toLowerCase();
  const filtered = search
    ? productList.filter((entry) => entry.name.toLowerCase().includes(term) || entry.category.toLowerCase().includes(term)).slice(0, 30)
    : productList.slice(0, 30);
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Product</label>
      <div onClick={() => setOpen(true)} style={{ display: "flex", alignItems: "center", gap: 8, background: T.surface, border: `1px solid ${open ? T.accent : T.border}`, borderRadius: 8, padding: "9px 12px", cursor: "pointer" }}>
        <Search size={13} color={T.muted} />
        <input value={open ? search : (value || "")} onChange={(e) => { setSearch(e.target.value); if (!open) setOpen(true); }} onFocus={() => setOpen(true)}
          placeholder={value || `Search ${productList.length} products...`} style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, fontFamily: "inherit" }} />
        <ChevronDown size={14} color={T.muted} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
      </div>
      {open && (
        <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: DROPDOWN_Z_INDEX, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, marginTop: 4, maxHeight: 260, overflow: "auto", boxShadow: "0 8px 24px rgba(0,0,0,0.3)" }}>
          {filtered.length === 0 && <div style={{ padding: "12px 14px", color: T.muted, fontSize: 12 }}>No products match "{search}"</div>}
          {search && filtered.length > 0 && <div style={{ padding: "6px 14px", color: T.muted, fontSize: 10, borderBottom: `1px solid ${T.border}` }}>{filtered.length} result{filtered.length > 1 ? "s" : ""}{filtered.length === 30 ? " (showing first 30)" : ""}</div>}
          {filtered.map((entry) => {
            const name = entry.name, cat = entry.category, unit = entry.unit;
            const selected = name === value;
            return (
              <div key={entry.id} onClick={() => { onChange(name); setSearch(""); setOpen(false); }}
                style={{ padding: "9px 14px", cursor: "pointer", fontSize: 13, color: selected ? T.accent : T.text, fontWeight: selected ? 700 : 400, background: selected ? T.accentDim : "transparent", borderBottom: `1px solid ${T.border}` }}
                onMouseEnter={(e) => { if (!selected) e.currentTarget.style.background = T.cardHover; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = selected ? T.accentDim : "transparent"; }}>
                <span>{name}</span>
                <span style={{ color: T.muted, fontSize: 10, marginLeft: 8 }}>{cat} · {unit}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

// ── Product Line Items (multi-product form — product name + qty only) ────────
const ProductLineItems = memo(({ items, onChange, productList }) => {
  const addItem = () => onChange([...items, { product: "", qty: 1 }]);
  const removeItem = (i) => { if (items.length <= 1) return; onChange(items.filter((_, idx) => idx !== i)); };
  const updateItem = (i, field, val) => {
    const updated = items.map((item, idx) => idx === i ? { ...item, [field]: val } : item);
    onChange(updated);
  };
  const getUnit = (name) => { const e = productList.find((p) => p.name === name); return e ? e.unit : "nos"; };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label style={{ color: T.muted, fontSize: 12, fontWeight: 500 }}>Products ({items.length})</label>
      {items.map((item, i) => (
        <div key={i} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14, position: "relative" }}>
          {items.length > 1 && (
            <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeItem(i); }} aria-label="Close" style={{ position: "absolute", top: 8, right: 8, background: `${T.hot}20`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "4px 7px", cursor: "pointer", color: T.hot, zIndex: 20 }}><X size={12} /></button>
          )}
          <div style={{ marginBottom: 10 }}>
            <SearchableProductDropdown value={item.product} onChange={(v) => updateItem(i, "product", v)} productList={productList} />
          </div>
          <div style={{ maxWidth: 200 }}>
            <Input label={`Quantity (${getUnit(item.product)})`} type="number" value={item.qty || ""} onChange={(e) => updateItem(i, "qty", +e.target.value)} />
          </div>
        </div>
      ))}
      <button onClick={addItem} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 0", borderRadius: 8, border: `2px dashed ${T.border}`, background: "transparent", color: T.accent, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
        <Plus size={14} /> Add Product
      </button>
    </div>
  );
});

/**
 * Leads — Lead/deal pipeline page. Search, filter, bulk-edit, CSV import,
 * duplicate-merge, lead-to-opportunity conversion.
 *
 * Prop-driven extraction: `salesTeam` and `productList` are passed in
 * rather than read from the monolith's module-scope `let` globals,
 * keeping the page testable in isolation.
 */
export const Leads = ({
  leads = [],
  createLead,
  updateLead,
  removeLead,
  salesTeam = [],
  productList = [],
  refetchOpportunities,
}) => {
  const { currentUser, auditLog, canEdit } = useAuth();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStage, setFilterStage] = useState("all");
  const [filterProduct, setFilterProduct] = useState("all");
  const [filterSales, setFilterSales] = useState("all");
  const [filterSource, setFilterSource] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [filterDupes, setFilterDupes] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [convertLead, setConvertLead] = useState(null);
  const [convertForm, setConvertForm] = useState({});
  const toast = useToast();
  // Bulk selection
  const [selectedIds, setSelectedIds] = useState(new Set());
  const toggleSelect = (id) => setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = (ids) => setSelectedIds(prev => prev.size === ids.length ? new Set() : new Set(ids));
  // CSV import
  const [showImport, setShowImport] = useState(false);
  const [showMerge, setShowMerge] = useState(false);

  const CONVERTIBLE_STAGES = ["Inquiry", "Follow Up", "Planning Site Visit", "Site Visited", "Office Visited", "Under Discussion", "Quotation Shared", "BOQ Submit", "Size Note Confirm", "Pre Qualified", "Qualified", "Hot"];

  const stages = Object.keys(stageColors);
  const duplicateIds = useMemo(() => findDuplicateIds(leads), [leads]);
  const filtered = leads.filter(l => {
    if (filterDupes && !duplicateIds.has(l.id)) return false;
    const s = search.toLowerCase();
    return (l.company.toLowerCase().includes(s) || l.contact.toLowerCase().includes(s) || leadProductMatchesSearch(l, s) || l.location?.toLowerCase().includes(s)) &&
      (filterType === "all" || l.type === filterType) &&
      (filterStage === "all" || l.stage === filterStage) &&
      (filterProduct === "all" || leadHasProduct(l, filterProduct)) &&
      (filterSales === "all" || l.assignedTo === filterSales) &&
      (filterSource === "all" || l.source === filterSource);
  });

  const openEdit = (l) => { setSelected(l); setForm({ ...l, products: getLeadProducts(l) }); setShowModal(true); };
  const openNew = () => { setSelected(null); setForm({ type: "warm", stage: "Inquiry", value: 0, products: [{ product: "", qty: 1 }], customerType: "Government / Municipality", source: "direct", assignedTo: "prashant" }); setShowModal(true); };

  const openConvert = (lead) => {
    const existingOrgs = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS);
    const existingOrg = existingOrgs.find(o => o.company.toLowerCase() === lead.company.toLowerCase());
    setConvertLead(lead);
    setConvertForm({
      orgCompany: lead.company, orgPhone: lead.phone || "", orgEmail: lead.email || "",
      orgLocation: lead.location || "", orgCustomerType: lead.customerType || "Government / Municipality",
      orgGst: "", orgAddress: "", existingOrgId: existingOrg?.id || null, existingOrgName: existingOrg?.company || "",
      contactName: lead.contact || "", contactPhone: lead.phone || "", contactEmail: lead.email || "", contactDesignation: "",
    });
    setShowConvertModal(true);
  };

  const executeConversion = async () => {
    if (!canEdit("leads")) { toast?.showToast("You do not have permission to convert leads", "error"); return; }
    if (!convertForm.orgCompany?.trim()) { toast?.showToast("Organization name is required", "error"); return; }
    if (!convertForm.contactName?.trim()) { toast?.showToast("Contact name is required", "error"); return; }
    const today = new Date().toISOString().slice(0, 10);
    const existingOrgs = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS);
    const existingContacts = lsGet(LS_KEYS.contacts, []);
    let organizationId;
    if (convertForm.existingOrgId) {
      organizationId = convertForm.existingOrgId;
    } else if (isAtOrAfterOrgStage(convertLead.stage)) {
      // A NEW company only enters Organizations at "Purchase Order" or later.
      // Before that the contact is created org-less; the company is auto-added
      // to Organizations once the lead reaches PO+ (see the effect in AppMain).
      organizationId = `org_${crypto.randomUUID()}`;
      const newOrg = { id: organizationId, company: convertForm.orgCompany, phone: convertForm.orgPhone, email: convertForm.orgEmail, location: convertForm.orgLocation, customerType: convertForm.orgCustomerType, gst: convertForm.orgGst, address: convertForm.orgAddress, createdDate: today, source: "conversion" };
      lsSet(LS_KEYS.organizations, [...existingOrgs, newOrg]);
    }
    const contactId = `con_${crypto.randomUUID()}`;
    const newContact = { id: contactId, name: convertForm.contactName, phone: convertForm.contactPhone, email: convertForm.contactEmail, designation: convertForm.contactDesignation, organizationId, leadId: convertLead.id, createdDate: today };
    lsSet(LS_KEYS.contacts, [...existingContacts, newContact]);
    // Create the Opportunity in the backend (durable). source "conversion" so
    // the lead→opportunity sync never auto-removes it; the sync upserts by
    // leadId, so a later stage advance just re-maps this same row (no dupe).
    // Plain UUID — backend id/leadId are @db.Uuid (no "opp_" prefix).
    const oppId = crypto.randomUUID();
    const oppStageInfo = OPP_STAGE_MAP["Qualification"];
    const newOpp = {
      id: oppId, name: `${convertLead.company} - ${getPrimaryProduct(convertLead)?.product || "Deal"}`,
      company: convertForm.orgCompany, contact: convertForm.contactName, phone: convertForm.contactPhone, email: convertForm.contactEmail,
      amount: convertLead.value || 0, stage: "Qualification", probability: oppStageInfo.prob,
      weightedAmount: Math.round((convertLead.value || 0) * oppStageInfo.prob / 100),
      assignedTo: convertLead.assignedTo || "prashant", expectedClose: "", source: "conversion",
      notes: convertLead.notes || "", leadId: convertLead.id, organizationId, contactId,
      createdDate: today, updatedDate: today,
    };
    try {
      const oppRes = await apiCreateOpportunity(newOpp);
      if (!oppRes.ok) throw new Error(oppRes.error || "Failed to create opportunity");
      await updateLead({ ...convertLead, converted: true, convertedDate: today, organizationId, contactId, opportunityId: oppId });
      refetchOpportunities?.();
      auditLog(currentUser, "convert", "lead", convertLead.id, { company: convertLead.company, organizationId, contactId, opportunityId: oppId });
      toast?.showToast(`Lead "${convertLead.company}" converted → Contact${organizationId ? " + Organization" : ""} + Opportunity created`, "success");
      setShowConvertModal(false);
      setConvertLead(null);
    } catch (err) {
      toast?.showToast(err?.message || "Failed to mark lead as converted", "error");
    }
  };

  const fc = (k, v) => setConvertForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!canEdit("leads")) {
      toast?.showToast("You don't have permission to save leads", "error");
      return;
    }
    // Hard requirement — company is the only NOT NULL field on the backend
    // Lead schema. Catching it here gives the user a clear error instead of
    // a silent 400 from Zod that the previous fire-and-forget save() hid.
    if (!form.company?.trim()) {
      toast?.showToast("Company is required", "error");
      return;
    }
    // Email — backend accepts a valid email OR an empty string. A garbage
    // value like "foo" trips Zod and the POST silently rolls back. Catch
    // it here so the user knows what's wrong.
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast?.showToast("Email looks invalid — leave blank or use a real address", "error");
      return;
    }

    const assignedTo = form.assignedTo || assignSalesperson(salesTeam, form.location || "");
    const products = form.products || [];
    const primary = products[0] || { product: "", qty: 0 };
    const normalized = { ...form, assignedTo, products, product: primary.product, qty: getTotalQty({ products }) };

    // Instant close + background sync (user-chosen save behaviour): the
    // optimistic cache insert (useEntityQuery onMutate) already shows the row,
    // so close the form now instead of blocking on the serverless round-trip.
    // The POST/PUT resolves in the background; a failed push rolls the row
    // back (hook onError) and the catch below explains why it vanished.
    setShowModal(false);
    try {
      if (selected) {
        const changes = {};
        Object.keys(form).forEach(k => { if (form[k] !== selected[k]) changes[k] = { old: selected[k], new: form[k] }; });
        const updated = { ...normalized };
        if (form.stage === "Quotation Sent" && selected.stage !== "Quotation Sent" && !form.quotationSentDate) {
          updated.quotationSentDate = new Date().toISOString().slice(0, 10);
        }
        await updateLead({ ...selected, ...updated });
        auditLog(currentUser, "update", "lead", selected.id, { company: selected.company, changes });
        toast?.showToast(`Lead "${selected.company}" updated`, "success");
      } else {
        // Phase 3 — UUID id (was Date.now() that overflowed Postgres INT4).
        // The client-generated UUID is now the canonical id end-to-end;
        // backend honours it, no temp-id reconciliation needed.
        const newId = crypto.randomUUID();
        const today = new Date().toISOString().slice(0, 10);
        const newLead = { ...normalized, id: newId, lastContact: today, createdDate: today };
        if (form.stage === "Quotation Sent") newLead.quotationSentDate = today;
        await createLead(newLead);
        auditLog(currentUser, "create", "lead", newId, { company: form.company, product: primary.product });
        toast?.showToast(`Lead "${form.company}" created`, "success");
      }
      // A stage change may have created/updated/removed the linked opportunity
      // backend-side; refresh the Opportunities pipeline so it reflects now.
      refetchOpportunities?.();
    } catch (err) {
      // Background sync failed — the hook has already rolled the optimistic
      // row back out of the cache. Lead with "Not saved" so the user knows
      // the row disappeared because the push failed, not at random.
      toast?.showToast(`Not saved — ${err?.message || "lead sync failed"}`, "error");
    }
  };
  const del = async (id) => {
    if (!canEdit("leads")) { toast?.showToast("You do not have permission to delete leads", "error"); return; }
    const lead = leads.find(l => l.id === id);
    try {
      await removeLead(id);
      auditLog(currentUser, "delete", "lead", id, { company: lead?.company, product: lead?.product });
      toast?.showToast(`Lead "${lead?.company || ''}" deleted`, "success");
    } catch (err) {
      toast?.showToast(err?.message || "Failed to delete lead", "error");
    }
  };

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Leads & Deals</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{leads.length} total · {leads.filter(l => l.type === "hot").length} 🔥 hot · Pipeline: {fmt(leads.reduce((s, l) => s + l.value, 0))}</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {duplicateIds.size > 0 && (
            <button onClick={() => setFilterDupes(!filterDupes)} style={{ background: filterDupes ? `${T.warm}20` : T.surface, border: `1px solid ${filterDupes ? T.warm : T.border}`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: filterDupes ? T.warm : T.muted, fontSize: 12, fontWeight: 600, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
              <AlertCircle size={13} /> {duplicateIds.size / 2} Duplicates
            </button>
          )}
          <button onClick={() => setShowMerge(true)} style={{ display: "flex", alignItems: "center", gap: 6, background: `${T.purple || "#a855f7"}15`, border: `1px solid ${T.purple || "#a855f7"}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.purple || "#a855f7", fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><Copy size={14} /> Merge Duplicates</button>
          <button onClick={() => setShowImport(true)} style={{ display: "flex", alignItems: "center", gap: 6, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.green, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><Upload size={14} /> Import CSV</button>
          {canEdit("leads") && <Btn onClick={openNew}><Plus size={15} /> New Lead</Btn>}
        </div>
      </div>

      <SavedViewsBar module="leads" currentFilters={{ search, filterType, filterStage, filterProduct, filterSales, filterSource }} onApply={(fv) => { setSearch(fv.search || ""); setFilterType(fv.filterType || "all"); setFilterStage(fv.filterStage || "all"); setFilterProduct(fv.filterProduct || "all"); setFilterSales(fv.filterSales || "all"); setFilterSource(fv.filterSource || "all"); }} />

      {selectedIds.size > 0 && (
        <BulkBar
          count={selectedIds.size}
          onClearSelection={() => setSelectedIds(new Set())}
          onDelete={async () => {
            const bin = lsGet(LS_KEYS.recycleBin, []);
            const toDelete = leads.filter(l => selectedIds.has(l.id));
            toDelete.forEach(l => bin.unshift({ module: "Leads", label: l.company, data: l, deletedAt: new Date().toISOString(), deletedBy: currentUser.username }));
            lsSet(LS_KEYS.recycleBin, bin);
            const ids = [...selectedIds];
            setSelectedIds(new Set());
            // Bulk delete: fire one removeLead per selected id and tally
            // outcomes. Failures (POST 4xx/5xx) get rolled back by useEntityQuery's
            // onError and reported in the toast instead of silently disappearing.
            const results = await Promise.allSettled(ids.map(id => removeLead(id)));
            const failed = results.filter(r => r.status === "rejected").length;
            if (failed > 0) {
              toast?.showToast(`Moved ${toDelete.length - failed} leads to recycle bin · ${failed} failed`, "error");
            } else {
              toast?.showToast(`Moved ${toDelete.length} leads to recycle bin`, "success");
            }
          }}
          onExport={() => {
            const sel = leads.filter(l => selectedIds.has(l.id));
            const rows = sel.map(l => [l.company, l.contact, l.phone, l.email, l.stage, l.type, l.value, l.location, l.assignedTo]);
            exportCSV("leads_selected.csv", ["Company","Contact","Phone","Email","Stage","Type","Value","Location","Assigned To"], rows);
          }}
          onBulkEdit={async (field, value) => {
            const v = field === "value" ? Number(value) : value;
            const targets = leads.filter(l => selectedIds.has(l.id));
            const targetCount = targets.length;
            setSelectedIds(new Set());
            // Each call is optimistic; the table updates immediately and the
            // backend round-trips run in parallel via Promise.allSettled so
            // partial failures get surfaced rather than silently rolled back.
            const results = await Promise.allSettled(targets.map(l => updateLead({ ...l, [field]: v })));
            const failed = results.filter(r => r.status === "rejected").length;
            if (failed > 0) {
              toast?.showToast(`Updated ${targetCount - failed} leads · ${failed} failed`, "error");
            } else {
              toast?.showToast(`Updated ${targetCount} leads`, "success");
            }
          }}
          editFields={[
            { key: "stage", label: "Stage", options: Object.keys(stageColors) },
            { key: "type", label: "Type", options: ["hot", "warm", "cold"] },
            { key: "assignedTo", label: "Assigned To", options: salesTeam.map(s => s.id) },
            { key: "source", label: "Source", options: Object.keys(SOURCES) },
          ]}
        />
      )}

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company, contact, product, location..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Types</option><option value="hot">🔥 Hot</option><option value="warm">🌡 Warm</option><option value="cold">💧 Cold</option>
        </select>
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Stages</option>
          {stages.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={filterProduct} onChange={e => setFilterProduct(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Products</option>
          {Object.keys(PRODUCTS).map(p => <option key={p}>{p}</option>)}
        </select>
        <select value={filterSales} onChange={e => setFilterSales(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Salespersons</option>
          {salesTeam.map(sp => <option key={sp.id} value={sp.id}>{sp.name}</option>)}
        </select>
        <select value={filterSource} onChange={e => setFilterSource(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Sources</option>
          {Object.entries(SOURCES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
        </select>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer", color: T.muted, fontSize: 11 }}>
          <input type="checkbox" checked={selectedIds.size === filtered.length && filtered.length > 0} onChange={() => toggleAll(filtered.map(l => l.id))} style={{ width: 14, height: 14 }} />Select All
        </label>
        <span style={{ color: T.muted, fontSize: 11 }}>{filtered.length} records</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map(lead => (
          <Card key={lead.id} style={{ padding: "14px 18px", borderLeft: selectedIds.has(lead.id) ? `3px solid ${T.accent}` : undefined }}>
            <div style={{ display: "grid", gridTemplateColumns: "28px 2.2fr 1.8fr 1fr 0.8fr 0.8fr 0.8fr auto", alignItems: "center", gap: 10 }}>
              <input type="checkbox" checked={selectedIds.has(lead.id)} onChange={() => toggleSelect(lead.id)} style={{ width: 15, height: 15, cursor: "pointer" }} />
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3, flexWrap: "wrap" }}>
                  <SpAvatar salesTeam={salesTeam} spId={lead.assignedTo} size={22} />
                  <span style={{ color: T.text, fontWeight: 700, fontSize: 13 }}>{lead.company}</span>
                  <Badge type={lead.type} />
                  <SourceBadge source={lead.source} />
                  {duplicateIds.has(lead.id) && <span style={{ color: T.warm, background: `${T.warm}18`, padding: "1px 7px", borderRadius: 10, fontSize: 9, fontWeight: 700 }}>⚠ DUPLICATE</span>}
                  {lead.converted && <span style={{ color: T.green, background: `${T.green}18`, padding: "1px 7px", borderRadius: 10, fontSize: 9, fontWeight: 700 }}>CONVERTED</span>}
                </div>
                <span style={{ color: T.muted, fontSize: 11 }}>{lead.contact} · {getSalesperson(salesTeam, lead.assignedTo).name}</span>
              </div>
              <div>
                <StageDot stage={lead.stage} />
                <p style={{ color: T.muted, fontSize: 11, margin: "4px 0 0" }}>{(() => { const prods = getLeadProducts(lead); const shown = prods.slice(0, 2); return <>{shown.map((p, i) => <span key={i}>{i > 0 && <span style={{ color: T.border }}> | </span>}{p.product} × {p.qty}</span>)}{prods.length > 2 && <span style={{ color: T.muted }}> +{prods.length - 2} more</span>}</>; })()}</p>
                {lead.quotationSentDate && <p style={{ color: "#ff8c00", fontSize: 10, margin: "2px 0 0" }}>📋 Quoted: {lead.quotationSentDate}</p>}
              </div>
              <div>
                <p style={{ color: T.accent, fontWeight: 800, fontFamily: "'Space Mono', monospace", margin: 0, fontSize: 13 }}>{fmt(lead.value)}</p>
                <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}><MapPin size={9} style={{ verticalAlign: "middle" }} /> {lead.location}</p>
              </div>
              <div>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Created</p>
                <p style={{ color: T.text, fontSize: 11, margin: "2px 0 0", fontWeight: 600 }}>{lead.createdDate || "—"}</p>
              </div>
              <div>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Last Contact</p>
                <p style={{ color: T.text, fontSize: 11, margin: "2px 0 0", fontWeight: 600 }}>{lead.lastContact}</p>
              </div>
              <div>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Follow-up</p>
                <p style={{ color: lead.nextFollowUp && new Date(lead.nextFollowUp) <= new Date() ? T.hot : T.text, fontSize: 11, margin: "2px 0 0", fontWeight: 600 }}>{lead.nextFollowUp || "—"}</p>
              </div>
              {canEdit("leads") && <div style={{ display: "flex", gap: 6 }}>
                {!lead.converted && CONVERTIBLE_STAGES.includes(lead.stage) && <button onClick={() => openConvert(lead)} aria-label="Convert Lead" style={{ background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: "6px 9px", cursor: "pointer", color: T.green }} title="Convert Lead"><UserCheck size={12} /></button>}
                <button onClick={() => openEdit(lead)} aria-label="Edit" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 9px", cursor: "pointer", color: T.muted }}><Edit3 size={12} /></button>
                <button onClick={() => del(lead.id)} aria-label="Delete" style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "6px 9px", cursor: "pointer", color: T.hot }}><Trash2 size={12} /></button>
              </div>}
            </div>
            {lead.notes && <p style={{ color: T.muted, fontSize: 11, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${T.border}` }}>📝 {lead.notes}</p>}
          </Card>
        ))}
        {filtered.length === 0 && <div style={{ textAlign: "center", padding: 48, color: T.muted }}>No leads found matching your search.</div>}
      </div>

      {showModal && (
        <div role="dialog" aria-label="Edit lead" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <Card style={{ width: 640, maxHeight: "90vh", overflow: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <h3 style={{ color: T.text, margin: 0, fontSize: 17, fontWeight: 800 }}>{selected ? "Edit Lead" : "Add New Lead"}</h3>
                {selected && <RecordNav current={selected} list={filtered} idKey="id" onNavigate={(l) => { setSelected(l); setForm({ ...l, products: getLeadProducts(l) }); }} />}
                {selected && <FollowButton entityType="lead" entityId={selected.id} />}
              </div>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={20} /></button>
            </div>
            <div style={S.grid2g14}>
              <Input label="Company / Organization" value={form.company || ""} onChange={e => f("company", e.target.value)} placeholder="e.g. NHAI, L&T Construction" />
              <Input label="Contact Person" value={form.contact || ""} onChange={e => f("contact", e.target.value)} />
              <Input label="Phone" value={form.phone || ""} onChange={e => f("phone", e.target.value)} />
              <Input label="Email" value={form.email || ""} onChange={e => f("email", e.target.value)} />
              {(() => { const dupeMatches = findDuplicateMatches(form, leads, selected?.id); return dupeMatches.length > 0 ? (
                <div style={{ gridColumn: "1 / -1", background: `${T.warm}15`, border: `1px solid ${T.warm}40`, borderRadius: 8, padding: "10px 14px" }}>
                  <p style={{ color: T.warm, fontSize: 12, fontWeight: 700, margin: "0 0 6px" }}>⚠ Possible Duplicate{dupeMatches.length > 1 ? "s" : ""} Found</p>
                  {dupeMatches.map((d, i) => (
                    <p key={i} style={{ color: T.text, fontSize: 12, margin: "3px 0" }}>
                      <strong>{d.lead.company}</strong> — matched by <span style={{ color: T.warm }}>{d.field}</span>
                      <span style={{ color: T.muted }}> · {d.lead.contact} · {d.lead.stage}</span>
                    </p>
                  ))}
                </div>
              ) : null; })()}
              <div><Input label="City / Project Location" value={form.location || ""} onChange={e => f("location", e.target.value)} />{form.location && <div style={{ marginTop: 4 }}><MapButton location={form.location} /></div>}</div>
              <Select label="Customer Type" value={form.customerType || ""} onChange={e => f("customerType", e.target.value)}>
                {["Government / Municipality", "Contractors & Builders", "Real Estate Developer", "Large Manufacturing Industry", "Railways / Infrastructure", "Architects & Engineers"].map(t => <option key={t}>{t}</option>)}
              </Select>
              <div style={{ gridColumn: "1 / -1" }}>
                <ProductLineItems items={form.products || [{ product: "U Shape Drain (Heavy)", size: "", qty: 1 }]} onChange={prods => f("products", prods)} productList={productList} />
              </div>
              <Input label="Deal Value (₹)" type="number" value={form.value || ""} onChange={e => f("value", +e.target.value)} />
              <Select label="Lead Type" value={form.type || "warm"} onChange={e => f("type", e.target.value)}>
                <option value="hot">🔥 Hot</option>
                <option value="warm">🌡 Warm</option>
                <option value="cold">💧 Cold</option>
              </Select>
              <Select label="Stage" value={form.stage || "Inquiry / Lead"} onChange={e => f("stage", e.target.value)}>
                {stages.map(s => <option key={s}>{s}</option>)}
              </Select>
              <Input label="Next Follow-up Date" type="date" value={form.nextFollowUp || ""} onChange={e => f("nextFollowUp", e.target.value)} />
              <Input label="Quotation Sent Date" type="date" value={form.quotationSentDate || ""} onChange={e => f("quotationSentDate", e.target.value)} />
              <Select label="Lead Source" value={form.source || "direct"} onChange={e => f("source", e.target.value)}>
                {Object.entries(SOURCES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
              </Select>
              <Select label="Assigned Salesperson" value={form.assignedTo || "prashant"} onChange={e => f("assignedTo", e.target.value)}>
                {salesTeam.map(sp => <option key={sp.id} value={sp.id}>{sp.name}</option>)}
              </Select>
              {selected && selected.createdDate && (
                <div>
                  <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Created Date</label>
                  <p style={{ color: T.text, fontSize: 13, margin: 0, padding: "9px 12px", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8 }}>{selected.createdDate}</p>
                </div>
              )}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Notes</label>
                <textarea value={form.notes || ""} onChange={e => f("notes", e.target.value)} rows={3} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }} />
              </div>
            </div>
            {selected && <TagsWidget entityType="lead" entityId={selected.id} />}
            {selected && <CommentsPanel entityType="lead" entityId={selected.id} />}
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn onClick={save}>Save Lead</Btn>
            </div>
          </Card>
        </div>
      )}

      {showImport && <CSVImportModal module="Leads" sampleFields={["company", "contact", "phone", "email", "location", "value", "stage", "type", "source", "assignedTo", "notes"]} onClose={() => setShowImport(false)} onImport={async (records) => {
        const newLeads = records.map((r) => ({ id: crypto.randomUUID(), company: r.company || "Unknown", contact: r.contact || "", phone: r.phone || "", email: r.email || "", location: r.location || "", value: Number(r.value) || 0, stage: r.stage || "Inquiry", type: r.type || "warm", source: r.source || "direct", assignedTo: r.assignedTo || "prashant", notes: r.notes || "", products: [{ product: "", qty: 1 }], createdDate: new Date().toISOString().slice(0, 10), customerType: "Contractors & Builders" }));
        // Fire all creates in parallel, tally results so the user sees how
        // many rows actually persisted vs. how many the backend rejected.
        const results = await Promise.allSettled(newLeads.map(l => createLead(l)));
        const failed = results.filter(r => r.status === "rejected").length;
        if (failed > 0) {
          toast?.showToast(`Imported ${newLeads.length - failed} leads · ${failed} failed`, "error");
        } else {
          toast?.showToast(`Imported ${newLeads.length} leads`, "success");
        }
      }} />}

      {showMerge && <DuplicateMergeModal leads={leads} updateLead={updateLead} removeLead={removeLead} onClose={() => setShowMerge(false)} />}

      {showConvertModal && convertLead && (
        <div role="dialog" aria-label="Convert lead" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <Card style={{ width: 640, maxHeight: "90vh", overflow: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <h3 style={{ color: T.text, margin: 0, fontSize: 17, fontWeight: 800 }}>Convert Lead</h3>
              <button onClick={() => setShowConvertModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={20} /></button>
            </div>

            <p style={{ color: T.muted, fontSize: 12, margin: "0 0 18px", lineHeight: 1.5 }}>Converting <strong style={{ color: T.text }}>{convertLead.company}</strong> will create an Organization and Contact record.</p>

            {convertForm.existingOrgId && (
              <div style={{ background: `${T.accent}12`, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "10px 14px", marginBottom: 16 }}>
                <p style={{ color: T.accent, fontSize: 12, fontWeight: 600, margin: 0 }}><Building size={12} style={{ verticalAlign: "middle", marginRight: 6 }} />Will link to existing organization: <strong>{convertForm.existingOrgName}</strong></p>
              </div>
            )}

            <p style={{ color: T.accent, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Organization</p>
            <div style={{ ...S.grid2g14, marginBottom: 20 }}>
              <Input label="Company Name" value={convertForm.orgCompany || ""} onChange={e => fc("orgCompany", e.target.value)} disabled={!!convertForm.existingOrgId} />
              <Input label="Phone" value={convertForm.orgPhone || ""} onChange={e => fc("orgPhone", e.target.value)} disabled={!!convertForm.existingOrgId} />
              <Input label="Email" value={convertForm.orgEmail || ""} onChange={e => fc("orgEmail", e.target.value)} disabled={!!convertForm.existingOrgId} />
              <Input label="Location" value={convertForm.orgLocation || ""} onChange={e => fc("orgLocation", e.target.value)} disabled={!!convertForm.existingOrgId} />
              <Select label="Customer Type" value={convertForm.orgCustomerType || ""} onChange={e => fc("orgCustomerType", e.target.value)} disabled={!!convertForm.existingOrgId}>
                {["Government / Municipality", "Contractors & Builders", "Real Estate Developer", "Large Manufacturing Industry", "Railways / Infrastructure", "Architects & Engineers"].map(t => <option key={t}>{t}</option>)}
              </Select>
              <Input label="GST Number (optional)" value={convertForm.orgGst || ""} onChange={e => fc("orgGst", e.target.value)} disabled={!!convertForm.existingOrgId} placeholder="e.g. 24AAACT1234A1Z5" />
              <div style={{ gridColumn: "1 / -1" }}>
                <Input label="Address (optional)" value={convertForm.orgAddress || ""} onChange={e => fc("orgAddress", e.target.value)} disabled={!!convertForm.existingOrgId} />
              </div>
            </div>

            <p style={{ color: T.accent, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Contact Person</p>
            <div style={{ ...S.grid2g14, marginBottom: 20 }}>
              <Input label="Name" value={convertForm.contactName || ""} onChange={e => fc("contactName", e.target.value)} />
              <Input label="Phone" value={convertForm.contactPhone || ""} onChange={e => fc("contactPhone", e.target.value)} />
              <Input label="Email" value={convertForm.contactEmail || ""} onChange={e => fc("contactEmail", e.target.value)} />
              <Input label="Designation" value={convertForm.contactDesignation || ""} onChange={e => fc("contactDesignation", e.target.value)} placeholder="e.g. Project Manager, Director" />
            </div>

            <p style={{ color: T.accent, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Opportunity Summary</p>
            <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 14, marginBottom: 20 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div><p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Deal Value</p><p style={{ color: T.accent, fontSize: 14, fontWeight: 800, margin: "2px 0 0", fontFamily: "'Space Mono', monospace" }}>{fmt(convertLead.value)}</p></div>
                <div><p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Stage</p><p style={{ margin: "4px 0 0" }}><StageDot stage={convertLead.stage} /></p></div>
                <div><p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Products</p><p style={{ color: T.text, fontSize: 12, margin: "2px 0 0" }}>{getLeadProducts(convertLead).map(p => `${p.product} × ${p.qty}`).join(", ") || "—"}</p></div>
                <div><p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Salesperson</p><p style={{ color: T.text, fontSize: 12, margin: "2px 0 0" }}>{getSalesperson(salesTeam, convertLead.assignedTo).name}</p></div>
              </div>
              <p style={{ color: T.muted, fontSize: 10, margin: "10px 0 0", fontStyle: "italic" }}>The lead record will serve as the opportunity after conversion.</p>
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setShowConvertModal(false)}>Cancel</Btn>
              <Btn onClick={executeConversion} style={{ background: T.green, color: "#fff" }}><UserCheck size={14} /> Convert Lead</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
