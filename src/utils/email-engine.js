/**
 * Email engine helpers.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 7
 * monolith breakup. Both helpers used to live inline in the monolith and
 * were called from two places that couldn't reach each other once the
 * page extractions began:
 *
 *   - `EmailSettingsTab` (extracted in this round) needs `resolveTemplate`
 *     and `simulateSendEmail` to drive the "Send Test" button.
 *   - `executeWorkflows` (still in the monolith) needs the same two
 *     helpers to fire the workflow-engine email actions.
 *
 * Pulling them into a dedicated module lets both call sites import from a
 * single source of truth without re-exporting through the monolith.
 *
 * `simulateSendEmail` writes to `LS_KEYS.emailLog` — that's the deliberate
 * side effect both call sites depend on for the "Email Log" view in the
 * EmailSettings tab. Real transport (SMTP) hooks in here later; the rest
 * of the app shouldn't need to change.
 */
import { LS_KEYS } from '../constants.js';
import { lsGet, lsSet } from './storage.js';

/**
 * Resolves `{{merge_tag}}` placeholders in a template's `subject` + `body`
 * using the values from `data`. Tags with no matching key are left in
 * place (rendered as the original `{{tag}}` text) so that authors can
 * spot missing data without the email silently dropping the placeholder.
 *
 * @param {{ subject?: string, body?: string }} template
 * @param {Record<string, unknown>} data
 * @returns {{ subject: string, body: string }}
 */
export const resolveTemplate = (template, data) => {
  const resolve = (str) =>
    (str || '').replace(/\{\{(\w+)\}\}/g, (_, key) =>
      data[key] ?? `{{${key}}}`,
    );
  return { subject: resolve(template.subject), body: resolve(template.body) };
};

/**
 * Records a "sent" email entry in `LS_KEYS.emailLog`. Returns the created
 * log entry so the caller can reference its id (e.g. workflow logs cross-
 * reference the email id).
 *
 * Status is always `"sent_simulated"` today — when a real SMTP transport
 * is hooked up, this is the function that sends the message and the
 * status is set per the transport response.
 *
 * @param {string} to
 * @param {string} subject
 * @param {string} body
 * @param {{ triggeredBy?: string, templateId?: string, workflowId?: string | number | null, recordType?: string, recordId?: string }} [meta]
 */
export const simulateSendEmail = (to, subject, body, meta = {}) => {
  const logs = lsGet(LS_KEYS.emailLog, []);
  const entry = {
    id: Date.now(),
    to,
    subject,
    status: 'sent_simulated',
    triggeredBy: meta.triggeredBy || 'manual',
    templateId: meta.templateId || '',
    workflowId: meta.workflowId || null,
    recordType: meta.recordType || '',
    recordId: meta.recordId || '',
    timestamp: new Date().toISOString(),
  };
  // Keep only the last 200 entries — matches the legacy cap so localStorage
  // growth stays bounded even on a busy demo install.
  lsSet(LS_KEYS.emailLog, [entry, ...logs].slice(0, 200));
  return entry;
};
