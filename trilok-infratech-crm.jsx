import { useState, useEffect, useMemo, useRef, Fragment, memo, useCallback } from "react";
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
import { parseCSVLine, downloadCSV } from "./src/utils/csv.js";
import { encryptSecret, decryptSecret, maskSecret, sanitizeHTML } from "./src/utils/security.js";
import { hashPasswordSync, hashPassword, DEMO_ACCOUNTS, DEFAULT_USERS } from "./src/utils/auth.js";
import { printDocument, generateQuotationHTML } from "./src/utils/print.js";
import { useFocusTrap } from "./src/utils/useFocusTrap.js";
import { T, S, FontLoader } from "./src/theme.js";
import {
  PAGINATION_DEFAULT, SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_WIDTH, MOBILE_BREAKPOINT,
  TOAST_DURATION_MS, DEBOUNCE_DELAY_MS, SESSION_TIMEOUT_MS, AUTO_SAVE_INTERVAL_MS,
  MAX_RECENT_ACTIVITIES, SYNC_INTERVAL_DEFAULT, PRINT_DELAY_MS, SEARCH_DEBOUNCE_MS,
  FEEDBACK_MSG_DURATION_MS, API_SIMULATE_DELAY_MS, PW_SUCCESS_CLOSE_MS,
  MODAL_Z_INDEX, TOAST_Z_INDEX, DROPDOWN_Z_INDEX, MAX_MODAL_WIDTH, MAX_MODAL_WIDTH_WIDE,
  MAX_LOGIN_ATTEMPTS, LOCKOUT_DURATION_MS, BULK_DELETE_CHUNK, MAX_UPLOAD_SIZE_KB,
  ALLOWED_UPLOAD_TYPES, KNOWN_CLIENTS, ALL_PAGES, DEFAULT_PERMISSIONS,
  DEFAULT_COMPANY_PROFILE, DEFAULT_NOTIFICATION_PREFS, DEFAULT_LEAD_STAGES,
  LS_KEYS, DEFAULT_TERMS
} from "./src/constants.js";
import { PRODUCTS, DEFAULT_PRODUCT_LIST } from "./src/data/products-catalog.js";
import {
  SEED_QUOTATIONS, SEED_CONTACTS, SEED_ORGANIZATIONS, SEED_OPPORTUNITIES,
  SEED_SALES_ORDERS, SEED_ACTIVITY_LOG, SEED_RECURRING_INVOICES,
  SEED_WEBFORMS, SEED_CUSTOM_REPORTS, SEED_SALES_TARGETS
} from "./src/data/seed-data.js";
import { DEFAULT_SALES_TEAM } from "./src/data/sales-team.js";
import { Card, Input, Select, Btn } from "./src/components/shared/UIComponents.jsx";
import { AuthContext, useAuth } from "./src/contexts/AuthContext.jsx";
import { ToastContext, useToast, ToastProvider } from "./src/contexts/ToastContext.jsx";
import {
  DEFAULT_EMAIL_TEMPLATES, DEFAULT_SMTP_CONFIG, resolveTemplate, simulateSendEmail,
  WORKFLOW_TRIGGERS, DEFAULT_WORKFLOWS, executeWorkflows
} from "./src/utils/workflows.js";
import { initAuth } from "./src/utils/init.js";
import { fmt, stageColors, getSalesTeam, exportCSV, addAuditEntry } from "./src/utils/helpers.js";
import { SOURCES, SourceBadge, SpAvatar } from "./src/components/shared/Badges.jsx";
import ActivityLog from "./src/components/pages/ActivityLog.jsx";
import WorkflowsPage from "./src/components/pages/WorkflowsPage.jsx";
import WebformsPage from "./src/components/pages/WebformsPage.jsx";
import RecycleBinPage from "./src/components/pages/RecycleBinPage.jsx";
import ContactsPage from "./src/components/pages/ContactsPage.jsx";
import UserManagement from "./src/components/pages/UserManagement.jsx";
import { getLeadProducts, getPrimaryProduct, getTotalQty, getLeadUnit, formatProductsSummary, leadHasProduct, leadProductMatchesSearch } from "./src/utils/lead-helpers.js";
import { revenueData, pipelineData, customerTypeData } from "./src/data/chart-data.js";
import { ALLOWED_IMAGE_TYPES, ALLOWED_DOC_TYPES, ALLOWED_CSV_TYPES, MAX_FILE_SIZE, MAX_LOGO_SIZE, validateFile } from "./src/utils/validation.js";
import { leadTypeConfig, Badge, StageDot } from "./src/components/shared/Badges.jsx";
import { SizePicker, SearchableProductDropdown, ProductLineItems } from "./src/components/shared/ProductPicker.jsx";
import { numberToWords, generateInvoiceHTML, generateSOHTML, generatePOHTML } from "./src/utils/print.js";
import Dashboard from "./src/components/pages/Dashboard.jsx";
import TasksPage from "./src/components/pages/TasksPage.jsx";
import PaymentsPage from "./src/components/pages/PaymentsPage.jsx";
import OpportunitiesPage from "./src/components/pages/OpportunitiesPage.jsx";
import OrdersPage from "./src/components/pages/OrdersPage.jsx";
import ProductCatalogPage from "./src/components/pages/ProductCatalogPage.jsx";
import SalesTeamPage from "./src/components/pages/SalesTeamPage.jsx";
import ReportsPage from "./src/components/pages/ReportsPage.jsx";
import ReportBuilderPage from "./src/components/pages/ReportBuilderPage.jsx";
import Leads from "./src/components/pages/LeadsPage.jsx";
import Organizations from "./src/components/pages/OrganizationsPage.jsx";
import Quotations from "./src/components/pages/QuotationsPage.jsx";
import SalesOrdersPage from "./src/components/pages/SalesOrdersPage.jsx";
import CalendarPage from "./src/components/pages/CalendarPage.jsx";
import DispatchTracking from "./src/components/pages/DispatchTrackingPage.jsx";
import LoginPage from "./src/components/pages/LoginPage.jsx";
import ElevenLabsPage from "./src/components/pages/ElevenLabsPage.jsx";
import MetaLeadsPage from "./src/components/pages/MetaLeadsPage.jsx";
import AIAgents from "./src/components/pages/AIAgentsPage.jsx";
import IndiaMart from "./src/components/pages/IndiaMartPage.jsx";

// Lead helpers extracted to ./src/utils/lead-helpers.js

// DEFAULT_PRODUCT_LIST imported from ./src/data/products-catalog.js

// Imported from ./src/constants.js

