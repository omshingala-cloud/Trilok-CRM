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
// Phase 4 R10 — moved here so ContactsPage / Organizations / RecycleBin
// can read the same default without each file re-declaring an empty
// literal. Same arrays the legacy monolith used inline.
export const SEED_CONTACTS = [];
export const SEED_ORGANIZATIONS = [];
// Phase 4 R11 — Opportunities seed + the OPP_STAGES catalogue both
// promoted alongside the Opportunities extraction. OPP_STAGES is also
// read by the Leads page (still inline in the monolith) when seeding a
// new opportunity from a converted lead.
export const SEED_OPPORTUNITIES = [];
// Phase 4 R12 — empty seed used by ReportBuilderPage.
export const SEED_CUSTOM_REPORTS = [];
export const OPP_STAGES = [
  { name: "Qualification",          prob: 10,  color: "#3b9eff" },
  { name: "Needs Analysis",         prob: 20,  color: "#17a2b8" },
  { name: "Value Proposition",      prob: 30,  color: "#6f42c1" },
  { name: "Proposal / Quotation",   prob: 40,  color: "#ff8c00" },
  { name: "Negotiation",            prob: 60,  color: "#ff6b35" },
  { name: "Decision Makers",        prob: 70,  color: "#e83e8c" },
  { name: "Perception Analysis",    prob: 75,  color: "#fd7e14" },
  { name: "Proposal / Price Quote", prob: 80,  color: "#20c997" },
  { name: "Negotiation / Review",   prob: 90,  color: "#00d97e" },
  { name: "Closed Won",             prob: 100, color: "#10e09a" },
  { name: "Closed Lost",            prob: 0,   color: "#ff4757" },
];
export const OPP_STAGE_MAP = Object.fromEntries(OPP_STAGES.map(s => [s.name, s]));

// Phase 4 R13 — Sales-order + Order constants promoted alongside the
// SalesOrdersPage / Orders extraction. SO_STATUSES is rendered in both
// the SalesOrdersPage status filter and the modal status picker;
// SO_STATUS_COLOR is the derived name→colour map used in the table.
// ORDER_STAGES is the canonical 5-stage list the Orders page uses to
// filter leads down to confirmed orders.
export const SEED_SALES_ORDERS = [];
export const SO_STATUSES = [
  { name: "Created", color: "#3b9eff" },
  { name: "Approved", color: "#17a2b8" },
  { name: "In Production", color: "#9b5de5" },
  { name: "Ready to Dispatch", color: "#ff8c00" },
  { name: "Dispatched", color: "#00c8e0" },
  { name: "Delivered", color: "#00d97e" },
  { name: "Invoiced", color: "#10e09a" },
  { name: "Cancelled", color: "#ff4757" },
];
export const SO_STATUS_COLOR = Object.fromEntries(SO_STATUSES.map(s => [s.name, s.color]));
export const ORDER_STAGES = ["Purchase Order", "Order Confirmed", "Production", "Delivery", "Payment Collected"];

// Phase 4 R14 — Quotations seed promoted alongside the Quotations
// extraction. The same array is read by AppMain's `useEntityQuery`
// fallback (when the backend hasn't returned yet) and by the page's
// in-memory state hydration.
export const SEED_QUOTATIONS = [];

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

// ── Email engine config (Phase 4 R7) ──────────────────────────────────────────
/**
 * Default SMTP connection settings shown on first open of EmailSettingsTab.
 * `password` is intentionally blank — admins fill it on the SMTP form and
 * the value is then persisted to `LS_KEYS.smtpConfig`.
 */
export const DEFAULT_SMTP_CONFIG = {
  host: "smtp.gmail.com", port: 587, username: "", password: "",
  fromName: "Trilok Infratech", fromEmail: "sales@trilokinfratech.com",
  encryption: "tls",
};

/**
 * Seed email templates. The `body` field is HTML with `{{merge_tag}}`
 * placeholders that `resolveTemplate` (in src/utils/email-engine.js)
 * expands at send time.
 */
