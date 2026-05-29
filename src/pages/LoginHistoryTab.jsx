/**
 * LoginHistoryTab — read-only audit view of the last 200 logins,
 * with searchable username + three headline tiles (total logins,
 * unique users, last login).
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 7
 * monolith breakup. Pure local state; no callbacks needed from
 * SettingsPage.
 */
import { useState } from 'react';
import { Search } from 'lucide-react';
import { T, S } from '../theme.js';
import { LS_KEYS } from '../constants.js';
import { lsGet } from '../utils/storage.js';
import { Card } from '../components/ui/primitives.jsx';

export const LoginHistoryTab = () => {
  const [history] = useState(() => lsGet(LS_KEYS.loginHistory, []));
  const [search, setSearch] = useState('');
  const filtered = history.filter(h =>
    !search
    || h.username?.toLowerCase().includes(search.toLowerCase())
    || h.displayName?.toLowerCase().includes(search.toLowerCase()),
  );
  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  return (
    <div>
      <Card style={{ padding: 24, marginBottom: 16 }}>
        <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: '0 0 6px' }}>Login History</h3>
        <p style={{ color: T.muted, fontSize: 12, margin: '0 0 14px' }}>Track all user logins with timestamps. Last 200 entries.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 14 }}>
          <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12 }}><p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: 'uppercase' }}>Total Logins</p><p style={{ color: T.accent, fontSize: 20, fontWeight: 800, margin: '4px 0 0' }}>{history.length}</p></div>
          <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12 }}><p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: 'uppercase' }}>Unique Users</p><p style={{ color: T.green, fontSize: 20, fontWeight: 800, margin: '4px 0 0' }}>{new Set(history.map(h => h.username)).size}</p></div>
          <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12 }}><p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: 'uppercase' }}>Last Login</p><p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: '4px 0 0' }}>{history.length > 0 ? new Date(history[0].loginAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}</p></div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', marginBottom: 14 }}>
          <Search size={14} color={T.muted} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by username..." style={{ background: 'transparent', border: 'none', outline: 'none', color: T.text, fontSize: 13, width: '100%', fontFamily: 'inherit' }} />
        </div>
        <div style={{ overflow: 'auto', maxHeight: 400 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><th style={thS}>User</th><th style={thS}>Role</th><th style={thS}>Login Time</th><th style={thS}>Browser</th></tr></thead>
            <tbody>
              {filtered.slice(0, 50).map((h, i) => (
                <tr key={i}>
                  <td style={tdS}><span style={{ fontWeight: 600 }}>{h.displayName || h.username}</span><br/><span style={{ color: T.muted, fontSize: 10 }}>@{h.username}</span></td>
                  <td style={tdS}><span style={{ background: `${T.accent}20`, color: T.accent, padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{h.role}</span></td>
                  <td style={tdS}>{new Date(h.loginAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td>
                  <td style={{ ...tdS, fontSize: 10, color: T.muted, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.userAgent || '—'}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={4} style={{ padding: 24, textAlign: 'center', color: T.muted }}>No login history yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
