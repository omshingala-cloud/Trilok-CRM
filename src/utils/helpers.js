import { lsGet, lsSet } from "./storage.js";
import { LS_KEYS, DEFAULT_LEAD_STAGES } from "../constants.js";
import { DEFAULT_SALES_TEAM } from "../data/sales-team.js";
import { SEED_ACTIVITY_LOG } from "../data/seed-data.js";

// ── Currency formatting ──────────────────────────────────────────────────────
export const fmt = (n) => {
  if (!n && n !== 0) return "₹0";
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  return `${sign}₹${abs.toLocaleString("en-IN")}`;
};

// ── Stage colors (derived from constants) ────────────────────────────────────
export const stageColors = Object.fromEntries(DEFAULT_LEAD_STAGES.map(s => [s.name, s.color]));

// ── Sales team helpers ───────────────────────────────────────────────────────
export const getSalesTeam = () => lsGet(LS_KEYS.salesTeam, DEFAULT_SALES_TEAM);

export const getSalesperson = (id) => {
  const team = getSalesTeam();
  return team.find(s => s.id === id) || team[0];
};

// ── Audit log ────────────────────────────────────────────────────────────────
export const addAuditEntry = (user, action, entity, entityId, details = {}) => {
  const log = lsGet(LS_KEYS.auditLog, SEED_ACTIVITY_LOG);
  log.unshift({ id: Date.now() + Math.random(), timestamp: new Date().toISOString(), user: user?.displayName || "System", username: user?.username || "system", action, entity, entityId, details });
  if (log.length > 1000) log.length = 1000;
  lsSet(LS_KEYS.auditLog, log);
};

// ── CSV export ───────────────────────────────────────────────────────────────
export const exportCSV = (filename, headers, rows) => {
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map(r => r.map(escape).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
};
