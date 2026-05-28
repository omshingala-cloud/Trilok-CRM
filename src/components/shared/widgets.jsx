/**
 * Shared cross-page widgets.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 2
 * monolith breakup. These six components are reused across many pages
 * (Leads, Quotations, Organizations, Contacts, etc.) and have no
 * page-specific state — they're glue widgets that work the same
 * everywhere.
 *
 * Grouped in one file because individually they're small (≤40 LOC),
 * and the pages that import them typically need more than one. If
 * any grows past ~80 LOC, split it into its own file.
 *
 * Components:
 *   - RecordNav      pagination chevrons for "prev/next" detail views
 *   - MapButton      open a location in Google Maps in a new tab
 *   - SavedViewsBar  per-module saved-filter chips
 *   - BulkBar        multi-select action toolbar (bulk edit / export / delete)
 *   - TagsWidget     per-entity tag list with public/private flag
 *   - FollowButton   per-entity follow toggle with follower count
 *
 * The 8th widget (CommentsPanel) and the CSVImportModal are NOT in
 * this file — they depend on `validateFile`/`ALLOWED_*_TYPES` which
 * are still in the monolith. They'll move in a follow-up PR once
 * those utilities are extracted to `src/utils/file-validation.js`.
 */
import { memo, useState } from 'react';
import {
  ChevronLeft, ChevronRight, MapPin, Bookmark, X, Save, Edit3,
  FileDown, Trash, Hash, Eye, Bell,
} from 'lucide-react';
import { T } from '../../theme.js';
import { LS_KEYS } from '../../constants.js';
import { lsGet, lsSet } from '../../utils/storage.js';
import { useAuth } from '../../contexts/AuthContext.js';

// ── RecordNav (prev/next pagination for detail views) ────────────────────
export const RecordNav = memo(({ current, list, idKey, onNavigate }) => {
  const idx = list.findIndex(item => (idKey ? item[idKey] : item.id) === (idKey ? current[idKey] : current.id));
  const prev = idx > 0 ? list[idx - 1] : null;
  const next = idx < list.length - 1 ? list[idx + 1] : null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <button disabled={!prev} onClick={() => prev && onNavigate(prev)} aria-label="Back" style={{ background: prev ? T.accentDim : T.surface, border: `1px solid ${prev ? T.accent + '30' : T.border}`, borderRadius: 6, padding: '4px 8px', cursor: prev ? 'pointer' : 'default', color: prev ? T.accent : T.muted, opacity: prev ? 1 : 0.4 }}><ChevronLeft size={16} /></button>
      <span style={{ color: T.muted, fontSize: 11 }}>{idx + 1} / {list.length}</span>
      <button disabled={!next} onClick={() => next && onNavigate(next)} aria-label="Forward" style={{ background: next ? T.accentDim : T.surface, border: `1px solid ${next ? T.accent + '30' : T.border}`, borderRadius: 6, padding: '4px 8px', cursor: next ? 'pointer' : 'default', color: next ? T.accent : T.muted, opacity: next ? 1 : 0.4 }}><ChevronRight size={16} /></button>
    </div>
  );
});

// ── MapButton (open location in Google Maps) ─────────────────────────────
export const MapButton = memo(({ location }) => {
  if (!location) return null;
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" title="Show on Map" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: '3px 8px', cursor: 'pointer', color: T.green, fontSize: 11, fontWeight: 600, textDecoration: 'none' }}>
      <MapPin size={11} /> Map
    </a>
  );
});

