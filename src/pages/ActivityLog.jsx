/**
 * ActivityLog page — paginated, filterable audit-trail view of every
 * create / update / delete that happens in the CRM.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 4
 * monolith breakup. Receives `salesTeam` as a prop in place of the legacy
 * module-scope `SALES_TEAM` global — that lets this component re-render
 * cleanly when the team roster changes without depending on a stale
 * runtime binding.
 *
 * The avatar markup for salesperson entries is inlined here (rather than
 * importing `SpAvatar`) because Round 4 deliberately keeps `SpAvatar`'s
 * extraction out of scope — that helper is read by 8 monolith call sites
 * and lifting it cleanly is a Round 5 job. The inline version produces
 * pixel-identical output to the SpAvatar component.
 */
import { useState, useEffect } from 'react';
import {
  TrendingUp, CheckSquare, Truck, Lock, Users, Activity,
  RefreshCw, Download, Shield,
} from 'lucide-react';
import { T } from '../theme.js';
import { LS_KEYS, SEED_ACTIVITY_LOG } from '../constants.js';
import { lsGet } from '../utils/storage.js';
import { downloadCSV } from '../utils/csv.ts';
import { useAuth } from '../contexts/AuthContext.js';
import { Btn, Card } from '../components/ui/primitives.jsx';

const PER_PAGE = 25;

export const ActivityLog = ({ salesTeam = [] }) => {
  const { canExport } = useAuth();
  const [logs, setLogs] = useState(() => lsGet(LS_KEYS.auditLog, SEED_ACTIVITY_LOG));
  const [filterUser, setFilterUser] = useState("all");
  const [filterAction, setFilterAction] = useState("all");
  const [filterEntity, setFilterEntity] = useState("all");
  const [pageNum, setPageNum] = useState(0);

  // Refresh logs when page is viewed
  useEffect(() => { setLogs(lsGet(LS_KEYS.auditLog, SEED_ACTIVITY_LOG)); }, []);

  const actionColors = { create: T.green, update: T.accent, delete: T.hot, import: T.cyan, login: T.yellow, logout: T.muted, mark_done: T.green, mark_pending: T.warm };
  const entityIcons = { lead: TrendingUp, task: CheckSquare, dispatch: Truck, session: Lock, user: Users };

  const filtered = logs.filter(l =>
    (filterUser === "all" || l.username === filterUser) &&
    (filterAction === "all" || l.action === filterAction) &&
    (filterEntity === "all" || l.entity === filterEntity)
  );
  const paged = filtered.slice(pageNum * PER_PAGE, (pageNum + 1) * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const uniqueUsers = [...new Set(logs.map(l => l.username))];
  const uniqueActions = [...new Set(logs.map(l => l.action))];
  const uniqueEntities = [...new Set(logs.map(l => l.entity))];

  const exportActivityLog = () => {
    const headers = ["Timestamp", "User", "Action", "Entity", "Entity ID", "Details"];
    const rows = filtered.map(l => [l.timestamp, l.user, l.action, l.entity, l.entityId, JSON.stringify(l.details)]);
    downloadCSV("Activity_Log.csv", headers, rows);
  };

  const fmtTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) + " " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  };

  const detailStr = (d) => {
    if (!d || typeof d !== "object") return "";
    if (d.changes) return Object.entries(d.changes).map(([k, v]) => `${k}: ${v.old} → ${v.new}`).join(", ");
    return Object.entries(d).filter(([k]) => k !== "note").map(([k, v]) => `${k}: ${v}`).join(", ");
  };

  // Inline avatar for sales-team users — same look as the legacy SpAvatar.
  // Returns the Shield fallback when the username isn't a sales-team member.
  const renderUserAvatar = (entry) => {
    const sp = salesTeam.find(s => s.id === entry.username);
    if (entry.username === "system" || entry.username === "admin" || !sp) {
      return <Shield size={14} color={T.accent} />;
    }
    const size = 20;
    return (
      <div title={sp.name} style={{ width: size, height: size, borderRadius: "50%", background: sp.color + "28", border: `2px solid ${sp.color}50`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 800, color: sp.color, flexShrink: 0, fontFamily: "Space Mono, monospace" }}>
        {sp.avatar}
      </div>
    );
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Activity Log</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{filtered.length} entries · Tracks all edits, creates, and deletes</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="ghost" onClick={() => setLogs(lsGet(LS_KEYS.auditLog, SEED_ACTIVITY_LOG))}><RefreshCw size={14} /> Refresh</Btn>
          {canExport() && <Btn variant="ghost" onClick={exportActivityLog}><Download size={14} /> Export CSV</Btn>}
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <select value={filterUser} onChange={e => { setFilterUser(e.target.value); setPageNum(0); }} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Users</option>
          {uniqueUsers.map(u => <option key={u} value={u}>{u}</option>)}
        </select>
        <select value={filterAction} onChange={e => { setFilterAction(e.target.value); setPageNum(0); }} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Actions</option>
          {uniqueActions.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={filterEntity} onChange={e => { setFilterEntity(e.target.value); setPageNum(0); }} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Entities</option>
          {uniqueEntities.map(e => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>

      {/* Log Entries */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {paged.map(entry => {
          const EIcon = entityIcons[entry.entity] || Activity;
          const col = actionColors[entry.action] || T.muted;
          return (
            <Card key={entry.id} style={{ padding: "12px 16px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "140px 130px 90px 80px 1fr", alignItems: "center", gap: 10 }}>
                <span style={{ color: T.muted, fontSize: 11, fontFamily: "Space Mono, monospace" }}>{fmtTime(entry.timestamp)}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {renderUserAvatar(entry)}
                  <span style={{ color: T.text, fontSize: 12, fontWeight: 600 }}>{entry.user}</span>
                </div>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 20, background: `${col}18`, color: col, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{entry.action}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: T.muted, fontSize: 11 }}><EIcon size={12} /> {entry.entity}</span>
                <span style={{ color: T.muted, fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{detailStr(entry.details)}</span>
              </div>
            </Card>
          );
        })}
        {paged.length === 0 && <div style={{ textAlign: "center", padding: 48, color: T.muted }}>No activity logged yet. Actions will appear here as users make changes.</div>}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 16 }}>
          <Btn variant="ghost" onClick={() => setPageNum(Math.max(0, pageNum - 1))} style={{ padding: "6px 14px", fontSize: 12 }}>← Prev</Btn>
          <span style={{ color: T.muted, fontSize: 12, lineHeight: "36px" }}>Page {pageNum + 1} of {totalPages}</span>
          <Btn variant="ghost" onClick={() => setPageNum(Math.min(totalPages - 1, pageNum + 1))} style={{ padding: "6px 14px", fontSize: 12 }}>Next →</Btn>
        </div>
      )}
    </div>
  );
};
