import { T } from "./theme.js";

// ── Timing & UI constants ──────────────────────────────────────────────────────
export const PAGINATION_DEFAULT = 15;
export const SIDEBAR_WIDTH = 240;
export const SIDEBAR_COLLAPSED_WIDTH = 60;
export const MOBILE_BREAKPOINT = 768;
export const TOAST_DURATION_MS = 3000;
export const DEBOUNCE_DELAY_MS = 300;
export const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
export const AUTO_SAVE_INTERVAL_MS = 60 * 1000; // 1 minute
export const MAX_RECENT_ACTIVITIES = 50;
export const SYNC_INTERVAL_DEFAULT = 30; // minutes
export const PRINT_DELAY_MS = 400;
export const SEARCH_DEBOUNCE_MS = 200;
export const FEEDBACK_MSG_DURATION_MS = 2000;
export const API_SIMULATE_DELAY_MS = 1800;
export const PW_SUCCESS_CLOSE_MS = 1500;
export const MODAL_Z_INDEX = 999;
export const TOAST_Z_INDEX = 9999;
export const DROPDOWN_Z_INDEX = 50;
export const MAX_MODAL_WIDTH = 600;
export const MAX_MODAL_WIDTH_WIDE = 900;

// ── Auth constants (defined near login page in monolith) ──────────────────────
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 60000; // 1 minute

// ── Upload / security constants ───────────────────────────────────────────────
export const BULK_DELETE_CHUNK = 50;
export const MAX_UPLOAD_SIZE_KB = 2048;
export const ALLOWED_UPLOAD_TYPES = ["image/jpeg", "image/png", "image/svg+xml", "application/pdf"];

// ── Known Clients ─────────────────────────────────────────────────────────────
export const KNOWN_CLIENTS = [
  "L&T Construction", "NHSRCL", "Dedicated Freight Corridor", "NHAI",
  "Aarti Industries", "Colourtex", "Tagros", "Reliance Industries",
  "Godrej & Boyce", "Orientbell Tiles", "Adani Wilmar", "Tata Motors",
  "NTPC", "RKC Infrabuilt", "Luthra Group", "Vikram Solar",
  "CMC (Classic Marble)", "Atul Ltd", "Western", "Surat Smart City",
];

// ── Pages & Permissions ───────────────────────────────────────────────────────
export const ALL_PAGES = ["dashboard","leads","opportunities","contacts","tasks","calendar","products","quotations","salesorders","payments","orders","dispatch","reports","salesteam","workflows","recyclebin","webforms"];

export const DEFAULT_PERMISSIONS = {
  admin: { viewPages: [...ALL_PAGES, "activity", "settings"], editPages: [...ALL_PAGES, "activity", "settings"], canExport: true },
  sales:  { viewPages: ["dashboard","leads","opportunities","contacts","tasks","calendar","products","quotations","salesorders","orders","dispatch","salesteam","workflows","activity"], editPages: ["leads","opportunities","contacts","tasks","calendar","salesorders","orders","dispatch"], canExport: false },
};

// ── Company & notification defaults ──────────────────────────────────────────
export const DEFAULT_COMPANY_PROFILE = {
  name: "Trilok Infratech", address: "Survey No. 123, GIDC Industrial Estate",
  city: "Surat", state: "Gujarat", gst: "", phone: "+91 97265 81000",
  email: "info@trilokinfratech.com", logoUrl: "",
};
export const DEFAULT_NOTIFICATION_PREFS = { followUpReminder: true, overdueAlert: true, emailNotifications: false, reminderDaysBefore: 1 };
export const DEFAULT_LEAD_STAGES = [
  { name: "Inquiry", color: "#3b9eff" }, { name: "Follow Up", color: "#5b8def" },
  { name: "Planning Site Visit", color: "#17a2b8" }, { name: "Site Visited", color: "#0dcaf0" },
  { name: "Office Visited", color: "#20c997" }, { name: "Under Discussion", color: "#6f42c1" },
  { name: "Quotation Shared", color: "#ff8c00" }, { name: "BOQ Submit", color: "#e67700" },
  { name: "Size Note Confirm", color: "#fd7e14" }, { name: "Pre Qualified", color: "#ffc107" },
  { name: "Qualified", color: "#d4a017" }, { name: "Hot", color: "#ff4757" },
  { name: "Purchase Order", color: "#00d97e" }, { name: "Order Confirmed", color: "#28a745" },
  { name: "Production", color: "#9b5de5" }, { name: "Delivery", color: "#00c8e0" },
  { name: "Payment Collected", color: "#10e09a" },
];

