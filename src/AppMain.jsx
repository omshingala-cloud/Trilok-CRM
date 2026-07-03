/**
 * AppMain — the authenticated shell.
 *
 * Owns:
 *   • Entity-query state for leads / tasks / dispatches / quotations
 *     (React Query, 15s polling, optimistic mutations).
 *   • The 15s API-sync effect for the read-only localStorage caches
 *     (products + sales-team) that the rest of the tree still reads
 *     synchronously.
 *   • Sidebar nav (desktop + tablet + mobile bottom-nav), top-bar
 *     (search + notifications), hash-based page router, password-change
 *     modal, and the global Ctrl-K search overlay.
 *
 * Extracted from the monolith in Phase 4 R17 — the final round of the
 * monolith breakup.
 */
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  LayoutDashboard, Users, TrendingUp, FileText, CreditCard,
  CheckSquare, BarChart2, Search, Bot, Zap, Settings,
  Key, ChevronDown, Building, Package, Truck, Bell,
  Shield, History, LogOut, Calendar, ClipboardList,
  Target, UserCheck, Trash, Layers, Code, List,
} from "lucide-react";
import { lsGet, lsSet } from "./utils/storage.js";
import { fmtINR } from "./utils/format.js";
import { validatePassword, PASSWORD_RULE_TEXT } from "./utils/password-policy.js";
import {
  apiGetLeads, apiGetProducts, apiGetTasks, apiGetQuotations,
  apiGetDispatches, apiGetSalesTeam, apiGetPayments, getToken,
  apiCreateLead, apiUpdateLead, apiDeleteLead,
  apiCreateTask, apiUpdateTask, apiDeleteTask,
  apiCreateQuotation, apiUpdateQuotation, apiDeleteQuotation,
  apiCreateDispatch, apiUpdateDispatch, apiDeleteDispatch,
  apiCreatePayment, apiUpdatePayment, apiDeletePayment,
  apiGetOpportunities, apiCreateOpportunity, apiUpdateOpportunity, apiDeleteOpportunity,
} from "./utils/api.js";
import { useEntityQuery } from "./hooks/useEntityQuery.js";
import { useFocusTrap } from "./utils/useFocusTrap.js";
import { T, FontLoader } from "./theme.js";
import {
  SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_WIDTH, MOBILE_BREAKPOINT,
  MODAL_Z_INDEX, PW_SUCCESS_CLOSE_MS,
  LS_KEYS, DEFAULT_COMPANY_PROFILE,
  SEED_ORGANIZATIONS, SEED_QUOTATIONS, SEED_OPPORTUNITIES,
} from "./constants.js";
import { Card, Btn, Input, leadTypeConfig } from "./components/ui/primitives.jsx";
import { useAuth } from "./contexts/AuthContext.js";
import { useToast } from "./contexts/ToastContext.jsx";
import { SpAvatar } from "./components/shared/SpAvatar.jsx";
import { executeWorkflows } from "./utils/workflow-engine.js";
import { isAtOrAfterOrgStage, orgFromLead } from "./utils/org-sync.js";
import {
  SALES_TEAM, PRODUCT_LIST, setSalesTeam, setProductList,
} from "./runtime-globals.js";

// Pages — every one of these used to live inline in the monolith.
import { Tasks } from "./pages/Tasks.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { DispatchTracking } from "./pages/DispatchTracking.jsx";
import { Payments } from "./pages/Payments.jsx";
import { Reports } from "./pages/Reports.jsx";
import { ActivityLog } from "./pages/ActivityLog.jsx";
import { WebformsPage } from "./pages/WebformsPage.jsx";
import { UserManagement } from "./pages/UserManagement.jsx";
import { WorkflowsPage } from "./pages/WorkflowsPage.jsx";
import { CalendarPage } from "./pages/CalendarPage.jsx";
import { SettingsPage } from "./pages/SettingsPage.jsx";
import { SalesTeamPage } from "./pages/SalesTeamPage.jsx";
import { ContactsPage } from "./pages/ContactsPage.jsx";
import { Opportunities } from "./pages/Opportunities.jsx";
import { Organizations } from "./pages/Organizations.jsx";
import { ProductCatalog } from "./pages/ProductCatalog.jsx";
import { ReportBuilderPage } from "./pages/ReportBuilderPage.jsx";
import { SalesOrdersPage } from "./pages/SalesOrdersPage.jsx";
import { Orders } from "./pages/Orders.jsx";
import { Quotations } from "./pages/Quotations.jsx";
import { Leads } from "./pages/Leads.jsx";
import { RecycleBinPage } from "./pages/RecycleBinPage.jsx";

// ── Mock Data placeholders ────────────────────────────────────────────────────
// The monolith used to ship demo arrays for the dashboard widgets. They've
// been emptied for production (data flows from the API) but the references
// inside notifications + render-sites still expect them to exist as []s.
const initialLeads = [];
const initialTasks = [];
const initialDispatches = [];
const initialPayments = [];

/**
 * @returns {JSX.Element}
 */
