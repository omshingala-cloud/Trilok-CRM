/**
 * Workflow engine — fires user-defined workflows on entity-lifecycle
 * triggers (lead.created, quotation.sent, etc.).
 *
 * Reads the workflow + email-template catalogues from localStorage,
 * filters by trigger name, executes each action (send_email / notify
 * / generic), appends a log entry, and increments runCount on the
 * winning workflow. Runs synchronously — callers don't await.
 *
 * Promoted out of the monolith in Phase 4 R16 alongside addAuditEntry.
 */
import { lsGet, lsSet } from "./storage.js";
import { LS_KEYS, DEFAULT_WORKFLOWS, DEFAULT_EMAIL_TEMPLATES } from "../constants.js";
import { resolveTemplate, simulateSendEmail } from "./email-engine.js";

/** Maximum number of log entries kept in localStorage for the workflow audit trail. */
const MAX_WORKFLOW_LOG_ENTRIES = 500;

/**
 * Execute all enabled workflows matching the given trigger name.
 *
 * @param {string} trigger - Trigger name (e.g. "lead.created", "quotation.sent").
 * @param {object} [data] - Context data for template resolution + log metadata
 *   (company, contact, contactEmail, recordType, recordId, etc.).
 * @param {(message: string, level: string) => void | null} [toastFn] - Optional
 *   toast handler used for "notify" actions. When null, notify actions are
 *   logged as success but no UI toast fires.
 * @returns {void}
 */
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
  lsSet(LS_KEYS.workflowLog, logEntries.slice(0, MAX_WORKFLOW_LOG_ENTRIES));
};
