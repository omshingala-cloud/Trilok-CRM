/**
 * DispatchTracking page — operator's view of confirmed orders and the
 * delivery challans against each one.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 monolith
 * breakup. Reads `leads` + `dispatches` from React Query (passed by
 * AppMain) and writes via `createDispatch` / `removeDispatch` mutations.
 *
 * Surfaces three exports for the user:
 *   - Per-order CSV of dispatched quantities + transporter details
 *   - All-orders summary CSV
 *   - Full dispatch log CSV
 *
 * The "dispatch" action enforces remaining-qty bounds in the modal so
 * the user can't over-ship. Backend doesn't currently enforce this; a
 * server-side check is a separate follow-up.
 */
import { useState } from 'react';
import {
  Search, ChevronDown, ChevronRight, Truck, Download, Trash2, X, CheckCircle,
} from 'lucide-react';
import { T, S } from '../theme.js';
import { MODAL_Z_INDEX } from '../constants.js';
import { Card, Btn, Input, StageDot } from '../components/ui/primitives.jsx';
import { useAuth } from '../contexts/AuthContext.js';
import { useToast } from '../contexts/ToastContext.jsx';
import { downloadCSV } from '../utils/csv.ts';
import { PRODUCTS } from '../data/products-catalog.js';
import {
  getLeadProducts, getPrimaryProduct, getTotalQty, getLeadUnit,
  formatProductsSummary, leadHasProduct, leadProductMatchesSearch,
} from '../utils/lead-helpers.js';