// ── Mock Data ─────────────────────────────────────────────────────────────────
const initialLeads = [
  { id: 1, company: "NHAI - NH48 Project", contact: "Dir. R.K. Verma", phone: "+91 11234 56789", email: "rk.verma@nhai.gov.in", type: "hot", stage: "Hot", value: 34000000, products: [{ product: "FT Flume", size: "H:1200", qty: 850 }], product: "FT Flume", productSize: "H:1200", qty: 850, location: "Delhi / Rajasthan", lastContact: "2026-02-28", nextFollowUp: "2026-03-03", notes: "Price negotiation ongoing. Decision by next week.", customerType: "Government / Municipality", source: "direct", assignedTo: "mayur", createdDate: "2026-02-15", quotationSentDate: "2026-02-18" },
  { id: 2, company: "L&T Construction", contact: "Kavita Patel", phone: "+91 22987 65432", email: "kavita.p@lntecc.com", type: "hot", stage: "Production", value: 15200000, products: [{ product: "Precast Box Culvert", size: "1200×1000", qty: 300 }], product: "Precast Box Culvert", productSize: "1200×1000", qty: 300, location: "Pune", lastContact: "2026-02-27", nextFollowUp: "2026-03-04", notes: "Production 60% complete. On schedule.", customerType: "Contractors & Builders", source: "reference", assignedTo: "rahul", createdDate: "2026-02-01", quotationSentDate: "2026-02-08" },
  { id: 3, company: "Reliance Industries - Jamnagar", contact: "Vivek Mishra", phone: "+91 22567 89123", email: "vivek.m@ril.com", type: "hot", stage: "Delivery", value: 7600000, products: [{ product: "U Shape Drain (Heavy)", size: "600×600", qty: 1200 }], product: "U Shape Drain (Heavy)", productSize: "600×600", qty: 1200, location: "Jamnagar, Gujarat", lastContact: "2026-02-28", nextFollowUp: "2026-03-01", notes: "Final batch dispatch tomorrow.", customerType: "Large Manufacturing Industry", source: "direct", assignedTo: "prashant", createdDate: "2026-01-28", quotationSentDate: "2026-02-05" },
  { id: 4, company: "Surat Municipal Corporation", contact: "IAS Priya Sharma", phone: "+91 261 000 1234", email: "priya.s@suratmunicipal.gov.in", type: "warm", stage: "Quotation Shared", value: 12500000, products: [{ product: "U Shape Drain (Light)", size: "600×300", qty: 2200 }], product: "U Shape Drain (Light)", productSize: "600×300", qty: 2200, location: "Surat, Gujarat", lastContact: "2026-02-25", nextFollowUp: "2026-03-05", notes: "Government drainage project. Awaiting approval.", customerType: "Government / Municipality", source: "indiamart", assignedTo: "prashant", createdDate: "2026-02-18", quotationSentDate: "2026-02-20" },
  { id: 5, company: "Adani Wilmar - Mundra", contact: "Sanjay Joshi", phone: "+91 79456 78901", email: "s.joshi@adaniwilmar.com", type: "warm", stage: "Planning Site Visit", value: 6300000, products: [{ product: "Earth Retaining Wall", size: "H:1800", qty: 500 }], product: "Earth Retaining Wall", productSize: "H:1800", qty: 500, location: "Mundra, Gujarat", lastContact: "2026-02-20", nextFollowUp: "2026-03-06", notes: "Plant boundary wall requirement. Site visit planned.", customerType: "Large Manufacturing Industry", source: "meta", assignedTo: "prashant", createdDate: "2026-02-18", quotationSentDate: null },
  { id: 6, company: "Vikram Solar", contact: "Anand Mehta", phone: "+91 79234 56789", email: "anand@vikramsolar.com", type: "warm", stage: "Under Discussion", value: 4800000, products: [{ product: "Compound Wall (RCC Prestressed)", size: "H:2400", qty: 1200 }], product: "Compound Wall (RCC Prestressed)", productSize: "H:2400", qty: 1200, location: "Rajkot, Gujarat", lastContact: "2026-02-22", nextFollowUp: "2026-03-07", notes: "Solar farm compound wall. Competitive pricing needed.", customerType: "Large Manufacturing Industry", source: "justdial", assignedTo: "prashant", createdDate: "2026-02-16", quotationSentDate: "2026-02-22" },
  { id: 7, company: "NTPC - Power Project", contact: "Dir. S. Kumar", phone: "+91 11456 78901", email: "s.kumar@ntpc.co.in", type: "warm", stage: "BOQ Submit", value: 18900000, products: [{ product: "Precast Box Culvert", size: "Custom", qty: 400 }], product: "Precast Box Culvert", productSize: "Custom", qty: 400, location: "Bhopal, Madhya Pradesh", lastContact: "2026-02-19", nextFollowUp: "2026-03-08", notes: "Custom sizes needed. Engineer meeting on 10 Mar.", customerType: "Government / Municipality", source: "direct", assignedTo: "deepak", createdDate: "2026-02-10", quotationSentDate: "2026-02-15" },
  { id: 8, company: "Tata Motors - Sanand Plant", contact: "Rohan Shah", phone: "+91 79345 67890", email: "r.shah@tatamotors.com", type: "cold", stage: "Follow Up", value: 3200000, products: [{ product: "U Shape Drain (Heavy)", size: "450×450", qty: 600 }], product: "U Shape Drain (Heavy)", productSize: "450×450", qty: 600, location: "Sanand, Gujarat", lastContact: "2026-02-10", nextFollowUp: "2026-03-12", notes: "Not responding. Re-engage with updated catalogue.", customerType: "Large Manufacturing Industry", source: "indiamart", assignedTo: "prashant", createdDate: "2026-02-05", quotationSentDate: null },
  { id: 9, company: "NHSRCL (Bullet Train)", contact: "Project Head V. Rao", phone: "+91 79123 45678", email: "v.rao@nhsrcl.in", type: "hot", stage: "Purchase Order", value: 48000000, products: [{ product: "FT Flume", size: "H:1500", qty: 1800 }], product: "FT Flume", productSize: "H:1500", qty: 1800, location: "Surat, Gujarat", lastContact: "2026-02-26", nextFollowUp: "2026-03-03", notes: "Major NHSRCL order. PO received. Production planning in progress.", customerType: "Government / Municipality", source: "direct", assignedTo: "prashant", createdDate: "2026-02-01", quotationSentDate: "2026-02-10" },
  { id: 10, company: "Godrej & Boyce - Plant", contact: "Deepa Nair", phone: "+91 22456 78012", email: "deepa@godrejboyce.com", type: "cold", stage: "Quotation Shared", value: 2100000, products: [{ product: "Compound Wall (RCC Prestressed)", size: "H:2100", qty: 800 }], product: "Compound Wall (RCC Prestressed)", productSize: "H:2100", qty: 800, location: "Mumbai, Maharashtra", lastContact: "2026-02-05", nextFollowUp: "2026-03-15", notes: "Comparing with local competitors.", customerType: "Contractors & Builders", source: "meta", assignedTo: "rahul", createdDate: "2026-01-28", quotationSentDate: "2026-02-08" },
  { id: 11, company: "Dedicated Freight Corridor", contact: "Eng. Rajesh Mistry", phone: "+91 11567 89012", email: "rmistry@dfccil.com", type: "hot", stage: "Payment Collected", value: 9500000, products: [{ product: "Precast Box Culvert", size: "1000×1000", qty: 180 }], product: "Precast Box Culvert", productSize: "1000×1000", qty: 180, location: "Gujarat Section", lastContact: "2026-02-15", nextFollowUp: null, notes: "Project completed. Final payment received.", customerType: "Government / Municipality", source: "direct", assignedTo: "prashant", createdDate: "2026-01-05", quotationSentDate: "2026-01-10" },
];

const initialTasks = [
  { id: 1, title: "Follow up with Surat Municipal Corp on drainage quotation", dueDate: "2026-03-05", priority: "high", done: false, company: "Surat Municipal Corporation" },
  { id: 2, title: "Send L&T production progress report (60% complete)", dueDate: "2026-03-04", priority: "high", done: false, company: "L&T Construction" },
  { id: 3, title: "Prepare revised pricing for NHAI negotiation", dueDate: "2026-03-03", priority: "high", done: false, company: "NHAI - NH48 Project" },
  { id: 4, title: "Schedule NTPC engineer meeting - custom box culvert sizes", dueDate: "2026-03-08", priority: "high", done: false, company: "NTPC - Power Project" },
  { id: 5, title: "Confirm Reliance final delivery batch dispatch", dueDate: "2026-03-01", priority: "high", done: false, company: "Reliance Industries - Jamnagar" },
  { id: 6, title: "NHSRCL - Initiate production planning for 1800 FT Flumes", dueDate: "2026-03-03", priority: "high", done: false, company: "NHSRCL (Bullet Train)" },
  { id: 7, title: "Site visit to Adani Wilmar - Earth Retaining Wall requirement", dueDate: "2026-03-06", priority: "medium", done: false, company: "Adani Wilmar - Mundra" },
  { id: 8, title: "Re-engage Tata Motors Sanand - send updated brochure", dueDate: "2026-03-12", priority: "medium", done: false, company: "Tata Motors - Sanand Plant" },
  { id: 9, title: "Send Vikram Solar competitive compound wall pricing", dueDate: "2026-03-07", priority: "medium", done: false, company: "Vikram Solar" },
  { id: 10, title: "Send project completion certificate to DFC", dueDate: "2026-03-10", priority: "low", done: true, company: "Dedicated Freight Corridor" },
];


const initialPayments = [
  { id: "TI-INV-001", company: "NHSRCL (Bullet Train)", amount: 24000000, type: "Advance (50%)", status: "Received", date: "2026-02-12", dueDate: "2026-02-12" },
  { id: "TI-INV-002", company: "L&T Construction", amount: 7600000, type: "Advance (50%)", status: "Received", date: "2026-02-10", dueDate: "2026-02-10" },
  { id: "TI-INV-003", company: "Reliance Industries - Jamnagar", amount: 7600000, type: "Full Payment", status: "Received", date: "2026-02-20", dueDate: "2026-02-20" },
  { id: "TI-INV-004", company: "Dedicated Freight Corridor", amount: 9500000, type: "Full Payment", status: "Received", date: "2026-02-15", dueDate: "2026-02-15" },
  { id: "TI-INV-005", company: "NHSRCL (Bullet Train)", amount: 24000000, type: "Balance (50%)", status: "Pending", date: null, dueDate: "2026-05-01" },
  { id: "TI-INV-006", company: "L&T Construction", amount: 7600000, type: "Balance (50%)", status: "Pending", date: null, dueDate: "2026-04-01" },
  { id: "TI-INV-007", company: "NHAI - NH48 Project", amount: 17000000, type: "Advance (50%)", status: "Awaiting PO", date: null, dueDate: "2026-03-25" },
];