/**
 * Stage name → colour lookup, derived from DEFAULT_LEAD_STAGES so there's
 * one source of truth. Used by the Phase 4 UI primitives (StageDot etc.)
 * and by every page that colours rows by stage.
 */
export const stageColors = Object.fromEntries(
  DEFAULT_LEAD_STAGES.map(s => [s.name, s.color])
);

// ── LocalStorage keys ─────────────────────────────────────────────────────────
export const LS_KEYS = { users: "trilok_users", permissions: "trilok_permissions", session: "trilok_session", auditLog: "trilok_audit_log", salesTeam: "trilok_sales_team", products: "trilok_products", companyProfile: "trilok_company_profile", notificationPrefs: "trilok_notification_prefs", leadStages: "trilok_lead_stages", orderData: "trilok_order_data", salesTargets: "trilok_sales_targets", organizations: "trilok_organizations", contacts: "trilok_contacts", opportunities: "trilok_opportunities", salesOrders: "trilok_sales_orders", soCounter: "trilok_so_counter", termsConditions: "trilok_terms_conditions", quotations: "trilok_quotations", qCounter: "trilok_q_counter", calendarEvents: "trilok_calendar_events", smtpConfig: "trilok_smtp_config", emailTemplates: "trilok_email_templates", emailLog: "trilok_email_log", workflows: "trilok_workflows", workflowLog: "trilok_workflow_log", recycleBin: "trilok_recycle_bin", comments: "trilok_comments", tags: "trilok_tags", savedViews: "trilok_saved_views", webforms: "trilok_webforms", userRoles: "trilok_user_roles", follows: "trilok_follows", loginHistory: "trilok_login_history", moduleNumbering: "trilok_module_numbering", recurringInvoices: "trilok_recurring_invoices", customReports: "trilok_custom_reports" };

// ── Default terms & conditions ────────────────────────────────────────────────
export const DEFAULT_TERMS = {
  quotation: [
    "Payment Terms:- 100% advance along with Purchase order",
    "Quotation valid up to 15 days from date of quotation.",
    "The total net quoted price is the basic price.",
    "Quote: Total net prices exclude 18% GST; unloading and laying will be in the scope of the client.",
    "Material dispatch will start after 10 to 20 days from the date of purchase order with advance, in case we have material in stock, we will start supply early.",
    "Quoted rates are inclusive of transport.",
    "Unloading of material is your scope.",
    "Any change in government taxation or Duty due to GST or other law, the same shall be borne by you at the time of invoicing.",
    "Wooden planks mounted in our truck are placed to safeguard the products. These wooden Planks shall not be allowed to unload at the site. This will be the sole property of ours.",
    "Required lifting accessories will be provided by us to install the product. This will on returnable basis. Upon completion of installation process, this shall be returned back to us.",
  ],
  salesOrder: [
    "Payment: As per agreed payment terms mentioned in this Sales Order.",
    "Delivery: As per delivery schedule mentioned above. Delays due to force majeure excluded.",
    "Rates are Ex-Factory, Surat. Transport / loading charges extra as applicable.",
    "GST @18% is applicable and charged extra as shown above.",
    "Product manufactured as per IS standards using High-Performance Concrete grade M50 to M75.",
    "Any variation in quantity beyond ±5% will be billed at the agreed rate.",
    "Cancellation after production start will attract 25% cancellation charges.",
  ],
};

// ── Seed arrays for localStorage-backed entities ──────────────────────────────
// These pages start empty and accumulate data as users interact. Kept as
// exported constants so extracted page components can use the same default
// without each defining their own empty literal. When real seed data exists,
// it lives in `src/data/*` and gets imported here instead.
export const SEED_ACTIVITY_LOG = [];
export const SEED_WEBFORMS = [];

