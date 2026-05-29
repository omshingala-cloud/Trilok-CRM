/**
 * WorkflowsPage — table view of automation workflows with enable/disable
 * toggles, search, filter, and per-workflow expand-to-see-recent-runs.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 6
 * monolith breakup. All state is local — workflows are persisted to
 * `LS_KEYS.workflows` and the log to `LS_KEYS.workflowLog`; both seeded
 * from `DEFAULT_WORKFLOWS` and an empty array respectively.
 *
 * The actual workflow *execution* still lives in the monolith
 * (`executeWorkflows` is called from the entity mutation paths). This
 * page is the management UI — toggling a workflow flips the `enabled`
 * flag that `executeWorkflows` checks at the next fire.
 */
import { useState, Fragment } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import { T, S } from '../theme.js';
import {
  LS_KEYS, DEFAULT_WORKFLOWS, WORKFLOW_TRIGGERS,
} from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import { useAuth } from '../contexts/AuthContext.js';
import { useToast } from '../contexts/ToastContext.jsx';
import { Card } from '../components/ui/primitives.jsx';

export const WorkflowsPage = () => {
  const { canEdit } = useAuth();
  const toast = useToast();
  const [workflows, setWorkflows] = useState(() => lsGet(LS_KEYS.workflows, DEFAULT_WORKFLOWS));
  const [workflowLog] = useState(() => lsGet(LS_KEYS.workflowLog, []));
  const [search, setSearch] = useState("");
  const [filterTrigger, setFilterTrigger] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [expandedWf, setExpandedWf] = useState(null);

  const toggleWorkflow = (id) => {
    if (!canEdit("workflows")) { toast?.showToast("No permission to edit workflows", "error"); return; }
    const updated = workflows.map(w => w.id === id ? { ...w, enabled: !w.enabled } : w);
    setWorkflows(updated); lsSet(LS_KEYS.workflows, updated);
    const wf = updated.find(w => w.id === id);
    toast?.showToast(`Workflow "${wf.name}" ${wf.enabled ? "enabled" : "disabled"}`, "success");
  };

  const filtered = workflows.filter(w => {
    const s = search.toLowerCase();
    const matchSearch = !s || w.name.toLowerCase().includes(s) || w.trigger.toLowerCase().includes(s);
    const matchTrigger = filterTrigger === "all" || w.trigger === filterTrigger;
    const matchStatus = filterStatus === "all" || (filterStatus === "enabled" ? w.enabled : !w.enabled);
    return matchSearch && matchTrigger && matchStatus;
  });

  const activeCount = workflows.filter(w => w.enabled).length;
  const emailsSent = lsGet(LS_KEYS.emailLog, []).filter(e => e.triggeredBy === "workflow").length;
  const last24h = workflowLog.filter(l => Date.now() - new Date(l.timestamp).getTime() < 86400000).length;

  // Trigger badge colour palette. Matches the legacy inline map so the
  // visual layout doesn't drift after the extraction.
  const triggerColor = { lead_created: T.green, lead_stage_changed: T.accent, lead_assigned: T.cyan, followup_overdue: T.hot, quotation_created: T.warm, quotation_accepted: T.green, salesorder_created: T.accent, invoice_generated: T.purple, payment_received: T.green, payment_overdue: T.hot, delivery_scheduled: T.cyan, sitevisit_scheduled: T.purple, task_created: T.warm, task_overdue: T.hot, contact_created: T.accent, opportunity_won: T.green, opportunity_lost: T.hot, monthly_report: T.muted, data_import: T.cyan };

  const thS = { padding: "10px 12px", textAlign: "left", fontSize: 10, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: `1px solid ${T.border}` };
  const tdS = S.td;

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Workflows</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Automate actions on record changes — emails, notifications, field updates</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.accent}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Total Workflows</p>
          <p style={{ color: T.accent, fontSize: 26, fontWeight: 800, margin: "8px 0 0" }}>{workflows.length}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.green}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Active</p>
          <p style={{ color: T.green, fontSize: 26, fontWeight: 800, margin: "8px 0 0" }}>{activeCount}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.purple}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Emails Sent</p>
          <p style={{ color: T.purple, fontSize: 26, fontWeight: 800, margin: "8px 0 0" }}>{emailsSent}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.warm}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Last 24h Runs</p>
          <p style={{ color: T.warm, fontSize: 26, fontWeight: 800, margin: "8px 0 0" }}>{last24h}</p>
        </Card>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search workflows..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterTrigger} onChange={e => setFilterTrigger(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Triggers</option>
          {Object.entries(WORKFLOW_TRIGGERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Status</option>
          <option value="enabled">Enabled</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>

      <Card style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>
            {["#", "Workflow", "Trigger", "Action", "Status", "Runs", "Last Run", ""].map(h => <th key={h} style={thS}>{h}</th>)}
          </tr></thead>
          <tbody>
            {filtered.map(wf => {
              const logs = workflowLog.filter(l => l.workflowId === wf.id).slice(0, 5);
              return (
                <Fragment key={wf.id}>
                  <tr style={{ cursor: "pointer" }} onClick={() => setExpandedWf(expandedWf === wf.id ? null : wf.id)}>
                    <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontSize: 11, color: T.muted }}>{wf.id}</td>
                    <td style={tdS}><span style={{ fontWeight: 600 }}>{wf.name}</span></td>
                    <td style={tdS}><span style={{ background: `${triggerColor[wf.trigger] || T.accent}18`, color: triggerColor[wf.trigger] || T.accent, padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 600 }}>{WORKFLOW_TRIGGERS[wf.trigger] || wf.trigger}</span></td>
                    <td style={tdS}><span style={{ color: T.muted, fontSize: 12 }}>{wf.actions.map(a => a.type === "send_email" ? `Email: ${a.templateId}` : a.type).join(", ")}</span></td>
                    <td style={tdS}>
                      <button onClick={e => { e.stopPropagation(); toggleWorkflow(wf.id); }} style={{ background: wf.enabled ? `${T.green}20` : `${T.hot}20`, border: "none", borderRadius: 12, padding: "3px 12px", cursor: "pointer", color: wf.enabled ? T.green : T.hot, fontSize: 10, fontWeight: 700 }}>{wf.enabled ? "ACTIVE" : "OFF"}</button>
                    </td>
                    <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontSize: 12 }}>{wf.runCount || 0}</td>
                    <td style={{ ...tdS, fontSize: 11, color: T.muted }}>{wf.lastRun ? new Date(wf.lastRun).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                    <td style={tdS}><ChevronRight size={14} color={T.muted} style={{ transform: expandedWf === wf.id ? "rotate(90deg)" : "none", transition: "0.2s" }} /></td>
                  </tr>
                  {expandedWf === wf.id && logs.length > 0 && (
                    <tr><td colSpan={8} style={{ padding: "0 20px 12px 40px", background: `${T.accent}05` }}>
                      <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", margin: "8px 0 6px" }}>Recent Executions</p>
                      {logs.map((log, i) => (
                        <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", padding: "4px 0", fontSize: 11 }}>
                          <span style={{ color: T.muted }}>{new Date(log.timestamp).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                          <span style={{ background: `${log.status === "success" ? T.green : T.warm}20`, color: log.status === "success" ? T.green : T.warm, padding: "1px 8px", borderRadius: 8, fontSize: 9, fontWeight: 700 }}>{log.status}</span>
                          <span style={{ color: T.text }}>{log.actions?.map(a => a.detail).join(" | ")}</span>
                        </div>
                      ))}
                    </td></tr>
                  )}
                </Fragment>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={8} style={{ padding: 32, textAlign: "center", color: T.muted }}>No workflows match your filters.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
};
