/**
 * Dashboard page — top-level overview shown after login.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 monolith
 * breakup. Receives `leads / tasks / payments / setPage` as props from
 * AppMain; computes the headline KPIs and renders three Recharts
 * panels (revenue trend, customer segments, pipeline by stage).
 *
 * Why three local empty arrays
 * ----------------------------
 * `revenueData`, `customerTypeData`, `pipelineData` are placeholder
 * arrays — the charts render empty until the data-aggregation pipeline
 * lands. Same behaviour as the legacy inline version; moved here as
 * file-scoped consts to keep the JSX tidy. When real aggregations come
 * online (probably derived from `leads` + `payments`), they replace
 * these consts (or accept them as a prop, depending on how the
 * computation evolves).
 */
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  AlertCircle, Plus, FileText, CheckSquare, ClipboardList,
  TrendingUp, IndianRupee, CreditCard, Flame, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import { T, S } from '../theme.js';
import { Card, Badge } from '../components/ui/primitives.jsx';
import { fmtFull as fmt } from '../utils/format.ts';
import { formatProductsSummary } from '../utils/lead-helpers.js';
import { monthOverMonthDelta } from '../utils/dashboard-metrics.js';

// ── Placeholder chart data (see file header) ──────────────────────────────
const revenueData = [];
const pipelineData = [];
const customerTypeData = [];

