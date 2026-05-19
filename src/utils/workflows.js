import { lsGet, lsSet } from "./storage.js";
import { LS_KEYS } from "../constants.js";

// ── EMAIL TEMPLATES ─────────────────────────────────��────────────────────────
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

export const DEFAULT_SMTP_CONFIG = { host: "smtp.gmail.com", port: 587, username: "", password: "", fromName: "Trilok Infratech", fromEmail: "sales@trilokinfratech.com", encryption: "tls" };

export const resolveTemplate = (template, data) => {
  const resolve = (str) => (str || "").replace(/\{\{(\w+)\}\}/g, (_, key) => data[key] ?? `{{${key}}}`);
  return { subject: resolve(template.subject), body: resolve(template.body) };
};

export const simulateSendEmail = (to, subject, body, meta = {}) => {
  const logs = lsGet(LS_KEYS.emailLog, []);
  const entry = { id: Date.now(), to, subject, status: "sent_simulated", triggeredBy: meta.triggeredBy || "manual", templateId: meta.templateId || "", workflowId: meta.workflowId || null, recordType: meta.recordType || "", recordId: meta.recordId || "", timestamp: new Date().toISOString() };
  lsSet(LS_KEYS.emailLog, [entry, ...logs].slice(0, 200));
  return entry;
};

// ── WORKFLOW ENGINE ────────────────��─────────────────────────────────────────
export const WORKFLOW_TRIGGERS = {
  lead_created: "New Lead Created", lead_stage_changed: "Lead Stage Changed", lead_assigned: "Lead Assigned",
  followup_overdue: "Follow-up Overdue", quotation_created: "Quotation Created", quotation_accepted: "Quotation Accepted",
  salesorder_created: "Sales Order Created", invoice_generated: "Invoice Generated", payment_received: "Payment Received",
  payment_overdue: "Payment Overdue", delivery_scheduled: "Delivery Scheduled", sitevisit_scheduled: "Site Visit Scheduled",
  task_created: "Task Created", task_overdue: "Task Overdue", contact_created: "Contact Created",
  opportunity_won: "Opportunity Won", opportunity_lost: "Opportunity Lost", monthly_report: "Monthly Report", data_import: "Data Import",
};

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

export const executeWorkflows = (trigger, data = {}, toastFn = null) => {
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
