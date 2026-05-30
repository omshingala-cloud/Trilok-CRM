import { useState, useEffect, useMemo, useRef, createContext, useContext, Fragment, memo, useCallback } from "react";
import {
  LayoutDashboard, Users, TrendingUp, FileText, CreditCard,
  CheckSquare, BarChart2, Plus, Search, X, Flame, Droplets,
  Thermometer, IndianRupee, Package, Truck, Edit3, Trash2,
  Bell, ArrowUpRight, ArrowDownRight, CheckCircle, Bot,
  Zap, Settings, Key, Play, ChevronDown, ChevronRight,
  Globe, Link, RefreshCw, AlertCircle, Layers, Ruler,
  Building, MapPin, Phone, Mail, MailX, ExternalLink, Copy,
  ToggleLeft, ToggleRight, Database, MessageSquare, Shield,
  Inbox, Clock, Download, Upload, Wifi, WifiOff,
  CheckCheck, UserPlus, Filter, Tag, Activity,
  PhoneCall, PhoneOff, PhoneIncoming, Volume2, Mic,
  Facebook, FileSpreadsheet,
  UserCheck, Globe2, Headphones, Radio,
  BarChart as BarChartIcon,
  Table, FileUp, Star, Award, ShoppingBag,
  Lock, LogOut, Eye, EyeOff, History, UserCog, Palette, Sun, Moon, Image,
  ClipboardList, Target, Printer, Calendar, CalendarDays, ChevronLeft,
  Repeat, Send, FileCheck, MailOpen, Trash, RotateCcw,
  MessageCircle, Paperclip, Hash, Save, Code, FileDown, Crown,
  Bookmark, List, ChevronUp
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
const MapPinIcon = MapPin;

// ── Imports from modular src/ ────────────────────────────────────────────────
import { ErrorBoundary } from "./src/components/shared/ErrorBoundary.jsx";
import { lsGet, lsSet } from "./src/utils/storage.js";
import { fmtINR, fmtFull } from "./src/utils/format.js";
import { parseCSVLine, downloadCSV, exportCSV } from "./src/utils/csv.js";
import { encryptSecret, decryptSecret, maskSecret, sanitizeHTML } from "./src/utils/security.js";
import { hashPasswordSync, hashPassword, DEMO_ACCOUNTS, DEFAULT_USERS } from "./src/utils/auth.js";
import {
  apiLogin, apiChangePassword, clearToken, API_BASE,
  apiGetLeads, apiGetProducts, apiGetTasks, apiGetQuotations,
  apiGetPayments, apiGetDispatches, apiGetSalesTeam, getToken,
  apiCreateLead, apiUpdateLead, apiDeleteLead,
  apiCreateTask, apiUpdateTask, apiDeleteTask,
  apiCreateQuotation, apiUpdateQuotation, apiDeleteQuotation,
  apiCreatePayment, apiUpdatePayment, apiDeletePayment,
  apiCreateDispatch, apiUpdateDispatch, apiDeleteDispatch,
} from "./src/utils/api.js";
import { useEntityQuery } from "./src/hooks/useEntityQuery.js";
import { printDocument, generateQuotationHTML } from "./src/utils/print.js";
import { useFocusTrap } from "./src/utils/useFocusTrap.js";
import { T, S, FontLoader, _savedTheme } from "./src/theme.js";
import { TRILOK_LOGO } from "./src/assets/logo.js";
import {
  PAGINATION_DEFAULT, SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_WIDTH, MOBILE_BREAKPOINT,
  TOAST_DURATION_MS, DEBOUNCE_DELAY_MS, SESSION_TIMEOUT_MS, AUTO_SAVE_INTERVAL_MS,
  MAX_RECENT_ACTIVITIES, SYNC_INTERVAL_DEFAULT, PRINT_DELAY_MS, SEARCH_DEBOUNCE_MS,
  FEEDBACK_MSG_DURATION_MS, API_SIMULATE_DELAY_MS, PW_SUCCESS_CLOSE_MS,
  MODAL_Z_INDEX, TOAST_Z_INDEX, DROPDOWN_Z_INDEX, MAX_MODAL_WIDTH, MAX_MODAL_WIDTH_WIDE,
  MAX_LOGIN_ATTEMPTS, LOCKOUT_DURATION_MS, BULK_DELETE_CHUNK, MAX_UPLOAD_SIZE_KB,
  ALLOWED_UPLOAD_TYPES, KNOWN_CLIENTS, ALL_PAGES, DEFAULT_PERMISSIONS,
  DEFAULT_COMPANY_PROFILE, DEFAULT_NOTIFICATION_PREFS, DEFAULT_LEAD_STAGES,
  LS_KEYS, DEFAULT_TERMS, stageColors,
  // Phase 4 R4 — moved out of the monolith so extracted pages can import them.
  SEED_ACTIVITY_LOG, SEED_WEBFORMS, revenueData,
  // Phase 4 R10 — promoted alongside the ContactsPage extraction; the
  // monolith's Organizations page (still inline) reads SEED_ORGANIZATIONS too.
  SEED_CONTACTS, SEED_ORGANIZATIONS,
  // Phase 4 R11 — moved out so Opportunities + the inline Leads page
  // both read the same stage catalogue and seed array.
  SEED_OPPORTUNITIES, OPP_STAGES, OPP_STAGE_MAP,
  // Phase 4 R12 — empty seed used by the extracted ReportBuilderPage.
  SEED_CUSTOM_REPORTS,
  // Phase 4 R5 — sales-team seed data promoted into constants so the
  // extracted UserManagement page can read the same default values.
  DEFAULT_SALES_TEAM, SEED_SALES_TARGETS,
  // Phase 4 R6 — workflow engine seed data promoted so the extracted
  // WorkflowsPage can render the same defaults; `executeWorkflows`
  // (still in this file) reads the same constants.
  WORKFLOW_TRIGGERS, DEFAULT_WORKFLOWS,
  // Phase 4 R7 — settings-tab constants promoted alongside the
  // EmailSettingsTab / RecurringInvoicesTab / ModuleNumberingSettings
  // extractions. USER_ROLES_HIERARCHY and DEFAULT_PERMISSIONS_V2 are
  // promoted too even though no extracted page uses them yet — they
  // belonged with the rest of the role/permission catalogue.
  DEFAULT_SMTP_CONFIG, DEFAULT_EMAIL_TEMPLATES,
  DEFAULT_MODULE_NUMBERING, SEED_RECURRING_INVOICES,
  USER_ROLES_HIERARCHY, DEFAULT_PERMISSIONS_V2,
  // Phase 4 R14 — Quotations seed promoted alongside the Quotations
  // extraction. AppMain's `useEntityQuery` reads it as the fallback when
  // the backend hasn't returned yet.
  SEED_QUOTATIONS,
} from "./src/constants.js";
// Phase 4a — shared UI primitives extracted from this file.
import { Card, Btn, Input, Select, Badge, StageDot, leadTypeConfig } from "./src/components/ui/primitives.jsx";
// Phase 4a.3 — React contexts extracted; provider for AuthContext is
// still wired inline by AppMain. ToastProvider is fully self-contained.
import { AuthContext, useAuth } from "./src/contexts/AuthContext.js";
import { ToastProvider, useToast } from "./src/contexts/ToastContext.jsx";
// Phase 4b — page components extracted from this file.
import { Tasks } from "./src/pages/Tasks.jsx";
import { Dashboard } from "./src/pages/Dashboard.jsx";
import { DispatchTracking } from "./src/pages/DispatchTracking.jsx";
// Phase 4 R2 — shared cross-page widgets extracted from this file.
import { RecordNav, MapButton, SavedViewsBar, BulkBar, TagsWidget, FollowButton } from "./src/components/shared/widgets.jsx";
// Phase 4 R3 — file-upload validation helpers extracted from this file.
import { validateFile, ALLOWED_IMAGE_TYPES, ALLOWED_DOC_TYPES, ALLOWED_CSV_TYPES, MAX_FILE_SIZE, MAX_LOGO_SIZE } from "./src/utils/file-validation.js";
import { CommentsPanel } from "./src/components/shared/CommentsPanel.jsx";
import { CSVImportModal } from "./src/components/shared/CSVImportModal.jsx";
import { RecycleBinPage } from "./src/pages/RecycleBinPage.jsx";
// Phase 4 R4 — page components extracted from this file.
// Payments / Reports / ActivityLog / WebformsPage used to live inline in this
// monolith; they now live under ./src/pages/ as prop-driven exports.
// ActivityLog and WebformsPage take a `salesTeam` prop in place of reading the
// module-scope SALES_TEAM `let` directly — keeps the component testable in
// isolation and severs an implicit global dependency.
import { Payments } from "./src/pages/Payments.jsx";
import { Reports } from "./src/pages/Reports.jsx";
import { ActivityLog } from "./src/pages/ActivityLog.jsx";
import { WebformsPage } from "./src/pages/WebformsPage.jsx";
// Phase 4 R5 — SpAvatar and getSalesperson extracted. Both now take the
// sales team explicitly (as a prop / first argument) instead of reading
// the monolith's SALES_TEAM `let`. That removes the last implicit global
// from the rendering path of every page that displays a salesperson chip.
import { SpAvatar } from "./src/components/shared/SpAvatar.jsx";
import { getSalesperson } from "./src/utils/sales-team.js";
// Phase 4 R5 — UserManagement extracted. The mutable SALES_TEAM `let`
// stays in this file (other monolith code still reads it), so we hand
// UserManagement an `onTeamChange` callback that AppMain uses to keep
// the global in sync after admin edits.
import { UserManagement } from "./src/pages/UserManagement.jsx";
// Phase 4 R6 — WorkflowsPage and CalendarPage extracted. Calendar takes
// `salesTeam` (replacing the old `getSalesTeam()` lookup) and an
// `onTriggerWorkflow` callback that AppMain wires to the in-file
// `executeWorkflows` runtime.
import { WorkflowsPage } from "./src/pages/WorkflowsPage.jsx";
import { CalendarPage } from "./src/pages/CalendarPage.jsx";
// Phase 4 R7 — Settings sub-tabs + DuplicateMergeModal extracted. All are
// self-contained (no new props beyond the existing inline call signatures).
// `EmailSettingsTab` shares `resolveTemplate` + `simulateSendEmail` with the
// in-file `executeWorkflows` runtime through src/utils/email-engine.js.
import { EmailSettingsTab } from "./src/pages/EmailSettingsTab.jsx";
import { LoginHistoryTab } from "./src/pages/LoginHistoryTab.jsx";
import { RecurringInvoicesTab } from "./src/pages/RecurringInvoicesTab.jsx";
import { ModuleNumberingSettings } from "./src/pages/ModuleNumberingSettings.jsx";
import { DuplicateMergeModal } from "./src/components/shared/DuplicateMergeModal.jsx";
import { resolveTemplate, simulateSendEmail } from "./src/utils/email-engine.js";
// Phase 4 R8 — SettingsPage extracted. Round 9 swapped the legacy
// `renderAITab` callback for direct AI-page imports inside SettingsPage,
// so AppMain now just hands it the `aiProps` bag once.
import { SettingsPage } from "./src/pages/SettingsPage.jsx";
// Phase 4 R9 — AI sub-tabs + their shared bits extracted. SourceBadge is
// still rendered by the Leads page (which lives inline in this file), so
// it stays an import. `assignSalesperson` now takes the team as a
// parameter — same shape as the round-5 `getSalesperson` extraction.
import { SourceBadge } from "./src/components/shared/SourceBadge.jsx";
import { assignSalesperson } from "./src/utils/sales-team.js";
// Phase 4 R10 — three more pages extracted. SalesTeamPage now takes
// `salesTeam` as a prop instead of reading the SALES_TEAM `let` directly.
import { SalesTeamPage } from "./src/pages/SalesTeamPage.jsx";
import { LoginPage } from "./src/pages/LoginPage.jsx";
import { ContactsPage } from "./src/pages/ContactsPage.jsx";
// Phase 4 R11 — Opportunities + Organizations. Both take `salesTeam`
// as a prop instead of reading SALES_TEAM directly.
import { Opportunities } from "./src/pages/Opportunities.jsx";
import { Organizations } from "./src/pages/Organizations.jsx";
// Phase 4 R12 — ProductCatalog takes `productList` + `onProductListChange`
// callback in place of the monolith's `PRODUCT_LIST` `let` mutation.
// ReportBuilderPage is a clean prop-driven extraction.
import { ProductCatalog } from "./src/pages/ProductCatalog.jsx";
import { ReportBuilderPage } from "./src/pages/ReportBuilderPage.jsx";
// Phase 4 R13 — SalesOrdersPage takes `salesTeam` + `productList` as
// props instead of reading the monolith's SALES_TEAM / PRODUCT_LIST
// `let` globals. Orders is a clean prop-driven extraction (leads,
// payments, salesOrders). Both pages use the canonical print-HTML
// generators (generateSOHTML / generatePOHTML) that already live in
// ./src/utils/print.js — the duplicate inline copies were removed.
import { SalesOrdersPage } from "./src/pages/SalesOrdersPage.jsx";
import { Orders } from "./src/pages/Orders.jsx";
// Phase 4 R14 — Quotations extracted. Takes `salesTeam` + `productList`
// as props instead of reading the monolith's SALES_TEAM / PRODUCT_LIST
// `let` globals. Owns the quote-numbering counter and the print-ready
// view modal (the canonical `generateQuotationHTML` lives in print.js).
import { Quotations } from "./src/pages/Quotations.jsx";
// Phase 4 R15 — Leads extracted. Owns the three previously-inline
// memo'd line-item components (SearchableProductDropdown +
// ProductLineItems, plus their three private duplicate-detection
// helpers). Takes `salesTeam` + `productList` as props instead of
// reading the monolith's SALES_TEAM / PRODUCT_LIST `let` globals.
import { Leads } from "./src/pages/Leads.jsx";
// Phase 4 R15 dead-code purge — the inline PRODUCTS catalogue and
// DEFAULT_PRODUCT_LIST were stale duplicates of ./src/data/products-catalog.js
// (~417 LOC removed). The catalog is the canonical source now; the
// extracted Leads page imports PRODUCTS directly, and AppMain's
// PRODUCT_LIST runtime hydrates from this DEFAULT_PRODUCT_LIST below.
import { DEFAULT_PRODUCT_LIST } from "./src/data/products-catalog.js";

// FontLoader, T, S imported from ./src/theme.js
// stageColors now lives in ./src/constants.js (Phase 4a extraction).

// ── Trilok Products Catalog ──────────────────────────────────────────────────

// ── Multi-product lead helpers ───────────────────────────────────────────────
const getLeadProducts = (lead) => {
  if (lead.products && lead.products.length > 0) return lead.products;
  if (lead.product) return [{ product: lead.product, qty: lead.qty || 0 }];
  return [];
};
const getPrimaryProduct = (lead) => {
  const prods = getLeadProducts(lead);
  return prods[0] || { product: "", qty: 0 };
};
const getTotalQty = (lead) => getLeadProducts(lead).reduce((sum, p) => sum + (p.qty || 0), 0);
const getLeadUnit = (lead) => {
  const name = getPrimaryProduct(lead).product;
  const entry = PRODUCT_LIST.find(p => p.name === name);
  return entry ? entry.unit : "nos";
};
const formatProductsSummary = (lead) => {
  const prods = getLeadProducts(lead);
  if (prods.length === 0) return "No product";
  const p = prods[0];
  const label = `${p.product}${p.qty ? ` × ${p.qty}` : ""}`;
  return prods.length > 1 ? `${p.product} +${prods.length - 1} more` : label;
};
const leadHasProduct = (lead, name) => getLeadProducts(lead).some(p => p.product === name);
const leadProductMatchesSearch = (lead, text) => getLeadProducts(lead).some(p =>
  p.product?.toLowerCase().includes(text)
);

// ── PRODUCT LIST (316 products from Vtiger CRM export) ───────────────────────

// Imported from ./src/constants.js

// ── Mock Data ─────────────────────────────────────────────────────────────────
// Demo lead data removed — frontend now pulls from Supabase via /api/leads.
// Empty default means a clean dashboard until the API sync populates state.
const initialLeads = [];

const initialTasks = [];


const initialPayments = [];

const initialDispatches = [];

// Hardcoded chart demo data removed — dashboard now shows real metrics
// computed from API-synced state (leads, quotations, payments).
const pipelineData = [];
const customerTypeData = [];

// All seed/demo arrays emptied — content now flows from Supabase via API
// SEED_CONTACTS / SEED_ORGANIZATIONS now live in src/constants.js
// (Phase 4 R10) — imported in the constants block at the top of this file.

let SALES_TEAM = [...DEFAULT_SALES_TEAM];

// ── Auth, Permissions & Audit Trail ──────────────────────────────────────────
// Imported from ./src/utils/auth.js and ./src/utils/security.js

// Imported from ./src/constants.js

// Imported from ./src/utils/storage.js

// ── EMAIL TEMPLATES ──────────────────────────────────────────────────────────



// ── WORKFLOW ENGINE ──────────────────────────────────────────────────────────
const executeWorkflows = (trigger, data = {}, toastFn = null) => {
  const workflows = lsGet(LS_KEYS.workflows, DEFAULT_WORKFLOWS);
  const templates = lsGet(LS_KEYS.emailTemplates, DEFAULT_EMAIL_TEMPLATES);
  const matched = workflows.filter(w => w.enabled && w.trigger === trigger);
  if (matched.length === 0) return;
  const logEntries = lsGet(LS_KEYS.workflowLog, []);
  const updated = [...workflows];
  matched.forEach(wf => {
    const actionResults = [];
    wf.actions.forEach(action => {
      if (action.type === "send_email") {
        const tpl = templates.find(t => t.id === action.templateId);
        if (tpl && tpl.enabled) {
          const resolved = resolveTemplate(tpl, data);
          const to = data.email || data.contactEmail || "client@example.com";
          simulateSendEmail(to, resolved.subject, resolved.body, { triggeredBy: "workflow", templateId: tpl.id, workflowId: wf.id, recordType: data.recordType || "", recordId: data.recordId || "" });
          actionResults.push({ type: "send_email", status: "success", detail: `Email "${tpl.name}" sent to ${to}` });
        } else { actionResults.push({ type: "send_email", status: "skipped", detail: "Template disabled or not found" }); }
      } else if (action.type === "notify") {
        if (toastFn) toastFn(action.config?.message || "Workflow notification", "info");
        actionResults.push({ type: "notify", status: "success", detail: action.config?.message || "" });
      } else { actionResults.push({ type: action.type, status: "success", detail: "Action executed" }); }
    });
    logEntries.unshift({ id: Date.now() + Math.random(), workflowId: wf.id, workflowName: wf.name, trigger, triggerData: { company: data.company, contact: data.contact }, actions: actionResults, timestamp: new Date().toISOString(), status: actionResults.every(a => a.status === "success") ? "success" : "partial" });
    const idx = updated.findIndex(w => w.id === wf.id);
    if (idx >= 0) { updated[idx] = { ...updated[idx], runCount: (updated[idx].runCount || 0) + 1, lastRun: new Date().toISOString() }; }
  });
  lsSet(LS_KEYS.workflows, updated);
  lsSet(LS_KEYS.workflowLog, logEntries.slice(0, 500));
};

const getSalesTeam = () => lsGet(LS_KEYS.salesTeam, DEFAULT_SALES_TEAM);
SALES_TEAM = getSalesTeam();

let PRODUCT_LIST = (lsGet(LS_KEYS.products, null) || DEFAULT_PRODUCT_LIST)
  .map(p => Array.isArray(p) ? { name: p[0], category: p[1], unit: p[2], id: p[3] } : p);

// Migrate legacy plaintext passwords to hashed format (runs before React mounts)
(() => {
  const raw = localStorage.getItem(LS_KEYS.users);
  if (raw) {
    try {
      const stored = JSON.parse(raw);
      if (Array.isArray(stored) && stored.some(u => u.password && !u.passwordHash)) {
        const migrated = stored.map(u => {
          if (u.password && !u.passwordHash) {
            const def = DEFAULT_USERS.find(d => d.username === u.username);
            const { password: _pw, ...rest } = u;
            return { ...rest, passwordHash: def ? def.passwordHash : hashPasswordSync(u.password) };
          }
          return u;
        });
        lsSet(LS_KEYS.users, migrated);
      }
    } catch { /* corrupt data — initAuth will overwrite */ }
  }
})();

const initAuth = () => {
  if (!localStorage.getItem(LS_KEYS.users)) lsSet(LS_KEYS.users, DEFAULT_USERS);
  if (!localStorage.getItem(LS_KEYS.permissions)) {
    const perms = {};
    DEFAULT_USERS.forEach(u => { perms[u.username] = { ...DEFAULT_PERMISSIONS[u.role] }; });
    lsSet(LS_KEYS.permissions, perms);
  }
  if (!localStorage.getItem(LS_KEYS.auditLog)) lsSet(LS_KEYS.auditLog, []);
  if (!localStorage.getItem(LS_KEYS.salesTeam)) lsSet(LS_KEYS.salesTeam, DEFAULT_SALES_TEAM);
  SALES_TEAM = getSalesTeam();
  // Migrate "usermanagement" -> "settings" in saved permissions
  const savedPerms = lsGet(LS_KEYS.permissions, null);
  if (savedPerms) {
    let migrated = false;
    Object.keys(savedPerms).forEach(uname => {
      const p = savedPerms[uname];
      if (p.viewPages?.includes("usermanagement")) { p.viewPages = p.viewPages.map(pg => pg === "usermanagement" ? "settings" : pg); migrated = true; }
      if (p.editPages?.includes("usermanagement")) { p.editPages = p.editPages.map(pg => pg === "usermanagement" ? "settings" : pg); migrated = true; }
    });
    if (migrated) lsSet(LS_KEYS.permissions, savedPerms);
  }
  // Migrate: add "orders" page to users who have "payments" access
  const perms2 = lsGet(LS_KEYS.permissions, null);
  if (perms2) {
    let m2 = false;
    const p2 = Object.fromEntries(Object.entries(perms2).map(([uname, p]) => {
      let vp = [...(p.viewPages || [])], ep = [...(p.editPages || [])];
      if (vp.includes("payments") && !vp.includes("orders")) { vp.splice(vp.indexOf("payments") + 1, 0, "orders"); m2 = true; }
      if (ep.includes("payments") && !ep.includes("orders")) { ep.splice(ep.indexOf("payments") + 1, 0, "orders"); m2 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m2) lsSet(LS_KEYS.permissions, p2);
  }
  // Migration: Add "Site Visit" stage if missing
  const savedStages = lsGet(LS_KEYS.leadStages, null);
  if (savedStages && !savedStages.find(s => s.name === "Site Visit")) {
    const idx = savedStages.findIndex(s => s.name === "Quotation Sent");
    if (idx > 0) { const updated = [...savedStages.slice(0, idx), { name: "Site Visit", color: "#17a2b8" }, ...savedStages.slice(idx)]; lsSet(LS_KEYS.leadStages, updated); }
  }
  // Initialize organizations & contacts & opportunities stores
  if (!localStorage.getItem(LS_KEYS.organizations)) lsSet(LS_KEYS.organizations, []);
  if (!localStorage.getItem(LS_KEYS.contacts)) lsSet(LS_KEYS.contacts, []);
  if (!localStorage.getItem(LS_KEYS.opportunities)) lsSet(LS_KEYS.opportunities, [
    { id: "opp_1", name: "NHAI NH48 - FT Flume Supply", company: "NHAI - NH48 Project", contact: "Rajesh Mehta", phone: "+91 98765 43210", email: "rajesh.mehta@nhai.gov.in", amount: 34000000, stage: "Negotiation", probability: 60, weightedAmount: 20400000, assignedTo: "prashant", expectedClose: "2026-04-15", source: "direct", notes: "850 units FT Flume H:1200. Site survey completed.", createdDate: "2026-01-20", updatedDate: "2026-03-10" },
    { id: "opp_2", name: "NHSRCL Bullet Train - Flume Order", company: "NHSRCL (Bullet Train)", contact: "Amit Sharma", phone: "+91 99887 66554", email: "amit.sharma@nhsrcl.in", amount: 48000000, stage: "Proposal / Price Quote", probability: 80, weightedAmount: 38400000, assignedTo: "prashant", expectedClose: "2026-04-01", source: "referral", notes: "1800 units FT Flume H:1500. 50% advance received.", createdDate: "2026-01-05", updatedDate: "2026-03-12" },
    { id: "opp_3", name: "Surat Municipal - U Drain", company: "Surat Municipal Corporation", contact: "Priya Patel", phone: "+91 97123 45678", email: "priya.patel@suratmc.gov.in", amount: 12500000, stage: "Proposal / Quotation", probability: 40, weightedAmount: 5000000, assignedTo: "mayur", expectedClose: "2026-05-10", source: "tender", notes: "2200 units U Shape Drain 600x300. Quotation submitted.", createdDate: "2026-02-01", updatedDate: "2026-03-05" },
    { id: "opp_4", name: "L&T Construction - Box Culvert", company: "L&T Construction", contact: "Vikram Singh", phone: "+91 98234 56789", email: "vikram.s@lnt.com", amount: 15200000, stage: "Negotiation / Review", probability: 90, weightedAmount: 13680000, assignedTo: "rahul", expectedClose: "2026-03-25", source: "direct", notes: "300 units Precast Box Culvert. Final pricing discussion.", createdDate: "2025-12-15", updatedDate: "2026-03-18" },
    { id: "opp_5", name: "Vikram Solar - Compound Wall", company: "Vikram Solar", contact: "Sunil Agarwal", phone: "+91 96543 21098", email: "sunil@vikramsolar.com", amount: 4800000, stage: "Needs Analysis", probability: 20, weightedAmount: 960000, assignedTo: "deepak", expectedClose: "2026-06-30", source: "indiamart", notes: "1200 units RCC Prestressed Wall H:2400. Site visit pending.", createdDate: "2026-02-22", updatedDate: "2026-03-08" },
    { id: "opp_6", name: "NTPC Power - Box Culvert", company: "NTPC - Power Project", contact: "Manoj Kumar", phone: "+91 95678 12345", email: "manoj.k@ntpc.co.in", amount: 18900000, stage: "Value Proposition", probability: 30, weightedAmount: 5670000, assignedTo: "mayur", expectedClose: "2026-05-20", source: "tender", notes: "400 units custom Box Culvert. Technical specs under review.", createdDate: "2026-02-10", updatedDate: "2026-03-14" },
    { id: "opp_7", name: "Reliance Jamnagar - Heavy Drain", company: "Reliance Industries - Jamnagar", contact: "Deepak Joshi", phone: "+91 94567 89012", email: "deepak.j@ril.com", amount: 7600000, stage: "Closed Won", probability: 100, weightedAmount: 7600000, assignedTo: "prashant", expectedClose: "2026-02-20", source: "direct", notes: "1200 units U Shape Drain Heavy. Order completed, full payment received.", createdDate: "2025-11-10", updatedDate: "2026-02-20" },
    { id: "opp_8", name: "DFC - Box Culvert Supply", company: "Dedicated Freight Corridor", contact: "Arun Verma", phone: "+91 93456 78901", email: "arun.v@dfccil.com", amount: 9500000, stage: "Closed Won", probability: 100, weightedAmount: 9500000, assignedTo: "rahul", expectedClose: "2026-02-15", source: "tender", notes: "180 units 1000x1000 Box Culvert. Delivered and invoiced.", createdDate: "2025-12-01", updatedDate: "2026-02-15" },
    { id: "opp_9", name: "Godrej Plant - Boundary Wall", company: "Godrej & Boyce - Plant", contact: "Sneha Desai", phone: "+91 92345 67890", email: "sneha.d@godrej.com", amount: 2100000, stage: "Qualification", probability: 10, weightedAmount: 210000, assignedTo: "kiran", expectedClose: "2026-07-15", source: "website", notes: "800 units RCC Wall H:2100. Initial inquiry, needs site assessment.", createdDate: "2026-03-01", updatedDate: "2026-03-15" },
    { id: "opp_10", name: "Adani Mundra - Precast Drain", company: "Adani Ports - Mundra", contact: "Harsh Patel", phone: "+91 91234 56780", email: "harsh.p@adani.com", amount: 22000000, stage: "Decision Makers", probability: 70, weightedAmount: 15400000, assignedTo: "prashant", expectedClose: "2026-04-30", source: "referral", notes: "Large precast drain order for port expansion. Awaiting board approval.", createdDate: "2026-01-15", updatedDate: "2026-03-16" },
  ]);
  if (!localStorage.getItem(LS_KEYS.salesOrders)) lsSet(LS_KEYS.salesOrders, []);
  if (!localStorage.getItem(LS_KEYS.soCounter)) lsSet(LS_KEYS.soCounter, 100);
  // Migration: add "opportunities" page to users who have "leads" access
  const perms3 = lsGet(LS_KEYS.permissions, null);
  if (perms3) {
    let m3 = false;
    const p3 = Object.fromEntries(Object.entries(perms3).map(([uname, p]) => {
      let vp = [...(p.viewPages || [])], ep = [...(p.editPages || [])];
      if (vp.includes("leads") && !vp.includes("opportunities")) { vp.splice(vp.indexOf("leads") + 1, 0, "opportunities"); m3 = true; }
      if (ep.includes("leads") && !ep.includes("opportunities")) { ep.splice(ep.indexOf("leads") + 1, 0, "opportunities"); m3 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m3) lsSet(LS_KEYS.permissions, p3);
  }
  // Migration: add "salesorders" page to users who have "quotations" access
  const perms4 = lsGet(LS_KEYS.permissions, null);
  if (perms4) {
    let m4 = false;
    const p4 = Object.fromEntries(Object.entries(perms4).map(([uname, p]) => {
      let vp = [...(p.viewPages || [])], ep = [...(p.editPages || [])];
      if (vp.includes("quotations") && !vp.includes("salesorders")) { vp.splice(vp.indexOf("quotations") + 1, 0, "salesorders"); m4 = true; }
      if (ep.includes("quotations") && !ep.includes("salesorders")) { ep.splice(ep.indexOf("quotations") + 1, 0, "salesorders"); m4 = true; }
      if (!ep.includes("salesorders") && ep.includes("orders")) { ep.splice(ep.indexOf("orders"), 0, "salesorders"); m4 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m4) lsSet(LS_KEYS.permissions, p4);
  }
  // Migration: seed opportunity dummy data for existing users with empty array
  const existingOpps = lsGet(LS_KEYS.opportunities, SEED_OPPORTUNITIES);
  if (existingOpps.length === 0) {
    lsSet(LS_KEYS.opportunities, [
      { id: "opp_1", name: "NHAI NH48 - FT Flume Supply", company: "NHAI - NH48 Project", contact: "Rajesh Mehta", phone: "+91 98765 43210", email: "rajesh.mehta@nhai.gov.in", amount: 34000000, stage: "Negotiation", probability: 60, weightedAmount: 20400000, assignedTo: "prashant", expectedClose: "2026-04-15", source: "direct", notes: "850 units FT Flume H:1200. Site survey completed.", createdDate: "2026-01-20", updatedDate: "2026-03-10" },
      { id: "opp_2", name: "NHSRCL Bullet Train - Flume Order", company: "NHSRCL (Bullet Train)", contact: "Amit Sharma", phone: "+91 99887 66554", email: "amit.sharma@nhsrcl.in", amount: 48000000, stage: "Proposal / Price Quote", probability: 80, weightedAmount: 38400000, assignedTo: "prashant", expectedClose: "2026-04-01", source: "referral", notes: "1800 units FT Flume H:1500. 50% advance received.", createdDate: "2026-01-05", updatedDate: "2026-03-12" },
      { id: "opp_3", name: "Surat Municipal - U Drain", company: "Surat Municipal Corporation", contact: "Priya Patel", phone: "+91 97123 45678", email: "priya.patel@suratmc.gov.in", amount: 12500000, stage: "Proposal / Quotation", probability: 40, weightedAmount: 5000000, assignedTo: "mayur", expectedClose: "2026-05-10", source: "tender", notes: "2200 units U Shape Drain 600x300. Quotation submitted.", createdDate: "2026-02-01", updatedDate: "2026-03-05" },
      { id: "opp_4", name: "L&T Construction - Box Culvert", company: "L&T Construction", contact: "Vikram Singh", phone: "+91 98234 56789", email: "vikram.s@lnt.com", amount: 15200000, stage: "Negotiation / Review", probability: 90, weightedAmount: 13680000, assignedTo: "rahul", expectedClose: "2026-03-25", source: "direct", notes: "300 units Precast Box Culvert. Final pricing discussion.", createdDate: "2025-12-15", updatedDate: "2026-03-18" },
      { id: "opp_5", name: "Vikram Solar - Compound Wall", company: "Vikram Solar", contact: "Sunil Agarwal", phone: "+91 96543 21098", email: "sunil@vikramsolar.com", amount: 4800000, stage: "Needs Analysis", probability: 20, weightedAmount: 960000, assignedTo: "deepak", expectedClose: "2026-06-30", source: "indiamart", notes: "1200 units RCC Prestressed Wall H:2400. Site visit pending.", createdDate: "2026-02-22", updatedDate: "2026-03-08" },
      { id: "opp_6", name: "NTPC Power - Box Culvert", company: "NTPC - Power Project", contact: "Manoj Kumar", phone: "+91 95678 12345", email: "manoj.k@ntpc.co.in", amount: 18900000, stage: "Value Proposition", probability: 30, weightedAmount: 5670000, assignedTo: "mayur", expectedClose: "2026-05-20", source: "tender", notes: "400 units custom Box Culvert. Technical specs under review.", createdDate: "2026-02-10", updatedDate: "2026-03-14" },
      { id: "opp_7", name: "Reliance Jamnagar - Heavy Drain", company: "Reliance Industries - Jamnagar", contact: "Deepak Joshi", phone: "+91 94567 89012", email: "deepak.j@ril.com", amount: 7600000, stage: "Closed Won", probability: 100, weightedAmount: 7600000, assignedTo: "prashant", expectedClose: "2026-02-20", source: "direct", notes: "1200 units U Shape Drain Heavy. Order completed, full payment received.", createdDate: "2025-11-10", updatedDate: "2026-02-20" },
      { id: "opp_8", name: "DFC - Box Culvert Supply", company: "Dedicated Freight Corridor", contact: "Arun Verma", phone: "+91 93456 78901", email: "arun.v@dfccil.com", amount: 9500000, stage: "Closed Won", probability: 100, weightedAmount: 9500000, assignedTo: "rahul", expectedClose: "2026-02-15", source: "tender", notes: "180 units 1000x1000 Box Culvert. Delivered and invoiced.", createdDate: "2025-12-01", updatedDate: "2026-02-15" },
      { id: "opp_9", name: "Godrej Plant - Boundary Wall", company: "Godrej & Boyce - Plant", contact: "Sneha Desai", phone: "+91 92345 67890", email: "sneha.d@godrej.com", amount: 2100000, stage: "Qualification", probability: 10, weightedAmount: 210000, assignedTo: "kiran", expectedClose: "2026-07-15", source: "website", notes: "800 units RCC Wall H:2100. Initial inquiry, needs site assessment.", createdDate: "2026-03-01", updatedDate: "2026-03-15" },
      { id: "opp_10", name: "Adani Mundra - Precast Drain", company: "Adani Ports - Mundra", contact: "Harsh Patel", phone: "+91 91234 56780", email: "harsh.p@adani.com", amount: 22000000, stage: "Decision Makers", probability: 70, weightedAmount: 15400000, assignedTo: "prashant", expectedClose: "2026-04-30", source: "referral", notes: "Large precast drain order for port expansion. Awaiting board approval.", createdDate: "2026-01-15", updatedDate: "2026-03-16" },
    ]);
  }
  // Migration: add "contacts" page to users who have "leads" access
  const perms5 = lsGet(LS_KEYS.permissions, null);
  if (perms5) {
    let m5 = false;
    const updated5 = Object.fromEntries(Object.entries(perms5).map(([uname, p]) => {
      let vp = p.viewPages || [];
      let ep = p.editPages || [];
      if (vp.includes("leads") && !vp.includes("contacts")) {
        const idx = vp.indexOf("organizations");
        vp = [...vp.slice(0, idx + 1), "contacts", ...vp.slice(idx + 1)];
        m5 = true;
      }
      if (ep.includes("leads") && !ep.includes("contacts")) { ep = [...ep, "contacts"]; m5 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m5) lsSet(LS_KEYS.permissions, updated5);
  }

  // Migration: add "calendar" and "workflows" pages
  const perms6 = lsGet(LS_KEYS.permissions, null);
  if (perms6) {
    let m6 = false;
    const updated6 = Object.fromEntries(Object.entries(perms6).map(([uname, p]) => {
      let vp = p.viewPages || [];
      let ep = p.editPages || [];
      if (vp.includes("tasks") && !vp.includes("calendar")) {
        const idx = vp.indexOf("tasks");
        vp = [...vp.slice(0, idx + 1), "calendar", ...vp.slice(idx + 1)];
        m6 = true;
      }
      if (ep.includes("tasks") && !ep.includes("calendar")) { ep = [...ep, "calendar"]; m6 = true; }
      if (vp.includes("activity") && !vp.includes("workflows")) { vp = [...vp, "workflows"]; m6 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m6) lsSet(LS_KEYS.permissions, updated6);
  }

  // Migration: rename old lead stages to new granular stages
  const stageMap = { "Inquiry / Lead": "Inquiry", "Site Visit": "Planning Site Visit", "Quotation Sent": "Quotation Shared", "Negotiation": "Under Discussion" };
  const existingLeads = lsGet("trilok_leads", null);
  if (existingLeads) {
    let changed = false;
    const updated = existingLeads.map(l => {
      if (stageMap[l.stage]) { changed = true; return { ...l, stage: stageMap[l.stage] }; }
      return l;
    });
    if (changed) lsSet("trilok_leads", updated);
  }
  // Also update custom lead stages in settings
  const savedStages2 = lsGet(LS_KEYS.leadStages, null);
  if (savedStages2 && savedStages2.some(s => stageMap[s.name])) {
    lsSet(LS_KEYS.leadStages, DEFAULT_LEAD_STAGES);
  }
};

// AuthContext + useAuth — Phase 4a.3 extraction.
// Now in ./src/contexts/AuthContext.js. The PROVIDER is still wired up
// inline in AppMain below (it owns the auth state), but the context
// object and the hook moved so every page/widget can import them
// directly without a path back through this monolith.
//
// ToastContext + useToast + ToastProvider — also extracted.
// Now in ./src/contexts/ToastContext.jsx. ToastProvider owns its own
// state (the toast queue) so it moved alongside the context.

const addAuditEntry = (user, action, entity, entityId, details = {}) => {
  const log = lsGet(LS_KEYS.auditLog, SEED_ACTIVITY_LOG);
  log.unshift({ id: Date.now() + Math.random(), timestamp: new Date().toISOString(), user: user?.displayName || "System", username: user?.username || "system", action, entity, entityId, details });
  if (log.length > 1000) log.length = 1000;
  lsSet(LS_KEYS.auditLog, log);
};

const fmt = (n) => {
  if (!n && n !== 0) return "₹0";
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  return `${sign}₹${abs.toLocaleString("en-IN")}`;
};


// Card, Btn, Input, Select, Badge, StageDot — Phase 4a extraction.
// Now live in ./src/components/ui/primitives.jsx (imported at the top
// of this file). The inline definitions used to sit here.


// printDocument imported from ./src/utils/print.js


// ── SALES ORDERS ─────────────────────────────────────────────────────────────

// ── APP MAIN (Protected by Auth) ─────────────────────────────────────────────
function AppMain() {
  const { currentUser, logout, canView, canEdit, canExport, changePassword } = useAuth();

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
  } = useEntityQuery({
    queryKey: ['leads'],
    apiList: apiGetLeads,
    apiCreate: apiCreateLead,
    apiUpdate: apiUpdateLead,
    apiDelete: apiDeleteLead,
    initialData: () => lsGet("trilok_leads", initialLeads),
    label: 'leads',
  });
  useEffect(() => { lsSet("trilok_leads", leads); }, [leads]);

  // Migrated to React Query. Same notes as `dispatches` above.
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

  const [importedIndiamartIds, setImportedIndiamartIds] = useState(new Set());

  // Migrated to React Query. The hook owns polling, optimistic updates,
  // id reconciliation, and the pending-write gate. The legacy `runSync`
  // poll no longer touches dispatches — see `setDispatchesFromRemote`
  // and `dispatchesHasPending` removed below.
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

  // Migrated to React Query. Quotations carry nested QuotationItem rows;
  // the PUT route on the backend wraps delete-and-recreate of those rows
  // in a transaction (see backend/src/routes/quotations.routes.ts).
  const {
    items: quotations,
    create: createQuotation,
    update: updateQuotation,
    remove: removeQuotation,
  } = useEntityQuery({
    queryKey: ['quotations'],
    apiList: apiGetQuotations,
    apiCreate: apiCreateQuotation,
    apiUpdate: apiUpdateQuotation,
    apiDelete: apiDeleteQuotation,
    initialData: () => lsGet(LS_KEYS.quotations, SEED_QUOTATIONS),
    label: 'quotations',
  });
  useEffect(() => { lsSet(LS_KEYS.quotations, quotations); }, [quotations]);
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
  const SYNC_POLL_INTERVAL_MS = 15000; // 15s — feels real-time, stays cheap
  useEffect(() => {
    if (!getToken()) return; // No JWT → backend was never reached, stay local
    let cancelled = false;
    let timer = null;

    const runSync = async ({ showSpinner = false } = {}) => {
      if (cancelled) return;
      // All entities owned by React Query manage their own polling now.
      // This legacy effect only hydrates read-only localStorage caches
      // (products + salesTeam) used elsewhere in the monolith for
      // synchronous lookups. There are no remaining useSyncedEntity
      // pending-writes to gate against.

      if (showSpinner) setIsSyncing(true);
      try {
        const results = await Promise.allSettled([
          apiGetProducts(),
          apiGetSalesTeam(),
        ]);
        if (cancelled) return;
        const [productsRes, salesTeamRes] = results;

        if (productsRes.status === "fulfilled" && productsRes.value.ok) {
          lsSet(LS_KEYS.products, productsRes.value.data || []);
        }
        if (salesTeamRes.status === "fulfilled" && salesTeamRes.value.ok) {
          lsSet(LS_KEYS.salesTeam, salesTeamRes.value.data || []);
        }

        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        console.warn("[sync] poll failed", err);
      } finally {
        if (!cancelled && showSpinner) setIsSyncing(false);
      }
    };

    // Pull once immediately with the spinner so the user sees the load state.
    runSync({ showSpinner: true });

    // Then poll silently every 15s so other devices' changes appear quickly.
    timer = setInterval(() => runSync({ showSpinner: false }), SYNC_POLL_INTERVAL_MS);

    // Re-sync the moment the tab becomes visible again — covers laptop wake,
    // tab switching, and "left the CRM open overnight" cases.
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
  const visibleLeads = useMemo(() => currentUser.role === "admin" ? leads : leads.filter(l => l.assignedTo === currentUser.salesId), [currentUser.role, currentUser.salesId, leads]);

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
  }, [page, currentUser]);

  const overdueCount = tasks.filter(t => !t.done && new Date(t.dueDate) < new Date()).length;

  // Global Search
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTrapRef = useFocusTrap(searchOpen);
  const [globalSearch, setGlobalSearch] = useState("");
  const searchRef = useRef(null);
  useEffect(() => {
    const handler = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); setSearchOpen(true); setTimeout(() => searchRef.current?.focus(), 50); } if (e.key === "Escape") setSearchOpen(false); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const searchResults = useMemo(() => {
    if (!globalSearch || globalSearch.length < 2) return [];
    const q = globalSearch.toLowerCase();
    const results = [];
    visibleLeads.filter(l => l.company.toLowerCase().includes(q) || l.contact?.toLowerCase().includes(q) || l.product?.toLowerCase().includes(q)).slice(0, 5).forEach(l => results.push({ type: "Lead", label: l.company, sub: `${l.stage} · ${l.contact}`, page: "leads", id: l.id }));
    quotations.filter(qn => qn.company.toLowerCase().includes(q) || qn.items?.some(it => it.product?.toLowerCase().includes(q))).slice(0, 3).forEach(qn => results.push({ type: "Quotation", label: qn.company, sub: `${(qn.items?.[0]?.product || "—")} · ${qn.status}`, page: "quotations", id: qn.id }));
    initialPayments.filter(p => p.company.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)).slice(0, 3).forEach(p => results.push({ type: "Payment", label: p.company, sub: `${p.id} · ${p.status}`, page: "payments", id: p.id }));
    const orderStages = ["Order Confirmed", "Production", "Delivery", "Payment Collected"];
    visibleLeads.filter(l => orderStages.includes(l.stage) && (l.company.toLowerCase().includes(q) || l.contact?.toLowerCase().includes(q))).slice(0, 3).forEach(l => results.push({ type: "Order", label: l.company, sub: `${l.stage} · ${l.contact}`, page: "orders", id: l.id }));
    return results;
  }, [globalSearch, visibleLeads]);

  // Notification Center
  const [notifOpen, setNotifOpen] = useState(false);
  const [dismissedNotifs, setDismissedNotifs] = useState(() => lsGet("trilok_dismissed_notifs", []));
  const notifications = useMemo(() => {
    const notifs = [];
    const today = new Date();
    tasks.filter(t => !t.done && new Date(t.dueDate) < today).forEach(t => notifs.push({ id: `task-${t.id}`, type: "overdue", icon: "⏰", title: "Overdue Follow-up", detail: `${t.company} — ${t.task}`, time: t.dueDate, color: T.hot }));
    initialPayments.filter(p => p.status === "Pending" && p.dueDate).forEach(p => { const due = new Date(p.dueDate); const daysLeft = Math.ceil((due - today) / 86400000); if (daysLeft <= 7 && daysLeft >= 0) notifs.push({ id: `pay-${p.id}`, type: "payment", icon: "💰", title: "Payment Due Soon", detail: `${p.company} — ${fmt(p.amount)} in ${daysLeft} days`, time: p.dueDate, color: T.warm }); });
    return notifs.filter(n => !dismissedNotifs.includes(n.id));
  }, [tasks, dismissedNotifs]);
  const dismissNotif = useCallback((id) => { const updated = [...dismissedNotifs, id]; setDismissedNotifs(updated); lsSet("trilok_dismissed_notifs", updated); }, [dismissedNotifs]);

  // Mobile sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => { const h = () => setWindowWidth(window.innerWidth); window.addEventListener("resize", h); return () => window.removeEventListener("resize", h); }, []);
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
        {page === "dashboard" && <Dashboard leads={visibleLeads} tasks={tasks} payments={initialPayments} setPage={setPage} />}
        {page === "leads" && <Leads leads={visibleLeads} createLead={createLead} updateLead={updateLead} removeLead={removeLead} salesTeam={SALES_TEAM} productList={PRODUCT_LIST} />}
        {page === "opportunities" && <Opportunities leads={visibleLeads} salesTeam={SALES_TEAM} />}
        {page === "organizations" && <Organizations leads={visibleLeads} quotations={quotations} payments={initialPayments} salesTeam={SALES_TEAM} />}
        {page === "contacts" && <ContactsPage />}
        {page === "tasks" && <Tasks tasks={tasks} createTask={createTask} updateTask={updateTask} removeTask={removeTask} />}
        {page === "calendar" && <CalendarPage calendarEvents={calendarEvents} setCalendarEvents={setCalendarEvents} leads={visibleLeads} salesTeam={SALES_TEAM} onTriggerWorkflow={(name, data) => executeWorkflows(name, data, toast?.showToast)} />}
        {page === "products" && (
          <ProductCatalog
            quotations={quotations}
            leads={visibleLeads}
            productList={PRODUCT_LIST}
            salesTeam={SALES_TEAM}
            onProductListChange={(next) => { PRODUCT_LIST = next; lsSet(LS_KEYS.products, next); }}
          />
        )}
        {page === "quotations" && <Quotations quotations={quotations} createQuotation={createQuotation} updateQuotation={updateQuotation} removeQuotation={removeQuotation} leads={visibleLeads} salesTeam={SALES_TEAM} productList={PRODUCT_LIST} />}
        {page === "salesorders" && <SalesOrdersPage leads={visibleLeads} quotations={quotations} salesTeam={SALES_TEAM} productList={PRODUCT_LIST} />}
        {page === "payments" && <Payments payments={initialPayments} />}
        {page === "orders" && <Orders leads={visibleLeads} payments={initialPayments} salesOrders={lsGet(LS_KEYS.salesOrders, [])} />}
        {page === "dispatch" && <DispatchTracking leads={visibleLeads} dispatches={dispatches} createDispatch={createDispatch} removeDispatch={removeDispatch} />}
        {page === "reports" && <Reports leads={visibleLeads} payments={initialPayments} />}
        {page === "salesteam" && <SalesTeamPage leads={leads} salesTeam={SALES_TEAM} />}
        {page === "activity" && <ActivityLog salesTeam={SALES_TEAM} />}
        {page === "workflows" && <WorkflowsPage />}
        {page === "reportbuilder" && <ReportBuilderPage leads={visibleLeads} payments={initialPayments} />}
        {page === "webforms" && <WebformsPage salesTeam={SALES_TEAM} />}
        {page === "recyclebin" && <RecycleBinPage onRestore={(item) => {
          if (item.module === "Leads" && item.data) void createLead(item.data);
          if (item.module === "Quotations" && item.data) { const q = lsGet(LS_KEYS.quotations, []); lsSet(LS_KEYS.quotations, [...q, item.data]); }
          if (item.module === "Contacts" && item.data) { const c = lsGet(LS_KEYS.contacts, []); lsSet(LS_KEYS.contacts, [...c, item.data]); }
          if (item.module === "Organizations" && item.data) { const o = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS); lsSet(LS_KEYS.organizations, [...o, item.data]); }
        }} />}
        {page === "settings" && (
          <SettingsPage
            onTeamChange={(next) => { SALES_TEAM = next; }}
            aiProps={{
              leads: visibleLeads,
              createLead,
              payments: initialPayments,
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
              <Input label="New Password" type="password" value={pwForm.newPw} onChange={e => setPwForm(p => ({ ...p, newPw: e.target.value }))} placeholder="Min 8 characters" />
              <Input label="Confirm New Password" type="password" value={pwForm.confirmPw} onChange={e => setPwForm(p => ({ ...p, confirmPw: e.target.value }))} placeholder="Re-enter new password" />
              {pwChangeMsg && <p style={{ color: pwChangeMsg.includes("success") ? T.green : T.hot, fontSize: 12, margin: 0, fontWeight: 600 }}>{pwChangeMsg}</p>}
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
                <Btn variant="ghost" onClick={() => setShowPwModal(false)}>Cancel</Btn>
                <Btn onClick={() => {
                  if (!pwForm.oldPw || !pwForm.newPw || !pwForm.confirmPw) { setPwChangeMsg("All fields are required"); return; }
                  if (pwForm.newPw !== pwForm.confirmPw) { setPwChangeMsg("New passwords do not match"); return; }
                  if (pwForm.newPw.length < 8) { setPwChangeMsg("New password must be at least 8 characters"); return; }
                  const result = changePassword(pwForm.oldPw, pwForm.newPw);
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

// ── AUTH WRAPPER (Default Export) ─────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const session = lsGet(LS_KEYS.session, null);
    if (!session) return null;
    // Enforce session timeout on reload
    const loginAt = session.loginAt || 0;
    if (Date.now() - loginAt > SESSION_TIMEOUT_MS) {
      localStorage.removeItem(LS_KEYS.session);
      return null;
    }
    // Require an API token alongside the session — otherwise the user
    // signed in before backend auth was wired up and would never sync
    // data from Supabase. Clear stale session to force fresh API login.
    if (!getToken()) {
      localStorage.removeItem(LS_KEYS.session);
      // Also wipe cached demo data so dashboard starts clean after re-login
      ["trilok_leads", "trilok_quotations", "trilok_tasks", "trilok_dispatches",
       "trilok_calendar_events", "trilok_audit_log", "trilok_login_history",
       "trilok_opportunities", "trilok_organizations", "trilok_contacts",
       "trilok_sales_orders", "trilok_so_counter"].forEach(k => localStorage.removeItem(k));
      return null;
    }
    return session;
  });

  // Session timeout check — runs every 60s
  useEffect(() => {
    if (!currentUser) return;
    const interval = setInterval(() => {
      const session = lsGet(LS_KEYS.session, null);
      if (!session || (Date.now() - (session.loginAt || 0)) > SESSION_TIMEOUT_MS) {
        setCurrentUser(null);
        localStorage.removeItem(LS_KEYS.session);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [currentUser]);

  useEffect(() => { initAuth(); }, []);

  const login = (user) => {
    // Check if user is locked out
    const latestUsers = lsGet(LS_KEYS.users, DEFAULT_USERS);
    const latestUser = latestUsers.find(u => u.username === user.username);
    if (latestUser?.locked) return { error: "Account locked. Contact admin." };
    const sessionUser = { username: user.username, role: user.role, salesId: user.salesId, displayName: user.displayName, loginAt: Date.now() };
    setCurrentUser(sessionUser);
    lsSet(LS_KEYS.session, sessionUser);
    addAuditEntry(sessionUser, "login", "session", sessionUser.username, { note: "User logged in" });
    // Track login history
    const prevHistory = lsGet(LS_KEYS.loginHistory, []);
    const newEntry = { username: user.username, displayName: user.displayName, role: user.role, loginAt: new Date().toISOString(), userAgent: navigator.userAgent?.substring(0, 80) || "" };
    const updatedHistory = [newEntry, ...prevHistory].slice(0, 200);
    lsSet(LS_KEYS.loginHistory, updatedHistory);
    return { error: null };
  };

  const logout = useCallback(() => {
    addAuditEntry(currentUser, "logout", "session", currentUser.username, { note: "User logged out" });
    setCurrentUser(null);
    localStorage.removeItem(LS_KEYS.session);
    clearToken(); // Invalidate backend JWT
  }, [currentUser]);

  const changePassword = useCallback((oldPw, newPw) => {
    const users = lsGet(LS_KEYS.users, DEFAULT_USERS);
    const user = users.find(u => u.username === currentUser.username);
    const oldHash = hashPasswordSync(oldPw);
    if (!user || user.passwordHash !== oldHash) return { error: "Current password is incorrect" };
    if (newPw.length < 8) return { error: "New password must be at least 8 characters" };
    const newHash = hashPasswordSync(newPw);
    const updated = users.map(u => u.username === currentUser.username ? { ...u, passwordHash: newHash, password: undefined } : u);
    lsSet(LS_KEYS.users, updated);
    addAuditEntry(currentUser, "update", "user", currentUser.username, { field: "password", note: "Password changed by user" });
    return { error: null };
  }, [currentUser]);

  const permissions = lsGet(LS_KEYS.permissions, {});
  const userPerms = currentUser ? (permissions[currentUser.username] || DEFAULT_PERMISSIONS[currentUser.role] || DEFAULT_PERMISSIONS.sales) : null;

  const canView = (pageId) => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    return userPerms?.viewPages?.includes(pageId) ?? false;
  };

  const canEdit = (pageId) => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    return userPerms?.editPages?.includes(pageId) ?? false;
  };

  const canExport = () => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    return userPerms?.canExport ?? false;
  };

  if (!currentUser) return <LoginPage onLogin={login} />;

  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthContext.Provider value={{ currentUser, login, logout, canView, canEdit, canExport, changePassword, auditLog: addAuditEntry }}>
          <AppMain />
        </AuthContext.Provider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
