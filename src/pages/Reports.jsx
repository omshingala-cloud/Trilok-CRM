/**
 * Reports page — analytics dashboard with revenue trend, revenue-by-product,
 * top-deals leaderboard, lead-temperature pie, and a key-metrics tile.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 4
 * monolith breakup. Receives `leads` and `payments` as props from AppMain
 * (read out of the React Query cache).
 *
 * `revenueData` is an empty array placeholder imported from constants.js —
 * matches the legacy inline behaviour. When the real revenue aggregation
 * pipeline lands, this value comes alive everywhere (Dashboard reads the
 * same placeholder today).
 */
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { T, S } from '../theme.js';
import { Card, Badge } from '../components/ui/primitives.jsx';
import { revenueData } from '../constants.js';
import { fmtFull as fmt } from '../utils/format.ts';
import { leadHasProduct, formatProductsSummary } from '../utils/lead-helpers.js';
import { PRODUCTS } from '../data/products-catalog.js';

export const Reports = ({ leads /* payments — unused today; preserved for parity with monolith call site */ }) => {
  const byType = [
    { name: "Hot", value: leads.filter(l => l.type === "hot").length, color: T.hot },
    { name: "Warm", value: leads.filter(l => l.type === "warm").length, color: T.warm },
    { name: "Cold", value: leads.filter(l => l.type === "cold").length, color: T.cold },
  ];
  const byProduct = Object.keys(PRODUCTS).map(p => ({
    name: p.split(" ").slice(0, 2).join(" "),
    value: leads.filter(l => leadHasProduct(l, p)).reduce((s, l) => s + l.value, 0),
  })).filter(p => p.value > 0);
  const topLeads = [...leads].sort((a, b) => b.value - a.value).slice(0, 6);

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: "0 0 22px" }}>Reports & Analytics</h2>
      <div style={{ ...S.grid2g14, marginBottom: 14 }}>
        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Monthly Revenue (₹)</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
              <XAxis dataKey="month" stroke={T.muted} tick={{ fontSize: 11, fill: T.muted }} />
              <YAxis stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} tickFormatter={v => v >= 10000000 ? `${(v / 10000000).toFixed(0)}Cr` : v >= 100000 ? `${(v / 100000).toFixed(0)}L` : `${(v / 1000).toFixed(0)}K`} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} formatter={v => [fmt(v)]} />
              <Legend />
              <Bar dataKey="received" name="Received" fill={T.green} radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" name="Pending" fill={T.accent} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Revenue by Product Line (₹)</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byProduct}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
              <XAxis dataKey="name" stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} />
              <YAxis stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} tickFormatter={v => v >= 10000000 ? `${(v / 10000000).toFixed(0)}Cr` : v >= 100000 ? `${(v / 100000).toFixed(0)}L` : `${(v / 1000).toFixed(0)}K`} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} formatter={v => [fmt(v), "Pipeline"]} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} fill={T.purple} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={S.grid2g14}>
        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Top Deals by Value</p>
          {topLeads.map((l, i) => (
            <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < topLeads.length - 1 ? `1px solid ${T.border}` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: T.muted, fontWeight: 800, fontSize: 15, width: 24 }}>#{i + 1}</span>
                <div>
                  <p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: 0 }}>{l.company}</p>
                  <p style={{ color: T.cyan, fontSize: 11, margin: "2px 0 0", fontFamily: "Space Mono, monospace" }}>{formatProductsSummary(l)}</p>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ color: T.accent, fontSize: 13, fontWeight: 800, fontFamily: "Space Mono, monospace", margin: 0 }}>{fmt(l.value)}</p>
                <Badge type={l.type} />
              </div>
            </div>
          ))}
        </Card>

        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Lead Temperature Split</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={byType} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                {byType.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 8 }}>
            {byType.map(d => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: d.color, display: "inline-block" }} />
                <span style={{ color: d.color, fontSize: 13, fontWeight: 700 }}>{d.value}</span>
                <span style={{ color: T.muted, fontSize: 12 }}>{d.name}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, padding: 14, background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
            <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: "0 0 10px" }}>📊 Key Metrics</p>
            {[
              { label: "Total Pipeline Value", val: fmt(leads.reduce((s, l) => s + l.value, 0)) },
              { label: "Avg Deal Size", val: fmt(leads.length > 0 ? Math.round(leads.reduce((s, l) => s + l.value, 0) / leads.length) : 0) },
              { label: "Hot Lead Conversion", val: `${leads.filter(l => l.type === "hot" && ["Order Confirmed", "Production", "Delivery", "Payment Collected"].includes(l.stage)).length}/${leads.filter(l => l.type === "hot").length} hot leads` },
              { label: "Active States", val: "Gujarat, Maharashtra, Delhi, MP" },
            ].map(m => (
              <div key={m.label} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${T.border}` }}>
                <span style={{ color: T.muted, fontSize: 12 }}>{m.label}</span>
                <span style={{ color: T.text, fontSize: 12, fontWeight: 700 }}>{m.val}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
