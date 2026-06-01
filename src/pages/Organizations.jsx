/**
 * Organizations page — aggregates the lead/quotation/payment streams
 * into a master organization view, with a drill-down detail view that
 * tabs through pipeline / upcoming / ongoing / completed buckets.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 11
 * monolith breakup. Takes `salesTeam` as a prop so the SpAvatar chip
 * and the territory lookup don't need a back-door to the monolith's
 * SALES_TEAM `let`.
 *
 * `UPCOMING_STAGES` / `ONGOING_STAGES` / `COMPLETED_STAGES` are kept as
 * file-local constants because they're never read outside this page —
 * they describe the buckets the org-detail tabs split leads into and
 * have no value to other modules.
 */
import { useState, useMemo, useEffect } from 'react';
import {
  ChevronRight, Building, MapPin, Phone, Mail, Search, Download,
} from 'lucide-react';
import { T } from '../theme.js';
import { LS_KEYS, SEED_ORGANIZATIONS } from '../constants.js';
import { lsGet } from '../utils/storage.js';
import { exportCSV } from '../utils/csv.ts';
import { fmtFull as fmt } from '../utils/format.ts';
import { getSalesperson } from '../utils/sales-team.js';
import { getLeadProducts } from '../utils/lead-helpers.js';
import { Card, StageDot } from '../components/ui/primitives.jsx';
import { SpAvatar } from '../components/shared/SpAvatar.jsx';

// Lead-stage groupings used by the org-detail bucket tabs.
const UPCOMING_STAGES  = ['Quotation Sent', 'Negotiation', 'Order Confirmed', 'Production'];
const ONGOING_STAGES   = ['Delivery'];
const COMPLETED_STAGES = ['Payment Collected'];

const CONFIRMED_STAGES = ['Order Confirmed', 'Production', 'Delivery', 'Payment Collected'];

