/**
 * CommentsPanel — per-entity threaded comments with optional file
 * attachments.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 3
 * monolith breakup, unblocked by the `validateFile` extraction that
 * landed alongside it.
 *
 * Storage is localStorage-only today (key: `LS_KEYS.comments`). When
 * comments move to the backend, this component's API stays the same —
 * only the `lsGet`/`lsSet` calls swap for a mutation hook.
 */
import { memo, useState } from 'react';
import { MessageCircle, Edit3, X, Paperclip } from 'lucide-react';
import { T } from '../../theme.js';
import { LS_KEYS } from '../../constants.js';
import { lsGet, lsSet } from '../../utils/storage.js';
import { useAuth } from '../../contexts/AuthContext.js';
import {
  validateFile, ALLOWED_IMAGE_TYPES, ALLOWED_DOC_TYPES, MAX_FILE_SIZE,
} from '../../utils/file-validation.js';

export const CommentsPanel = memo(({ entityType, entityId }) => {
  const { currentUser } = useAuth();
  const [comments, setComments] = useState(() => lsGet(LS_KEYS.comments, {}));
  const [text, setText] = useState('');
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState('');
  const key = `${entityType}_${entityId}`;
  const list = comments[key] || [];
  const save = (next) => { const c = { ...comments, [key]: next }; setComments(c); lsSet(LS_KEYS.comments, c); };
  const add = () => {
    if (!text.trim()) return;
    save([...list, { id: Date.now(), text: text.trim(), author: currentUser.username, createdAt: new Date().toISOString(), editedAt: null, attachments: [] }]);
    setText('');
  };
  const edit = (id) => { save(list.map(c => c.id === id ? { ...c, text: editText, editedAt: new Date().toISOString() } : c)); setEditId(null); };
  const remove = (id) => save(list.filter(c => c.id !== id));
  const addFile = (id, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFile(file, { allowedTypes: [...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOC_TYPES], maxSize: MAX_FILE_SIZE, label: 'Attachment' });
    if (err) { alert(err); e.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => save(list.map(c => c.id === id ? { ...c, attachments: [...(c.attachments || []), { name: file.name, data: reader.result, type: file.type }] } : c));
    reader.readAsDataURL(file);
    e.target.value = '';
  };
  return (
    <div style={{ marginTop: 16 }}>
      <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}><MessageCircle size={13} /> Comments ({list.length})</p>
      <div style={{ maxHeight: 300, overflow: 'auto', marginBottom: 10 }}>
        {list.map(c => (
          <div key={c.id} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 12px', marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ color: T.accent, fontSize: 12, fontWeight: 700 }}>{c.author}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: T.muted, fontSize: 10 }}>{new Date(c.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}{c.editedAt ? ' (edited)' : ''}</span>
                {c.author === currentUser.username && <>
                  <button onClick={() => { setEditId(c.id); setEditText(c.text); }} aria-label="Edit" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted, padding: 2 }}><Edit3 size={11} /></button>
                  <button onClick={() => remove(c.id)} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.hot, padding: 2 }}><X size={11} /></button>
                </>}
              </div>
            </div>
            {editId === c.id ? (
              <div style={{ display: 'flex', gap: 6 }}>
                <input value={editText} onChange={e => setEditText(e.target.value)} style={{ flex: 1, background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: '6px 10px', color: T.text, fontSize: 12, fontFamily: 'inherit', outline: 'none' }} />
                <button onClick={() => edit(c.id)} style={{ background: T.accent, border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', color: '#fff', fontSize: 11 }}>Save</button>
                <button onClick={() => setEditId(null)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: '4px 10px', cursor: 'pointer', color: T.muted, fontSize: 11 }}>Cancel</button>
              </div>
            ) : <p style={{ color: T.text, fontSize: 12, margin: 0, lineHeight: 1.5 }}>{c.text}</p>}
            {c.attachments?.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                {c.attachments.map((a, i) => (
                  <a key={i} href={a.data} download={a.name} style={{ display: 'flex', alignItems: 'center', gap: 4, background: `${T.accent}10`, border: `1px solid ${T.accent}20`, borderRadius: 4, padding: '2px 8px', fontSize: 10, color: T.accent, textDecoration: 'none' }}><Paperclip size={10} />{a.name}</a>
                ))}
              </div>
            )}
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer', color: T.muted, fontSize: 10, marginTop: 4 }}><Paperclip size={10} /> Attach<input type="file" style={{ display: 'none' }} onChange={e => addFile(c.id, e)} /></label>
          </div>
        ))}
        {list.length === 0 && <p style={{ color: T.muted, fontSize: 12, textAlign: 'center', padding: 12 }}>No comments yet.</p>}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} placeholder="Add a comment..." style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 12, fontFamily: 'inherit', outline: 'none' }} />
        <button onClick={add} style={{ background: T.accent, border: 'none', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', color: '#fff', fontSize: 12, fontWeight: 600 }}>Post</button>
      </div>
    </div>
  );
});
