/**
 * Tasks page.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 monolith
 * breakup. This page is the proof-of-concept for the page-extraction
 * pattern; the others (Dashboard, DispatchTracking, etc.) will follow
 * the same recipe in subsequent PRs.
 *
 * Data flow
 * ---------
 * Receives entity data + mutations as props from AppMain:
 *   - tasks         — read from React Query cache (useEntityQuery)
 *   - createTask    — optimistic POST + onSuccess id reconciliation
 *   - updateTask    — optimistic PUT
 *   - removeTask    — optimistic DELETE
 *
 * The component owns its own UI state (filter / sort / modal open) but
 * never touches the backend directly — that's the page's contract with
 * the rest of the app.
 */
import { useState } from 'react';
import {
  Plus, Search, CheckCircle, Edit3, Trash2, X,
} from 'lucide-react';
import { T, S } from '../theme.js';
import { MODAL_Z_INDEX } from '../constants.js';
import { Card, Btn, Input, Select } from '../components/ui/primitives.jsx';
import { useAuth } from '../contexts/AuthContext.js';
import { useToast } from '../contexts/ToastContext.jsx';

export const Tasks = ({ tasks, createTask, updateTask, removeTask }) => {
  const { currentUser, auditLog, canEdit } = useAuth();
  const toast = useToast();
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({});
  const [searchT, setSearchT] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('pending');
  const priorityColor = { high: T.hot, medium: T.warm, low: T.cold };
  const editable = canEdit('tasks');

  const allPending = tasks.filter(t => !t.done).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const allDone = tasks.filter(t => t.done);

  const applyFilters = (list) => list.filter(t => {
    const s = searchT.toLowerCase();
    return (s === '' || t.title?.toLowerCase().includes(s) || t.company?.toLowerCase().includes(s)) &&
      (filterPriority === 'all' || t.priority === filterPriority);
  });

  const pending = applyFilters(allPending);
  const done = applyFilters(allDone);

  // Mutations go through React Query (see useEntityQuery). Each call is
  // optimistic — the cache updates immediately and the backend round-trip
  // runs in the background. We await the mutation so a backend rejection
  // surfaces as a toast instead of silently rolling back the cache
  // (matches the save-flow audit from PR #28).
  const markDone = async (t) => {
    if (!editable) { toast?.showToast('You do not have permission to edit tasks', 'error'); return; }
    try {
      await updateTask({ ...t, done: true });
      auditLog(currentUser, 'mark_done', 'task', t.id, { title: t.title, company: t.company });
    } catch (err) {
      toast?.showToast(err?.message || 'Failed to mark task as done', 'error');
    }
  };
  const markPending = async (t) => {
    if (!editable) { toast?.showToast('You do not have permission to edit tasks', 'error'); return; }
    try {
      await updateTask({ ...t, done: false });
      auditLog(currentUser, 'mark_pending', 'task', t.id, { title: t.title });
    } catch (err) {
      toast?.showToast(err?.message || 'Failed to mark task as pending', 'error');
    }
  };
  const delTask = async (t) => {
    if (!editable) { toast?.showToast('You do not have permission to delete tasks', 'error'); return; }
    try {
      await removeTask(t.id);
      auditLog(currentUser, 'delete', 'task', t.id, { title: t.title });
      toast?.showToast('Task deleted', 'success');
    } catch (err) {
      toast?.showToast(err?.message || 'Failed to delete task', 'error');
    }
  };

  const openAddTask = () => { setEditingTask(null); setForm({ priority: 'medium' }); setShowModal(true); };
  const openEditTask = (t) => { setEditingTask(t); setForm({ title: t.title, company: t.company, dueDate: t.dueDate, priority: t.priority }); setShowModal(true); };

  const saveTask = async () => {
    if (!editable) { toast?.showToast('You do not have permission to edit tasks', 'error'); return; }
    if (!form.title?.trim()) { toast?.showToast('Task description is required', 'error'); return; }
    if (!form.dueDate) { toast?.showToast('Due date is required', 'error'); return; }
    // Snapshot form/editing state BEFORE resetting it, then close the modal
    // immediately — the optimistic cache write already shows the row, so we
    // don't block on the serverless round-trip. The mutation runs in the
    // background against these locals; a failed push rolls the row back
    // (hook onError) and the catch explains it.
    const prevTask = editingTask;
    const snap = { ...form };
    const newId = prevTask ? null : crypto.randomUUID();
    setShowModal(false); setForm({}); setEditingTask(null);
    try {
      if (prevTask) {
        const changes = {};
        Object.keys(snap).forEach(k => { if (snap[k] !== prevTask[k]) changes[k] = { old: prevTask[k], new: snap[k] }; });
        await updateTask({ ...prevTask, ...snap });
        auditLog(currentUser, 'update', 'task', prevTask.id, { title: snap.title, changes });
        toast?.showToast(`Task updated`, 'success');
      } else {
        await createTask({ ...snap, id: newId, done: false });
        auditLog(currentUser, 'create', 'task', newId, { title: snap.title, company: snap.company });
        toast?.showToast(`Task created`, 'success');
      }
    } catch (err) {
      toast?.showToast(`Not saved — ${err?.message || 'task sync failed'}`, 'error');
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Follow-up Tasks</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>{allPending.length} pending · {allPending.filter(t => new Date(t.dueDate) < new Date()).length} overdue</p>
        </div>
        {editable && <Btn onClick={openAddTask}><Plus size={15} /> Add Task</Btn>}
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={searchT} onChange={e => setSearchT(e.target.value)} placeholder="Search tasks, company..." style={{ background: 'transparent', border: 'none', outline: 'none', color: T.text, fontSize: 13, width: '100%', fontFamily: 'inherit' }} />
        </div>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Status</option><option value="pending">Pending</option><option value="done">Completed</option>
        </select>
      </div>

      {(filterStatus === 'all' || filterStatus === 'pending') && pending.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 10 }}>Pending ({pending.length})</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {pending.map(t => {
              const overdue = new Date(t.dueDate) < new Date();
              return (
                <Card key={t.id} style={{ padding: '13px 16px', borderLeft: `3px solid ${priorityColor[t.priority] || T.muted}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {editable && <button onClick={() => markDone(t)} aria-label="Confirm" style={{ background: T.greenDim, border: `1px solid ${T.green}30`, borderRadius: '50%', width: 26, height: 26, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <CheckCircle size={13} color={T.green} />
                      </button>}
                      <div>
                        <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{t.title}</p>
                        <p style={{ color: T.muted, fontSize: 11, margin: '2px 0 0' }}>{t.company}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                      <span style={{ color: overdue ? T.hot : T.muted, fontSize: 12, fontWeight: overdue ? 700 : 400 }}>{overdue ? '⚠️ ' : ''}{t.dueDate}</span>
                      <span style={{ color: priorityColor[t.priority], background: `${priorityColor[t.priority]}18`, padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>{t.priority}</span>
                      {editable && <button onClick={() => openEditTask(t)} aria-label="Edit" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><Edit3 size={12} /></button>}
                      {editable && <button onClick={() => delTask(t)} aria-label="Delete" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><Trash2 size={12} /></button>}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {(filterStatus === 'all' || filterStatus === 'done') && done.length > 0 && (
        <div style={{ opacity: filterStatus === 'done' ? 1 : 0.55 }}>
          <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 10 }}>Completed ({done.length})</p>
          {done.map(t => (
            <Card key={t.id} style={{ padding: '11px 16px', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {editable && <button onClick={() => markPending(t)} aria-label="Confirm" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: '50%', width: 26, height: 26, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CheckCircle size={13} color={T.muted} /></button>}
                  <div>
                    <p style={{ color: T.muted, fontSize: 13, textDecoration: 'line-through', margin: 0 }}>{t.title}</p>
                    <p style={{ color: T.muted, fontSize: 10, margin: '2px 0 0' }}>{t.company}</p>
                  </div>
                </div>
                {editable && <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => openEditTask(t)} aria-label="Edit" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><Edit3 size={12} /></button>
                  <button onClick={() => delTask(t)} aria-label="Delete" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><Trash2 size={12} /></button>
                </div>}
              </div>
            </Card>
          ))}
        </div>
      )}

      {pending.length === 0 && done.length === 0 && <div style={{ textAlign: 'center', padding: 48, color: T.muted }}>No tasks found matching your filters.</div>}

      {showModal && (
        <div role="dialog" aria-label="Edit task" style={{ position: 'fixed', inset: 0, background: '#00000099', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: MODAL_Z_INDEX }}>
          <Card style={{ width: 480, padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
              <h3 style={{ color: T.text, margin: 0, fontWeight: 800 }}>{editingTask ? 'Edit Task' : 'Add Task'}</h3>
              <button onClick={() => { setShowModal(false); setEditingTask(null); }} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label="Task Description" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Follow up on quotation..." />
              <Input label="Company / Client" value={form.company || ''} onChange={e => setForm({ ...form, company: e.target.value })} />
              <div style={S.grid2}>
                <Input label="Due Date" type="date" value={form.dueDate || ''} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
                <Select label="Priority" value={form.priority || 'medium'} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                </Select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 18, justifyContent: 'flex-end' }}>
              <Btn variant="ghost" onClick={() => { setShowModal(false); setEditingTask(null); }}>Cancel</Btn>
              <Btn onClick={saveTask}>{editingTask ? 'Save Changes' : 'Add Task'}</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