export const Organizations = ({
  leads = [], quotations = [], payments = [], salesTeam = [],
}) => {
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [search, setSearch] = useState('');
  const [filterCType, setFilterCType] = useState('all');
  const [orgTab, setOrgTab] = useState('upcoming');

  const orgs = useMemo(() => {
    const map = {};
    leads.filter(l => CONFIRMED_STAGES.includes(l.stage)).forEach(l => {
      if (!map[l.company]) {
        map[l.company] = {
          company: l.company, contact: l.contact, phone: l.phone, email: l.email,
          customerType: l.customerType, location: l.location, assignedTo: l.assignedTo,
          leads: [], totalValue: 0,
          upcoming: 0, ongoing: 0, completed: 0, pipeline: 0,
        };
      }
      const o = map[l.company];
      o.leads.push(l);
      o.totalValue += l.value;
      if (UPCOMING_STAGES.includes(l.stage))       o.upcoming++;
      else if (ONGOING_STAGES.includes(l.stage))    o.ongoing++;
      else if (COMPLETED_STAGES.includes(l.stage))  o.completed++;
      else                                          o.pipeline++;
    });
    // Merge explicitly created organizations (from lead conversion)
    const explicitOrgs = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS);
    explicitOrgs.forEach(org => {
      if (!map[org.company]) {
        map[org.company] = {
          company: org.company, contact: '', phone: org.phone, email: org.email,
          customerType: org.customerType, location: org.location, assignedTo: '',
          leads: [], totalValue: 0,
          upcoming: 0, ongoing: 0, completed: 0, pipeline: 0,
          isExplicit: true, explicitId: org.id,
        };
      } else {
        map[org.company].isExplicit = true;
        map[org.company].explicitId = org.id;
      }
      // Include pre-confirmed leads linked to this org
      leads.filter(l => l.organizationId === org.id && !CONFIRMED_STAGES.includes(l.stage)).forEach(l => {
        if (!map[org.company].leads.find(x => x.id === l.id)) {
          map[org.company].leads.push(l);
          map[org.company].totalValue += l.value;
          map[org.company].pipeline++;
        }
      });
    });
    return Object.values(map).sort((a, b) => b.totalValue - a.totalValue);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leads]);

  const customerTypes = [...new Set(orgs.map(o => o.customerType))].sort();
  const filteredOrgs = orgs.filter(o => {
    const s = search.toLowerCase();
    return (
      (o.company.toLowerCase().includes(s)
        || (o.contact || '').toLowerCase().includes(s)
        || o.location?.toLowerCase().includes(s))
      && (filterCType === 'all' || o.customerType === filterCType)
    );
  });

  // Clear `selectedOrg` if the underlying record disappears (e.g. the
  // last lead for it was deleted in another tab). Done via effect so
  // we never call setState during render — the previous inline
  // `setSelectedOrg(null)` triggered React's "Cannot update during
  // render" warning when the row vanished.
  const selectedOrgRecord = selectedOrg ? orgs.find(o => o.company === selectedOrg) : null;
  useEffect(() => {
    if (selectedOrg && !selectedOrgRecord) setSelectedOrg(null);
  }, [selectedOrg, selectedOrgRecord]);

  if (selectedOrg) {
    const org = selectedOrgRecord;
    if (!org) return null;
    const orgQuotations = quotations.filter(q => q.company === selectedOrg);
    const orgPayments   = payments.filter(p => p.company === selectedOrg);
    const tabLeads = org.leads.filter(l => {
      if (orgTab === 'pipeline')  return l.stage === 'Inquiry / Lead';
      if (orgTab === 'upcoming')  return UPCOMING_STAGES.includes(l.stage);
      if (orgTab === 'ongoing')   return ONGOING_STAGES.includes(l.stage);
      return COMPLETED_STAGES.includes(l.stage);
    });

    return (
      <div style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18, fontSize: 13 }}>
          <button onClick={() => setSelectedOrg(null)} style={{ color: T.accent, background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit', padding: 0 }}>Organizations</button>
          <ChevronRight size={12} color={T.muted} />
          <span style={{ color: T.text, fontWeight: 600 }}>{org.company}</span>
        </div>

        <Card style={{ padding: 20, marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{ background: T.surface, borderRadius: 10, padding: 10 }}><Building size={22} color={T.accent} /></div>
                <div>
                  <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>{org.company}</h2>
                  <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                    <span style={{ color: T.accent, background: `${T.accent}18`, padding: '2px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>{org.customerType}</span>
                    {org.location && <span style={{ color: T.muted, background: T.surface, padding: '2px 10px', borderRadius: 20, fontSize: 10, fontWeight: 600 }}><MapPin size={8} style={{ verticalAlign: 'middle' }} /> {org.location}</span>}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
                <span style={{ color: T.muted, fontSize: 12 }}><Phone size={11} style={{ verticalAlign: 'middle' }} /> {org.phone}</span>
                <span style={{ color: T.muted, fontSize: 12 }}><Mail size={11} style={{ verticalAlign: 'middle' }} /> {org.email}</span>
                <span style={{ color: T.muted, fontSize: 12 }}>Contact: <strong style={{ color: T.text }}>{org.contact}</strong></span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 18px', textAlign: 'center' }}>
                <p style={{ color: T.accent, fontWeight: 800, fontSize: 18, margin: 0, fontFamily: 'Space Mono, monospace' }}>{fmt(org.totalValue)}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: '4px 0 0' }}>Total Value</p>
              </div>
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 18px', textAlign: 'center' }}>
                <p style={{ color: T.text, fontWeight: 800, fontSize: 18, margin: 0 }}>{org.leads.length}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: '4px 0 0' }}>Total Orders</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 18 }}>
          {[
            ['pipeline',  'Pipeline',  org.pipeline,  '#3b9eff'],
            ['upcoming',  'Upcoming',  org.upcoming,  '#ff8c00'],
            ['ongoing',   'Ongoing',   org.ongoing,   '#00c8e0'],
            ['completed', 'Completed', org.completed, '#10e09a'],
          ].map(([key, label, count, color]) => (
            <button key={key} onClick={() => setOrgTab(key)} style={{ background: orgTab === key ? `${color}20` : T.surface, border: `1px solid ${orgTab === key ? color : T.border}`, borderRadius: 8, padding: '8px 16px', cursor: 'pointer', color: orgTab === key ? color : T.muted, fontSize: 12, fontWeight: 700, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 }}>
              {label} <span style={{ background: orgTab === key ? color : T.border, color: orgTab === key ? '#fff' : T.muted, borderRadius: 10, padding: '1px 7px', fontSize: 10, fontWeight: 800 }}>{count}</span>
            </button>
          ))}
        </div>

        {/* Tab Content — Leads */}
        <Card style={{ padding: 0, marginBottom: 18, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: T.surface, borderBottom: `1px solid ${T.border}` }}>
                {['Product(s)', 'Value', 'Stage', 'Created', 'Last Contact'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tabLeads.map(l => (
                <tr key={l.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                  <td style={{ padding: '10px 14px', maxWidth: 320 }}>{getLeadProducts(l).map((p, i) => (
                    <div key={i} style={{ marginBottom: i < getLeadProducts(l).length - 1 ? 4 : 0 }}>
                      <span style={{ color: T.text, fontWeight: 600, fontSize: 13 }}>{p.product}</span>
                      <span style={{ color: T.muted, fontSize: 11, marginLeft: 6 }}>× {p.qty}</span>
                    </div>
                  ))}</td>
                  <td style={{ padding: '10px 14px', color: T.accent, fontSize: 12, fontWeight: 700, fontFamily: 'Space Mono, monospace' }}>{fmt(l.value)}</td>
                  <td style={{ padding: '10px 14px' }}><StageDot stage={l.stage} /></td>
                  <td style={{ padding: '10px 14px', color: T.muted, fontSize: 11 }}>{l.createdDate || '—'}</td>
                  <td style={{ padding: '10px 14px', color: T.muted, fontSize: 11 }}>{l.lastContact}</td>
                </tr>
              ))}
              {tabLeads.length === 0 && <tr><td colSpan={5} style={{ padding: 32, textAlign: 'center', color: T.muted }}>No {orgTab} orders found.</td></tr>}
            </tbody>
          </table>
        </Card>

        {/* Quotations Section */}
        {orgQuotations.length > 0 && (
          <div style={{ marginBottom: 18 }}>
            <h3 style={{ color: T.text, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Quotations ({orgQuotations.length})</h3>
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ background: T.surface, borderBottom: `1px solid ${T.border}` }}>
                  {['Quotation ID', 'Product', 'Qty', 'Rate', 'Total', 'Status', 'Date', 'Valid Till'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {orgQuotations.map(q => (
                    <tr key={q.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                      <td style={{ padding: '8px 12px', color: T.accent, fontSize: 12, fontFamily: 'Space Mono, monospace' }}>{q.id}</td>
                      <td style={{ padding: '8px 12px', color: T.text, fontSize: 12 }}>{q.items?.map(it => it.product).filter(Boolean).join(', ') || '—'}</td>
                      <td style={{ padding: '8px 12px', color: T.text, fontSize: 12 }}>{q.items?.reduce((s, it) => s + (it.qty || 0), 0) || 0}</td>
                      <td style={{ padding: '8px 12px', color: T.text, fontSize: 12 }}>{q.items?.length === 1 ? fmt(q.items[0].rate) : `${q.items?.length || 0} items`}</td>
                      <td style={{ padding: '8px 12px', color: T.accent, fontSize: 12, fontWeight: 700 }}>{fmt(q.grandTotal || q.subtotal || 0)}</td>
                      <td style={{ padding: '8px 12px' }}><span style={{ color: q.status === 'Accepted' ? T.green : q.status === 'Rejected' ? T.hot : T.warm, background: q.status === 'Accepted' ? `${T.green}18` : q.status === 'Rejected' ? `${T.hot}18` : `${T.warm}18`, padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{(q.status || '').toUpperCase()}</span></td>
                      <td style={{ padding: '8px 12px', color: T.muted, fontSize: 11 }}>{q.date}</td>
                      <td style={{ padding: '8px 12px', color: T.muted, fontSize: 11 }}>{q.validTill}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* Payments Section */}
        {orgPayments.length > 0 && (
          <div>
            <h3 style={{ color: T.text, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Payments ({orgPayments.length})</h3>
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ background: T.surface, borderBottom: `1px solid ${T.border}` }}>
                  {['Invoice ID', 'Amount', 'Type', 'Status', 'Date', 'Due Date'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {orgPayments.map(p => (
                    <tr key={p.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                      <td style={{ padding: '8px 12px', color: T.accent, fontSize: 12, fontFamily: 'Space Mono, monospace' }}>{p.id}</td>
                      <td style={{ padding: '8px 12px', color: T.accent, fontSize: 12, fontWeight: 700 }}>{fmt(p.amount)}</td>
                      <td style={{ padding: '8px 12px', color: T.text, fontSize: 12 }}>{p.type}</td>
                      <td style={{ padding: '8px 12px' }}><span style={{ color: p.status === 'Received' ? T.green : T.warm, background: p.status === 'Received' ? `${T.green}18` : `${T.warm}18`, padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{(p.status || '').toUpperCase()}</span></td>
                      <td style={{ padding: '8px 12px', color: T.muted, fontSize: 11 }}>{p.date || '—'}</td>
                      <td style={{ padding: '8px 12px', color: T.muted, fontSize: 11 }}>{p.dueDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}
      </div>
    );
  }

  // ─ Master List View ─
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Organizations</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>{orgs.length} clients · Total Pipeline: {fmt(orgs.reduce((s, o) => s + o.totalValue, 0))}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => {
            const rows = filteredOrgs.map(o => [
              o.company, o.contact, o.phone, o.email || '—',
              o.customerType, o.location || '—',
              o.leads.length, o.totalValue,
              o.upcoming, o.ongoing, o.completed,
            ]);
            exportCSV(
              'organizations.csv',
              ['Company', 'Contact', 'Phone', 'Email', 'Type', 'Location', 'Orders', 'Total Value', 'Upcoming', 'Ongoing', 'Completed'],
              rows,
            );
          }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: '8px 14px', cursor: 'pointer', color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: 'inherit' }}>
            <Download size={14} /> Export CSV
          </button>
          <span style={{ color: T.accent, fontSize: 13, fontWeight: 700 }}>{filteredOrgs.length} {filteredOrgs.length === 1 ? 'organization' : 'organizations'}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search organization, contact, location..." style={{ background: 'transparent', border: 'none', outline: 'none', color: T.text, fontSize: 13, width: '100%', fontFamily: 'inherit' }} />
        </div>
        <select value={filterCType} onChange={e => setFilterCType(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Types</option>
          {customerTypes.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filteredOrgs.map(org => {
          const sp = getSalesperson(salesTeam, org.assignedTo);
          return (
            <Card key={org.company} style={{ padding: '14px 18px', cursor: 'pointer' }} onClick={() => { setSelectedOrg(org.company); setOrgTab('upcoming'); }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1.5fr 2fr 1fr auto', alignItems: 'center', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <SpAvatar salesTeam={salesTeam} spId={org.assignedTo} size={22} />
                    <span style={{ color: T.text, fontWeight: 700, fontSize: 14 }}>{org.company}</span>
                    {org.isExplicit && <span style={{ color: T.green, background: `${T.green}18`, padding: '1px 7px', borderRadius: 10, fontSize: 9, fontWeight: 700 }}>CONVERTED</span>}
                  </div>
                  <span style={{ color: T.muted, fontSize: 11 }}>{org.contact || '—'} · {org.assignedTo && sp ? sp.name : '—'}</span>
                </div>
                <div>
                  <span style={{ color: T.accent, background: `${T.accent}18`, padding: '2px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>{org.customerType}</span>
                  {org.location && <p style={{ color: T.muted, fontSize: 11, margin: '4px 0 0' }}><MapPin size={9} style={{ verticalAlign: 'middle' }} /> {org.location}</p>}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {org.pipeline  > 0 && <span style={{ color: '#3b9eff', background: '#3b9eff18', padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{org.pipeline} Pipeline</span>}
                  {org.upcoming  > 0 && <span style={{ color: '#ff8c00', background: '#ff8c0018', padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{org.upcoming} Upcoming</span>}
                  {org.ongoing   > 0 && <span style={{ color: '#00c8e0', background: '#00c8e018', padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{org.ongoing} Ongoing</span>}
                  {org.completed > 0 && <span style={{ color: '#10e09a', background: '#10e09a18', padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{org.completed} Completed</span>}
                </div>
                <div>
                  <p style={{ color: T.accent, fontWeight: 800, fontFamily: "'Space Mono', monospace", margin: 0, fontSize: 14 }}>{fmt(org.totalValue)}</p>
                  <p style={{ color: T.muted, fontSize: 10, margin: '2px 0 0' }}>{org.leads.length} order{org.leads.length !== 1 ? 's' : ''}</p>
                </div>
                <ChevronRight size={16} color={T.muted} />
              </div>
            </Card>
          );
        })}
        {filteredOrgs.length === 0 && <div style={{ textAlign: 'center', padding: 48, color: T.muted }}>No organizations found matching your search.</div>}
      </div>
    </div>
  );
};