export const DispatchTracking = ({ leads, dispatches, createDispatch, removeDispatch }) => {
  const { currentUser, auditLog, canEdit, canExport } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filterStage, setFilterStage] = useState('all');
  const [filterDProduct, setFilterDProduct] = useState('all');
  const [filterDispStatus, setFilterDispStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [dispatchForm, setDispatchForm] = useState({});

  // Only show orders that are confirmed or beyond
  const dispatchableStages = ['Order Confirmed', 'Production', 'Delivery', 'Payment Collected'];
  const orders = leads.filter(l => dispatchableStages.includes(l.stage));

  const getOrderDispatches = (leadId) => dispatches.filter(d => d.leadId === leadId);
  const getTotalDispatched = (leadId) => getOrderDispatches(leadId).reduce((s, d) => s + d.qty, 0);
  const getRemaining = (lead) => getTotalQty(lead) - getTotalDispatched(lead.id);
  const getUnit = (lead) => getLeadUnit(lead);

  const filtered = orders.filter(l => {
    const s = search.toLowerCase();
    const totalDisp = getTotalDispatched(l.id);
    const rem = getTotalQty(l) - totalDisp;
    const dispStatus = rem === 0 ? 'complete' : totalDisp > 0 ? 'partial' : 'pending';
    return (l.company.toLowerCase().includes(s) || l.contact.toLowerCase().includes(s) || leadProductMatchesSearch(l, s)) &&
      (filterStage === 'all' || l.stage === filterStage) &&
      (filterDProduct === 'all' || leadHasProduct(l, filterDProduct)) &&
      (filterDispStatus === 'all' || dispStatus === filterDispStatus);
  });

  const openDispatchForm = (lead) => {
    setSelectedOrder(lead);
    setDispatchForm({
      leadId: lead.id,
      qty: '',
      dispatchDate: new Date().toISOString().slice(0, 10),
      transporter: '',
      vehicleNo: '',
      driverName: '',
      driverPhone: '',
      challanNo: `DC-2026-${String(dispatches.length + 1).padStart(3, '0')}`,
      notes: '',
    });
    setShowDispatchModal(true);
  };

  const saveDispatch = async () => {
    if (!canEdit('dispatch')) { toast?.showToast('You do not have permission to record dispatches', 'error'); return; }
    if (!dispatchForm.qty) { toast?.showToast('Quantity is required', 'error'); return; }
    if (!dispatchForm.transporter) { toast?.showToast('Transporter is required', 'error'); return; }
    if (!dispatchForm.vehicleNo) { toast?.showToast('Vehicle number is required', 'error'); return; }
    const remaining = getRemaining(selectedOrder);
    if (+dispatchForm.qty > remaining) {
      toast?.showToast(`Quantity exceeds remaining (${remaining} ${getUnit(selectedOrder)})`, 'error');
      return;
    }
    // Client-generated UUID (Phase 3) — canonical id at creation, no
    // temp-id reconciliation dance. Optimistic UI shows the row before
    // the POST returns.
    const newId = crypto.randomUUID();
    // Instant close + background sync (user-chosen save behaviour): the
    // optimistic cache insert already shows the dispatch row, so close now
    // instead of blocking on the round-trip. A failed push rolls the row
    // back (hook onError) and the catch explains it.
    setShowDispatchModal(false);
    try {
      await createDispatch({ ...dispatchForm, id: newId, qty: +dispatchForm.qty });
      auditLog(currentUser, 'create', 'dispatch', newId, { company: selectedOrder?.company, challanNo: dispatchForm.challanNo, qty: +dispatchForm.qty, transporter: dispatchForm.transporter, vehicleNo: dispatchForm.vehicleNo });
      toast?.showToast('Dispatch recorded', 'success');
    } catch (err) {
      toast?.showToast(`Not recorded — ${err?.message || 'dispatch sync failed'}`, 'error');
    }
  };

  const deleteDispatch = async (id) => {
    if (!canEdit('dispatch')) return;
    const disp = dispatches.find(d => d.id === id);
    auditLog(currentUser, 'delete', 'dispatch', id, { challanNo: disp?.challanNo, qty: disp?.qty });
    try {
      await removeDispatch(id);
      toast?.showToast('Dispatch deleted', 'success');
    } catch (err) {
      toast?.showToast(err?.message || 'Failed to delete dispatch', 'error');
    }
  };

  const df = (k, v) => setDispatchForm(p => ({ ...p, [k]: v }));

  // Export specific order dispatches
  const exportOrderDispatches = (lead) => {
    const orderDisps = getOrderDispatches(lead.id);
    const unit = getUnit(lead);
    const totalDispatched = getTotalDispatched(lead.id);
    const remaining = getRemaining(lead);
    const headers = ['Challan No', 'Dispatch Date', 'Qty Dispatched (' + unit + ')', 'Transporter', 'Vehicle No', 'Driver Name', 'Driver Phone', 'Notes'];
    const rows = orderDisps.map(d => [d.challanNo, d.dispatchDate, d.qty, d.transporter, d.vehicleNo, d.driverName, d.driverPhone, d.notes]);
    rows.push([]);
    rows.push(['SUMMARY']);
    rows.push(['Order', lead.company + ' - ' + formatProductsSummary(lead)]);
    rows.push(['Total Ordered', getTotalQty(lead) + ' ' + unit]);
    rows.push(['Total Dispatched', totalDispatched + ' ' + unit]);
    rows.push(['Remaining to Supply', remaining + ' ' + unit]);
    downloadCSV(`Dispatch_${lead.company.replace(/[^a-zA-Z0-9]/g, '_')}_${getPrimaryProduct(lead).product.replace(/[^a-zA-Z0-9]/g, '_')}.csv`, headers, rows);
  };

  // Export all orders with dispatch summary
  const exportAllDispatches = () => {
    const headers = ['Company', 'Product', 'Size', 'Total Qty', 'Unit', 'Total Dispatched', 'Remaining', 'Stage', 'Dispatch Count', 'Last Dispatch Date', 'Value (₹)'];
    const rows = orders.map(lead => {
      const disps = getOrderDispatches(lead.id);
      const totalDisp = getTotalDispatched(lead.id);
      const lastDispatch = disps.length ? disps.sort((a, b) => b.dispatchDate.localeCompare(a.dispatchDate))[0].dispatchDate : '—';
      return [lead.company, formatProductsSummary(lead), '', getTotalQty(lead), getUnit(lead), totalDisp, getTotalQty(lead) - totalDisp, lead.stage, disps.length, lastDispatch, lead.value];
    });
    downloadCSV('All_Orders_Dispatch_Summary.csv', headers, rows);
  };

  // Export full dispatch log with transporter details
  const exportFullDispatchLog = () => {
    const headers = ['Challan No', 'Dispatch Date', 'Company', 'Product', 'Size', 'Qty', 'Unit', 'Transporter', 'Vehicle No', 'Driver Name', 'Driver Phone', 'Notes'];
    const rows = dispatches.map(d => {
      const lead = leads.find(l => l.id === d.leadId);
      return [d.challanNo, d.dispatchDate, lead?.company || '—', lead ? formatProductsSummary(lead) : '—', '', d.qty, lead ? getUnit(lead) : '—', d.transporter, d.vehicleNo, d.driverName, d.driverPhone, d.notes];
    });
    downloadCSV('Full_Dispatch_Log.csv', headers, rows);
  };

  // Summary stats
  const totalOrders = orders.length;
  const totalOrderedQty = orders.reduce((s, l) => s + getTotalQty(l), 0);
  const totalDispatchedQty = orders.reduce((s, l) => s + getTotalDispatched(l.id), 0);
  const totalRemainingQty = totalOrderedQty - totalDispatchedQty;
  const fullySupplied = orders.filter(l => getRemaining(l) === 0).length;

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Dispatch &amp; Supply Tracking</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>{totalOrders} orders · {dispatches.length} dispatches · {fullySupplied} fully supplied</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {canExport() && <Btn variant="ghost" onClick={exportAllDispatches}><Download size={14} /> Export Summary</Btn>}
          {canExport() && <Btn variant="ghost" onClick={exportFullDispatchLog}><Download size={14} /> Export Full Log</Btn>}
        </div>
      </div>

      <div style={{ ...S.grid4, marginBottom: 20 }}>
        {[
          { label: 'Total Ordered', value: totalOrderedQty.toLocaleString(), sub: 'units across all orders', color: T.accent },
          { label: 'Dispatched', value: totalDispatchedQty.toLocaleString(), sub: `${totalOrders > 0 ? Math.round((totalDispatchedQty / totalOrderedQty) * 100) : 0}% of total`, color: T.green },
          { label: 'Remaining', value: totalRemainingQty.toLocaleString(), sub: 'yet to be supplied', color: T.warm },
          { label: 'Fully Supplied', value: `${fullySupplied}/${totalOrders}`, sub: 'orders complete', color: T.cyan },
        ].map(({ label, value, sub, color }) => (
          <Card key={label} style={{ padding: '16px 18px' }}>
            <p style={{ color: T.muted, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 6px' }}>{label}</p>
            <p style={{ color, fontWeight: 800, fontSize: 24, margin: '0 0 2px', fontFamily: 'Space Mono, monospace' }}>{value}</p>
            <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>{sub}</p>
          </Card>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', flex: 1, minWidth: 220 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company, product..." style={{ background: 'transparent', border: 'none', outline: 'none', color: T.text, fontSize: 13, width: '100%', fontFamily: 'inherit' }} />
        </div>
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Stages</option>
          {dispatchableStages.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={filterDProduct} onChange={e => setFilterDProduct(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Products</option>
          {Object.keys(PRODUCTS).map(p => <option key={p}>{p}</option>)}
        </select>
        <select value={filterDispStatus} onChange={e => setFilterDispStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Dispatch Status</option>
          <option value="complete">Fully Supplied</option>
          <option value="partial">Partially Dispatched</option>
          <option value="pending">Not Dispatched</option>
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map(lead => {
          const orderDisps = getOrderDispatches(lead.id);
          const totalDispatched = getTotalDispatched(lead.id);
          const remaining = getRemaining(lead);
          const unit = getUnit(lead);
          const pct = getTotalQty(lead) > 0 ? Math.round((totalDispatched / getTotalQty(lead)) * 100) : 0;
          const isExpanded = selectedOrder?.id === lead.id && !showDispatchModal;

          return (
            <Card key={lead.id} style={{ overflow: 'hidden' }}>
              <div
                onClick={() => setSelectedOrder(isExpanded ? null : lead)}
                style={{ padding: '14px 18px', cursor: 'pointer', display: 'grid', gridTemplateColumns: '2.2fr 1.5fr 1fr 1.2fr auto', alignItems: 'center', gap: 12 }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    {isExpanded ? <ChevronDown size={14} color={T.accent} /> : <ChevronRight size={14} color={T.muted} />}
                    <span style={{ color: T.text, fontWeight: 700, fontSize: 13 }}>{lead.company}</span>
                    <StageDot stage={lead.stage} />
                  </div>
                  <span style={{ color: T.muted, fontSize: 11, marginLeft: 20 }}>{getLeadProducts(lead).map((p, i) => <span key={i}>{i > 0 && ' | '}{p.product}</span>)}</span>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, height: 6, background: T.surface, borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: pct === 100 ? T.green : T.accent, borderRadius: 3, transition: 'width 0.3s' }} />
                    </div>
                    <span style={{ color: pct === 100 ? T.green : T.accent, fontSize: 11, fontWeight: 700, fontFamily: 'Space Mono, monospace', minWidth: 36, textAlign: 'right' }}>{pct}%</span>
                  </div>
                  <p style={{ color: T.muted, fontSize: 10, margin: '4px 0 0' }}>{orderDisps.length} dispatch{orderDisps.length !== 1 ? 'es' : ''}</p>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <p style={{ color: T.green, fontWeight: 800, fontSize: 15, margin: 0, fontFamily: 'Space Mono, monospace' }}>{totalDispatched.toLocaleString()}</p>
                  <p style={{ color: T.muted, fontSize: 10, margin: '2px 0 0' }}>dispatched ({unit})</p>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <p style={{ color: remaining > 0 ? T.warm : T.green, fontWeight: 800, fontSize: 15, margin: 0, fontFamily: 'Space Mono, monospace' }}>{remaining.toLocaleString()}</p>
                  <p style={{ color: T.muted, fontSize: 10, margin: '2px 0 0' }}>remaining of {getTotalQty(lead).toLocaleString()} {unit}</p>
                </div>

                <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                  {remaining > 0 && canEdit('dispatch') && (
                    <button onClick={() => openDispatchForm(lead)} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: '6px 10px', cursor: 'pointer', color: T.accent, fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Truck size={12} /> Dispatch
                    </button>
                  )}
                  {canExport() && <button onClick={() => exportOrderDispatches(lead)} aria-label="Export this order" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: '6px 9px', cursor: 'pointer', color: T.muted }} title="Export this order's dispatches">
                    <Download size={12} />
                  </button>}
                </div>
              </div>

              {isExpanded && orderDisps.length > 0 && (
                <div style={{ borderTop: `1px solid ${T.border}`, background: T.surface }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '0.8fr 1fr 0.7fr 1.3fr 1fr 1fr 0.3fr', gap: 8, padding: '10px 18px', borderBottom: `1px solid ${T.border}` }}>
                    {['Challan', 'Date', 'Qty', 'Transporter', 'Vehicle No.', 'Driver', ''].map(h => (
                      <p key={h} style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: 0 }}>{h}</p>
                    ))}
                  </div>
                  {orderDisps.sort((a, b) => a.dispatchDate.localeCompare(b.dispatchDate)).map(d => (
                    <div key={d.id} style={{ display: 'grid', gridTemplateColumns: '0.8fr 1fr 0.7fr 1.3fr 1fr 1fr 0.3fr', gap: 8, padding: '10px 18px', borderBottom: `1px solid ${T.border}`, alignItems: 'center' }}>
                      <p style={{ color: T.cyan, fontSize: 12, fontWeight: 600, margin: 0, fontFamily: 'Space Mono, monospace' }}>{d.challanNo}</p>
                      <p style={{ color: T.text, fontSize: 12, margin: 0 }}>{d.dispatchDate}</p>
                      <p style={{ color: T.green, fontSize: 13, fontWeight: 700, margin: 0, fontFamily: 'Space Mono, monospace' }}>{d.qty} {unit}</p>
                      <div>
                        <p style={{ color: T.text, fontSize: 12, fontWeight: 600, margin: 0 }}>{d.transporter}</p>
                        {d.notes && <p style={{ color: T.muted, fontSize: 10, margin: '2px 0 0' }}>{d.notes}</p>}
                      </div>
                      <p style={{ color: T.yellow, fontSize: 12, fontWeight: 700, margin: 0, fontFamily: 'Space Mono, monospace' }}>{d.vehicleNo}</p>
                      <div>
                        <p style={{ color: T.text, fontSize: 12, margin: 0 }}>{d.driverName}</p>
                        <p style={{ color: T.muted, fontSize: 10, margin: '2px 0 0' }}>{d.driverPhone}</p>
                      </div>
                      {canEdit('dispatch') && <button onClick={() => deleteDispatch(d.id)} aria-label="Delete" style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: '4px 7px', cursor: 'pointer', color: T.hot }}>
                        <Trash2 size={11} />
                      </button>}
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px', background: `${T.accent}08` }}>
                    <div style={{ display: 'flex', gap: 20 }}>
                      <span style={{ color: T.muted, fontSize: 11 }}>Total Ordered: <strong style={{ color: T.text }}>{getTotalQty(lead).toLocaleString()} {unit}</strong></span>
                      <span style={{ color: T.muted, fontSize: 11 }}>Dispatched: <strong style={{ color: T.green }}>{totalDispatched.toLocaleString()} {unit}</strong></span>
                      <span style={{ color: T.muted, fontSize: 11 }}>Remaining: <strong style={{ color: remaining > 0 ? T.warm : T.green }}>{remaining.toLocaleString()} {unit}</strong></span>
                    </div>
                    {remaining === 0 && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: T.green, fontSize: 11, fontWeight: 700 }}>
                        <CheckCircle size={13} /> Fully Supplied
                      </span>
                    )}
                  </div>
                </div>
              )}

              {isExpanded && orderDisps.length === 0 && (
                <div style={{ borderTop: `1px solid ${T.border}`, padding: '24px 18px', textAlign: 'center', background: T.surface }}>
                  <Truck size={24} color={T.muted} style={{ marginBottom: 8, opacity: 0.4 }} />
                  <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>No dispatches yet for this order.</p>
                  <p style={{ color: T.muted, fontSize: 11, margin: '4px 0 0' }}>Click "Dispatch" to record the first shipment.</p>
                </div>
              )}
            </Card>
          );
        })}
        {filtered.length === 0 && <div style={{ textAlign: 'center', padding: 48, color: T.muted }}>No confirmed orders found. Orders move here after "Order Confirmed" stage.</div>}
      </div>

      {showDispatchModal && selectedOrder && (
        <div role="dialog" aria-label="Record dispatch" style={{ position: 'fixed', inset: 0, background: '#00000099', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <Card style={{ width: 560, maxHeight: '90vh', overflow: 'auto', padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div>
                <h3 style={{ color: T.text, margin: 0, fontSize: 17, fontWeight: 800 }}>Record Dispatch</h3>
                <p style={{ color: T.muted, fontSize: 12, margin: '4px 0 0' }}>
                  {selectedOrder.company} — {getPrimaryProduct(selectedOrder)}
                </p>
              </div>
              <button onClick={() => setShowDispatchModal(false)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><X size={20} /></button>
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
              <div style={{ flex: 1, background: T.surface, borderRadius: 8, padding: '10px 14px', border: `1px solid ${T.border}` }}>
                <p style={{ color: T.muted, fontSize: 10, margin: '0 0 2px', fontWeight: 600 }}>TOTAL ORDER</p>
                <p style={{ color: T.text, fontWeight: 800, fontSize: 16, margin: 0, fontFamily: 'Space Mono, monospace' }}>{getTotalQty(selectedOrder).toLocaleString()} {getUnit(selectedOrder)}</p>
              </div>
              <div style={{ flex: 1, background: T.surface, borderRadius: 8, padding: '10px 14px', border: `1px solid ${T.border}` }}>
                <p style={{ color: T.muted, fontSize: 10, margin: '0 0 2px', fontWeight: 600 }}>ALREADY DISPATCHED</p>
                <p style={{ color: T.green, fontWeight: 800, fontSize: 16, margin: 0, fontFamily: 'Space Mono, monospace' }}>{getTotalDispatched(selectedOrder.id).toLocaleString()} {getUnit(selectedOrder)}</p>
              </div>
              <div style={{ flex: 1, background: `${T.warm}10`, borderRadius: 8, padding: '10px 14px', border: `1px solid ${T.warm}30` }}>
                <p style={{ color: T.muted, fontSize: 10, margin: '0 0 2px', fontWeight: 600 }}>REMAINING</p>
                <p style={{ color: T.warm, fontWeight: 800, fontSize: 16, margin: 0, fontFamily: 'Space Mono, monospace' }}>{getRemaining(selectedOrder).toLocaleString()} {getUnit(selectedOrder)}</p>
              </div>
            </div>

            <div style={S.grid2g14}>
              <Input label={`Quantity to Dispatch (${getUnit(selectedOrder)}) — max ${getRemaining(selectedOrder)}`} type="number" value={dispatchForm.qty || ''} onChange={e => df('qty', e.target.value)} placeholder={`Max: ${getRemaining(selectedOrder)}`} />
              <Input label="Dispatch Date" type="date" value={dispatchForm.dispatchDate || ''} onChange={e => df('dispatchDate', e.target.value)} />
              <Input label="Transporter Name" value={dispatchForm.transporter || ''} onChange={e => df('transporter', e.target.value)} placeholder="e.g. VRL Logistics" />
              <Input label="Vehicle Registration No." value={dispatchForm.vehicleNo || ''} onChange={e => df('vehicleNo', e.target.value)} placeholder="e.g. GJ-05-CX-4521" />
              <Input label="Driver Name" value={dispatchForm.driverName || ''} onChange={e => df('driverName', e.target.value)} placeholder="e.g. Ramesh Patel" />
              <Input label="Driver Phone" value={dispatchForm.driverPhone || ''} onChange={e => df('driverPhone', e.target.value)} placeholder="+91 98765 43210" />
              <Input label="Delivery Challan No." value={dispatchForm.challanNo || ''} onChange={e => df('challanNo', e.target.value)} />
              <div />
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ color: T.muted, fontSize: 12, display: 'block', marginBottom: 6, fontWeight: 500 }}>Notes</label>
                <textarea value={dispatchForm.notes || ''} onChange={e => df('notes', e.target.value)} rows={2} placeholder="Batch details, special instructions..." style={{ width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '9px 12px', color: T.text, fontSize: 13, outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }} />
              </div>
            </div>

            {+dispatchForm.qty > getRemaining(selectedOrder) && (
              <div style={{ marginTop: 12, padding: '8px 12px', background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 8 }}>
                <p style={{ color: T.hot, fontSize: 12, margin: 0 }}>Quantity exceeds remaining supply ({getRemaining(selectedOrder)} {getUnit(selectedOrder)} available)</p>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
              <Btn variant="ghost" onClick={() => setShowDispatchModal(false)}>Cancel</Btn>
              <Btn onClick={saveDispatch}><Truck size={14} /> Record Dispatch</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