const initialDispatches = [
  { id: 1, leadId: 2, qty: 100, dispatchDate: "2026-02-15", transporter: "Shree Maruti Transport", vehicleNo: "GJ-05-CX-4521", driverName: "Ramesh Patel", driverPhone: "+91 98765 43210", challanNo: "DC-2026-001", notes: "First batch - 100 box culverts" },
  { id: 2, leadId: 2, qty: 80, dispatchDate: "2026-02-22", transporter: "VRL Logistics", vehicleNo: "GJ-05-AZ-7832", driverName: "Suresh Kumar", driverPhone: "+91 97654 32109", challanNo: "DC-2026-002", notes: "Second batch - 80 box culverts" },
  { id: 3, leadId: 3, qty: 300, dispatchDate: "2026-02-10", transporter: "Navkar Transport", vehicleNo: "GJ-21-BN-1245", driverName: "Kamlesh Solanki", driverPhone: "+91 96543 21098", challanNo: "DC-2026-003", notes: "Batch 1 - heavy drains 600\u00d7600" },
  { id: 4, leadId: 3, qty: 250, dispatchDate: "2026-02-18", transporter: "Navkar Transport", vehicleNo: "GJ-21-BN-1245", driverName: "Kamlesh Solanki", driverPhone: "+91 96543 21098", challanNo: "DC-2026-004", notes: "Batch 2 - heavy drains 600\u00d7600" },
  { id: 5, leadId: 3, qty: 250, dispatchDate: "2026-02-25", transporter: "Shree Maruti Transport", vehicleNo: "GJ-05-DX-9988", driverName: "Bhavesh Rathod", driverPhone: "+91 95432 10987", challanNo: "DC-2026-005", notes: "Batch 3 - heavy drains 600\u00d7600" },
  { id: 6, leadId: 11, qty: 100, dispatchDate: "2026-01-20", transporter: "VRL Logistics", vehicleNo: "GJ-05-AZ-7832", driverName: "Suresh Kumar", driverPhone: "+91 97654 32109", challanNo: "DC-2026-006", notes: "DFC Phase 1 delivery" },
  { id: 7, leadId: 11, qty: 80, dispatchDate: "2026-02-05", transporter: "Gati Transport", vehicleNo: "GJ-06-KP-3344", driverName: "Vijay Parmar", driverPhone: "+91 94321 09876", challanNo: "DC-2026-007", notes: "DFC final batch - project complete" },
];

// Chart data extracted to ./src/data/chart-data.js

let SALES_TEAM = [...DEFAULT_SALES_TEAM];

// ── Auth, Permissions & Audit Trail ──────────────────────────────────────────
// Imported from ./src/utils/auth.js and ./src/utils/security.js

// Imported from ./src/constants.js

// Imported from ./src/utils/storage.js


SALES_TEAM = getSalesTeam();

let PRODUCT_LIST = (lsGet(LS_KEYS.products, null) || DEFAULT_PRODUCT_LIST)
  .map(p => Array.isArray(p) ? { name: p[0], category: p[1], unit: p[2], id: p[3] } : p);




const assignSalesperson = (location = "", state = "") => {
  const loc = (location + " " + state).toLowerCase();
  for (const sp of SALES_TEAM) {
    if (sp.regions.some(r => loc.includes(r))) return sp.id;
    if (sp.states.some(s => loc.includes(s))) return sp.id;
  }
  return "prashant"; // Default to Prashant bhai
};

const getSalesperson = (id) => SALES_TEAM.find(s => s.id === id) || SALES_TEAM[0];




// Validation extracted to ./src/utils/validation.js

// leadTypeConfig, Badge, StageDot extracted to ./src/components/shared/Badges.jsx

// Card, Input, Select, Btn imported from ./src/components/shared/UIComponents.jsx

// SizePicker, SearchableProductDropdown, ProductLineItems extracted to ./src/components/shared/ProductPicker.jsx

// Dashboard extracted to ./src/components/pages/Dashboard.jsx

// ── LEADS ─────────────────────────────────────────────────────────────────────
const normalizePhone = p => (p || "").replace(/[\s\-\+\(\)]/g, "");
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
  leads.forEach(l => {
    if (l.id === excludeId) return;
    if (fCompany && l.company.toLowerCase() === fCompany) matches.push({ lead: l, field: "company" });
    else if (fPhone && fPhone.length > 5 && normalizePhone(l.phone) === fPhone) matches.push({ lead: l, field: "phone" });
    else if (fEmail && l.email && l.email.toLowerCase() === fEmail) matches.push({ lead: l, field: "email" });
  });
  return matches;
};



// Tasks extracted to ./src/components/pages/TasksPage.jsx


// Payments extracted to ./src/components/pages/PaymentsPage.jsx

// Opportunities extracted to ./src/components/pages/OpportunitiesPage.jsx

// ── CONTACTS MODULE ──────────────────────────────────────────────────────────

// ── ACTIVITY LOG ─────────────────────────────────────────────────────────────


