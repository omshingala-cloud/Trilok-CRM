/**
 * ContactsPage — CRUD for individual contacts, optionally linked to an
 * Organization. Includes:
 *   - 4 headline KPI tiles
 *   - search + filter-by-organization
 *   - DNC + Email Opt-Out flag display
 *   - CSV export of the filtered set
 *   - Create / edit modal with communication preference + flag controls
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 10
 * monolith breakup. Persists the entire contact list to
 * `LS_KEYS.contacts` on every change — the dataset is small enough that
 * a JSON.stringify on each save is unnoticeable.
 *
 * The page reads `LS_KEYS.organizations` directly (not via prop) because
 * it never mutates organizations; it just needs the latest snapshot to
 * populate the linked-org dropdown.
 */
import { useState, useEffect, useMemo } from 'react';
import {
  Search, Plus, Edit3, X, Download, PhoneOff, MailX,
} from 'lucide-react';
import { T, S } from '../theme.js';
import {
  LS_KEYS, MODAL_Z_INDEX, SEED_CONTACTS, SEED_ORGANIZATIONS,
} from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import { exportCSV } from '../utils/csv.ts';
import { useAuth } from '../contexts/AuthContext.js';
import { useToast } from '../contexts/ToastContext.jsx';
import { Card, Btn, Input } from '../components/ui/primitives.jsx';

const EMPTY_FORM = {
  name: '', phone: '', email: '', designation: '', department: '',
  organizationId: '', notes: '',
  doNotCall: false, emailOptOut: false,
  preferredContact: 'phone',
};

// Lightweight format checks matching the leads/quotations sanitizer
// behaviour. Empty strings pass (these fields are optional in the model).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d\s()-]{6,32}$/;