export function AppMain() {
  const { currentUser, logout, canView, canEdit, canExport, changePassword } = useAuth();
  // Drive-by fix (R17): the previous inline AppMain referenced a free
  // `toast` identifier inside the CalendarPage workflow callback,
  // which would throw a ReferenceError the moment a workflow fired
  // from the calendar. Wiring useToast() here closes that gap.
  const toast = useToast();

  // Entity state — owned by React Query via `useEntityQuery`. Every
  // mutation is optimistic; the cache updates immediately and the backend
  // POST/PUT/DELETE runs in the background, with id reconciliation on
  // success and rollback on error. Polling for each entity is 15s, paused
  // automatically while any mutation for that entity is in flight.
  //
  // Consumer components receive explicit `createX`/`updateX`/`removeX`
  // props instead of the legacy `setX` setter — see Leads, Tasks,
  // DispatchTracking, Quotations, DuplicateMergeModal, AIAgents,
  // IndiaMart, MetaLeadsPage.
  //
  // Bulk operations iterate and fire N mutations — cache updates and
  // POSTs run in parallel; each id is reconciled on its own POST's
  // `onSuccess`.
  const {
    items: leads,
    create: createLead,
    update: updateLead,
    remove: removeLead,
    error: leadsError,
  } = useEntityQuery({
    queryKey: ['leads'],
    apiList: apiGetLeads,
    apiCreate: apiCreateLead,
    apiUpdate: apiUpdateLead,
    apiDelete: apiDeleteLead,
    initialData: () => lsGet("trilok_leads", initialLeads),
    label: 'leads',
  });
  // Persist to localStorage only when the last GET succeeded.
  // If a transient network failure left `leads` at the seeded value (or
  // worse, at `[]`), we don't want to overwrite a previously-good cache.
  useEffect(() => {
    if (!leadsError) lsSet("trilok_leads", leads);
  }, [leads, leadsError]);

  // Auto-promote PO+ lead companies into Organizations (localStorage-only).
  // Once a lead reaches "Purchase Order" or later it's a real customer, so its
  // company lands in Organizations — nothing before that stage. Deduped by
  // company (case-insensitive); only writes when there's something new. Gated
  // on a good fetch so a transient-empty `leads` never adds bogus orgs.
  useEffect(() => {
    if (leadsError) return;
    const orgs = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS);
    const known = new Set(orgs.map(o => (o.company || "").trim().toLowerCase()));
    const additions = [];
    for (const l of leads) {
      if (!isAtOrAfterOrgStage(l.stage)) continue;
      const c = (l.company || "").trim().toLowerCase();
      if (!c || known.has(c)) continue;
      known.add(c);
      additions.push(orgFromLead(l));
    }
    if (additions.length) lsSet(LS_KEYS.organizations, [...orgs, ...additions]);
  }, [leads, leadsError]);

  const {
    items: tasks,
    create: createTask,
    update: updateTask,
    remove: removeTask,
  } = useEntityQuery({
    queryKey: ['tasks'],
    apiList: apiGetTasks,
    apiCreate: apiCreateTask,
    apiUpdate: apiUpdateTask,
    apiDelete: apiDeleteTask,
    initialData: () => initialTasks,
    label: 'tasks',
  });

  // Persist the IndiaMart-import dedup set to localStorage so re-runs of
  // "Fetch new leads" don't re-offer the same UNIQUE_QUERY_IDs after a
  // page reload. We round-trip through an array because Set doesn't
  // JSON.serialize cleanly.
  const [importedIndiamartIds, setImportedIndiamartIds] = useState(
    () => new Set(lsGet("trilok_imported_indiamart_ids", [])),
  );
  useEffect(() => {
    lsSet("trilok_imported_indiamart_ids", [...importedIndiamartIds]);
  }, [importedIndiamartIds]);

  const {
    items: dispatches,
    create: createDispatch,
    update: updateDispatch,
    remove: removeDispatch,
  } = useEntityQuery({
    queryKey: ['dispatches'],
    apiList: apiGetDispatches,
    apiCreate: apiCreateDispatch,
    apiUpdate: apiUpdateDispatch,
    apiDelete: apiDeleteDispatch,
    initialData: () => initialDispatches,
    label: 'dispatches',
  });

  const {
    items: quotations,
    create: createQuotation,
    update: updateQuotation,
    remove: removeQuotation,
    error: quotationsError,
  } = useEntityQuery({
    queryKey: ['quotations'],
    apiList: apiGetQuotations,
    apiCreate: apiCreateQuotation,
    apiUpdate: apiUpdateQuotation,
    apiDelete: apiDeleteQuotation,
    initialData: () => lsGet(LS_KEYS.quotations, SEED_QUOTATIONS),
    label: 'quotations',
  });
  useEffect(() => {
    if (!quotationsError) lsSet(LS_KEYS.quotations, quotations);
  }, [quotations, quotationsError]);

  // Opportunities — backend-backed (lead→opportunity sync). The page used to
  // own localStorage state; it now reads from this query and mutates via the
  // props below. Guarded lsSet keeps cold-start renders warm without wiping
  // the cache on a transient fetch error (same pattern as quotations).
  const {
    items: opportunities,
    create: createOpportunity,
    update: updateOpportunity,
    remove: removeOpportunity,
    refetch: refetchOpportunities,
    error: opportunitiesError,
  } = useEntityQuery({
    queryKey: ['opportunities'],
    apiList: apiGetOpportunities,
    apiCreate: apiCreateOpportunity,
    apiUpdate: apiUpdateOpportunity,
    apiDelete: apiDeleteOpportunity,
    initialData: () => lsGet(LS_KEYS.opportunities, SEED_OPPORTUNITIES),
    label: 'opportunities',
  });
  useEffect(() => {
    if (!opportunitiesError) lsSet(LS_KEYS.opportunities, opportunities);
  }, [opportunities, opportunitiesError]);

  const {
    items: payments,
    create: createPayment,
    update: updatePayment,
    remove: removePayment,
  } = useEntityQuery({
    queryKey: ['payments'],
    apiList: apiGetPayments,
    apiCreate: apiCreatePayment,
    apiUpdate: apiUpdatePayment,
    apiDelete: apiDeletePayment,
    initialData: () => initialPayments,
    label: 'payments',
  });

  const [calendarEvents, setCalendarEvents] = useState(() => lsGet(LS_KEYS.calendarEvents, []));
  useEffect(() => { lsSet(LS_KEYS.calendarEvents, calendarEvents); }, [calendarEvents]);
  const [showPwModal, setShowPwModal] = useState(false);
  const [pwForm, setPwForm] = useState({ oldPw: "", newPw: "", confirmPw: "" });
  const [pwChangeMsg, setPwChangeMsg] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const pwModalRef = useFocusTrap(showPwModal);

  // ── API SYNC ───────────────────────────────────────────────────────────────
  // While the user is authenticated we treat the backend as the source of
  // truth. The effect below:
  //   1. Pulls canonical data on mount.
  //   2. Re-polls every SYNC_POLL_INTERVAL_MS to pick up changes made on
  //      other devices/sessions — close to real-time without WebSockets.
  //   3. Forces an immediate re-fetch when the tab regains focus, so coming
  //      back to the CRM after a break never shows stale numbers.
  // Failures are swallowed (logged only) so transient API hiccups don't
  // wipe local state or interrupt the UX.
  const SYNC_POLL_INTERVAL_MS = 15000;
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    let timer = null;

    const runSync = async ({ showSpinner = false } = {}) => {
      if (cancelled) return;
      if (showSpinner) setIsSyncing(true);
      try {
        const results = await Promise.allSettled([
          apiGetProducts(),
          apiGetSalesTeam(),
        ]);
        if (cancelled) return;
        const [productsRes, salesTeamRes] = results;

        if (productsRes.status === "fulfilled" && productsRes.value.ok) {
          const next = productsRes.value.data || [];
          lsSet(LS_KEYS.products, next);
          // Update the in-memory runtime binding too — every page that
          // renders `productList={PRODUCT_LIST}` reads the live ESM
          // binding, so the setter is what makes other tabs' edits
          // appear without a page reload.
          setProductList(next.map(p => Array.isArray(p) ? { name: p[0], category: p[1], unit: p[2], id: p[3] } : p));
        }
        if (salesTeamRes.status === "fulfilled" && salesTeamRes.value.ok) {
          const next = salesTeamRes.value.data || [];
          lsSet(LS_KEYS.salesTeam, next);
          setSalesTeam(next);
        }

        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        console.warn("[sync] poll failed", err);
      } finally {
        if (!cancelled && showSpinner) setIsSyncing(false);
      }
    };

    runSync({ showSpinner: true });
    timer = setInterval(() => runSync({ showSpinner: false }), SYNC_POLL_INTERVAL_MS);

    const onVisible = () => {
      if (document.visibilityState === "visible") runSync({ showSpinner: false });
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.username]);

  // Sales users see only their assigned leads; admin sees all
  const visibleLeads = useMemo(
    () => currentUser.role === "admin" ? leads : leads.filter(l => l.assignedTo === currentUser.salesId),
    [currentUser.role, currentUser.salesId, leads],
  );

  const navItems = useMemo(() => [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { id: "leads", icon: TrendingUp, label: "Leads & Deals" },
    { id: "opportunities", icon: Target, label: "Opportunities" },
    { id: "organizations", icon: Building, label: "Organizations" },
    { id: "contacts", icon: UserCheck, label: "Contacts" },
    { id: "tasks", icon: CheckSquare, label: "Follow-up Tasks" },
    { id: "calendar", icon: Calendar, label: "Calendar" },
    { id: "products", icon: Package, label: "Product Catalog" },
    { id: "quotations", icon: FileText, label: "Quotations" },
    { id: "salesorders", icon: ClipboardList, label: "Sales Orders" },
    { id: "payments", icon: CreditCard, label: "Payments" },
    { id: "orders", icon: Layers, label: "Orders" },
    { id: "dispatch", icon: Truck, label: "Dispatch & Supply" },
    { id: "reports", icon: BarChart2, label: "Reports" },
    { id: "salesteam", icon: Users, label: "Sales Team" },
    { id: "activity", icon: History, label: "Activity Log" },
    { id: "workflows", icon: Zap, label: "Workflows" },
    { id: "reportbuilder", icon: BarChart2, label: "Report Builder" },
    { id: "webforms", icon: Code, label: "Web Forms" },
    { id: "recyclebin", icon: Trash, label: "Recycle Bin" },
    ...(currentUser.role === "admin" ? [{ id: "settings", icon: Settings, label: "Settings" }] : []),
  ], [currentUser.role]);

  const visibleNav = useMemo(() => navItems.filter(item => canView(item.id)), [navItems, canView]);
  const firstVisiblePage = visibleNav.length > 0 ? visibleNav[0].id : "dashboard";

  // Hash-based routing — enables browser back/forward and bookmarkable URLs
  const getPageFromHash = useCallback(() => {
    const hash = window.location.hash.slice(1);
    return hash && visibleNav.some(n => n.id === hash) ? hash : null;
  }, [visibleNav]);
  const [page, setPage] = useState(() => getPageFromHash() || firstVisiblePage);
  useEffect(() => { window.location.hash = page; }, [page]);
  useEffect(() => {
    const handler = () => { const p = getPageFromHash(); if (p && p !== page) setPage(p); };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, [getPageFromHash, page]);

  // Redirect to first visible page if current page is no longer accessible
  useEffect(() => {
    if (!canView(page) && visibleNav.length > 0) setPage(visibleNav[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, currentUser]);

  const overdueCount = tasks.filter(t => !t.done && new Date(t.dueDate) < new Date()).length;

  // Global Search
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTrapRef = useFocusTrap(searchOpen);
  const [globalSearch, setGlobalSearch] = useState("");
  const searchRef = useRef(null);
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); setSearchOpen(true); setTimeout(() => searchRef.current?.focus(), 50); }
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const searchResults = useMemo(() => {
    if (!globalSearch || globalSearch.length < 2) return [];
    const q = globalSearch.toLowerCase();
    const results = [];
    visibleLeads.filter(l => l.company.toLowerCase().includes(q) || l.contact?.toLowerCase().includes(q) || l.product?.toLowerCase().includes(q)).slice(0, 5).forEach(l => results.push({ type: "Lead", label: l.company, sub: `${l.stage} · ${l.contact}`, page: "leads", id: l.id }));
    quotations.filter(qn => qn.company.toLowerCase().includes(q) || qn.items?.some(it => it.product?.toLowerCase().includes(q))).slice(0, 3).forEach(qn => results.push({ type: "Quotation", label: qn.company, sub: `${(qn.items?.[0]?.product || "—")} · ${qn.status}`, page: "quotations", id: qn.id }));
    payments.filter(p => p.company.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)).slice(0, 3).forEach(p => results.push({ type: "Payment", label: p.company, sub: `${p.id} · ${p.status}`, page: "payments", id: p.id }));
    const orderStages = ["Order Confirmed", "Production", "Delivery", "Payment Collected"];
    visibleLeads.filter(l => orderStages.includes(l.stage) && (l.company.toLowerCase().includes(q) || l.contact?.toLowerCase().includes(q))).slice(0, 3).forEach(l => results.push({ type: "Order", label: l.company, sub: `${l.stage} · ${l.contact}`, page: "orders", id: l.id }));
    return results;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalSearch, visibleLeads, quotations, payments]);

  // Notification Center
  const [notifOpen, setNotifOpen] = useState(false);
  const [dismissedNotifs, setDismissedNotifs] = useState(() => lsGet("trilok_dismissed_notifs", []));
  const notifications = useMemo(() => {
    const notifs = [];
    const today = new Date();
    tasks.filter(t => !t.done && new Date(t.dueDate) < today).forEach(t => notifs.push({ id: `task-${t.id}`, type: "overdue", icon: "⏰", title: "Overdue Follow-up", detail: `${t.company} — ${t.task}`, time: t.dueDate, color: T.hot }));
    payments.filter(p => p.status === "Pending" && p.dueDate).forEach(p => { const due = new Date(p.dueDate); const daysLeft = Math.ceil((due - today) / 86400000); if (daysLeft <= 7 && daysLeft >= 0) notifs.push({ id: `pay-${p.id}`, type: "payment", icon: "💰", title: "Payment Due Soon", detail: `${p.company} — ${fmtINR(p.amount)} in ${daysLeft} days`, time: p.dueDate, color: T.warm }); });
    return notifs.filter(n => !dismissedNotifs.includes(n.id));
  }, [tasks, payments, dismissedNotifs]);
  const dismissNotif = useCallback((id) => { const updated = [...dismissedNotifs, id]; setDismissedNotifs(updated); lsSet("trilok_dismissed_notifs", updated); }, [dismissedNotifs]);

  // Mobile sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const h = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  const isMobile = windowWidth < MOBILE_BREAKPOINT;
  const isTablet = windowWidth >= MOBILE_BREAKPOINT && windowWidth < 1024;

  return (
    <div style={{ display: "flex", height: "100vh", background: T.bg, fontFamily: "'Outfit', sans-serif", color: T.text, overflow: "hidden" }}>
      <FontLoader />

      {/* Skip to content — keyboard accessibility */}
      <a href="#main-content" style={{ position: "absolute", left: "-9999px", top: "auto", width: "1px", height: "1px", overflow: "hidden", zIndex: 9999 }} onFocus={e => { e.currentTarget.style.position = "fixed"; e.currentTarget.style.left = "16px"; e.currentTarget.style.top = "16px"; e.currentTarget.style.width = "auto"; e.currentTarget.style.height = "auto"; e.currentTarget.style.padding = "12px 24px"; e.currentTarget.style.background = T.accent; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderRadius = "8px"; e.currentTarget.style.fontSize = "14px"; e.currentTarget.style.fontWeight = "700"; e.currentTarget.style.textDecoration = "none"; }} onBlur={e => { e.currentTarget.style.position = "absolute"; e.currentTarget.style.left = "-9999px"; e.currentTarget.style.width = "1px"; e.currentTarget.style.height = "1px"; }}>Skip to main content</a>

      {/* Mobile overlay */}
      {isMobile && sidebarOpen && <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, background: "#00000066", zIndex: 998 }} />}

      {/* Sidebar */}
      <nav role="navigation" aria-label="Main navigation" style={{ width: isTablet ? SIDEBAR_COLLAPSED_WIDTH : 232, background: T.surface, borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column", flexShrink: 0, ...(isMobile ? { position: "fixed", left: sidebarOpen ? 0 : -SIDEBAR_WIDTH, top: 0, bottom: 0, width: 232, zIndex: MODAL_Z_INDEX, transition: "left 0.25s ease" } : {}) }}>
        {/* Logo */}
        <div style={{ padding: "20px 18px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {(() => { const cp = lsGet(LS_KEYS.companyProfile, DEFAULT_COMPANY_PROFILE); const logoSrc = cp.logoData || "/logo.png"; return (
              <img src={logoSrc} alt="Trilok Infratech Logo" style={{ width: 36, height: 36, borderRadius: 8, objectFit: "contain", flexShrink: 0 }} />
            ); })()}
            <div style={{ display: isTablet ? "none" : "block" }}>
              <p style={{ color: T.text, fontWeight: 800, fontSize: 13, margin: 0, letterSpacing: "0.5px" }}>TRILOK INFRATECH</p>
              <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Precast CRM · Surat</p>
            </div>
          </div>
        </div>

        {/* Logged-in User */}
        <div style={{ padding: "10px 16px", borderBottom: `1px solid ${T.border}`, display: isTablet ? "none" : "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {currentUser.salesId
              ? <SpAvatar salesTeam={SALES_TEAM} spId={currentUser.salesId} size={28} />
              : <div style={{ width: 28, height: 28, borderRadius: "50%", background: T.accentDim, border: `2px solid ${T.accent}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Shield size={13} color={T.accent} /></div>
            }
            <div>
              <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: 0 }}>{currentUser.displayName}</p>
              <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>{currentUser.role === "admin" ? "Administrator" : "Sales"}</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            <button onClick={() => { setShowPwModal(true); setPwForm({ oldPw: "", newPw: "", confirmPw: "" }); setPwChangeMsg(""); }} aria-label="Change Password" title="Change Password" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 7px", cursor: "pointer", color: T.muted }}>
              <Key size={13} />
            </button>
            <button onClick={logout} aria-label="Sign Out" title="Sign Out" style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 7px", cursor: "pointer", color: T.hot }}>
              <LogOut size={13} />
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "12px 10px", flex: 1, overflowY: "auto" }}>
          {visibleNav.map(({ id, icon: Icon, label }) => {
            const active = page === id;
            return (
              <button key={id} onClick={() => { setPage(id); if (isMobile) setSidebarOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: isTablet ? "9px 0" : "9px 11px", justifyContent: isTablet ? "center" : "flex-start", borderRadius: 8, border: "none", cursor: "pointer", marginBottom: 2, background: active ? T.accentDim : "transparent", color: active ? T.accent : T.muted, fontWeight: active ? 700 : 400, fontSize: 13, textAlign: "left", fontFamily: "inherit", transition: "all 0.15s" }} title={isTablet ? label : undefined}>
                <Icon size={16} />
                {!isTablet && label}
                {id === "tasks" && overdueCount > 0 && (
                  <span style={{ marginLeft: "auto", background: T.hot, color: "#fff", fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 6px" }}>{overdueCount}</span>
                )}
                {id === "dispatch" && (
                  <span style={{ marginLeft: "auto", background: T.greenDim, color: T.green, fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: `1px solid ${T.green}30` }}>NEW</span>
                )}
                {id === "agents" && (
                  <span style={{ marginLeft: "auto", background: T.purpleDim, color: T.purple, fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: `1px solid ${T.purple}30` }}>AI</span>
                )}
                {id === "elevenlabs" && (
                  <span style={{ marginLeft: "auto", background: "#7c3aed20", color: "#a855f7", fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: "1px solid #7c3aed40" }}>AI</span>
                )}
                {id === "indiamart" && (
                  <span style={{ marginLeft: "auto", background: "#ff6b0025", color: "#ff6b00", fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: "1px solid #ff6b0040" }}>IM</span>
                )}
                {id === "meta" && (
                  <span style={{ marginLeft: "auto", background: "#1877f220", color: "#1877f2", fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: "1px solid #1877f240" }}>FB</span>
                )}
                {id === "settings" && (
                  <span style={{ marginLeft: "auto", background: T.accentDim, color: T.accent, fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: `1px solid ${T.accent}30` }}>ADM</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Lead Temperature */}
        <div style={{ padding: "14px 16px", borderTop: `1px solid ${T.border}`, display: isTablet ? "none" : "block" }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, margin: "0 0 10px" }}>Lead Health</p>
          <div style={{ display: "flex", gap: 6 }}>
            {[{ type: "hot", n: visibleLeads.filter(l => l.type === "hot").length }, { type: "warm", n: visibleLeads.filter(l => l.type === "warm").length }, { type: "cold", n: visibleLeads.filter(l => l.type === "cold").length }].map(({ type, n }) => {
              const cfg = leadTypeConfig[type];
              return (
                <div key={type} style={{ flex: 1, background: cfg.bg, borderRadius: 7, padding: "8px 4px", textAlign: "center" }}>
                  <p style={{ color: cfg.color, fontWeight: 800, fontSize: 18, margin: 0, fontFamily: "Space Mono, monospace" }}>{n}</p>
                  <p style={{ color: cfg.color, fontSize: 9, margin: 0, opacity: 0.8, fontWeight: 600 }}>{cfg.label.toUpperCase()}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Company Info */}
        <div style={{ padding: "12px 16px", borderTop: `1px solid ${T.border}`, display: isTablet ? "none" : "block" }}>
          <p style={{ color: T.muted, fontSize: 10, margin: "0 0 6px" }}>📞 +91 97265 81000</p>
          <p style={{ color: T.muted, fontSize: 10, margin: "0 0 6px" }}>📧 sales@trilokinfratech.com</p>
          <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>🌐 www.trilokinfratech.com</p>
        </div>
      </nav>

      {/* Main Content */}
      <div id="main-content" role="main" style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
        {/* Top Bar: hamburger + search + notifications */}
        <header role="banner" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderBottom: `1px solid ${T.border}`, background: T.surface, flexShrink: 0 }}>
          {isMobile && <button onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Open navigation menu" style={{ background: "none", border: "none", cursor: "pointer", color: T.text, padding: 4 }}><BarChart2 size={20} /></button>}
          <div onClick={() => { setSearchOpen(true); setTimeout(() => searchRef.current?.focus(), 50); }} style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", maxWidth: 480 }}>
            <Search size={14} color={T.muted} />
            <span style={{ color: T.muted, fontSize: 13 }}>Search leads, orders, payments...</span>
            <span style={{ marginLeft: "auto", color: T.muted, fontSize: 10, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 4, padding: "2px 6px" }}>Ctrl+K</span>
          </div>
          <div style={{ position: "relative" }}>
            <button aria-label="Notifications" onClick={() => setNotifOpen(!notifOpen)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, padding: 6, position: "relative" }}>
              <Bell size={18} />
              {notifications.length > 0 && <span style={{ position: "absolute", top: 2, right: 2, background: T.hot, color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 9, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{notifications.length}</span>}
            </button>
            {notifOpen && (
              <div style={{ position: "absolute", top: "100%", right: 0, width: 360, background: T.card, border: `1px solid ${T.border}`, borderRadius: 10, boxShadow: "0 8px 30px #00000040", zIndex: MODAL_Z_INDEX, maxHeight: 400, overflow: "auto" }}>
                <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: T.text, fontWeight: 700, fontSize: 14 }}>Notifications</span>
                  <span style={{ color: T.muted, fontSize: 11 }}>{notifications.length} unread</span>
                </div>
                {notifications.length === 0 && <div style={{ padding: 24, textAlign: "center", color: T.muted, fontSize: 13 }}>All caught up!</div>}
                {notifications.map(n => (
                  <div key={n.id} style={{ padding: "10px 16px", borderBottom: `1px solid ${T.border}08`, display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{n.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ color: n.color, fontSize: 11, fontWeight: 700, margin: 0 }}>{n.title}</p>
                      <p style={{ color: T.text, fontSize: 12, margin: "2px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.detail}</p>
                      <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>{n.time}</p>
                    </div>
                    <button aria-label="Dismiss notification" onClick={() => dismissNotif(n.id)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 14, padding: 2, flexShrink: 0 }}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Global Search Overlay */}
        {searchOpen && (
          <div ref={searchTrapRef} role="dialog" aria-modal="true" aria-label="Global search" onClick={() => setSearchOpen(false)} style={{ position: "fixed", inset: 0, background: "#00000066", zIndex: MODAL_Z_INDEX + 8, display: "flex", justifyContent: "center", paddingTop: 80 }}>
            <div onClick={e => e.stopPropagation()} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, width: 560, maxHeight: 480, boxShadow: "0 12px 40px #00000060", overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 18px", borderBottom: `1px solid ${T.border}` }}>
                <Search size={16} color={T.muted} />
                <input ref={searchRef} value={globalSearch} onChange={e => setGlobalSearch(e.target.value)} placeholder="Search leads, orders, payments, quotations..." autoFocus style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 15, fontFamily: "inherit" }} />
                <span onClick={() => setSearchOpen(false)} style={{ color: T.muted, fontSize: 11, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 4, padding: "2px 8px", cursor: "pointer" }}>ESC</span>
              </div>
              <div style={{ maxHeight: 380, overflow: "auto" }}>
                {searchResults.length === 0 && globalSearch.length >= 2 && <div style={{ padding: 24, textAlign: "center", color: T.muted, fontSize: 13 }}>No results found</div>}
                {globalSearch.length < 2 && <div style={{ padding: 24, textAlign: "center", color: T.muted, fontSize: 13 }}>Type at least 2 characters to search...</div>}
                {searchResults.map((r, i) => (
                  <div key={i} onClick={() => { setPage(r.page); setSearchOpen(false); setGlobalSearch(""); }} style={{ padding: "10px 18px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, borderBottom: `1px solid ${T.border}08` }} onMouseEnter={e => e.currentTarget.style.background = T.surface} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <span style={{ background: `${T.accent}20`, color: T.accent, padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 700, minWidth: 65, textAlign: "center" }}>{r.type}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{r.label}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: "1px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div style={{ flex: 1, overflow: "auto" }}>
        {page === "dashboard" && <Dashboard leads={visibleLeads} tasks={tasks} payments={payments} setPage={setPage} />}
        {page === "leads" && <Leads leads={visibleLeads} createLead={createLead} updateLead={updateLead} removeLead={removeLead} salesTeam={SALES_TEAM} productList={PRODUCT_LIST} refetchOpportunities={refetchOpportunities} />}
        {page === "opportunities" && <Opportunities leads={visibleLeads} salesTeam={SALES_TEAM} opportunities={opportunities} createOpportunity={createOpportunity} updateOpportunity={updateOpportunity} removeOpportunity={removeOpportunity} />}
        {page === "organizations" && <Organizations leads={visibleLeads} quotations={quotations} payments={payments} salesTeam={SALES_TEAM} />}
        {page === "contacts" && <ContactsPage />}
        {page === "tasks" && <Tasks tasks={tasks} createTask={createTask} updateTask={updateTask} removeTask={removeTask} />}
        {page === "calendar" && <CalendarPage calendarEvents={calendarEvents} setCalendarEvents={setCalendarEvents} leads={visibleLeads} salesTeam={SALES_TEAM} onTriggerWorkflow={(name, data) => executeWorkflows(name, data, toast?.showToast)} />}
        {page === "products" && (
          <ProductCatalog
            quotations={quotations}
            leads={visibleLeads}
            productList={PRODUCT_LIST}
            salesTeam={SALES_TEAM}
            onProductListChange={(next) => setProductList(next)}
          />
        )}
        {page === "quotations" && <Quotations quotations={quotations} createQuotation={createQuotation} updateQuotation={updateQuotation} removeQuotation={removeQuotation} leads={visibleLeads} salesTeam={SALES_TEAM} productList={PRODUCT_LIST} />}
        {page === "salesorders" && <SalesOrdersPage leads={visibleLeads} quotations={quotations} salesTeam={SALES_TEAM} productList={PRODUCT_LIST} />}
        {page === "payments" && <Payments payments={payments} createPayment={createPayment} updatePayment={updatePayment} removePayment={removePayment} />}
        {page === "orders" && <Orders leads={visibleLeads} payments={payments} salesOrders={lsGet(LS_KEYS.salesOrders, [])} />}
        {page === "dispatch" && <DispatchTracking leads={visibleLeads} dispatches={dispatches} createDispatch={createDispatch} removeDispatch={removeDispatch} />}
        {page === "reports" && <Reports leads={visibleLeads} payments={payments} />}
        {page === "salesteam" && <SalesTeamPage leads={leads} salesTeam={SALES_TEAM} />}
        {page === "activity" && <ActivityLog salesTeam={SALES_TEAM} />}
        {page === "workflows" && <WorkflowsPage />}
        {page === "reportbuilder" && <ReportBuilderPage leads={visibleLeads} payments={payments} />}
        {page === "webforms" && <WebformsPage salesTeam={SALES_TEAM} />}
        {page === "recyclebin" && <RecycleBinPage onRestore={async (item) => {
          // For React-Query-backed entities (Leads, Quotations) push through
          // the mutation so the backend gets the restored row and the next
          // 15s poll doesn't wipe it. For localStorage-only entities
          // (Contacts, Organizations) append to the persisted array.
          try {
            if (item.module === "Leads" && item.data) {
              await createLead(item.data);
            } else if (item.module === "Quotations" && item.data) {
              await createQuotation(item.data);
            } else if (item.module === "Contacts" && item.data) {
              const c = lsGet(LS_KEYS.contacts, []);
              lsSet(LS_KEYS.contacts, [...c, item.data]);
            } else if (item.module === "Organizations" && item.data) {
              const o = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS);
              lsSet(LS_KEYS.organizations, [...o, item.data]);
            }
            toast?.showToast(`Restored ${item.module.toLowerCase().replace(/s$/, "")}`, "success");
          } catch (err) {
            toast?.showToast(err?.message || "Failed to restore item", "error");
          }
        }} />}
        {page === "settings" && (
          <SettingsPage
            onTeamChange={(next) => setSalesTeam(next)}
            aiProps={{
              leads: visibleLeads,
              createLead,
              payments,
              importedIndiamartIds,
              setImportedIndiamartIds,
              salesTeam: SALES_TEAM,
            }}
          />
        )}
        </div>

        {/* Mobile Bottom Navigation */}
        {isMobile && !sidebarOpen && (
          <nav aria-label="Mobile navigation" style={{ display: "flex", justifyContent: "space-around", alignItems: "center", padding: "8px 0 12px", borderTop: `1px solid ${T.border}`, background: T.surface, flexShrink: 0 }}>
            {[
              { id: "dashboard", icon: LayoutDashboard, label: "Home" },
              { id: "leads", icon: TrendingUp, label: "Leads" },
              { id: "tasks", icon: CheckSquare, label: "Tasks" },
              { id: "quotations", icon: FileText, label: "Quotes" },
            ].filter(n => canView(n.id)).map(({ id, icon: Icon, label }) => (
              <button key={id} onClick={() => setPage(id)} aria-label={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, background: "none", border: "none", cursor: "pointer", color: page === id ? T.accent : T.muted, padding: "4px 12px", fontFamily: "inherit" }}>
                <Icon size={20} />
                <span style={{ fontSize: 10, fontWeight: page === id ? 700 : 400 }}>{label}</span>
              </button>
            ))}
            <button onClick={() => setSidebarOpen(true)} aria-label="More pages" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, background: "none", border: "none", cursor: "pointer", color: T.muted, padding: "4px 12px", fontFamily: "inherit" }}>
              <List size={20} />
              <span style={{ fontSize: 10, fontWeight: 400 }}>More</span>
            </button>
          </nav>
        )}
      </div>

      {/* Change Password Modal */}
      {showPwModal && (
        <div ref={pwModalRef} role="dialog" aria-modal="true" aria-label="Change password" onKeyDown={e => { if (e.key === "Escape") setShowPwModal(false); }} style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX }}>
          <Card style={{ width: 400, padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 700, margin: 0 }}>Change Password</h3>
              <button aria-label="Close" onClick={() => setShowPwModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 18 }}>&times;</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Input label="Current Password" type="password" value={pwForm.oldPw} onChange={e => setPwForm(p => ({ ...p, oldPw: e.target.value }))} placeholder="Enter current password" />
              <Input label="New Password" type="password" value={pwForm.newPw} onChange={e => setPwForm(p => ({ ...p, newPw: e.target.value }))} placeholder="Min 12 chars · mixed case · number · symbol" />
              <p style={{ color: T.muted, fontSize: 11, margin: "-6px 0 0" }}>{PASSWORD_RULE_TEXT}</p>
              <Input label="Confirm New Password" type="password" value={pwForm.confirmPw} onChange={e => setPwForm(p => ({ ...p, confirmPw: e.target.value }))} placeholder="Re-enter new password" />
              {pwChangeMsg && <p style={{ color: pwChangeMsg.includes("success") ? T.green : T.hot, fontSize: 12, margin: 0, fontWeight: 600 }}>{pwChangeMsg}</p>}
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
                <Btn variant="ghost" onClick={() => setShowPwModal(false)}>Cancel</Btn>
                <Btn onClick={async () => {
                  if (!pwForm.oldPw || !pwForm.newPw || !pwForm.confirmPw) { setPwChangeMsg("All fields are required"); return; }
                  if (pwForm.newPw !== pwForm.confirmPw) { setPwChangeMsg("New passwords do not match"); return; }
                  const pwError = validatePassword(pwForm.newPw);
                  if (pwError) { setPwChangeMsg(pwError); return; }
                  // changePassword is async now — it calls apiChangePassword
                  // on the backend before mirroring the new hash locally.
                  const result = await changePassword(pwForm.oldPw, pwForm.newPw);
                  if (result.error) { setPwChangeMsg(result.error); return; }
                  setPwChangeMsg("Password changed successfully!");
                  setTimeout(() => { setShowPwModal(false); setPwChangeMsg(""); }, PW_SUCCESS_CLOSE_MS);
                }}><Key size={13} /> Update Password</Btn>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
