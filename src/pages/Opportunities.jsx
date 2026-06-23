/**
 * Opportunities page — sales-pipeline view of opportunities (deals at
 * various stages). KPI cards, a stage-progress bar, filter + search,
 * and a create/edit modal with probability-weighted amount calculation.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 11
 * monolith breakup. Takes `salesTeam` as a prop instead of reading the
 * monolith's `SALES_TEAM` `let` — matches the round-5 pattern.
 *
 * `OPP_STAGES` + `OPP_STAGE_MAP` live in `src/constants.js` so both the
 * monolith Leads page (still inline) and this page read the same stage
 * catalogue without duplicating the data.
 */
import { useState } from 'react';
import { Plus, Search, Target, X } from 'lucide-react';
import { T, S } from '../theme.js';
import { MODAL_Z_INDEX, OPP_STAGES, OPP_STAGE_MAP } from '../constants.js';
import { fmtFull as fmt } from '../utils/format.ts';
import { useAuth } from '../contexts/AuthContext.js';
import { useToast } from '../contexts/ToastContext.jsx';
import { Card, Btn, Input } from '../components/ui/primitives.jsx';

export const Opportunities = ({
  leads = [], salesTeam = [],
  opportunities = [], createOpportunity, updateOpportunity, removeOpportunity,
}) => {
  const { currentUser, canEdit, auditLog } = useAuth();
  const toast = useToast();
  // Backend-backed via React Query (passed from AppMain). `opps` is an alias
  // so the render code below reads unchanged.
  const opps = opportunities;
  const [search, setSearch] = useState('');
  const [filterStage, setFilterStage] = useState('all');
  const [filterSales, setFilterSales] = useState('all');
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = opps.filter(o => {
    const s = search.toLowerCase();
    const matchSearch = !s
      || o.name?.toLowerCase().includes(s)
      || o.company?.toLowerCase().includes(s)
      || o.contact?.toLowerCase().includes(s);
    const matchStage = filterStage === 'all' || o.stage === filterStage;
    const matchSales = filterSales === 'all' || o.assignedTo === filterSales;
    return matchSearch && matchStage && matchSales;
  });

  const activeOpps      = filtered.filter(o => o.stage !== 'Closed Won' && o.stage !== 'Closed Lost');
  const closedOpps      = filtered.filter(o => o.stage === 'Closed Won' || o.stage === 'Closed Lost');
  const totalPipeline   = activeOpps.reduce((s, o) => s + (o.amount || 0), 0);
  const weightedPipeline = activeOpps.reduce((s, o) => s + ((o.amount || 0) * (OPP_STAGE_MAP[o.stage]?.prob || 0) / 100), 0);
  const wonCount  = opps.filter(o => o.stage === 'Closed Won').length;
  const lostCount = opps.filter(o => o.stage === 'Closed Lost').length;
  const winRate   = wonCount + lostCount > 0 ? Math.round((wonCount / (wonCount + lostCount)) * 100) : 0;

  const openNew = () => {
    setSelected(null);
    setForm({
      name: '', company: '', contact: '', phone: '', email: '',
      amount: 0, stage: 'Qualification',
      assignedTo: currentUser?.salesId || 'prashant',
      expectedClose: '', source: 'direct', notes: '',
      leadId: null, organizationId: null, contactId: null,
    });
    setShowModal(true);
  };

  const openEdit = (opp) => { setSelected(opp); setForm({ ...opp }); setShowModal(true); };

  const save = () => {
    if (!canEdit?.('opportunities')) return;
    if (!form.name?.trim()) { toast?.showToast('Opportunity name is required', 'error'); return; }
    const stageInfo = OPP_STAGE_MAP[form.stage] || OPP_STAGES[0];
    const normalized = {
      ...form,
      probability: stageInfo.prob,
      weightedAmount: Math.round((form.amount || 0) * stageInfo.prob / 100),
    };
    const today = new Date().toISOString().slice(0, 10);
    // Instant close + background sync (matches the app-wide save pattern):
    // the optimistic cache write shows the row immediately; the POST/PUT
    // resolves in the background, rolling back + toasting on failure.
    setShowModal(false);
    if (selected) {
      updateOpportunity({ ...selected, ...normalized, updatedDate: today })
        .then(() => { auditLog?.(currentUser, 'update', 'opportunity', selected.id, { name: form.name, stage: form.stage }); toast?.showToast(`Opportunity "${form.name}" updated`, 'success'); })
        .catch((err) => toast?.showToast(`Not saved — ${err?.message || 'opportunity sync failed'}`, 'error'));
    } else {
      // Plain UUID — backend `id`/`leadId` are @db.Uuid (no `opp_` prefix).
      const newOpp = { ...normalized, id: crypto.randomUUID(), createdDate: today, updatedDate: today };
      createOpportunity(newOpp)
        .then(() => { auditLog?.(currentUser, 'create', 'opportunity', newOpp.id, { name: form.name, stage: form.stage }); toast?.showToast(`Opportunity "${form.name}" created`, 'success'); })
        .catch((err) => toast?.showToast(`Not saved — ${err?.message || 'opportunity sync failed'}`, 'error'));
    }
  };

  const del = (id) => {
    if (!canEdit?.('opportunities')) return;
    const target = opps.find(o => o.id === id);
    removeOpportunity(id)
      .then(() => { auditLog?.(currentUser, 'delete', 'opportunity', id, { name: target?.name }); toast?.showToast('Opportunity deleted', 'success'); })
      .catch((err) => toast?.showToast(`Delete failed — ${err?.message || 'sync error'}`, 'error'));
  };

  // Helper retained for parity with the legacy inline version; the legacy
  // monolith never called it from JSX either, but we keep it so any future
  // wiring that wants drag-to-update-stage has a hook to land in.
  // eslint-disable-next-line no-unused-vars
  const updateStage = (opp, newStage) => {
    if (!canEdit?.('opportunities')) return;
    const stageInfo = OPP_STAGE_MAP[newStage] || OPP_STAGES[0];
    updateOpportunity({
      ...opp,
      stage: newStage,
      probability: stageInfo.prob,
      weightedAmount: Math.round((opp.amount || 0) * stageInfo.prob / 100),
      updatedDate: new Date().toISOString().slice(0, 10),
    })
      .then(() => toast?.showToast(`Stage updated to "${newStage}"`, 'success'))
      .catch((err) => toast?.showToast(`Not saved — ${err?.message || 'sync error'}`, 'error'));
  };

  const getSp = (id) => salesTeam.find(s => s.id === id) || { name: id || 'Unassigned' };
  const linkedLead = (opp) => leads.find(l => l.id === opp.leadId);

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Opportunities</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>{opps.length} total · Pipeline: {fmt(totalPipeline)} · Weighted: {fmt(Math.round(weightedPipeline))}</p>
        </div>
        {canEdit?.('opportunities') && <Btn onClick={openNew}><Plus size={15} /> New Opportunity</Btn>}
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 20 }}>
        {[
          { label: 'TOTAL PIPELINE',   value: fmt(totalPipeline),                                                              sub: `${activeOpps.length} active deals`, accent: T.accent },
          { label: 'WEIGHTED REVENUE', value: fmt(Math.round(weightedPipeline)),                                                sub: 'Probability adjusted',              accent: '#20c997' },
          { label: 'WIN RATE',         value: `${winRate}%`,                                                                   sub: `${wonCount} won · ${lostCount} lost`, accent: '#00d97e' },
          { label: 'AVG DEAL SIZE',    value: fmt(activeOpps.length > 0 ? Math.round(totalPipeline / activeOpps.length) : 0),  sub: `${activeOpps.length} open deals`,    accent: '#ff8c00' },
        ].map((kpi, i) => (
          <Card key={i} style={{ padding: 16 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: 0 }}>{kpi.label}</p>
            <p style={{ color: kpi.accent, fontSize: 22, fontWeight: 800, margin: '6px 0 2px' }}>{kpi.value}</p>
            <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>{kpi.sub}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search opportunity, company, contact..." style={{ background: 'transparent', border: 'none', outline: 'none', color: T.text, fontSize: 13, width: '100%', fontFamily: 'inherit' }} />
        </div>
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Stages</option>
          {OPP_STAGES.map(s => <option key={s.name} value={s.name}>{s.name} ({s.prob}%)</option>)}
        </select>
        <select value={filterSales} onChange={e => setFilterSales(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Salespersons</option>
          {salesTeam.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Stage Progress Bar */}
      <Card style={{ padding: 16, marginBottom: 20 }}>
        <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 10px' }}>Pipeline by Stage</p>
        <div style={{ display: 'flex', gap: 4, height: 28, borderRadius: 6, overflow: 'hidden' }}>
          {OPP_STAGES.filter(s => s.name !== 'Closed Lost').map(s => {
            const count = opps.filter(o => o.stage === s.name).length;
            if (count === 0) return null;
            return (
              <div key={s.name} title={`${s.name}: ${count} deals`} style={{ flex: count, background: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 10, fontWeight: 700, minWidth: count > 0 ? 24 : 0, cursor: 'default' }}>
                {count}
              </div>
            );
          })}
          {opps.length === 0 && <div style={{ flex: 1, background: T.border, borderRadius: 6 }} />}
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
          {OPP_STAGES.map(s => {
            const count = opps.filter(o => o.stage === s.name).length;
            if (count === 0) return null;
            return (
              <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: T.muted }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
                {s.name} ({count})
              </div>
            );
          })}
        </div>
      </Card>

      {/* Active Opportunities */}
      {activeOpps.length > 0 && (
        <>
          <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 10px' }}>ACTIVE ({activeOpps.length})</p>
          <div style={{ display: 'grid', gap: 10, marginBottom: 20 }}>
            {activeOpps.map(opp => {
              const stageInfo = OPP_STAGE_MAP[opp.stage] || OPP_STAGES[0];
              const sp = getSp(opp.assignedTo);
              return (
                <Card key={opp.id} style={{ padding: 16, cursor: 'pointer', transition: 'border-color 0.15s', borderColor: selected?.id === opp.id ? T.accent : undefined }} onClick={() => openEdit(opp)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>{opp.name}</p>
                        {opp.leadId && <span style={{ background: `${T.accent}15`, color: T.accent, fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 4 }}>FROM LEAD</span>}
                      </div>
                      <p style={{ color: T.muted, fontSize: 12, margin: '2px 0' }}>{opp.company} · {opp.contact || '—'} · {sp.name}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                        <span style={{ background: `${stageInfo.color}18`, color: stageInfo.color, fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 5, border: `1px solid ${stageInfo.color}30` }}>{opp.stage}</span>
                        <span style={{ background: `${stageInfo.color}12`, color: stageInfo.color, fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 4 }}>{stageInfo.prob}%</span>
                        {opp.expectedClose && <span style={{ color: T.muted, fontSize: 11 }}>Close: {opp.expectedClose}</span>}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{fmt(opp.amount || 0)}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>Weighted: {fmt(opp.weightedAmount || 0)}</p>
                    </div>
                  </div>
                  {/* Mini stage progress */}
                  <div style={{ marginTop: 10, height: 4, borderRadius: 2, background: T.border, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${stageInfo.prob}%`, background: stageInfo.color, borderRadius: 2, transition: 'width 0.3s' }} />
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Closed Opportunities */}
      {closedOpps.length > 0 && (
        <>
          <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 10px' }}>CLOSED ({closedOpps.length})</p>
          <div style={{ display: 'grid', gap: 10, marginBottom: 20 }}>
            {closedOpps.map(opp => {
              const isWon = opp.stage === 'Closed Won';
              return (
                <Card key={opp.id} style={{ padding: 14, cursor: 'pointer', opacity: 0.85 }} onClick={() => openEdit(opp)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{opp.name}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>{opp.company} · {getSp(opp.assignedTo).name}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>{fmt(opp.amount || 0)}</p>
                      <span style={{ background: isWon ? '#10e09a20' : '#ff475720', color: isWon ? '#10e09a' : '#ff4757', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 5 }}>{isWon ? 'WON' : 'LOST'}</span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {filtered.length === 0 && (
        <Card style={{ padding: 40, textAlign: 'center' }}>
          <Target size={32} color={T.muted} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ color: T.muted, fontSize: 14, margin: 0 }}>No opportunities yet</p>
          <p style={{ color: T.muted, fontSize: 12, margin: '4px 0 0' }}>Convert leads or create opportunities manually</p>
        </Card>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit opportunity" style={{ position: 'fixed', inset: 0, background: '#00000088', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: MODAL_Z_INDEX }}>
          <Card style={{ width: 520, maxHeight: '85vh', overflow: 'auto', padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{selected ? 'Edit Opportunity' : 'New Opportunity'}</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted, padding: 4 }}><X size={16} /></button>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              <Input label="Opportunity Name *" value={form.name || ''} onChange={e => f('name', e.target.value)} placeholder="e.g. NHAI NH48 Box Culvert Supply" />
              <div style={S.grid2}>
                <Input label="Company" value={form.company || ''} onChange={e => f('company', e.target.value)} placeholder="Organization name" />
                <Input label="Contact Person" value={form.contact || ''} onChange={e => f('contact', e.target.value)} placeholder="Decision maker" />
              </div>
              <div style={S.grid2}>
                <Input label="Phone" value={form.phone || ''} onChange={e => f('phone', e.target.value)} placeholder="+91..." />
                <Input label="Email" value={form.email || ''} onChange={e => f('email', e.target.value)} placeholder="email@company.com" />
              </div>
              <div style={S.grid2}>
                <Input label="Amount (₹)" type="number" value={form.amount || ''} onChange={e => f('amount', Number(e.target.value) || 0)} placeholder="Deal value" />
                <div>
                  <label style={{ display: 'block', color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Sales Stage</label>
                  <select value={form.stage || 'Qualification'} onChange={e => { f('stage', e.target.value); const si = OPP_STAGE_MAP[e.target.value]; if (si) { f('probability', si.prob); f('weightedAmount', Math.round((form.amount || 0) * si.prob / 100)); } }} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 12px', color: T.text, fontSize: 13, fontFamily: 'inherit' }}>
                    {OPP_STAGES.map(s => <option key={s.name} value={s.name}>{s.name} ({s.prob}%)</option>)}
                  </select>
                </div>
              </div>
              {/* Probability & Weighted display */}
              <div style={S.grid3}>
                <div>
                  <label style={{ display: 'block', color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Probability</label>
                  <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 12px' }}>
                    <span style={{ color: (OPP_STAGE_MAP[form.stage] || OPP_STAGES[0]).color, fontSize: 16, fontWeight: 800 }}>{(OPP_STAGE_MAP[form.stage] || OPP_STAGES[0]).prob}%</span>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Weighted Value</label>
                  <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 12px' }}>
                    <span style={{ color: T.accent, fontSize: 14, fontWeight: 700 }}>{fmt(Math.round((form.amount || 0) * (OPP_STAGE_MAP[form.stage]?.prob || 0) / 100))}</span>
                  </div>
                </div>
                <Input label="Expected Close" type="date" value={form.expectedClose || ''} onChange={e => f('expectedClose', e.target.value)} />
              </div>
              <div style={S.grid2}>
                <div>
                  <label style={{ display: 'block', color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Assigned To</label>
                  <select value={form.assignedTo || ''} onChange={e => f('assignedTo', e.target.value)} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 12px', color: T.text, fontSize: 13, fontFamily: 'inherit' }}>
                    {salesTeam.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Source</label>
                  <select value={form.source || 'direct'} onChange={e => f('source', e.target.value)} style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 12px', color: T.text, fontSize: 13, fontFamily: 'inherit' }}>
                    <option value="direct">🤝 Direct</option>
                    <option value="reference">👥 Reference</option>
                    <option value="indiamart">🏪 IndiaMart</option>
                    <option value="meta">📘 Meta Ads</option>
                    <option value="justdial">📞 JustDial</option>
                    <option value="website">🌐 Website</option>
                    <option value="conversion">🔄 Lead Conversion</option>
                  </select>
                </div>
              </div>
              <Input label="Notes" value={form.notes || ''} onChange={e => f('notes', e.target.value)} placeholder="Additional details..." />
              {form.leadId && (
                <div style={{ background: `${T.accent}08`, border: `1px solid ${T.accent}20`, borderRadius: 8, padding: 10 }}>
                  <p style={{ color: T.accent, fontSize: 11, fontWeight: 700, margin: 0 }}>🔗 Linked to Lead: {linkedLead(form)?.company || form.company} (ID: {form.leadId})</p>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20, gap: 10 }}>
              {selected && canEdit?.('opportunities') && (
                <button onClick={() => { del(selected.id); setShowModal(false); }} style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 8, padding: '10px 16px', cursor: 'pointer', color: T.hot, fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}>Delete</button>
              )}
              <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
                <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 20px', cursor: 'pointer', color: T.muted, fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}>Cancel</button>
                {canEdit?.('opportunities') && <Btn onClick={save}>{selected ? 'Update' : 'Create'}</Btn>}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