// ── SavedViewsBar (per-module saved-filter chips) ────────────────────────
export const SavedViewsBar = memo(({ module, currentFilters, onApply }) => {
  const [views, setViews] = useState(() => lsGet(LS_KEYS.savedViews, {}));
  const [showSave, setShowSave] = useState(false);
  const [name, setName] = useState('');
  const moduleViews = views[module] || [];
  const save = () => {
    if (!name.trim()) return;
    const next = { ...views, [module]: [...moduleViews, { name: name.trim(), filters: currentFilters, createdAt: new Date().toISOString() }] };
    setViews(next); lsSet(LS_KEYS.savedViews, next);
    setName(''); setShowSave(false);
  };
  const remove = (idx) => {
    const next = { ...views, [module]: moduleViews.filter((_, i) => i !== idx) };
    setViews(next); lsSet(LS_KEYS.savedViews, next);
  };
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
      <Bookmark size={13} color={T.muted} />
      {moduleViews.map((v, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <button onClick={() => onApply(v.filters)} style={{ background: `${T.accent}10`, border: `1px solid ${T.accent}20`, borderRadius: 6, padding: '3px 10px', cursor: 'pointer', color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: 'inherit' }}>{v.name}</button>
          <button onClick={() => remove(i)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted, padding: 0 }}><X size={10} /></button>
        </div>
      ))}
      {showSave ? (
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && save()} placeholder="View name..." style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: '3px 8px', color: T.text, fontSize: 11, fontFamily: 'inherit', outline: 'none', width: 120 }} />
          <button onClick={save} style={{ background: T.accent, border: 'none', borderRadius: 4, padding: '3px 8px', cursor: 'pointer', color: '#fff', fontSize: 10, fontWeight: 600 }}>Save</button>
          <button onClick={() => setShowSave(false)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><X size={12} /></button>
        </div>
      ) : (
        <button onClick={() => setShowSave(true)} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: `1px dashed ${T.border}`, borderRadius: 6, padding: '3px 8px', cursor: 'pointer', color: T.muted, fontSize: 11, fontFamily: 'inherit' }}><Save size={10} /> Save View</button>
      )}
    </div>
  );
});

// ── BulkBar (multi-select action toolbar) ────────────────────────────────
export const BulkBar = memo(({ count, onDelete, onExport, onClearSelection, onBulkEdit, editFields }) => {
  const [showEdit, setShowEdit] = useState(false);
  const [editField, setEditField] = useState('');
  const [editValue, setEditValue] = useState('');
  return (
    <div style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 10, padding: '10px 16px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <span style={{ color: T.accent, fontSize: 13, fontWeight: 700 }}>{count} selected</span>
      <button onClick={onClearSelection} style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted, fontSize: 12, fontFamily: 'inherit' }}>Clear</button>
      <div style={{ width: 1, height: 20, background: T.border }} />
      {onBulkEdit && (
        showEdit ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <select value={editField} onChange={e => setEditField(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: '4px 8px', color: T.text, fontSize: 11, fontFamily: 'inherit' }}>
              <option value="">Field...</option>
              {editFields.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}
            </select>
            {editField && (
              editFields.find(f => f.key === editField)?.options ? (
                <select value={editValue} onChange={e => setEditValue(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: '4px 8px', color: T.text, fontSize: 11, fontFamily: 'inherit' }}>
                  <option value="">Value...</option>
                  {editFields.find(f => f.key === editField).options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : <input value={editValue} onChange={e => setEditValue(e.target.value)} placeholder="Value..." style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: '4px 8px', color: T.text, fontSize: 11, fontFamily: 'inherit', outline: 'none', width: 100 }} />
            )}
            <button onClick={() => { if (editField && editValue) { onBulkEdit(editField, editValue); setShowEdit(false); setEditField(''); setEditValue(''); } }} style={{ background: T.accent, border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', color: '#fff', fontSize: 11, fontWeight: 600 }}>Apply</button>
            <button onClick={() => setShowEdit(false)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><X size={14} /></button>
          </div>
        ) : <button onClick={() => setShowEdit(true)} style={{ display: 'flex', alignItems: 'center', gap: 4, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: '5px 12px', cursor: 'pointer', color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: 'inherit' }}><Edit3 size={12} /> Bulk Edit</button>
      )}
      <button onClick={onExport} style={{ display: 'flex', alignItems: 'center', gap: 4, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: '5px 12px', cursor: 'pointer', color: T.green, fontSize: 12, fontWeight: 600, fontFamily: 'inherit' }}><FileDown size={12} /> Export Selected</button>
      <button onClick={onDelete} style={{ display: 'flex', alignItems: 'center', gap: 4, background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: '5px 12px', cursor: 'pointer', color: T.hot, fontSize: 12, fontWeight: 600, fontFamily: 'inherit' }}><Trash size={12} /> Delete</button>
    </div>
  );
});