// ── SETTINGS PAGE ────────────────────────────────────────────────────────────
// ── EMAIL SETTINGS TAB ────────────────────────────────────────────────────────
const EmailSettingsTab = () => {
  const toast = useToast();
  const [smtp, setSmtp] = useState(() => lsGet(LS_KEYS.smtpConfig, DEFAULT_SMTP_CONFIG));
  const [templates, setTemplates] = useState(() => lsGet(LS_KEYS.emailTemplates, DEFAULT_EMAIL_TEMPLATES));
  const [expandedTpl, setExpandedTpl] = useState(null);
  const [editTpl, setEditTpl] = useState({});
  const [previewTpl, setPreviewTpl] = useState(null);
  const [showLog, setShowLog] = useState(false);
  const emailLog = lsGet(LS_KEYS.emailLog, []);
  const MERGE_TAGS = ["company", "contact", "amount", "date", "salesperson", "phone", "email", "quotationNo", "soNumber", "title", "priority", "source"];
  const sampleData = { company: "NHAI - NH48 Project", contact: "Rajesh Kumar", amount: "₹34,00,000", date: "2026-03-22", salesperson: "Prashant Bhai", phone: "+91 98765 00001", email: "rajesh@nhai.gov.in", quotationNo: "TI-Q-2026-001", soNumber: "TI-SO-2026-001", title: "Follow-up call", priority: "High", source: "IndiaMart" };

  const saveSmtp = () => { lsSet(LS_KEYS.smtpConfig, smtp); toast?.showToast("SMTP configuration saved", "success"); };
  const testConnection = () => { toast?.showToast("Testing connection...", "info"); setTimeout(() => toast?.showToast("Connection successful (simulated)", "success"), 1200); };

  const openEdit = (tpl) => { setExpandedTpl(tpl.id === expandedTpl ? null : tpl.id); setEditTpl({ ...tpl }); };
  const saveTpl = () => {
    const updated = templates.map(t => t.id === editTpl.id ? { ...editTpl, lastEdited: new Date().toISOString() } : t);
    setTemplates(updated); lsSet(LS_KEYS.emailTemplates, updated);
    toast?.showToast("Template saved", "success"); setExpandedTpl(null);
  };
  const toggleTpl = (id) => {
    const updated = templates.map(t => t.id === id ? { ...t, enabled: !t.enabled } : t);
    setTemplates(updated); lsSet(LS_KEYS.emailTemplates, updated);
  };
  const sendTest = () => {
    const tpl = templates.find(t => t.id === editTpl.id);
    if (!tpl) return;
    const resolved = resolveTemplate(editTpl, sampleData);
    simulateSendEmail("test@example.com", resolved.subject, resolved.body, { triggeredBy: "manual", templateId: tpl.id });
    toast?.showToast("Test email sent (simulated) to test@example.com", "success");
  };

  const smtpField = (label, key, type = "text") => (
    <div>
      <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>{label}</label>
      <input type={type} value={smtp[key] || ""} onChange={e => setSmtp({ ...smtp, [key]: type === "number" ? Number(e.target.value) : e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, outline: "none", fontFamily: "inherit" }} />
    </div>
  );

  return (
    <div>
      {/* SMTP Configuration */}
      <Card style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ color: T.text, fontSize: 15, fontWeight: 700, margin: "0 0 14px" }}>SMTP Configuration</h3>
        <div style={{ ...S.grid3, marginBottom: 14 }}>
          {smtpField("SMTP Host", "host")}
          {smtpField("Port", "port", "number")}
          <div>
            <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Encryption</label>
            <select value={smtp.encryption} onChange={e => setSmtp({ ...smtp, encryption: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
              <option value="tls">TLS</option><option value="ssl">SSL</option><option value="none">None</option>
            </select>
          </div>
        </div>
        <div style={{ ...S.grid2, marginBottom: 14 }}>
          {smtpField("Username / Email", "username")}
          {smtpField("Password", "password", "password")}
        </div>
        <div style={{ ...S.grid2, marginBottom: 14 }}>
          {smtpField("From Name", "fromName")}
          {smtpField("From Email", "fromEmail")}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Btn onClick={saveSmtp}>Save SMTP Config</Btn>
          <Btn variant="ghost" onClick={testConnection}>Test Connection</Btn>
        </div>
      </Card>

      {/* Email Templates */}
      <Card style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h3 style={{ color: T.text, fontSize: 15, fontWeight: 700, margin: 0 }}>Email Templates ({templates.length})</h3>
          <button onClick={() => setShowLog(!showLog)} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "6px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
            {showLog ? "Templates" : `Email Log (${emailLog.length})`}
          </button>
        </div>

        {showLog ? (
          <div>
            {emailLog.length === 0 ? <p style={{ color: T.muted, fontSize: 13, textAlign: "center", padding: 20 }}>No emails sent yet.</p> : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr>
                  {["Time", "Template", "To", "Subject", "Status", "Triggered By"].map(h => <th key={h} style={{ padding: "8px 10px", textAlign: "left", fontSize: 10, fontWeight: 700, color: T.muted, textTransform: "uppercase", borderBottom: `1px solid ${T.border}` }}>{h}</th>)}
                </tr></thead>
                <tbody>{emailLog.slice(0, 50).map(log => (
                  <tr key={log.id}>
                    <td style={{ padding: "6px 10px", fontSize: 11, color: T.muted, borderBottom: `1px solid ${T.border}08` }}>{new Date(log.timestamp).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                    <td style={{ padding: "6px 10px", fontSize: 12, color: T.text, borderBottom: `1px solid ${T.border}08` }}>{log.templateId || "—"}</td>
                    <td style={{ padding: "6px 10px", fontSize: 12, color: T.text, borderBottom: `1px solid ${T.border}08` }}>{log.to}</td>
                    <td style={{ padding: "6px 10px", fontSize: 12, color: T.text, borderBottom: `1px solid ${T.border}08`, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{log.subject}</td>
                    <td style={{ padding: "6px 10px", borderBottom: `1px solid ${T.border}08` }}><span style={{ background: `${T.green}20`, color: T.green, padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600 }}>{log.status}</span></td>
                    <td style={{ padding: "6px 10px", fontSize: 11, color: T.muted, borderBottom: `1px solid ${T.border}08` }}>{log.triggeredBy}</td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {templates.map(tpl => (
              <div key={tpl.id}>
                <div onClick={() => openEdit(tpl)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: expandedTpl === tpl.id ? `${T.accent}08` : T.surface, border: `1px solid ${expandedTpl === tpl.id ? T.accent + "30" : T.border}`, borderRadius: 8, cursor: "pointer" }}>
                  <MailOpen size={14} color={tpl.enabled ? T.accent : T.muted} />
                  <div style={{ flex: 1 }}>
                    <span style={{ color: T.text, fontSize: 13, fontWeight: 600 }}>{tpl.name}</span>
                    <span style={{ color: T.muted, fontSize: 11, marginLeft: 10 }}>{tpl.subject.substring(0, 50)}{tpl.subject.length > 50 ? "..." : ""}</span>
                  </div>
                  <button onClick={e => { e.stopPropagation(); toggleTpl(tpl.id); }} style={{ background: tpl.enabled ? `${T.green}20` : `${T.hot}20`, border: "none", borderRadius: 12, padding: "3px 10px", cursor: "pointer", color: tpl.enabled ? T.green : T.hot, fontSize: 10, fontWeight: 700 }}>{tpl.enabled ? "ON" : "OFF"}</button>
                  <ChevronRight size={14} color={T.muted} style={{ transform: expandedTpl === tpl.id ? "rotate(90deg)" : "none", transition: "0.2s" }} />
                </div>
                {expandedTpl === tpl.id && (
                  <div style={{ padding: 16, marginTop: 4, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8 }}>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Subject</label>
                      <input value={editTpl.subject || ""} onChange={e => setEditTpl({ ...editTpl, subject: e.target.value })} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, outline: "none", fontFamily: "inherit" }} />
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Merge Tags</label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {MERGE_TAGS.map(tag => <button key={tag} onClick={() => setEditTpl({ ...editTpl, body: (editTpl.body || "") + `{{${tag}}}` })} style={{ background: T.accentDim, border: `1px solid ${T.accent}20`, borderRadius: 4, padding: "2px 8px", cursor: "pointer", color: T.accent, fontSize: 10, fontFamily: "monospace" }}>{`{{${tag}}}`}</button>)}
                      </div>
                    </div>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Body (HTML)</label>
                      <textarea value={editTpl.body || ""} onChange={e => setEditTpl({ ...editTpl, body: e.target.value })} rows={10} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, outline: "none", fontFamily: "monospace", resize: "vertical" }} />
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Btn onClick={saveTpl}>Save Template</Btn>
                      <Btn variant="ghost" onClick={() => setPreviewTpl(editTpl)}>Preview</Btn>
                      <Btn variant="ghost" onClick={sendTest}>Send Test</Btn>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Preview Modal */}
      {previewTpl && (
        <div role="dialog" aria-label="Email template preview" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setPreviewTpl(null)}>
          <Card style={{ width: 700, maxHeight: "85vh", overflow: "auto", padding: 0 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", borderBottom: `1px solid ${T.border}` }}>
              <div><p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>Email Preview</p><p style={{ color: T.muted, fontSize: 12, margin: "2px 0 0" }}>Subject: {resolveTemplate(previewTpl, sampleData).subject}</p></div>
              <button onClick={() => setPreviewTpl(null)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button>
            </div>
            <div style={{ padding: 20, background: "#fff", color: "#222", fontSize: 14, lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: sanitizeHTML(resolveTemplate(previewTpl, sampleData).body) }} />
          </Card>
        </div>
      )}
    </div>
  );
};

// ── WORKFLOWS PAGE ────────────────────────────────────────────────────────────

const SettingsPage = ({ aiProps }) => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("company");
  const [aiSubTab, setAiSubTab] = useState("agents");
  const [companyProfile, setCompanyProfile] = useState(() => lsGet(LS_KEYS.companyProfile, DEFAULT_COMPANY_PROFILE));
  const [companySaveMsg, setCompanySaveMsg] = useState("");
  const [notifPrefs, setNotifPrefs] = useState(() => lsGet(LS_KEYS.notificationPrefs, DEFAULT_NOTIFICATION_PREFS));
  const [notifSaveMsg, setNotifSaveMsg] = useState("");
  const [stages, setStages] = useState(() => lsGet(LS_KEYS.leadStages, DEFAULT_LEAD_STAGES));
  const [editingStage, setEditingStage] = useState(null);
  const [newStageName, setNewStageName] = useState("");
  const [newStageColor, setNewStageColor] = useState("#1a8cff");
  const [pipelineSaveMsg, setPipelineSaveMsg] = useState("");
  const [tcQuote, setTcQuote] = useState(() => lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).quotation || DEFAULT_TERMS.quotation);
  const [tcSO, setTcSO] = useState(() => lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).salesOrder || DEFAULT_TERMS.salesOrder);
  const [tcSaveMsg, setTcSaveMsg] = useState("");

  if (currentUser?.role !== "admin") return <div style={{ padding: 48, textAlign: "center", color: T.muted }}>Access denied. Admin only.</div>;

  const tabs = [
    { id: "company", label: "Company Profile", icon: Building },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "pipeline", label: "Lead Pipeline", icon: Layers },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "users", label: "User Management", icon: UserCog },
    { id: "terms", label: "Terms & Conditions", icon: FileText },
    { id: "email", label: "Email", icon: Mail },
    { id: "roles", label: "Roles & Hierarchy", icon: Crown },
    { id: "numbering", label: "Auto-Numbering", icon: Hash },
    { id: "loginhistory", label: "Login History", icon: Shield },
    { id: "recurring", label: "Recurring Invoices", icon: Repeat },
    { id: "ai", label: "AI", icon: Bot },
  ];

  const saveCompanyProfile = () => {
    lsSet(LS_KEYS.companyProfile, companyProfile);
    setCompanySaveMsg("Company profile saved!");
    setTimeout(() => setCompanySaveMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const saveNotifPrefs = () => {
    lsSet(LS_KEYS.notificationPrefs, notifPrefs);
    setNotifSaveMsg("Notification preferences saved!");
    setTimeout(() => setNotifSaveMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const updateStage = (index, field, value) => {
    const updated = stages.map((s, i) => i === index ? { ...s, [field]: value } : s);
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
  };

  const moveStage = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= stages.length) return;
    const updated = [...stages];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
  };

  const addStage = () => {
    if (!newStageName.trim()) return;
    const updated = [...stages, { name: newStageName.trim(), color: newStageColor }];
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
    setNewStageName("");
    setNewStageColor("#1a8cff");
    setPipelineSaveMsg("Stage added!");
    setTimeout(() => setPipelineSaveMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const removeStage = (index) => {
    if (stages.length <= 2) return;
    const updated = stages.filter((_, i) => i !== index);
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
  };

  const toggleNotif = (key) => {
    const updated = { ...notifPrefs, [key]: !notifPrefs[key] };
    setNotifPrefs(updated);
    lsSet(LS_KEYS.notificationPrefs, updated);
  };

  const notifToggleBtn = (key, on) => ({
    display: "flex", alignItems: "center", gap: 6,
    background: on ? `${T.green}15` : T.surface, border: `1px solid ${on ? T.green + "40" : T.border}`,
    borderRadius: 8, padding: "6px 14px", cursor: "pointer", color: on ? T.green : T.muted,
    fontSize: 11, fontWeight: 700, fontFamily: "inherit",
  });

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 18 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Settings</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Manage company profile, pipeline, notifications, users, and AI integrations</p>
      </div>

      {/* Tab Bar */}
      <div style={{ display: "flex", gap: 0, marginBottom: 20, borderBottom: `1px solid ${T.border}` }}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              display: "flex", alignItems: "center", gap: 7, padding: "10px 18px", border: "none", cursor: "pointer",
              background: "transparent", color: active ? T.accent : T.muted, fontSize: 13, fontWeight: active ? 700 : 500,
              fontFamily: "inherit", borderBottom: active ? `2px solid ${T.accent}` : "2px solid transparent", marginBottom: -1,
            }}><Icon size={15} /> {tab.label}</button>
          );
        })}
      </div>

      {/* ─── Company Profile Tab ─── */}
      {activeTab === "company" && (
        <Card style={{ padding: 24, maxWidth: 640 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 16px" }}>Company Information</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Company Name" value={companyProfile.name} onChange={e => setCompanyProfile(p => ({ ...p, name: e.target.value }))} placeholder="Your company name" />
            <Input label="Address" value={companyProfile.address} onChange={e => setCompanyProfile(p => ({ ...p, address: e.target.value }))} placeholder="Street address" />
            <div style={S.grid2g14}>
              <Input label="City" value={companyProfile.city} onChange={e => setCompanyProfile(p => ({ ...p, city: e.target.value }))} placeholder="e.g. Surat" />
              <Input label="State" value={companyProfile.state} onChange={e => setCompanyProfile(p => ({ ...p, state: e.target.value }))} placeholder="e.g. Gujarat" />
            </div>
            <div style={S.grid2g14}>
              <Input label="GST Number" value={companyProfile.gst} onChange={e => setCompanyProfile(p => ({ ...p, gst: e.target.value }))} placeholder="e.g. 24AAACT1234F1ZH" />
              <Input label="Phone" value={companyProfile.phone} onChange={e => setCompanyProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+91 97265 81000" />
            </div>
            <Input label="Email" value={companyProfile.email} onChange={e => setCompanyProfile(p => ({ ...p, email: e.target.value }))} placeholder="info@trilokinfratech.com" />
            <div>
              <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 6 }}>Company Logo</label>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 72, height: 72, borderRadius: 10, border: `2px dashed ${T.border}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", background: T.surface, flexShrink: 0 }}>
                  {companyProfile.logoData ? (
                    <img src={companyProfile.logoData} alt="Logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  ) : (
                    <Image size={24} style={{ color: T.muted }} />
                  )}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 14px", background: T.accentDim, color: T.accent, border: `1px solid ${T.accent}30`, borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                    <Upload size={13} /> Upload Logo
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const err = validateFile(file, { allowedTypes: ALLOWED_IMAGE_TYPES, maxSize: MAX_LOGO_SIZE, label: "Logo" });
                      if (err) { alert(err); return; }
                      const reader = new FileReader();
                      reader.onload = () => setCompanyProfile(p => ({ ...p, logoData: reader.result }));
                      reader.readAsDataURL(file);
                    }} />
                  </label>
                  {companyProfile.logoData && (
                    <button onClick={() => setCompanyProfile(p => ({ ...p, logoData: "" }))} style={{ background: "none", border: "none", color: T.hot, fontSize: 11, cursor: "pointer", fontFamily: "inherit", textAlign: "left", padding: 0 }}>Remove logo</button>
                  )}
                  <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>PNG, JPG or SVG. Max 500KB.</p>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 4 }}>
              <Btn onClick={saveCompanyProfile}>Save Profile</Btn>
              {companySaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>{companySaveMsg}</span>}
            </div>
          </div>
        </Card>
      )}

      {/* ─── Appearance Tab ─── */}
      {activeTab === "appearance" && (
        <Card style={{ padding: 24, maxWidth: 640 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 16px" }}>Theme</p>
          <div style={S.grid2g14}>
            {[
              { id: "dark", label: "Dark Mode", icon: Moon, desc: "Dark background with light text", colors: { bg: "#080b12", card: "#111927", text: "#e8eef6", accent: "#1a8cff" } },
              { id: "light", label: "Light Mode", icon: Sun, desc: "Light background with dark text", colors: { bg: "#f0f2f5", card: "#ffffff", text: "#1a1d23", accent: "#1a8cff" } },
            ].map(theme => {
              const active = _savedTheme === theme.id;
              const Icon = theme.icon;
              return (
                <div key={theme.id} onClick={() => { localStorage.setItem("trilok_theme", theme.id); window.location.reload(); }}
                  style={{ padding: 16, borderRadius: 10, border: `2px solid ${active ? T.accent : T.border}`, background: active ? T.accentDim : T.surface, cursor: "pointer", transition: "all 0.15s" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <Icon size={16} style={{ color: active ? T.accent : T.muted }} />
                    <span style={{ color: active ? T.accent : T.text, fontSize: 14, fontWeight: 700 }}>{theme.label}</span>
                    {active && <CheckCircle size={14} style={{ color: T.accent, marginLeft: "auto" }} />}
                  </div>
                  <div style={{ width: "100%", height: 48, borderRadius: 6, background: theme.colors.bg, border: `1px solid ${T.border}`, overflow: "hidden", display: "flex", alignItems: "center", padding: "0 8px", gap: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: theme.colors.accent }} />
                    <div style={{ flex: 1, height: 6, borderRadius: 3, background: theme.colors.card, border: `1px solid ${theme.id === "dark" ? "#1e2d42" : "#dce1e8"}` }} />
                    <div style={{ width: 24, height: 6, borderRadius: 3, background: theme.colors.text, opacity: 0.3 }} />
                  </div>
                  <p style={{ color: T.muted, fontSize: 11, margin: "8px 0 0" }}>{theme.desc}</p>
                </div>
              );
            })}
          </div>
          {companyProfile.logoData && (
            <>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "24px 0 12px" }}>Logo Preview</p>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                <img src={companyProfile.logoData} alt="Logo" style={{ width: 40, height: 40, objectFit: "contain", borderRadius: 6 }} />
                <span style={{ color: T.text, fontSize: 13, fontWeight: 700 }}>{companyProfile.name || "Your Company"}</span>
              </div>
            </>
          )}
        </Card>
      )}

      {/* ─── Lead Pipeline Tab ─── */}
      {activeTab === "pipeline" && (
        <div style={{ maxWidth: 640 }}>
          <Card style={{ padding: 24 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 16px" }}>Pipeline Stages</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {stages.map((stage, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                  <span style={{ color: T.muted, fontSize: 12, fontWeight: 700, width: 20, textAlign: "center" }}>{idx + 1}</span>
                  <input type="color" value={stage.color} onChange={e => updateStage(idx, "color", e.target.value)} style={{ width: 28, height: 28, border: "none", borderRadius: 4, cursor: "pointer", background: "transparent" }} />
                  {editingStage === idx ? (
                    <input value={stage.name} onChange={e => updateStage(idx, "name", e.target.value)} onBlur={() => setEditingStage(null)} onKeyDown={e => e.key === "Enter" && setEditingStage(null)} autoFocus
                      style={{ flex: 1, background: T.card, border: `1px solid ${T.accent}`, borderRadius: 6, padding: "5px 10px", color: T.text, fontSize: 13, fontFamily: "inherit", outline: "none" }} />
                  ) : (
                    <span onClick={() => setEditingStage(idx)} style={{ flex: 1, color: T.text, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{stage.name}</span>
                  )}
                  <div style={{ display: "flex", gap: 4 }}>
                    <button onClick={() => moveStage(idx, -1)} disabled={idx === 0} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 4, padding: "4px 8px", cursor: idx === 0 ? "not-allowed" : "pointer", color: T.muted, fontSize: 11, fontFamily: "inherit", opacity: idx === 0 ? 0.3 : 1 }}>Up</button>
                    <button onClick={() => moveStage(idx, 1)} disabled={idx === stages.length - 1} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 4, padding: "4px 8px", cursor: idx === stages.length - 1 ? "not-allowed" : "pointer", color: T.muted, fontSize: 11, fontFamily: "inherit", opacity: idx === stages.length - 1 ? 0.3 : 1 }}>Down</button>
                    <button onClick={() => removeStage(idx)} aria-label="Close" disabled={stages.length <= 2} style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 4, padding: "4px 8px", cursor: stages.length <= 2 ? "not-allowed" : "pointer", color: T.hot, fontSize: 11, fontFamily: "inherit", opacity: stages.length <= 2 ? 0.3 : 1 }}><X size={11} /></button>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 14, alignItems: "flex-end" }}>
              <input type="color" value={newStageColor} onChange={e => setNewStageColor(e.target.value)} style={{ width: 28, height: 28, border: "none", borderRadius: 4, cursor: "pointer", background: "transparent", marginBottom: 2 }} />
              <div style={{ flex: 1 }}>
                <Input label="New Stage Name" value={newStageName} onChange={e => setNewStageName(e.target.value)} placeholder="e.g. Quality Check" />
              </div>
              <Btn variant="ghost" onClick={addStage} style={{ padding: "9px 14px" }}><Plus size={13} /> Add</Btn>
            </div>
            {pipelineSaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600, marginTop: 8, display: "block" }}>{pipelineSaveMsg}</span>}
          </Card>
          <p style={{ color: T.muted, fontSize: 11, marginTop: 10 }}>Note: Renaming or reordering stages affects display only. Existing leads retain their current stage values.</p>
        </div>
      )}

      {/* ─── Notifications Tab ─── */}
      {activeTab === "notifications" && (
        <Card style={{ padding: 24, maxWidth: 640 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 16px" }}>Notification Preferences</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { key: "followUpReminder", label: "Follow-up Reminders", desc: "Show reminders for upcoming follow-up dates" },
              { key: "overdueAlert", label: "Overdue Task Alerts", desc: "Highlight overdue tasks and show alerts" },
              { key: "emailNotifications", label: "Email Notifications", desc: "Receive email alerts (requires SMTP setup in AI Agents)" },
            ].map(({ key, label, desc }) => (
              <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                <div>
                  <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{label}</p>
                  <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{desc}</p>
                </div>
                <button onClick={() => toggleNotif(key)} style={notifToggleBtn(key, notifPrefs[key])}>
                  {notifPrefs[key] ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                  {notifPrefs[key] ? "ON" : "OFF"}
                </button>
              </div>
            ))}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <div>
                <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>Reminder Days Before Due</p>
                <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>How many days before due date to show reminder</p>
              </div>
              <select value={notifPrefs.reminderDaysBefore} onChange={e => { const updated = { ...notifPrefs, reminderDaysBefore: Number(e.target.value) }; setNotifPrefs(updated); lsSet(LS_KEYS.notificationPrefs, updated); }}
                style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 12px", color: T.text, fontSize: 13, fontFamily: "inherit" }}>
                {[1, 2, 3, 5, 7].map(d => <option key={d} value={d}>{d} day{d > 1 ? "s" : ""}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 4 }}>
              <Btn onClick={saveNotifPrefs}>Save Preferences</Btn>
              {notifSaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>{notifSaveMsg}</span>}
            </div>
          </div>
        </Card>
      )}

      {/* ─── User Management Tab ─── */}
      {activeTab === "users" && <UserManagement onSalesTeamUpdate={(t) => { SALES_TEAM = t; }} />}

      {/* ─── Terms & Conditions Tab ─── */}
      {activeTab === "terms" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <Card style={{ padding: 24 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px" }}>Quotation Terms & Conditions</p>
            <p style={{ color: T.muted, fontSize: 12, margin: "0 0 14px" }}>These terms auto-populate on every new quotation PDF. One term per line.</p>
            {tcQuote.map((term, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <span style={{ color: T.muted, fontSize: 11, fontWeight: 700, minWidth: 20 }}>{i + 1}.</span>
                <input value={term} onChange={e => { const u = [...tcQuote]; u[i] = e.target.value; setTcQuote(u); }} style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }} />
                <button onClick={() => setTcQuote(tcQuote.filter((_, j) => j !== i))} aria-label="Remove" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "6px 8px", cursor: "pointer", color: T.hot, fontFamily: "inherit" }} title="Remove"><X size={12} /></button>
              </div>
            ))}
            <button onClick={() => setTcQuote([...tcQuote, ""])} style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "6px 14px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: "inherit", marginTop: 4 }}><Plus size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />Add Term</button>
          </Card>

          <Card style={{ padding: 24 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px" }}>Sales Order Terms & Conditions</p>
            <p style={{ color: T.muted, fontSize: 12, margin: "0 0 14px" }}>These terms auto-populate on every new Sales Order. One term per line.</p>
            {tcSO.map((term, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <span style={{ color: T.muted, fontSize: 11, fontWeight: 700, minWidth: 20 }}>{i + 1}.</span>
                <input value={term} onChange={e => { const u = [...tcSO]; u[i] = e.target.value; setTcSO(u); }} style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }} />
                <button onClick={() => setTcSO(tcSO.filter((_, j) => j !== i))} aria-label="Remove" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "6px 8px", cursor: "pointer", color: T.hot, fontFamily: "inherit" }} title="Remove"><X size={12} /></button>
              </div>
            ))}
            <button onClick={() => setTcSO([...tcSO, ""])} style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "6px 14px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: "inherit", marginTop: 4 }}><Plus size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />Add Term</button>
          </Card>

          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button onClick={() => {
              lsSet(LS_KEYS.termsConditions, { quotation: tcQuote.filter(t => t.trim()), salesOrder: tcSO.filter(t => t.trim()) });
              setTcSaveMsg("Terms & Conditions saved!");
              setTimeout(() => setTcSaveMsg(""), FEEDBACK_MSG_DURATION_MS);
            }} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "10px 24px", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Save Terms</button>
            <button onClick={() => { setTcQuote(DEFAULT_TERMS.quotation); setTcSO(DEFAULT_TERMS.salesOrder); }} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 24px", color: T.muted, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Reset to Defaults</button>
            {tcSaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>{tcSaveMsg}</span>}
          </div>
        </div>
      )}

      {/* ─── Email Tab ─── */}
      {activeTab === "email" && <EmailSettingsTab />}

      {/* ─── Roles & Hierarchy Tab ─── */}
      {activeTab === "roles" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Card style={{ padding: 24 }}>
            <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: "0 0 16px" }}>User Roles Hierarchy</h3>
            <p style={{ color: T.muted, fontSize: 12, marginBottom: 16 }}>Define who can see what. Higher roles can see all data from lower roles.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {Object.entries(USER_ROLES_HIERARCHY).map(([key, role]) => (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 14, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: "14px 18px" }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: `${T.accent}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Crown size={16} color={role.level === 1 ? "#ffd700" : role.level === 2 ? "#c0c0c0" : T.accent} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>{role.label}</p>
                    <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>Level {role.level} · {role.canSeeAll ? "Can see all team data" : "Can see own data only"}</p>
                  </div>
                  <span style={{ color: T.muted, fontSize: 11, fontFamily: "Space Mono, monospace" }}>{key}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: 14, background: `${T.accent}08`, border: `1px solid ${T.accent}20`, borderRadius: 8 }}>
              <p style={{ color: T.accent, fontSize: 12, fontWeight: 600, margin: "0 0 6px" }}>Sharing Rules</p>
              <ul style={{ color: T.muted, fontSize: 11, margin: 0, paddingLeft: 16, lineHeight: 1.8 }}>
                <li><strong>CEO</strong> sees all leads, orders, reports across entire organization</li>
                <li><strong>Sales Manager</strong> sees their team's data + shared records</li>
                <li><strong>Sales Person</strong> sees only their own assigned leads and records</li>
                <li>Records can be shared up the hierarchy automatically</li>
                <li>Admin can override visibility per user in User Management</li>
              </ul>
            </div>
          </Card>
          <Card style={{ padding: 24 }}>
            <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>Profile Templates</h3>
            <p style={{ color: T.muted, fontSize: 12, marginBottom: 14 }}>Default permission sets for each role. Customize per user in User Management.</p>
            {Object.entries(DEFAULT_PERMISSIONS_V2).map(([key, perms]) => (
              <div key={key} style={{ marginBottom: 12, padding: 12, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8 }}>
                <p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: "0 0 4px", textTransform: "capitalize" }}>{key}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>View: {perms.viewPages.join(", ")}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>Edit: {perms.editPages.join(", ")}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>Export: {perms.canExport ? "Yes" : "No"} · Role: {perms.role}</p>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* ─── AI Tab ─── */}
      {/* ─── Auto-Numbering Tab ─── */}
      {activeTab === "numbering" && <ModuleNumberingSettings />}

      {/* ─── Login History Tab ─── */}
      {activeTab === "loginhistory" && <LoginHistoryTab />}

      {/* ─── Recurring Invoices Tab ─── */}
      {activeTab === "recurring" && <RecurringInvoicesTab />}

      {activeTab === "ai" && (
        <div>
          <div style={{ display: "flex", gap: 0, marginBottom: 20, borderBottom: `1px solid ${T.border}` }}>
            {[
              { id: "agents", icon: Bot, label: "AI Agents" },
              { id: "elevenlabs", icon: Headphones, label: "AI Calling" },
              { id: "indiamart", icon: ShoppingBag, label: "IndiaMart" },
              { id: "meta", icon: Globe, label: "Meta Leads" },
            ].map(tab => {
              const Icon = tab.icon;
              const active = aiSubTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setAiSubTab(tab.id)} style={{
                  display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", border: "none", cursor: "pointer",
                  background: active ? `${T.accent}15` : "transparent", color: active ? T.accent : T.muted,
                  fontSize: 12, fontWeight: active ? 700 : 500, fontFamily: "inherit", borderRadius: 8,
                  borderBottom: active ? `2px solid ${T.accent}` : "2px solid transparent",
                }}><Icon size={14} /> {tab.label}</button>
              );
            })}
          </div>
          {aiSubTab === "agents" && <AIAgents setLeads={aiProps.setLeads} importedIndiamartIds={aiProps.importedIndiamartIds} setImportedIndiamartIds={aiProps.setImportedIndiamartIds} />}
          {aiSubTab === "elevenlabs" && <ElevenLabsPage leads={aiProps.leads} payments={aiProps.payments} />}
          {aiSubTab === "indiamart" && <IndiaMart leads={aiProps.leads} setLeads={aiProps.setLeads} />}
          {aiSubTab === "meta" && <MetaLeadsPage leads={aiProps.leads} setLeads={aiProps.setLeads} />}
        </div>
      )}
    </div>
  );
};

// downloadCSV imported from ./src/utils/csv.js

// ── RECYCLE BIN ─────────────────────────────────────────────────────────────


// ── MODULE NUMBERING CONFIG ─────────────────────────────────────────────────
const DEFAULT_MODULE_NUMBERING = { lead: { prefix: "LEA", nextNum: 12 }, opportunity: { prefix: "POT", nextNum: 1 }, quotation: { prefix: "TI-Q", nextNum: 8 }, salesOrder: { prefix: "TI-SO", nextNum: 1 }, invoice: { prefix: "INV", nextNum: 1 }, purchaseOrder: { prefix: "PO", nextNum: 1 } };

const ModuleNumberingSettings = () => {
  const [config, setConfig] = useState(() => lsGet(LS_KEYS.moduleNumbering, DEFAULT_MODULE_NUMBERING));
  const [saved, setSaved] = useState(false);
  const toast = useToast();
  const update = (mod, field, val) => setConfig(prev => ({ ...prev, [mod]: { ...prev[mod], [field]: field === "nextNum" ? Number(val) || 0 : val } }));
  const save = () => { lsSet(LS_KEYS.moduleNumbering, config); setSaved(true); toast?.showToast("Numbering config saved", "success"); setTimeout(() => setSaved(false), FEEDBACK_MSG_DURATION_MS); };
  const modules = [{ key: "lead", label: "Leads" }, { key: "opportunity", label: "Opportunities" }, { key: "quotation", label: "Quotations" }, { key: "salesOrder", label: "Sales Orders" }, { key: "invoice", label: "Invoices" }, { key: "purchaseOrder", label: "Purchase Orders" }];
  return (
    <Card style={{ padding: 24 }}>
      <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: "0 0 6px" }}>Module Auto-Numbering</h3>
      <p style={{ color: T.muted, fontSize: 12, margin: "0 0 16px" }}>Configure prefix and next number for each module. Example: TI-Q-2026-008</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
        <span style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>Module</span>
        <span style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>Prefix</span>
        <span style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>Next Number</span>
        {modules.map(m => {
          const c = config[m.key] || { prefix: "", nextNum: 1 };
          return [
            <span key={m.key + "l"} style={{ color: T.text, fontSize: 13, fontWeight: 600, padding: "8px 0" }}>{m.label}</span>,
            <input key={m.key + "p"} value={c.prefix} onChange={e => update(m.key, "prefix", e.target.value)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", color: T.text, fontSize: 12, fontFamily: "Space Mono, monospace", outline: "none" }} />,
            <input key={m.key + "n"} type="number" value={c.nextNum} onChange={e => update(m.key, "nextNum", e.target.value)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", color: T.text, fontSize: 12, fontFamily: "Space Mono, monospace", outline: "none" }} />,
          ];
        })}
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <button onClick={save} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700 }}>Save Numbering</button>
        <button onClick={() => setConfig(DEFAULT_MODULE_NUMBERING)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Reset Defaults</button>
        {saved && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>Saved!</span>}
      </div>
    </Card>
  );
};

// ── PICKLIST DEPENDENCY (Category > Product) ────────────────────────────────
const PRODUCT_CATEGORIES = {};
Object.entries(PRODUCTS).forEach(([name, p]) => {
  const cat = p.category || "General";
  if (!PRODUCT_CATEGORIES[cat]) PRODUCT_CATEGORIES[cat] = [];
  PRODUCT_CATEGORIES[cat].push(name);
});
const DependentProductPicker = memo(({ value, onChange, category, onCategoryChange }) => {
  const categories = Object.keys(PRODUCT_CATEGORIES);
  const products = category && category !== "all" ? (PRODUCT_CATEGORIES[category] || []) : Object.keys(PRODUCTS);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
      <div>
        <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Category</label>
        <Select value={category || "all"} onChange={e => { onCategoryChange(e.target.value); if (e.target.value !== category) onChange(""); }}>
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </Select>
      </div>
      <div>
        <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Product</label>
        <Select value={value || ""} onChange={e => onChange(e.target.value)}>
          <option value="">Select Product</option>
          {products.map(p => <option key={p} value={p}>{p}</option>)}
        </Select>
      </div>
    </div>
  );
});

// ── LOGIN HISTORY ───────────────────────────────────────────────────────────
const LoginHistoryTab = () => {
  const [history] = useState(() => lsGet(LS_KEYS.loginHistory, []));
  const [search, setSearch] = useState("");
  const filtered = history.filter(h => !search || h.username?.toLowerCase().includes(search.toLowerCase()) || h.displayName?.toLowerCase().includes(search.toLowerCase()));
  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  return (
    <div>
      <Card style={{ padding: 24, marginBottom: 16 }}>
        <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: "0 0 6px" }}>Login History</h3>
        <p style={{ color: T.muted, fontSize: 12, margin: "0 0 14px" }}>Track all user logins with timestamps. Last 200 entries.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 14 }}>
          <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12 }}><p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: "uppercase" }}>Total Logins</p><p style={{ color: T.accent, fontSize: 20, fontWeight: 800, margin: "4px 0 0" }}>{history.length}</p></div>
          <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12 }}><p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: "uppercase" }}>Unique Users</p><p style={{ color: T.green, fontSize: 20, fontWeight: 800, margin: "4px 0 0" }}>{new Set(history.map(h => h.username)).size}</p></div>
          <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12 }}><p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: "uppercase" }}>Last Login</p><p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: "4px 0 0" }}>{history.length > 0 ? new Date(history[0].loginAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}</p></div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", marginBottom: 14 }}>
          <Search size={14} color={T.muted} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by username..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <div style={{ overflow: "auto", maxHeight: 400 }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr><th style={thS}>User</th><th style={thS}>Role</th><th style={thS}>Login Time</th><th style={thS}>Browser</th></tr></thead>
            <tbody>
              {filtered.slice(0, 50).map((h, i) => (
                <tr key={i}>
                  <td style={tdS}><span style={{ fontWeight: 600 }}>{h.displayName || h.username}</span><br/><span style={{ color: T.muted, fontSize: 10 }}>@{h.username}</span></td>
                  <td style={tdS}><span style={{ background: `${T.accent}20`, color: T.accent, padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{h.role}</span></td>
                  <td style={tdS}>{new Date(h.loginAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" })}</td>
                  <td style={{ ...tdS, fontSize: 10, color: T.muted, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.userAgent || "—"}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={4} style={{ padding: 24, textAlign: "center", color: T.muted }}>No login history yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// ── RECURRING INVOICES ──────────────────────────────────────────────────────
const RecurringInvoicesTab = () => {
  const [invoices, setInvoices] = useState(() => lsGet(LS_KEYS.recurringInvoices, SEED_RECURRING_INVOICES));
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});
  const toast = useToast();
  const openNew = () => { setForm({ company: "", amount: 0, frequency: "monthly", nextDate: new Date().toISOString().slice(0, 10), description: "", active: true }); setShowModal(true); };
  const save = () => {
    if (!form.company) return;
    const entry = { ...form, id: form.id || `ri_${Date.now()}`, updatedAt: new Date().toISOString() };
    const next = form.id ? invoices.map(i => i.id === form.id ? entry : i) : [...invoices, entry];
    setInvoices(next); lsSet(LS_KEYS.recurringInvoices, next); setShowModal(false);
    toast?.showToast("Recurring invoice saved", "success");
  };
  const remove = (id) => { const next = invoices.filter(i => i.id !== id); setInvoices(next); lsSet(LS_KEYS.recurringInvoices, next); };
  const toggle = (id) => { const next = invoices.map(i => i.id === id ? { ...i, active: !i.active } : i); setInvoices(next); lsSet(LS_KEYS.recurringInvoices, next); };
  const freqLabel = { weekly: "Weekly", monthly: "Monthly", quarterly: "Quarterly", yearly: "Yearly" };
  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  return (
    <Card style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>Recurring Invoices</h3><p style={{ color: T.muted, fontSize: 12, margin: "4px 0 0" }}>Auto-generate invoices on a recurring schedule</p></div>
        <button onClick={openNew} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accent, border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", color: "#fff", fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}><Plus size={14} /> New Schedule</button>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead><tr><th style={thS}>Company</th><th style={thS}>Amount</th><th style={thS}>Frequency</th><th style={thS}>Next Date</th><th style={thS}>Status</th><th style={thS}>Actions</th></tr></thead>
        <tbody>
          {invoices.map(inv => (
            <tr key={inv.id}>
              <td style={tdS}><span style={{ fontWeight: 600 }}>{inv.company}</span>{inv.description && <br/>}{inv.description && <span style={{ color: T.muted, fontSize: 11 }}>{inv.description}</span>}</td>
              <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontWeight: 600 }}>{fmtFull(inv.amount)}</td>
              <td style={tdS}>{freqLabel[inv.frequency] || inv.frequency}</td>
              <td style={tdS}>{inv.nextDate}</td>
              <td style={tdS}><button onClick={() => toggle(inv.id)} style={{ background: inv.active ? `${T.green}20` : `${T.muted}20`, color: inv.active ? T.green : T.muted, border: "none", borderRadius: 12, padding: "2px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>{inv.active ? "Active" : "Paused"}</button></td>
              <td style={tdS}>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => { setForm(inv); setShowModal(true); }} aria-label="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Edit3 size={13} /></button>
                  <button onClick={() => remove(inv.id)} aria-label="Delete" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.hot }}><Trash size={13} /></button>
                </div>
              </td>
            </tr>
          ))}
          {invoices.length === 0 && <tr><td colSpan={6} style={{ padding: 24, textAlign: "center", color: T.muted }}>No recurring invoices configured.</td></tr>}
        </tbody>
      </table>
      {showModal && (
        <div role="dialog" aria-label="Edit recurring invoice" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setShowModal(false)}>
          <Card style={{ width: 480, padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{form.id ? "Edit" : "New"} Recurring Invoice</h3><button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Input label="Company *" value={form.company || ""} onChange={e => setForm({ ...form, company: e.target.value })} />
              <Input label="Amount (₹)" type="number" value={form.amount || ""} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} />
              <div><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Frequency</label><Select value={form.frequency || "monthly"} onChange={e => setForm({ ...form, frequency: e.target.value })}><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="yearly">Yearly</option></Select></div>
              <Input label="Next Invoice Date" type="date" value={form.nextDate || ""} onChange={e => setForm({ ...form, nextDate: e.target.value })} />
              <Input label="Description" value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <Btn onClick={save}>Save</Btn>
            </div>
          </Card>
        </div>
      )}
    </Card>
  );
};

// ReportBuilderPage extracted to ./src/components/pages/ReportBuilderPage.jsx
// (imported at top of file)

// ── APP MAIN (Protected by Auth) ─────────────────────────────────────────────
function AppMain() {
  const { currentUser, logout, canView, canEdit, canExport, changePassword } = useAuth();
  const [leads, setLeads] = useState(() => lsGet("trilok_leads", initialLeads));
  useEffect(() => { lsSet("trilok_leads", leads); }, [leads]);
  const [tasks, setTasks] = useState(initialTasks);
  const [importedIndiamartIds, setImportedIndiamartIds] = useState(new Set());
  const [dispatches, setDispatches] = useState(initialDispatches);
  const [quotations, setQuotations] = useState(() => lsGet(LS_KEYS.quotations, SEED_QUOTATIONS));
  useEffect(() => { lsSet(LS_KEYS.quotations, quotations); }, [quotations]);
  const [calendarEvents, setCalendarEvents] = useState(() => lsGet(LS_KEYS.calendarEvents, [
    { id: 1, title: "Site Visit - NHAI NH48", type: "sitevisit", start: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(), end: new Date(new Date().setHours(12, 0, 0, 0)).toISOString(), allDay: false, assignedTo: "prashant", linkedEntity: { type: "lead", label: "NHAI - NH48 Project" }, recurrence: null, notes: "Check site for box culvert specs", createdBy: "admin", createdAt: new Date().toISOString() },
    { id: 2, title: "Client Call - L&T Infra", type: "call", start: new Date(new Date().setHours(14, 0, 0, 0)).toISOString(), end: new Date(new Date().setHours(14, 30, 0, 0)).toISOString(), allDay: false, assignedTo: "rahul", linkedEntity: { type: "lead", label: "L&T Infra Projects" }, recurrence: null, notes: "", createdBy: "admin", createdAt: new Date().toISOString() },
    { id: 3, title: "Follow-up: IRCON Quotation", type: "followup", start: new Date(Date.now() + 86400000).toISOString().slice(0, 11) + "09:00:00", end: new Date(Date.now() + 86400000).toISOString().slice(0, 11) + "09:30:00", allDay: false, assignedTo: "prashant", linkedEntity: { type: "quotation", label: "TI-Q-2026-002" }, recurrence: null, notes: "Discuss pricing", createdBy: "admin", createdAt: new Date().toISOString() },
    { id: 4, title: "Team Meeting", type: "meeting", start: new Date(Date.now() + 172800000).toISOString().slice(0, 11) + "11:00:00", end: new Date(Date.now() + 172800000).toISOString().slice(0, 11) + "12:00:00", allDay: false, assignedTo: "prashant", linkedEntity: null, recurrence: { freq: "weekly", interval: 1, endDate: "" }, notes: "Weekly sales review", createdBy: "admin", createdAt: new Date().toISOString() },
    { id: 5, title: "Delivery - Dilip Buildcon", type: "delivery", start: new Date(Date.now() + 259200000).toISOString().slice(0, 11) + "07:00:00", end: new Date(Date.now() + 259200000).toISOString().slice(0, 11) + "10:00:00", allDay: false, assignedTo: "mayur", linkedEntity: { type: "order", label: "Dilip Buildcon Ltd" }, recurrence: null, notes: "500 units cable trench", createdBy: "admin", createdAt: new Date().toISOString() },
  ]));
  useEffect(() => { lsSet(LS_KEYS.calendarEvents, calendarEvents); }, [calendarEvents]);
  const [showPwModal, setShowPwModal] = useState(false);
  const [pwForm, setPwForm] = useState({ oldPw: "", newPw: "", confirmPw: "" });
  const [pwChangeMsg, setPwChangeMsg] = useState("");
  const pwModalRef = useFocusTrap(showPwModal);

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
              ? <SpAvatar spId={currentUser.salesId} size={28} />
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
          <p style={{ color: T.muted, fontSize: 10, margin: "0 0 6px" }}>📧 info@trilokinfratech.com</p>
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
        {page === "leads" && <Leads leads={visibleLeads} setLeads={setLeads} />}
        {page === "opportunities" && <OpportunitiesPage leads={visibleLeads} />}
        {page === "organizations" && <Organizations leads={visibleLeads} quotations={quotations} payments={initialPayments} />}
        {page === "contacts" && <ContactsPage />}
        {page === "tasks" && <TasksPage tasks={tasks} setTasks={setTasks} />}
        {page === "calendar" && <CalendarPage calendarEvents={calendarEvents} setCalendarEvents={setCalendarEvents} leads={visibleLeads} />}
        {page === "products" && <ProductCatalogPage quotations={quotations} leads={visibleLeads} />}
        {page === "quotations" && <Quotations quotations={quotations} setQuotations={setQuotations} leads={visibleLeads} />}
        {page === "salesorders" && <SalesOrdersPage leads={visibleLeads} quotations={quotations} />}
        {page === "payments" && <PaymentsPage payments={initialPayments} />}
        {page === "orders" && <OrdersPage leads={visibleLeads} payments={initialPayments} salesOrders={lsGet(LS_KEYS.salesOrders, [])} />}
        {page === "dispatch" && <DispatchTracking leads={visibleLeads} dispatches={dispatches} setDispatches={setDispatches} />}
        {page === "reports" && <ReportsPage leads={visibleLeads} payments={initialPayments} />}
        {page === "salesteam" && <SalesTeamPage leads={leads} />}
        {page === "activity" && <ActivityLog />}
        {page === "workflows" && <WorkflowsPage />}
        {page === "reportbuilder" && <ReportBuilderPage leads={visibleLeads} payments={initialPayments} />}
        {page === "webforms" && <WebformsPage />}
        {page === "recyclebin" && <RecycleBinPage onRestore={(item) => {
          if (item.module === "Leads" && item.data) setLeads(prev => [...prev, item.data]);
          if (item.module === "Quotations" && item.data) { const q = lsGet(LS_KEYS.quotations, []); lsSet(LS_KEYS.quotations, [...q, item.data]); }
          if (item.module === "Contacts" && item.data) { const c = lsGet(LS_KEYS.contacts, []); lsSet(LS_KEYS.contacts, [...c, item.data]); }
          if (item.module === "Organizations" && item.data) { const o = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS); lsSet(LS_KEYS.organizations, [...o, item.data]); }
        }} />}
        {page === "settings" && <SettingsPage aiProps={{ leads: visibleLeads, setLeads, payments: initialPayments, importedIndiamartIds, setImportedIndiamartIds }} />}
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

  useEffect(() => { initAuth(() => { SALES_TEAM = getSalesTeam(); }); }, []);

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