export const ContactsPage = () => {
  const { currentUser, canEdit, auditLog } = useAuth();
  const toast = useToast();
  const canWrite = canEdit('contacts');
  const [contacts, setContacts] = useState(() => lsGet(LS_KEYS.contacts, SEED_CONTACTS));
  const [search, setSearch] = useState('');
  const [filterOrg, setFilterOrg] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => { lsSet(LS_KEYS.contacts, contacts); }, [contacts]);

  const orgs = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS);
  const orgMap = useMemo(() => {
    const m = {};
    orgs.forEach(o => { m[o.id] = o.company; });
    return m;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgs]);
  const orgNames = [...new Set(orgs.map(o => o.company).filter(Boolean))].sort();

  const filtered = contacts.filter(c => {
    const s = search.toLowerCase();
    const matchSearch = !s
      || c.name?.toLowerCase().includes(s)
      || c.email?.toLowerCase().includes(s)
      || c.phone?.toLowerCase().includes(s)
      || c.designation?.toLowerCase().includes(s);
    const matchOrg = filterOrg === 'all' || orgMap[c.organizationId] === filterOrg;
    return matchSearch && matchOrg;
  });

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const openNew = () => {
    if (!canWrite) { toast?.showToast('You do not have permission to add contacts', 'error'); return; }
    setSelected(null);
    setForm({ ...EMPTY_FORM, createdDate: new Date().toISOString().slice(0, 10) });
    setShowModal(true);
  };

  const openEdit = (c) => {
    if (!canWrite) { toast?.showToast('You do not have permission to edit contacts', 'error'); return; }
    setSelected(c);
    setForm({ ...c });
    setShowModal(true);
  };

  const save = () => {
    if (!canWrite) { toast?.showToast('You do not have permission to save contacts', 'error'); return; }
    const name = form.name?.trim();
    const phone = form.phone?.trim() || '';
    const email = form.email?.trim() || '';
    if (!name) { toast?.showToast('Contact name is required', 'error'); return; }
    if (email && !EMAIL_RE.test(email)) { toast?.showToast('Invalid email address', 'error'); return; }
    if (phone && !PHONE_RE.test(phone)) { toast?.showToast('Invalid phone number', 'error'); return; }

    const normalized = { ...form, name, phone, email };

    if (selected) {
      const updated = { ...selected, ...normalized, updatedDate: new Date().toISOString().slice(0, 10) };
      setContacts(contacts.map(c => c.id === selected.id ? updated : c));
      auditLog?.(currentUser, 'update', 'contact', selected.id, { name });
      toast?.showToast(`Contact "${name}" updated`, 'success');
    } else {
      const newC = { ...normalized, id: `ct_${crypto.randomUUID()}`, createdDate: new Date().toISOString().slice(0, 10) };
      setContacts([...contacts, newC]);
      auditLog?.(currentUser, 'create', 'contact', newC.id, { name });
      toast?.showToast(`Contact "${name}" created`, 'success');
    }
    setShowModal(false);
  };

  const del = (id) => {
    if (!canWrite) { toast?.showToast('You do not have permission to delete contacts', 'error'); return; }
    const target = contacts.find(c => c.id === id);
    setContacts(contacts.filter(c => c.id !== id));
    auditLog?.(currentUser, 'delete', 'contact', id, { name: target?.name });
    toast?.showToast('Contact deleted', 'success');
  };

  const thS = S.th;
  const tdS = S.td;

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Contacts</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>
            {contacts.length} contacts · {contacts.filter(c => c.doNotCall).length} DNC · {contacts.filter(c => c.emailOptOut).length} Email Opt-Out
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => {
            const rows = filtered.map(c => [
              c.name, c.phone, c.email, c.designation, c.department,
              orgMap[c.organizationId] || '—',
              c.preferredContact,
              c.doNotCall ? 'Yes' : 'No',
              c.emailOptOut ? 'Yes' : 'No',
              c.createdDate,
            ]);
            exportCSV(
              'contacts.csv',
              ['Name', 'Phone', 'Email', 'Designation', 'Department', 'Organization', 'Preferred Contact', 'DNC', 'Email Opt-Out', 'Created'],
              rows,
            );
          }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: '8px 14px', cursor: 'pointer', color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: 'inherit' }}>
            <Download size={14} /> Export CSV
          </button>
          <Btn onClick={openNew}><Plus size={14} /> Add Contact</Btn>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ ...S.grid4, marginBottom: 18 }}>
        {[
          { label: 'Total Contacts',     v: contacts.length,                                  c: T.accent },
          { label: 'With Organization',  v: contacts.filter(c => c.organizationId).length,    c: T.green },
          { label: 'Do Not Call',        v: contacts.filter(c => c.doNotCall).length,         c: T.hot },
          { label: 'Email Opt-Out',      v: contacts.filter(c => c.emailOptOut).length,       c: T.warm },
        ].map(s => (
          <Card key={s.label} style={{ padding: '16px 20px' }}>
            <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: 'uppercase', letterSpacing: 1 }}>{s.label}</p>
            <p style={{ color: s.c, fontSize: 22, fontWeight: 800, margin: '6px 0 0', fontFamily: "'Space Mono', monospace" }}>{s.v}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone, email, designation..." style={{ background: 'transparent', border: 'none', outline: 'none', color: T.text, fontSize: 13, width: '100%', fontFamily: 'inherit' }} />
        </div>
        <select value={filterOrg} onChange={e => setFilterOrg(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Organizations</option>
          {orgNames.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      {/* Table */}
      <Card>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            <th style={thS}>Name</th>
            <th style={thS}>Phone</th>
            <th style={thS}>Email</th>
            <th style={thS}>Designation</th>
            <th style={thS}>Organization</th>
            <th style={thS}>Pref</th>
            <th style={thS}>Flags</th>
            <th style={thS}></th>
          </tr></thead>
          <tbody>
            {filtered.map((c, i) => (
              <tr key={c.id} style={{ background: i % 2 === 0 ? 'transparent' : '#ffffff03' }}>
                <td style={{ ...tdS, fontWeight: 700 }}>{c.name}</td>
                <td style={{ ...tdS, fontSize: 12 }}>{c.phone || '—'}</td>
                <td style={{ ...tdS, fontSize: 12 }}>{c.email || '—'}</td>
                <td style={{ ...tdS, fontSize: 12, color: T.muted }}>{c.designation || '—'}</td>
                <td style={{ ...tdS, fontSize: 12 }}>{orgMap[c.organizationId] || <span style={{ color: T.muted }}>—</span>}</td>
                <td style={tdS}>
                  <span style={{ color: c.preferredContact === 'email' ? T.accent : T.green, background: c.preferredContact === 'email' ? `${T.accent}18` : `${T.green}18`, padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>
                    {(c.preferredContact || 'phone').toUpperCase()}
                  </span>
                </td>
                <td style={tdS}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {c.doNotCall && <span style={{ color: T.hot, background: `${T.hot}18`, padding: '2px 7px', borderRadius: 10, fontSize: 9, fontWeight: 700 }}>DNC</span>}
                    {c.emailOptOut && <span style={{ color: T.warm, background: `${T.warm}18`, padding: '2px 7px', borderRadius: 10, fontSize: 9, fontWeight: 700 }}>NO EMAIL</span>}
                  </div>
                </td>
                <td style={{ ...tdS, padding: '8px 8px' }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => openEdit(c)} aria-label="Edit" title="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: T.accent }}><Edit3 size={13} /></button>
                    <button onClick={() => del(c.id)} aria-label="Delete" title="Delete" style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: T.hot }}><X size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={8} style={{ padding: 40, textAlign: 'center', color: T.muted }}>No contacts yet. Add one or convert a lead to create contacts.</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Create/Edit Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit contact" style={{ position: 'fixed', inset: 0, background: '#00000088', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <Card style={{ width: 600, maxHeight: '90vh', overflow: 'auto', padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 18, fontWeight: 800, margin: 0 }}>{selected ? 'Edit Contact' : 'Add Contact'}</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><X size={18} /></button>
            </div>

            <div style={{ ...S.grid2, marginBottom: 16 }}>
              <Input label="Full Name *" value={form.name} onChange={e => f('name', e.target.value)} placeholder="Contact name" />
              <Input label="Phone" value={form.phone} onChange={e => f('phone', e.target.value)} placeholder="+91..." />
              <Input label="Email" value={form.email} onChange={e => f('email', e.target.value)} placeholder="email@company.com" />
              <Input label="Designation" value={form.designation} onChange={e => f('designation', e.target.value)} placeholder="e.g. Project Manager" />
              <Input label="Department" value={form.department} onChange={e => f('department', e.target.value)} placeholder="e.g. Procurement" />
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: 'block', marginBottom: 6, fontWeight: 500 }}>Organization</label>
                <select value={form.organizationId || ''} onChange={e => f('organizationId', e.target.value)} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 12px', color: T.text, fontSize: 13, fontFamily: 'inherit', outline: 'none' }}>
                  <option value="">— None —</option>
                  {orgs.map(o => <option key={o.id} value={o.id}>{o.company}</option>)}
                </select>
              </div>
            </div>

            {/* Communication Preferences */}
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Communication Preferences</p>
            <div style={{ ...S.grid3, marginBottom: 16 }}>
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: 'block', marginBottom: 6, fontWeight: 500 }}>Preferred Contact</label>
                <select value={form.preferredContact || 'phone'} onChange={e => f('preferredContact', e.target.value)} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 12px', color: T.text, fontSize: 13, fontFamily: 'inherit', outline: 'none' }}>
                  <option value="phone">Phone</option>
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="in-person">In Person</option>
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '9px 12px', background: form.doNotCall ? `${T.hot}15` : T.surface, border: `1px solid ${form.doNotCall ? T.hot + '40' : T.border}`, borderRadius: 8 }}>
                  <input type="checkbox" checked={form.doNotCall || false} onChange={e => f('doNotCall', e.target.checked)} />
                  <PhoneOff size={14} color={form.doNotCall ? T.hot : T.muted} />
                  <span style={{ color: form.doNotCall ? T.hot : T.muted, fontSize: 12, fontWeight: 600 }}>Do Not Call</span>
                </label>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '9px 12px', background: form.emailOptOut ? `${T.warm}15` : T.surface, border: `1px solid ${form.emailOptOut ? T.warm + '40' : T.border}`, borderRadius: 8 }}>
                  <input type="checkbox" checked={form.emailOptOut || false} onChange={e => f('emailOptOut', e.target.checked)} />
                  <MailX size={14} color={form.emailOptOut ? T.warm : T.muted} />
                  <span style={{ color: form.emailOptOut ? T.warm : T.muted, fontSize: 12, fontWeight: 600 }}>Email Opt-Out</span>
                </label>
              </div>
            </div>

            <Input label="Notes" value={form.notes || ''} onChange={e => f('notes', e.target.value)} placeholder="Additional notes..." />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <button onClick={() => setShowModal(false)} style={{ padding: '9px 20px', borderRadius: 8, border: `1px solid ${T.border}`, background: T.surface, cursor: 'pointer', color: T.muted, fontSize: 13, fontFamily: 'inherit' }}>Cancel</button>
              <Btn onClick={save}>{selected ? 'Update Contact' : 'Create Contact'}</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