// ── Empty chart-data placeholders ─────────────────────────────────────────────
// The Dashboard and Reports pages render charts even before the aggregation
// pipeline is wired up. These empty arrays keep the chart components mounted
// (Recharts renders an empty grid rather than throwing) without any of the
// pages needing to define their own placeholder literal. Replaced with real
// derived data when the analytics pipeline lands.
export const revenueData = [];

// ── Sales Team & Territory Config ─────────────────────────────────────────────
// Canonical default sales team, used as the seed value when no team is
// persisted in localStorage. UserManagement also reads this when initialising
// the team list before a user has saved any changes. The monolith mirrors
// this into the runtime `SALES_TEAM` `let` on boot and after edits.
export const DEFAULT_SALES_TEAM = [
  { id: "prashant", name: "Prashant Bhai", phone: "+91 98765 00001", email: "prashant@trilokinfratech.com", avatar: "PB", color: "#1a8cff", regions: ["surat", "south gujarat", "valsad", "navsari", "bharuch", "ankleshwar", "hazira", "olpad"], states: ["gujarat"] },
  { id: "mayur",    name: "Mayur Bhai",    phone: "+91 98765 00002", email: "mayur@trilokinfratech.com",    avatar: "MB", color: "#00d97e", regions: ["delhi", "new delhi", "gurugram", "gurgaon", "noida", "faridabad", "ghaziabad", "chandigarh", "jaipur", "jodhpur", "lucknow", "agra", "kanpur", "meerut"], states: ["delhi", "haryana", "rajasthan", "uttar pradesh", "up", "punjab", "himachal pradesh", "uttarakhand"] },
  { id: "rahul",    name: "Rahul Bhai",    phone: "+91 98765 00003", email: "rahul@trilokinfratech.com",    avatar: "RB", color: "#9b5de5", regions: ["mumbai", "pune", "nashik", "nagpur", "navi mumbai", "thane", "aurangabad", "kolhapur"], states: ["maharashtra", "goa"] },
  { id: "deepak",   name: "Deepak Bhai",   phone: "+91 98765 00004", email: "deepak@trilokinfratech.com",   avatar: "DB", color: "#ff8c00", regions: ["bhopal", "indore", "jabalpur", "raipur", "bilaspur", "hyderabad", "secunderabad", "vijayawada", "visakhapatnam"], states: ["madhya pradesh", "mp", "chhattisgarh", "andhra pradesh", "telangana"] },
  { id: "kiran",    name: "Kiran Bhai",    phone: "+91 98765 00005", email: "kiran@trilokinfratech.com",    avatar: "KB", color: "#ff4d4d", regions: ["bengaluru", "bangalore", "chennai", "coimbatore", "madurai", "kochi", "thiruvananthapuram", "mysuru"], states: ["karnataka", "tamil nadu", "kerala"] },
];

/**
 * Default monthly sales target per salesperson (₹). Used as the seed value
 * for `LS_KEYS.salesTargets`; UserManagement edits write back to localStorage.
 */
export const SEED_SALES_TARGETS = { prashant: 15000000, mayur: 10000000, rahul: 8000000, deepak: 8000000, kiran: 5000000 };

// ── Workflow engine config ────────────────────────────────────────────────────
// Trigger labels rendered in the WorkflowsPage filter + table. The monolith's
// `executeWorkflows()` runtime keys off these same names — keep them in sync
// when a new trigger is added.
export const WORKFLOW_TRIGGERS = {
  lead_created: "New Lead Created", lead_stage_changed: "Lead Stage Changed", lead_assigned: "Lead Assigned",
  followup_overdue: "Follow-up Overdue", quotation_created: "Quotation Created", quotation_accepted: "Quotation Accepted",
  salesorder_created: "Sales Order Created", invoice_generated: "Invoice Generated", payment_received: "Payment Received",
  payment_overdue: "Payment Overdue", delivery_scheduled: "Delivery Scheduled", sitevisit_scheduled: "Site Visit Scheduled",
  task_created: "Task Created", task_overdue: "Task Overdue", contact_created: "Contact Created",
  opportunity_won: "Opportunity Won", opportunity_lost: "Opportunity Lost", monthly_report: "Monthly Report", data_import: "Data Import",
};

/**
 * Seed list of workflows shown when the user hasn't customised the
 * `LS_KEYS.workflows` store. `executeWorkflows` reads from that store, falling
 * back to this list when nothing is persisted yet.
 */