export const DEFAULT_EMAIL_TEMPLATES = [
  { id: "welcome", name: "Welcome Email", subject: "Welcome to Trilok Infratech, {{contact}}!", body: "<h2>Welcome, {{contact}}!</h2><p>Thank you for your interest in Trilok Infratech. We specialize in manufacturing U Shape Drain, Cable Trench, Box Culvert & all customized precast products.</p><p>Your dedicated salesperson <strong>{{salesperson}}</strong> will be in touch shortly.</p><p>Best regards,<br/>Trilok Infratech Team</p>", enabled: true },
  { id: "followup_reminder", name: "Follow-up Reminder", subject: "Reminder: Follow-up with {{company}}", body: "<h2>Follow-up Reminder</h2><p>Hi {{salesperson}},</p><p>This is a reminder to follow up with <strong>{{company}}</strong> ({{contact}}).</p><p>Phone: {{phone}}<br/>Email: {{email}}</p><p>Please reach out at your earliest convenience.</p>", enabled: true },
  { id: "quotation_sent", name: "Quotation Sent", subject: "Quotation {{quotationNo}} from Trilok Infratech", body: "<h2>Quotation {{quotationNo}}</h2><p>Dear {{contact}},</p><p>Please find the quotation for your requirement. Total amount: <strong>{{amount}}</strong>.</p><p>This quotation is valid for 30 days from the date of issue.</p><p>For any queries, contact {{salesperson}} at {{phone}}.</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "quotation_accepted", name: "Quotation Accepted", subject: "Quotation {{quotationNo}} Accepted - Next Steps", body: "<h2>Quotation Accepted!</h2><p>Dear {{contact}},</p><p>We're pleased to confirm that quotation <strong>{{quotationNo}}</strong> for <strong>{{amount}}</strong> has been accepted.</p><p>Our team will prepare the Sales Order shortly. Please arrange 50% advance payment to begin production.</p><p>Thank you for choosing Trilok Infratech!</p>", enabled: true },
  { id: "salesorder_created", name: "Sales Order Confirmation", subject: "Sales Order {{soNumber}} Confirmed - Trilok Infratech", body: "<h2>Sales Order Confirmation</h2><p>Dear {{contact}},</p><p>Your Sales Order <strong>{{soNumber}}</strong> has been confirmed for <strong>{{amount}}</strong>.</p><p>Expected delivery as per agreed schedule. We will keep you updated on production progress.</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "invoice_generated", name: "Invoice Generated", subject: "Invoice from Trilok Infratech - {{amount}}", body: "<h2>Invoice Generated</h2><p>Dear {{contact}},</p><p>An invoice for <strong>{{amount}}</strong> has been generated for {{company}}.</p><p>Please arrange payment as per the agreed terms.</p><p>Bank Details: Trilok Infratech, HDFC Bank, Surat</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "payment_received", name: "Payment Receipt", subject: "Payment Received - Thank You, {{company}}", body: "<h2>Payment Received</h2><p>Dear {{contact}},</p><p>We have received your payment of <strong>{{amount}}</strong>. Thank you!</p><p>Reference: {{date}}</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "payment_reminder", name: "Payment Reminder", subject: "Payment Reminder - {{company}}", body: "<h2>Payment Reminder</h2><p>Dear {{contact}},</p><p>This is a friendly reminder that a payment of <strong>{{amount}}</strong> is pending for {{company}}.</p><p>Please arrange payment at the earliest. For any queries, contact {{salesperson}}.</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "delivery_notification", name: "Delivery Notification", subject: "Delivery Update - {{company}}", body: "<h2>Delivery Notification</h2><p>Dear {{contact}},</p><p>We're pleased to inform you that your order is scheduled for delivery on <strong>{{date}}</strong>.</p><p>Please ensure site readiness for unloading. Our team will coordinate logistics details.</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "sitevisit_scheduled", name: "Site Visit Scheduled", subject: "Site Visit Scheduled - {{date}}", body: "<h2>Site Visit Confirmation</h2><p>Dear {{contact}},</p><p>A site visit has been scheduled for <strong>{{date}}</strong> at {{company}}.</p><p>Our representative {{salesperson}} will be present. Please ensure site access.</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "task_assignment", name: "Task Assignment", subject: "New Task Assigned: {{title}}", body: "<h2>New Task Assigned</h2><p>Hi {{salesperson}},</p><p>A new task has been assigned to you:</p><p><strong>{{title}}</strong><br/>Company: {{company}}<br/>Due: {{date}}<br/>Priority: {{priority}}</p><p>Please complete this task on time.</p>", enabled: true },
  { id: "lead_assignment", name: "Lead Assignment", subject: "New Lead Assigned: {{company}}", body: "<h2>New Lead Assigned</h2><p>Hi {{salesperson}},</p><p>A new lead has been assigned to you:</p><p><strong>{{company}}</strong><br/>Contact: {{contact}}<br/>Phone: {{phone}}<br/>Source: {{source}}</p><p>Please reach out within 24 hours.</p>", enabled: true },
  { id: "monthly_report", name: "Monthly Report Summary", subject: "Monthly CRM Report - {{date}}", body: "<h2>Monthly Report Summary</h2><p>Hi Team,</p><p>Here is the CRM summary for {{date}}:</p><p>Total Leads: {{totalLeads}}<br/>New Leads: {{newLeads}}<br/>Quotations Sent: {{quotationsSent}}<br/>Orders Confirmed: {{ordersConfirmed}}<br/>Revenue: {{amount}}</p><p>Keep up the great work!</p>", enabled: true },
];

// ── Settings tab seed/defaults (Phase 4 R7) ───────────────────────────────────
/**
 * Default prefix + next number per auto-numbered module. Read by
 * ModuleNumberingSettings; the user can override and persist via
 * `LS_KEYS.moduleNumbering`. Other code (e.g. `getNextQNumber`,
 * `getNextSONumber`) reads from the persisted store with this as fallback.
 */
export const DEFAULT_MODULE_NUMBERING = {
  lead:          { prefix: "LEA",   nextNum: 12 },
  opportunity:   { prefix: "POT",   nextNum: 1 },
  quotation:     { prefix: "TI-Q",  nextNum: 8 },
  salesOrder:    { prefix: "TI-SO", nextNum: 1 },
  invoice:       { prefix: "INV",   nextNum: 1 },
  purchaseOrder: { prefix: "PO",    nextNum: 1 },
};

// RecurringInvoices seeds empty; users add via the modal.
export const SEED_RECURRING_INVOICES = [];

// ── Role / permission hierarchy (Phase 4 R7) ──────────────────────────────────
// Role catalogue used by the (future) richer permissions UI. The active
// permission store today is `DEFAULT_PERMISSIONS` (above); these constants
// were defined in the monolith for the v2 permission model and stayed
// unused — kept here as part of the public surface so the next person who
// wants to wire role-based access has a single source to extend.
export const USER_ROLES_HIERARCHY = {
  ceo:           { label: "CEO",           level: 1, canSeeAll: true },
  sales_manager: { label: "Sales Manager", level: 2, canSeeAll: true },
  sales_person:  { label: "Sales Person",  level: 3, canSeeAll: false },
};

export const DEFAULT_PERMISSIONS_V2 = {
  admin:   { viewPages: ALL_PAGES, editPages: ALL_PAGES, canExport: true, role: "ceo" },
  sales:   {
    viewPages: ["dashboard", "leads", "opportunities", "contacts", "tasks", "calendar", "products", "quotations", "salesorders", "orders", "dispatch", "salesteam", "activity"],
    editPages: ["leads", "opportunities", "contacts", "tasks", "calendar", "salesorders", "orders", "dispatch"],
    canExport: false,
    role: "sales_person",
  },
  manager: {
    viewPages: ["dashboard", "leads", "opportunities", "contacts", "tasks", "calendar", "products", "quotations", "salesorders", "payments", "orders", "dispatch", "reports", "salesteam", "activity", "workflows"],
    editPages: ["leads", "opportunities", "contacts", "tasks", "calendar", "quotations", "salesorders", "orders", "dispatch", "salesteam"],
    canExport: true,
    role: "sales_manager",
  },
};

// ── Lead Source Config (Phase 4 R9) ───────────────────────────────────────────
// One entry per channel through which leads enter the CRM. Used by:
//   - `<SourceBadge>` (the chip rendered on each lead row)
//   - Lead filters / forms that need the full list of source ids
//   - Any page that needs to render the icon/label/colour for a source
export const SOURCES = {
  indiamart: { label: "IndiaMart",  color: "#ff6b00", bg: "#ff6b0018", icon: "🏪" },
  meta:      { label: "Meta Ads",   color: "#1877f2", bg: "#1877f218", icon: "📘" },
  justdial:  { label: "JustDial",   color: "#e8412a", bg: "#e8412a18", icon: "📞" },
  direct:    { label: "Direct",     color: "#00d97e", bg: "#00d97e18", icon: "🤝" },
  reference: { label: "Reference",  color: "#9b5de5", bg: "#9b5de518", icon: "👥" },
  website:   { label: "Website",    color: "#1a8cff", bg: "#1a8cff18", icon: "🌐" },
  other:     { label: "Other",      color: "#6b8aaa", bg: "#6b8aaa18", icon: "📋" },
};
