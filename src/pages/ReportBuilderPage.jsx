/**
 * ReportBuilderPage — admin builder for tiny custom reports. Users pick a
 * data source (leads / payments), a group-by field, a count-vs-sum
 * metric, and a chart type (bar / pie / table). The saved config is
 * persisted to `LS_KEYS.customReports`; running a report computes
 * grouped buckets in-page and renders the chosen visualisation.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 12
 * monolith breakup. Clean extraction — only takes the two read-through
 * entity lists as props.
 */
import { useState } from 'react';
import { Plus, Play, Edit3, Trash, X } from 'lucide-react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, CartesianGrid, XAxis, YAxis, Bar,
} from 'recharts';
import { T, S } from '../theme.js';
import { LS_KEYS, MODAL_Z_INDEX, SEED_CUSTOM_REPORTS } from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import { fmtFull } from '../utils/format.ts';
import { useToast } from '../contexts/ToastContext.jsx';
import {
  Card, Btn, Input, Select,
} from '../components/ui/primitives.jsx';

const DATA_SOURCES = {
  leads:    { label: 'Leads',    fields: ['company', 'contact', 'stage', 'type', 'value', 'source', 'assignedTo', 'location', 'createdDate'] },
  payments: { label: 'Payments', fields: ['id', 'company', 'amount', 'type', 'status', 'date'] },
};

const CHART_TYPES = ['bar', 'pie', 'table'];

const CHART_COLORS = ['#3b9eff', '#00d97e', '#ff6b35', '#9b5de5', '#00c8e0', '#ffc107', '#ff4757', '#10e09a', '#6f42c1', '#fd7e14'];