export const DEFAULT_WORKFLOWS = [
  { id: 1, name: "Welcome Email on New Lead", trigger: "lead_created", condition: null, actions: [{ type: "send_email", templateId: "welcome" }], enabled: true, runCount: 0, lastRun: null },
  { id: 2, name: "Stage Update Notification", trigger: "lead_stage_changed", condition: null, actions: [{ type: "send_email", templateId: "followup_reminder" }], enabled: true, runCount: 0, lastRun: null },
  { id: 3, name: "Lead Assignment Email", trigger: "lead_assigned", condition: null, actions: [{ type: "send_email", templateId: "lead_assignment" }], enabled: true, runCount: 0, lastRun: null },
  { id: 4, name: "Follow-up Overdue Reminder", trigger: "followup_overdue", condition: null, actions: [{ type: "send_email", templateId: "followup_reminder" }], enabled: true, runCount: 0, lastRun: null },
  { id: 5, name: "Send Quotation Email", trigger: "quotation_created", condition: null, actions: [{ type: "send_email", templateId: "quotation_sent" }], enabled: true, runCount: 0, lastRun: null },
  { id: 6, name: "Quotation Accepted Confirmation", trigger: "quotation_accepted", condition: null, actions: [{ type: "send_email", templateId: "quotation_accepted" }], enabled: true, runCount: 0, lastRun: null },
  { id: 7, name: "Sales Order Confirmation", trigger: "salesorder_created", condition: null, actions: [{ type: "send_email", templateId: "salesorder_created" }], enabled: true, runCount: 0, lastRun: null },
  { id: 8, name: "Invoice Email", trigger: "invoice_generated", condition: null, actions: [{ type: "send_email", templateId: "invoice_generated" }], enabled: true, runCount: 0, lastRun: null },
  { id: 9, name: "Payment Receipt Email", trigger: "payment_received", condition: null, actions: [{ type: "send_email", templateId: "payment_received" }], enabled: true, runCount: 0, lastRun: null },
  { id: 10, name: "Payment Overdue Reminder", trigger: "payment_overdue", condition: null, actions: [{ type: "send_email", templateId: "payment_reminder" }], enabled: true, runCount: 0, lastRun: null },
  { id: 11, name: "Delivery Notification", trigger: "delivery_scheduled", condition: null, actions: [{ type: "send_email", templateId: "delivery_notification" }], enabled: true, runCount: 0, lastRun: null },
  { id: 12, name: "Site Visit Calendar Invite", trigger: "sitevisit_scheduled", condition: null, actions: [{ type: "send_email", templateId: "sitevisit_scheduled" }], enabled: true, runCount: 0, lastRun: null },
  { id: 13, name: "Task Assignment Notification", trigger: "task_created", condition: null, actions: [{ type: "send_email", templateId: "task_assignment" }], enabled: true, runCount: 0, lastRun: null },
  { id: 14, name: "Task Overdue Escalation", trigger: "task_overdue", condition: null, actions: [{ type: "notify", config: { message: "Task overdue - escalating to manager" } }], enabled: true, runCount: 0, lastRun: null },
  { id: 15, name: "Auto-link Contact to Org", trigger: "contact_created", condition: null, actions: [{ type: "notify", config: { message: "New contact created and linked" } }], enabled: true, runCount: 0, lastRun: null },
  { id: 16, name: "Opportunity Won Celebration", trigger: "opportunity_won", condition: null, actions: [{ type: "notify", config: { message: "Opportunity won!" } }, { type: "send_email", templateId: "payment_received" }], enabled: true, runCount: 0, lastRun: null },
  { id: 17, name: "Opportunity Lost Feedback", trigger: "opportunity_lost", condition: null, actions: [{ type: "notify", config: { message: "Opportunity lost - review feedback" } }], enabled: true, runCount: 0, lastRun: null },
  { id: 18, name: "Monthly Report Auto-send", trigger: "monthly_report", condition: null, actions: [{ type: "send_email", templateId: "monthly_report" }], enabled: false, runCount: 0, lastRun: null },
  { id: 19, name: "Auto-classify Imported Leads", trigger: "data_import", condition: null, actions: [{ type: "notify", config: { message: "Leads imported and auto-classified" } }], enabled: true, runCount: 0, lastRun: null },
];
