/**
 * RecurringInvoicesTab — CRUD UI for recurring-invoice schedules.
 * Persists to `LS_KEYS.recurringInvoices`.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 7
 * monolith breakup. Pure local state.
 */
import { useState } from 'react';
import { Plus, Edit3, Trash, X } from 'lucide-react';
import { T, S } from '../theme.js';
import {
  LS_KEYS, MODAL_Z_INDEX, SEED_RECURRING_INVOICES,
} from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import { fmtFull } from '../utils/format.ts';
import { useToast } from '../contexts/ToastContext.jsx';
import { Card, Btn, Input, Select } from '../components/ui/primitives.jsx';

const FREQ_LABEL = { weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Quarterly', yearly: 'Yearly' };

export const RecurringInvoicesTab = () => {
  const [invoices, setInvoices] = useState(() => lsGet(LS_KEYS.recurringInvoices, SEED_RECURRING_INVOICES));
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});
  const toast = useToast();
  const openNew = () => { setForm({ company: '', amount: 0, frequency: 'monthly', nextDate: new Date().toISOString().slice(0, 10), description: '', active: true }); setShowModal(true); };
  const save = () => {
    if (!form.company) return;
    const entry = { ...form, id: form.id || `ri_${Date.now()}`, updatedAt: new Date().toISOString() };
    const next = form.id ? invoices.map(i => i.id === form.id ? entry : i) : [...invoices, entry];
    setInvoices(next); lsSet(LS_KEYS.recurringInvoices, next); setShowModal(false);
    toast?.showToast('Recurring invoice saved', 'success');
  };
  const remove = (id) => { const next = invoices.filter(i => i.id !== id); setInvoices(next); lsSet(LS_KEYS.recurringInvoices, next); };
  const toggle = (id) => { const next = invoices.map(i => i.id === id ? { ...i, active: !i.active } : i); setInvoices(next); lsSet(LS_KEYS.recurringInvoices, next); };

  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  return (
    <Card style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>Recurring Invoices</h3><p style={{ color: T.muted, fontSize: 12, margin: '4px 0 0' }}>Auto-generate invoices on a recurring schedule</p></div>
        <button onClick={openNew} style={{ display: 'flex', alignItems: 'center', gap: 6, background: T.accent, border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', color: '#fff', fontSize: 12, fontWeight: 700, fontFamily: 'inherit' }}><Plus size={14} /> New Schedule</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr><th style={thS}>Company</th><th style={thS}>Amount</th><th style={thS}>Frequency</th><th style={thS}>Next Date</th><th style={thS}>Status</th><th style={thS}>Actions</th></tr></thead>
        <tbody>
          {invoices.map(inv => (
            <tr key={inv.id}>
              <td style={tdS}><span style={{ fontWeight: 600 }}>{inv.company}</span>{inv.description && <br/>}{inv.description && <span style={{ color: T.muted, fontSize: 11 }}>{inv.description}</span>}</td>
              <td style={{ ...tdS, fontFamily: 'Space Mono, monospace', fontWeight: 600 }}>{fmtFull(inv.amount)}</td>
              <td style={tdS}>{FREQ_LABEL[inv.frequency] || inv.frequency}</td>
              <td style={tdS}>{inv.nextDate}</td>
              <td style={tdS}><button onClick={() => toggle(inv.id)} style={{ background: inv.active ? `${T.green}20` : `${T.muted}20`, color: inv.active ? T.green : T.muted, border: 'none', borderRadius: 12, padding: '2px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>{inv.active ? 'Active' : 'Paused'}</button></td>
              <td style={tdS}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => { setForm(inv); setShowModal(true); }} aria-label="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: T.accent }}><Edit3 size={13} /></button>
                  <button onClick={() => remove(inv.id)} aria-label="Delete" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: T.hot }}><Trash size={13} /></button>
                </div>
              </td>
            </tr>
          ))}
          {invoices.length === 0 && <tr><td colSpan={6} style={{ padding: 24, textAlign: 'center', color: T.muted }}>No recurring invoices configured.</td></tr>}
        </tbody>
      </table>
      {showModal && (
        <div role="dialog" aria-label="Edit recurring invoice" style={{ position: 'fixed', inset: 0, background: '#00000099', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setShowModal(false)}>
          <Card style={{ width: 480, padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{form.id ? 'Edit' : 'New'} Recurring Invoice</h3><button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><X size={18} /></button></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Input label="Company *" value={form.company || ''} onChange={e => setForm({ ...form, company: e.target.value })} />
              <Input label="Amount (₹)" type="number" value={form.amount || ''} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} />
              <div><label style={{ color: T.muted, fontSize: 11, display: 'block', marginBottom: 4 }}>Frequency</label><Select value={form.frequency || 'monthly'} onChange={e => setForm({ ...form, frequency: e.target.value })}><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="yearly">Yearly</option></Select></div>
              <Input label="Next Invoice Date" type="date" value={form.nextDate || ''} onChange={e => setForm({ ...form, nextDate: e.target.value })} />
              <Input label="Description" value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 20px', cursor: 'pointer', color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <Btn onClick={save}>Save</Btn>
            </div>
          </Card>
        </div>
      )}
    </Card>
  );
};