export const ReportBuilderPage = ({ leads = [], payments = [] }) => {
  const [reports, setReports] = useState(() => lsGet(LS_KEYS.customReports, SEED_CUSTOM_REPORTS));
  const [showBuilder, setShowBuilder] = useState(false);
  const [form, setForm] = useState({});
  const [preview, setPreview] = useState(null);
  const toast = useToast();

  const openNew = () => {
    setForm({
      name: '', source: 'leads', groupBy: 'stage', metric: 'count', chartType: 'bar', filters: {},
    });
    setShowBuilder(true);
  };

  const saveReport = () => {
    if (!form.name) return;
    const entry = { ...form, id: form.id || `rpt_${Date.now()}`, createdAt: new Date().toISOString() };
    const next = form.id ? reports.map(r => r.id === form.id ? entry : r) : [...reports, entry];
    setReports(next);
    lsSet(LS_KEYS.customReports, next);
    setShowBuilder(false);
    toast?.showToast('Report saved', 'success');
  };

  const remove = (id) => {
    const next = reports.filter(r => r.id !== id);
    setReports(next);
    lsSet(LS_KEYS.customReports, next);
  };

  const runReport = (rpt) => {
    const data = rpt.source === 'payments' ? (payments || []) : (leads || []);
    const grouped = {};
    data.forEach(item => {
      const key = item[rpt.groupBy] || 'Unknown';
      if (!grouped[key]) grouped[key] = { items: [], total: 0 };
      grouped[key].items.push(item);
      grouped[key].total += Number(item[rpt.metric === 'sum' ? 'value' : 'amount']) || 0;
    });
    const result = Object.entries(grouped)
      .map(([name, g]) => ({ name, count: g.items.length, total: g.total }))
      .sort((a, b) => b.count - a.count);
    setPreview({ ...rpt, data: result });
  };

  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Report Builder</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>Create custom reports with filters, grouping, and charts</p>
        </div>
        <button onClick={openNew} style={{ display: 'flex', alignItems: 'center', gap: 6, background: T.accent, border: 'none', borderRadius: 8, padding: '10px 18px', cursor: 'pointer', color: '#fff', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
          <Plus size={16} /> New Report
        </button>
      </div>

      {reports.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14, marginBottom: 20 }}>
          {reports.map(rpt => (
            <Card key={rpt.id} style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ color: T.text, fontWeight: 700, fontSize: 14 }}>{rpt.name}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button onClick={() => runReport(rpt)} aria-label="Run" title="Run" style={{ background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: '4px 8px', cursor: 'pointer', color: T.green }}><Play size={12} /></button>
                  <button onClick={() => { setForm(rpt); setShowBuilder(true); }} aria-label="Edit" title="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: '4px 8px', cursor: 'pointer', color: T.accent }}><Edit3 size={12} /></button>
                  <button onClick={() => remove(rpt.id)} aria-label="Delete" title="Delete" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: '4px 8px', cursor: 'pointer', color: T.hot }}><Trash size={12} /></button>
                </div>
              </div>
              <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>Source: {DATA_SOURCES[rpt.source]?.label} · Group: {rpt.groupBy} · Chart: {rpt.chartType}</p>
            </Card>
          ))}
        </div>
      )}

      {reports.length === 0 && !showBuilder && (
        <Card style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: T.muted, fontSize: 14 }}>No custom reports yet. Create one to analyze your data.</p>
        </Card>
      )}

      {/* Preview */}
      {preview && (
        <Card style={{ padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{preview.name}</h3>
            <button onClick={() => setPreview(null)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><X size={18} /></button>
          </div>
          {preview.chartType === 'pie' && (
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={preview.data} dataKey={preview.metric === 'sum' ? 'total' : 'count'} nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}>
                    {preview.data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          {preview.chartType === 'bar' && (
            <div style={{ marginBottom: 16 }}>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={preview.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                  <XAxis dataKey="name" tick={{ fill: T.muted, fontSize: 10 }} />
                  <YAxis tick={{ fill: T.muted, fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey={preview.metric === 'sum' ? 'total' : 'count'} fill={T.accent} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><th style={thS}>{preview.groupBy}</th><th style={thS}>Count</th><th style={thS}>Total Value</th></tr></thead>
            <tbody>
              {preview.data.map((row, i) => (
                <tr key={i}>
                  <td style={tdS}><span style={{ fontWeight: 600 }}>{row.name}</span></td>
                  <td style={tdS}>{row.count}</td>
                  <td style={{ ...tdS, fontFamily: 'Space Mono, monospace' }}>{fmtFull(row.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Builder Modal */}
      {showBuilder && (
        <div role="dialog" aria-label="Build report" style={{ position: 'fixed', inset: 0, background: '#00000099', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setShowBuilder(false)}>
          <Card style={{ width: 520, padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{form.id ? 'Edit' : 'New'} Report</h3>
              <button onClick={() => setShowBuilder(false)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Input label="Report Name *" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Leads by Stage" />
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: 'block', marginBottom: 4 }}>Data Source</label>
                <Select value={form.source || 'leads'} onChange={e => setForm({ ...form, source: e.target.value, groupBy: DATA_SOURCES[e.target.value]?.fields[0] || '' })}>
                  {Object.entries(DATA_SOURCES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </Select>
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: 'block', marginBottom: 4 }}>Group By</label>
                <Select value={form.groupBy || ''} onChange={e => setForm({ ...form, groupBy: e.target.value })}>
                  {(DATA_SOURCES[form.source]?.fields || []).map(field => <option key={field} value={field}>{field}</option>)}
                </Select>
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: 'block', marginBottom: 4 }}>Metric</label>
                <Select value={form.metric || 'count'} onChange={e => setForm({ ...form, metric: e.target.value })}>
                  <option value="count">Count</option>
                  <option value="sum">Sum (Value/Amount)</option>
                </Select>
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: 'block', marginBottom: 4 }}>Chart Type</label>
                <Select value={form.chartType || 'bar'} onChange={e => setForm({ ...form, chartType: e.target.value })}>
                  {CHART_TYPES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </Select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowBuilder(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 20px', cursor: 'pointer', color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <Btn onClick={saveReport}>Save Report</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