// ── TagsWidget (per-entity tags with public/private flag) ────────────────
export const TagsWidget = memo(({ entityType, entityId }) => {
  const { currentUser } = useAuth();
  const [allTags, setAllTags] = useState(() => lsGet(LS_KEYS.tags, {}));
  const [input, setInput] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const key = `${entityType}_${entityId}`;
  const tags = allTags[key] || [];
  const save = (next) => { const t = { ...allTags, [key]: next }; setAllTags(t); lsSet(LS_KEYS.tags, t); };
  const add = () => {
    if (!input.trim()) return;
    save([...tags, { label: input.trim(), color: `hsl(${Math.random() * 360}, 60%, 55%)`, private: isPrivate, createdBy: currentUser.username }]);
    setInput('');
  };
  const remove = (idx) => save(tags.filter((_, i) => i !== idx));
  const visible = tags.filter(t => !t.private || t.createdBy === currentUser.username);
  return (
    <div style={{ marginTop: 10 }}>
      <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}><Hash size={13} /> Tags</p>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 6 }}>
        {visible.map((t, i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: `${t.color}20`, color: t.color, padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>
            {t.private && <Eye size={9} />}{t.label}
            {(t.createdBy === currentUser.username) && <button onClick={() => remove(i)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.color, padding: 0, lineHeight: 1 }}><X size={10} /></button>}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} placeholder="Add tag..." style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: '4px 8px', color: T.text, fontSize: 11, fontFamily: 'inherit', outline: 'none' }} />
        <label style={{ display: 'flex', alignItems: 'center', gap: 3, cursor: 'pointer', color: T.muted, fontSize: 10 }}>
          <input type="checkbox" checked={isPrivate} onChange={e => setIsPrivate(e.target.checked)} style={{ width: 12, height: 12 }} />Private
        </label>
        <button onClick={add} style={{ background: T.accent, border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', color: '#fff', fontSize: 10, fontWeight: 600 }}>+</button>
      </div>
    </div>
  );
});

// ── FollowButton (per-entity follow toggle) ──────────────────────────────
export const FollowButton = memo(({ entityType, entityId }) => {
  const { currentUser } = useAuth();
  const [follows, setFollows] = useState(() => lsGet(LS_KEYS.follows, {}));
  const key = `${entityType}_${entityId}`;
  const followers = follows[key] || [];
  const isFollowing = followers.includes(currentUser.username);
  const toggle = () => {
    const next = isFollowing ? followers.filter(f => f !== currentUser.username) : [...followers, currentUser.username];
    const updated = { ...follows, [key]: next };
    setFollows(updated); lsSet(LS_KEYS.follows, updated);
  };
  return (
    <button onClick={toggle} title={isFollowing ? 'Unfollow — stop notifications' : 'Follow — get change notifications'} style={{ display: 'flex', alignItems: 'center', gap: 4, background: isFollowing ? `${T.accent}15` : T.surface, border: `1px solid ${isFollowing ? T.accent + '40' : T.border}`, borderRadius: 6, padding: '4px 10px', cursor: 'pointer', color: isFollowing ? T.accent : T.muted, fontSize: 11, fontWeight: 600, fontFamily: 'inherit' }}>
      <Bell size={12} /> {isFollowing ? 'Following' : 'Follow'} {followers.length > 0 && <span style={{ background: `${T.accent}20`, borderRadius: 8, padding: '0 5px', fontSize: 9 }}>{followers.length}</span>}
    </button>
  );
});
