// ── Core CRM Data Models ────────────────────────────────────────────────────

/** Lead / Prospect in the sales pipeline */
export interface Lead {
  id: string;
  company: string;
  contact: string;
  phone: string;
  email: string;
  location: string;
  source: string;
  stage: string;
  assignedTo: string;
  customerType: string;
  notes: string;
  products?: LeadProduct[];
  amount?: number;
  probability?: number;
  expectedCloseDate?: string;
  createdDate: string;
  lastUpdated?: string;
  lastActivity?: string;
  tags?: string[];
  isHot?: boolean;
}

/** Product line item on a lead */
export interface LeadProduct {
  product: string;
  size: string;
  qty: number;
}

/** Contact person */
export interface Contact {
  id: string;
  name: string;
  designation: string;
  phone: string;
  email: string;
  organization: string;
  notes: string;
}

/** Organization / Company */
export interface Organization {
  id: string;
  company: string;
  contact: string;
  phone: string;
  email: string;
  customerType: string;
  location: string;
  website: string;
  gst: string;
  notes: string;
}

/** Sales opportunity */
export interface Opportunity {
  id: string;
  name: string;
  company: string;
  contact: string;
  stage: string;
  amount: number;
  probability: number;
  assignedTo: string;
  expectedClose: string;
  notes: string;
  createdDate: string;
}

/** Quotation line item */
export interface QuotationItem {
  product: string;
  size: string;
  unit: string;
  rate: number;
  qty: number;
}

/** Quotation document */
export interface Quotation {
  id: string;
  company: string;
  contact: string;
  phone: string;
  email: string;
  location?: string;
  items: QuotationItem[];
  subtotal: number;
  gstPercent: number;
  gstAmount: number;
  grandTotal: number;
  date: string;
  assignedTo: string;
  notes: string;
  terms?: string[];
  createdDate: string;
}

/** Sales order line item */
export interface SalesOrderItem {
  product: string;
  size: string;
  unit: string;
  qty: number;
  rate: number;
  discount: number;
  amount: number;
}

/** Sales order */
export interface SalesOrder {
  id: string;
  company: string;
  contact: string;
  phone: string;
  email: string;
  items: SalesOrderItem[];
  subtotal: number;
  discount: number;
  gstPercent: number;
  gstAmount: number;
  grandTotal: number;
  status: "Draft" | "Confirmed" | "In Production" | "Delivered" | "Cancelled";
  date: string;
  deliveryDate: string;
  assignedTo: string;
  notes: string;
  poNumber: string;
  createdDate: string;
}

/** Payment record */
export interface Payment {
  id: string;
  invoiceNo: string;
  company: string;
  amount: number;
  paidAmount: number;
  status: "Paid" | "Partial" | "Overdue" | "Pending";
  dueDate: string;
  paidDate?: string;
  assignedTo: string;
  notes: string;
}

/** Dispatch / delivery challan */
export interface Dispatch {
  id: string;
  salesOrderId: string;
  company: string;
  items: DispatchItem[];
  vehicleNo: string;
  driverName: string;
  driverPhone: string;
  dispatchDate: string;
  status: "Pending" | "In Transit" | "Delivered";
  notes: string;
  createdBy: string;
}

export interface DispatchItem {
  product: string;
  size: string;
  qty: number;
  unit: string;
}

/** Calendar event */
export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  endDate?: string;
  type: "meeting" | "followup" | "call" | "site_visit" | "deadline" | "other";
  description: string;
  relatedLead?: string;
  assignedTo?: string;
  recurring?: "none" | "daily" | "weekly" | "monthly";
  completed?: boolean;
}

/** Task */
export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  status: "Open" | "In Progress" | "Done" | "Cancelled";
  dueDate: string;
  relatedLead?: string;
  createdDate: string;
  completedDate?: string;
}

/** Product from the catalog */
export interface Product {
  id: string;
  name: string;
  category: string;
  unit: string;
  standardSizes: string[];
  basePrice?: number;
  description?: string;
}

// ── Auth & User Types ───────────────────────────────────────────────────────

export type UserRole = "admin" | "sales";

export interface User {
  username: string;
  passwordHash: string;
  password?: string; // Legacy, migrated to passwordHash
  role: UserRole;
  salesId: string | null;
  displayName: string;
  locked?: boolean;
}

export interface SessionUser {
  username: string;
  role: UserRole;
  salesId: string | null;
  displayName: string;
  loginAt: number;
}

export interface Permissions {
  viewPages: string[];
  editPages: string[];
  canExport: boolean;
}

// ── Workflow & Automation Types ──────────────────────────────────────────────

export interface Workflow {
  id: string;
  name: string;
  trigger: string;
  conditions: WorkflowCondition[];
  actions: WorkflowAction[];
  active: boolean;
  createdDate: string;
}

export interface WorkflowCondition {
  field: string;
  operator: string;
  value: string;
}

export interface WorkflowAction {
  type: string;
  params: Record<string, string>;
}

// ── Settings & Config Types ─────────────────────────────────────────────────

export interface CompanyProfile {
  name: string;
  address: string;
  city: string;
  state: string;
  gst: string;
  phone: string;
  email: string;
  logoUrl: string;
  logoData?: string;
}

export interface SmtpConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  fromName: string;
  fromEmail: string;
  encryption: "tls" | "ssl" | "none";
}

export interface NotificationPrefs {
  followUpReminder: boolean;
  overdueAlert: boolean;
  emailNotifications: boolean;
  reminderDaysBefore: number;
}

// ── Audit & Activity Types ──────────────────────────────────────────────────

export interface AuditEntry {
  id: number;
  timestamp: string;
  username: string;
  action: string;
  entity: string;
  entityId: string;
  details: string | Record<string, unknown>;
}

export interface LoginHistoryEntry {
  username: string;
  displayName: string;
  role: UserRole;
  loginAt: string;
  userAgent: string;
}

// ── Recurring & Reports ─────────────────────────────────────────────────────

export interface RecurringInvoice {
  id: string;
  company: string;
  amount: number;
  frequency: "monthly" | "quarterly" | "yearly";
  startDate: string;
  nextDate: string;
  active: boolean;
  description: string;
  gstPercent: number;
  assignedTo: string;
}

export interface CustomReport {
  id: string;
  name: string;
  source: string;
  groupBy: string;
  metric: string;
  chartType: string;
  filters: Record<string, unknown>;
  createdDate: string;
}

// ── Theme Types ─────────────────────────────────────────────────────────────

export interface Theme {
  bg: string;
  surface: string;
  card: string;
  cardHover: string;
  border: string;
  borderLight: string;
  text: string;
  muted: string;
  accent: string;
  accentDark: string;
  accentDim: string;
  hot: string;
  hotDim: string;
  warm: string;
  warmDim: string;
  cold: string;
  coldDim: string;
  green: string;
  greenDim: string;
  purple: string;
  purpleDim: string;
  cyan: string;
  cyanDim: string;
  yellow: string;
  yellowDim: string;
}
