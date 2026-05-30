/**
 * SalesTeamPage — territory dashboard. Shows a row of cards (one per
 * salesperson), a selected-rep details panel with pipeline + monthly
 * target progress, and an auto-assignment-rules table at the bottom.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 10
 * monolith breakup. Takes `salesTeam` as a prop instead of reading the
 * monolith's `SALES_TEAM` `let` directly — same prop-driven pattern as
 * the round-5 SpAvatar / getSalesperson extraction.
 */
import { useState } from 'react';
import { Phone, Mail } from 'lucide-react';
import { T } from '../theme.js';
import { LS_KEYS, SEED_SALES_TARGETS } from '../constants.js';
import { lsGet } from '../utils/storage.js';
import { fmtFull as fmt } from '../utils/format.ts';
import { getSalesperson } from '../utils/sales-team.js';
import { getPrimaryProduct, getLeadProducts } from '../utils/lead-helpers.js';
import {
  Card, Badge, StageDot, leadTypeConfig,
} from '../components/ui/primitives.jsx';
import { SourceBadge } from '../components/shared/SourceBadge.jsx';

export const SalesTeamPage = ({ leads = [], salesTeam = [] }) => {
  const [selected, setSelected] = useState(salesTeam[0]?.id || 'prashant');
  const sp = getSalesperson(salesTeam, selected);
  const spLeads = leads.filter(l => l.assignedTo === selected);
  const spPipeline = spLeads.reduce((s, l) => s + l.value, 0);
  const salesTargets = lsGet(LS_KEYS.salesTargets, SEED_SALES_TARGETS);

  // Empty-team guard — sp would be null and the rest of the render
  // assumes a populated salesperson object.
  if (!sp) {
    return (
      <div style={{ padding: 24 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Sales Team & Territory</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: '12px 0 0' }}>No salespeople configured yet. Add users in Settings → User Management.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Sales Team & Territory</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>Auto-assignment by city/state · Click a salesperson to view their leads</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(salesTeam.length, 5)}, 1fr)`, gap: 12, marginBottom: 22 }}>
        {salesTeam.map(s => {
          const sLeads = leads.filter(l => l.assignedTo === s.id);
          const sPipe = sLeads.reduce((acc, l) => acc + l.value, 0);
          const isActive = selected === s.id;
          return (
            <Card key={s.id} onClick={() => setSelected(s.id)} style={{ padding: 16, cursor: 'pointer', border: `2px solid ${isActive ? s.color : T.border}`, background: isActive ? s.color + '10' : T.card, transition: 'all 0.2s' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: s.color + '25', border: `2px solid ${s.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 900, color: s.color, margin: '0 auto 10px', fontFamily: 'Space Mono, monospace' }}>{s.avatar}</div>
                <p style={{ color: T.text, fontWeight: 800, fontSize: 13, margin: '0 0 6px' }}>{s.name}</p>
                <p style={{ color: s.color, fontWeight: 800, fontSize: 20, fontFamily: 'Space Mono, monospace', margin: '0 0 2px' }}>{sLeads.length}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: '0 0 8px' }}>{fmt(sPipe)}</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
                  {['hot', 'warm', 'cold'].map(t => {
                    const n = sLeads.filter(l => l.type === t).length;
                    const cfg = leadTypeConfig[t];
                    return n > 0 ? <span key={t} style={{ fontSize: 9, fontWeight: 700, color: cfg.color, background: cfg.bg, padding: '1px 5px', borderRadius: 10 }}>{n}</span> : null;
                  })}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: sp.color + '25', border: `3px solid ${sp.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 900, color: sp.color, margin: '0 auto 10px', fontFamily: 'Space Mono, monospace' }}>{sp.avatar}</div>
            <p style={{ color: T.text, fontWeight: 800, fontSize: 16, margin: 0 }}>{sp.name}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Phone size={12} color={T.muted} /><span style={{ color: T.muted, fontSize: 12 }}>{sp.phone}</span></div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Mail size={12} color={T.muted} /><span style={{ color: T.muted, fontSize: 12 }}>{sp.email}</span></div>
          </div>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 8px' }}>Territory (States)</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
            {(sp.states || []).map(s => <span key={s} style={{ padding: '2px 8px', borderRadius: 20, background: sp.color + '18', color: sp.color, fontSize: 10, fontWeight: 600, textTransform: 'capitalize' }}>{s}</span>)}
          </div>

          {/* Monthly Sales Target */}
          {(() => {
            const target = salesTargets[selected] || 0;
            const achieved = spLeads
              .filter(l => ['Order Confirmed', 'Production', 'Delivery', 'Payment Collected'].includes(l.stage))
              .reduce((s, l) => s + l.value, 0);
            const pct = target > 0 ? Math.min(Math.round((achieved / target) * 100), 100) : 0;
            const barColor = pct >= 100 ? T.green : pct >= 60 ? T.warm : T.hot;
            return (
              <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 14, marginBottom: 14 }}>
                <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 8px' }}>Monthly Target</p>
                {target > 0 ? (
                  <>
                    <p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: '0 0 6px', fontFamily: 'Space Mono, monospace' }}>{fmt(achieved)} <span style={{ color: T.muted, fontWeight: 400 }}>/ {fmt(target)}</span></p>
                    <div style={{ height: 6, background: T.surface, borderRadius: 4, overflow: 'hidden', marginBottom: 4 }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: 4, transition: 'width 0.4s ease' }} />
                    </div>
                    <p style={{ color: barColor, fontSize: 11, fontWeight: 700, margin: '0 0 4px' }}>{pct}% achieved</p>
                    {target - achieved > 0 && <p style={{ color: T.muted, fontSize: 11, fontWeight: 600, margin: 0, fontFamily: 'Space Mono, monospace' }}>{fmt(target - achieved)} remaining</p>}
                  </>
                ) : (
                  <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>No target set</p>
                )}
              </div>
            );
          })()}

          <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 14 }}>
            {[
              { l: 'Pipeline', v: fmt(spPipeline), c: sp.color },
              { l: 'Active',   v: spLeads.filter(l => l.stage !== 'Payment Collected').length, c: T.text },
              { l: 'Hot',      v: spLeads.filter(l => l.type === 'hot').length,                 c: T.hot },
              { l: 'Closed',   v: spLeads.filter(l => l.stage === 'Payment Collected').length,  c: T.green },
            ].map(m => (
              <div key={m.l} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: `1px solid ${T.border}` }}>
                <span style={{ color: T.muted, fontSize: 12 }}>{m.l}</span>
                <span style={{ color: m.c, fontWeight: 700, fontSize: 12 }}>{m.v}</span>
              </div>
            ))}
          </div>
        </Card>

        <div>
          <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: '0 0 12px' }}>{sp.name}'s Leads ({spLeads.length})</p>
          {spLeads.length === 0 && <Card style={{ padding: 32, textAlign: 'center' }}><p style={{ color: T.muted, margin: 0 }}>No leads assigned</p></Card>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {spLeads.map(lead => (
              <Card key={lead.id} style={{ padding: '12px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 3 }}>
                      <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{lead.company}</p>
                      <Badge type={lead.type} /><SourceBadge source={lead.source} />
                    </div>
                    <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>{getPrimaryProduct(lead).product}{getLeadProducts(lead).length > 1 ? ` +${getLeadProducts(lead).length - 1}` : ''} · {lead.location}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ color: sp.color, fontWeight: 800, fontSize: 13, fontFamily: 'Space Mono, monospace', margin: '0 0 4px' }}>{fmt(lead.value)}</p>
                    <StageDot stage={lead.stage} />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <Card style={{ padding: 20, marginTop: 16 }}>
        <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: '0 0 12px' }}>⚡ Auto-Assignment Rules</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
          {salesTeam.map(s => (
            <div key={s.id} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', background: s.color + '25', border: `2px solid ${s.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900, color: s.color, fontFamily: 'Space Mono, monospace' }}>{s.avatar}</div>
                <span style={{ color: s.color, fontWeight: 700, fontSize: 12 }}>{s.name}</span>
              </div>
              {(s.states || []).slice(0, 4).map(st => <p key={st} style={{ color: T.muted, fontSize: 11, margin: '0 0 3px', textTransform: 'capitalize' }}>• {st}</p>)}
              {(s.states || []).length > 4 && <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>+{(s.states || []).length - 4} more</p>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
