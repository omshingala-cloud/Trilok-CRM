/**
 * RecycleBin page — list of items deleted from any module, with
 * restore / permanently-delete actions.
 *
 * Backed by localStorage (`LS_KEYS.recycleBin`); the parent provides
 * an `onRestore(item)` callback that knows how to put each item back
 * in its source module. The mapping lives in AppMain because it
 * needs access to the create-mutations for every entity.
 *
 * Extracted from `trilok-infratech-crm.jsx` during Phase 4 round 3.
 */
import { useState } from 'react';
import { Search, RotateCcw, Trash } from 'lucide-react';
import { T, S } from '../theme.js';
import { LS_KEYS } from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import { Card } from '../components/ui/primitives.jsx';
import { useToast } from '../contexts/ToastContext.jsx';

export const RecycleBinPage = ({ onRestore }) => {
  const [bin, setBin] = useState(() => lsGet(LS_KEYS.recycleBin, []));
  const [search, setSearch] = useState('');
  const [filterMod, setFilterMod] = useState('all');
  const toast = useToast();
  const filtered = bin.filter(item => {
    const s = search.toLowerCase();
    const matchSearch = !s || item.label?.toLowerCase().includes(s) || item.module?.toLowerCase().includes(s);
    return matchSearch && (filterMod === 'all' || item.module === filterMod);
  });
  const modules = [...new Set(bin.map(b => b.module))];
  const restore = (item) => {
    onRestore(item);
    const next = bin.filter(b => b.deletedAt !== item.deletedAt || b.module !== item.module);
    setBin(next);
    lsSet(LS_KEYS.recycleBin, next);
    toast?.showToast(`Restored ${item.label}`, 'success');
  };
  const permDelete = (item) => {
    const next = bin.filter(b => b.deletedAt !== item.deletedAt || b.module !== item.module);
    setBin(next);
    lsSet(LS_KEYS.recycleBin, next);
    toast?.showToast('Permanently deleted', 'success');
  };
  const emptyBin = () => { setBin([]); lsSet(LS_KEYS.recycleBin, []); toast?.showToast('Recycle bin emptied', 'success'); };
  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Recycle Bin</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>Restore or permanently delete removed records</p>
        </div>
        {bin.length > 0 && <button onClick={emptyBin} style={{ display: 'flex', alignItems: 'center', gap: 6, background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 8, padding: '8px 14px', cursor: 'pointer', color: T.hot, fontSize: 12, fontWeight: 600, fontFamily: 'inherit' }}><Trash size={14} /> Empty Bin</button>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 18 }}>
        <Card style={{ padding: '16px 20px', borderLeft: `3px solid ${T.warm}` }}><p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: 'uppercase' }}>Items in Bin</p><p style={{ color: T.warm, fontSize: 22, fontWeight: 800, margin: '6px 0 0' }}>{bin.length}</p></Card>
        <Card style={{ padding: '16px 20px', borderLeft: `3px solid ${T.accent}` }}><p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: 'uppercase' }}>Modules</p><p style={{ color: T.accent, fontSize: 22, fontWeight: 800, margin: '6px 0 0' }}>{modules.length}</p></Card>
        <Card style={{ padding: '16px 20px', borderLeft: `3px solid ${T.muted}` }}><p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: 'uppercase' }}>Oldest Item</p><p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: '6px 0 0' }}>{bin.length > 0 ? new Date(bin[bin.length - 1].deletedAt).toLocaleDateString('en-IN') : '—'}</p></Card>
      </div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', flex: 1 }}>
          <Search size={14} color={T.muted} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search deleted items..." style={{ background: 'transparent', border: 'none', outline: 'none', color: T.text, fontSize: 13, width: '100%', fontFamily: 'inherit' }} />
        </div>
        <select value={filterMod} onChange={e => setFilterMod(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Modules</option>
          {modules.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <Card style={{ overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr><th style={thS}>Record</th><th style={thS}>Module</th><th style={thS}>Deleted By</th><th style={thS}>Deleted On</th><th style={thS}>Actions</th></tr></thead>
          <tbody>
            {filtered.map((item, i) => (
              <tr key={i}>
                <td style={tdS}><span style={{ fontWeight: 600 }}>{item.label}</span></td>
                <td style={tdS}><span style={{ background: `${T.accent}20`, color: T.accent, padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{item.module}</span></td>
                <td style={tdS}>{item.deletedBy || 'admin'}</td>
                <td style={tdS}>{new Date(item.deletedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                <td style={tdS}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => restore(item)} aria-label="Restore" title="Restore" style={{ background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: T.green }}><RotateCcw size={13} /></button>
                    <button onClick={() => permDelete(item)} aria-label="Delete permanently" title="Delete permanently" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: T.hot }}><Trash size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={5} style={{ padding: 32, textAlign: 'center', color: T.muted }}>Recycle bin is empty.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
};
