/**
 * ModuleNumberingSettings — admin UI to configure prefix and next number
 * for each auto-numbered module (leads, opportunities, quotations, etc.).
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 7
 * monolith breakup. Persists to `LS_KEYS.moduleNumbering`; consumers
 * (`getNextQNumber`, `getNextSONumber`, …) still live in the monolith and
 * fall back to `DEFAULT_MODULE_NUMBERING` when nothing is persisted.
 */
import { useState } from 'react';
import { T } from '../theme.js';
import {
  LS_KEYS, DEFAULT_MODULE_NUMBERING, FEEDBACK_MSG_DURATION_MS,
} from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import { useToast } from '../contexts/ToastContext.jsx';
import { Card } from '../components/ui/primitives.jsx';

const MODULES = [
  { key: 'lead',          label: 'Leads' },
  { key: 'opportunity',   label: 'Opportunities' },
  { key: 'quotation',     label: 'Quotations' },
  { key: 'salesOrder',    label: 'Sales Orders' },
  { key: 'invoice',       label: 'Invoices' },
  { key: 'purchaseOrder', label: 'Purchase Orders' },
];

export const ModuleNumberingSettings = () => {
  const [config, setConfig] = useState(() => lsGet(LS_KEYS.moduleNumbering, DEFAULT_MODULE_NUMBERING));
  const [saved, setSaved] = useState(false);
  const toast = useToast();
  const update = (mod, field, val) =>
    setConfig(prev => ({
      ...prev,
      [mod]: { ...prev[mod], [field]: field === 'nextNum' ? Number(val) || 0 : val },
    }));
  const save = () => {
    lsSet(LS_KEYS.moduleNumbering, config);
    setSaved(true);
    toast?.showToast('Numbering config saved', 'success');
    setTimeout(() => setSaved(false), FEEDBACK_MSG_DURATION_MS);
  };

  return (
    <Card style={{ padding: 24 }}>
      <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: '0 0 6px' }}>Module Auto-Numbering</h3>
      <p style={{ color: T.muted, fontSize: 12, margin: '0 0 16px' }}>Configure prefix and next number for each module. Example: TI-Q-2026-008</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
        <span style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>Module</span>
        <span style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>Prefix</span>
        <span style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>Next Number</span>
        {MODULES.map(m => {
          const c = config[m.key] || { prefix: '', nextNum: 1 };
          return [
            <span key={m.key + 'l'} style={{ color: T.text, fontSize: 13, fontWeight: 600, padding: '8px 0' }}>{m.label}</span>,
            <input key={m.key + 'p'} value={c.prefix} onChange={e => update(m.key, 'prefix', e.target.value)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: '6px 10px', color: T.text, fontSize: 12, fontFamily: 'Space Mono, monospace', outline: 'none' }} />,
            <input key={m.key + 'n'} type="number" value={c.nextNum} onChange={e => update(m.key, 'nextNum', e.target.value)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: '6px 10px', color: T.text, fontSize: 12, fontFamily: 'Space Mono, monospace', outline: 'none' }} />,
          ];
        })}
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <button onClick={save} style={{ background: T.accent, border: 'none', borderRadius: 8, padding: '10px 20px', cursor: 'pointer', color: '#fff', fontSize: 13, fontWeight: 700 }}>Save Numbering</button>
        <button onClick={() => setConfig(DEFAULT_MODULE_NUMBERING)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 20px', cursor: 'pointer', color: T.muted, fontSize: 13, fontWeight: 600 }}>Reset Defaults</button>
        {saved && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>Saved!</span>}
      </div>
    </Card>
  );
};
