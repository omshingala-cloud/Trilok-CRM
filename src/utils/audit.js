/**
 * Audit log — append-only trail of user actions (login / logout /
 * create / update / delete / convert) persisted to localStorage.
 *
 * The trail is read by the ActivityLog page (rendered as a timeline
 * with filters by user, action, entity) and surfaced inside the
 * AuthContext as `auditLog(user, action, entity, id, details)`.
 *
 * Promoted out of the monolith in Phase 4 R16 alongside
 * executeWorkflows. The shape of each entry matches what
 * SEED_ACTIVITY_LOG / ActivityLog already render.
 */
import { lsGet, lsSet } from "./storage.js";
import { LS_KEYS, SEED_ACTIVITY_LOG } from "../constants.js";

/** Hard cap on retained audit entries (FIFO eviction). */
const MAX_AUDIT_ENTRIES = 1000;

/**
 * Append a single audit entry to the log.
 *
 * @param {{ displayName?: string, username?: string } | null} user - Acting user;
 *   when null, the entry is attributed to "System / system".
 * @param {string} action - Short verb (e.g. "create", "update", "delete",
 *   "login", "convert").
 * @param {string} entity - Entity type (e.g. "lead", "quotation", "session",
 *   "user").
 * @param {string | number} entityId - Identifier of the entity (or username
 *   for session events).
 * @param {object} [details] - Structured payload (changed-field diff, company
 *   name, conversion ids, etc.) — rendered as expandable JSON in the
 *   ActivityLog timeline.
 * @returns {void}
 */
export const addAuditEntry = (user, action, entity, entityId, details = {}) => {
  const log = lsGet(LS_KEYS.auditLog, SEED_ACTIVITY_LOG);
  log.unshift({
    id: Date.now() + Math.random(),
    timestamp: new Date().toISOString(),
    user: user?.displayName || "System",
    username: user?.username || "system",
    action,
    entity,
    entityId,
    details,
  });
  if (log.length > MAX_AUDIT_ENTRIES) log.length = MAX_AUDIT_ENTRIES;
  lsSet(LS_KEYS.auditLog, log);
};