export const Dashboard = ({ leads, tasks, payments, setPage }) => {
  const totalPipeline = leads.reduce((s, l) => s + l.value, 0);
  const totalReceived = payments.filter(p => p.status === 'Received').reduce((s, p) => s + p.amount, 0);
  const totalPending = payments.filter(p => p.status === 'Pending').reduce((s, p) => s + p.amount, 0);
  const overdueTasks = tasks.filter(t => !t.done && new Date(t.dueDate) < new Date()).length;
  const recentLeads = [...leads].sort((a, b) => new Date(b.lastContact) - new Date(a.lastContact)).slice(0, 6);
  // Real month-over-month deltas (replaces the old hardcoded +24% / +38%).
  // null = no prior-month baseline yet → the card hides the delta line.
  const pipelineDelta = monthOverMonthDelta(leads, l => l.createdDate, l => l.value);
  const revenueDelta = monthOverMonthDelta(
    payments.filter(p => p.status === 'Received'), p => p.date, p => p.amount,
  );

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Operations Dashboard</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>Trilok Infratech · Surat, Gujarat · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        {overdueTasks > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.hotDim, border: `1px solid ${T.hot}40`, borderRadius: 10, padding: '8px 14px' }}>
            <AlertCircle size={15} color={T.hot} />
            <span style={{ color: T.hot, fontSize: 13, fontWeight: 700 }}>{overdueTasks} Overdue Follow-ups!</span>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {setPage && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[
            { label: 'Add Lead', icon: Plus, color: T.accent, page: 'leads' },
            { label: 'Create Quotation', icon: FileText, color: T.green, page: 'quotations' },
            { label: 'Log Follow-up', icon: CheckSquare, color: T.warm, page: 'tasks' },
            { label: 'View Orders', icon: ClipboardList, color: '#9b5de5', page: 'orders' },
          ].map(a => (
            <button key={a.label} onClick={() => setPage(a.page)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: `${a.color}12`, border: `1px solid ${a.color}30`, borderRadius: 8, padding: '8px 16px', cursor: 'pointer', color: a.color, fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}>
              <a.icon size={14} /> {a.label}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          { label: 'Total Pipeline', value: fmt(totalPipeline), sub: `${leads.length} active deals`, icon: TrendingUp, color: T.accent, delta: pipelineDelta },
          { label: 'Revenue Received', value: fmt(totalReceived), sub: 'FY 2025-26', icon: IndianRupee, color: T.green, delta: revenueDelta },
          { label: 'Pending Collection', value: fmt(totalPending), sub: 'Outstanding invoices', icon: CreditCard, color: T.warm },
          { label: 'Hot Leads', value: leads.filter(l => l.type === 'hot').length, sub: `${leads.filter(l => l.type === 'warm').length} warm, ${leads.filter(l => l.type === 'cold').length} cold`, icon: Flame, color: T.hot },
        ].map(s => (
          <Card key={s.label} style={{ padding: '18px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: T.muted, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', margin: 0 }}>{s.label}</p>
                <p style={{ color: T.text, fontSize: 24, fontWeight: 800, margin: '6px 0 4px', fontFamily: "'Space Mono', monospace" }}>{s.value}</p>
                <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>{s.sub}</p>
              </div>
              <div style={{ background: `${s.color}18`, borderRadius: 10, padding: 10 }}>
                <s.icon size={18} color={s.color} />
              </div>
            </div>
            {s.delta != null && (() => {
              const up = s.delta >= 0;
              const c = up ? T.green : T.hot;
              const Arrow = up ? ArrowUpRight : ArrowDownRight;
              return (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${T.border}` }}>
                  <Arrow size={13} color={c} />
                  <span style={{ color: c, fontSize: 11, fontWeight: 700 }}>{up ? '+' : ''}{s.delta}% vs last month</span>
                </div>
              );
            })()}
          </Card>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: '0 0 14px', fontSize: 14 }}>Monthly Revenue Trend (₹)</p>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={T.green} stopOpacity={0.25} /><stop offset="95%" stopColor={T.green} stopOpacity={0} /></linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={T.accent} stopOpacity={0.25} /><stop offset="95%" stopColor={T.accent} stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
              <XAxis dataKey="month" stroke={T.muted} tick={{ fontSize: 11, fill: T.muted }} />
              <YAxis stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} tickFormatter={v => v >= 10000000 ? `${(v / 10000000).toFixed(0)}Cr` : v >= 100000 ? `${(v / 100000).toFixed(0)}L` : `${(v / 1000).toFixed(0)}K`} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontFamily: 'Outfit' }} formatter={v => [fmt(v)]} />
              <Area type="monotone" dataKey="received" stroke={T.green} fill="url(#g1)" name="Received" strokeWidth={2.5} />
              <Area type="monotone" dataKey="pending" stroke={T.accent} fill="url(#g2)" name="Pending" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: '0 0 14px', fontSize: 14 }}>Customer Segments</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={customerTypeData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={4} dataKey="value">
                {customerTypeData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} />
            </PieChart>
          </ResponsiveContainer>
          {customerTypeData.map(d => (
            <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, display: 'inline-block' }} />
                <span style={{ color: T.muted, fontSize: 12 }}>{d.name}</span>
              </div>
              <span style={{ color: d.color, fontSize: 12, fontWeight: 700 }}>{d.value}</span>
            </div>
          ))}
        </Card>
      </div>

      <div style={S.grid2g14}>
        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: '0 0 14px', fontSize: 14 }}>Pipeline by Stage (₹)</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={pipelineData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} horizontal={false} />
              <XAxis type="number" stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} tickFormatter={v => v >= 10000000 ? `${(v / 10000000).toFixed(0)}Cr` : v >= 100000 ? `${(v / 100000).toFixed(0)}L` : `${(v / 1000).toFixed(0)}K`} />
              <YAxis type="category" dataKey="stage" stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} width={65} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} formatter={v => [fmt(v), 'Value']} />
              <Bar dataKey="value" radius={[0, 5, 5, 0]} fill={T.accent} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: '0 0 12px', fontSize: 14 }}>Recent Activity</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentLeads.map(l => (
              <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                <div>
                  <p style={{ color: T.text, fontWeight: 700, fontSize: 12, margin: 0 }}>{l.company}</p>
                  <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>{formatProductsSummary(l)}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ color: T.accent, fontWeight: 800, fontSize: 12, fontFamily: "'Space Mono', monospace", margin: 0 }}>{fmt(l.value)}</p>
                  <Badge type={l.type} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
