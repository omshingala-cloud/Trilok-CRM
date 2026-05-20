/**
 * useSyncedEntity — auto-persists an array of entities to the backend API.
 *
 * Wraps useState with a useEffect that diffs the array against its previous
 * value on every change and fires the matching API calls:
 *   • new items     → POST   (apiCreate)
 *   • changed items → PUT    (apiUpdate)
 *   • missing items → DELETE (apiDelete)
 *
 * Diffing is shallow JSON-equality on each item's serialized form, keyed by
 * `id`. Calls are fire-and-forget — failures are logged but don't roll back
 * local state so the UI stays snappy and survives transient API errors.
 *
 * Realtime push (Supabase channel events) can later re-sync state by calling
 * the returned `setItems` directly, which will short-circuit the next diff
 * if you mark the change with the `__fromRemote` flag (see below).
 */
import { useEffect, useRef, useState } from 'react';
import { getToken } from './api.js';

/**
 * @param {object} opts
 * @param {Array} opts.initial            Initial array of items (each must have an `id`).
 * @param {Function} opts.apiCreate       (item) => Promise<{ok, data, error}>
 * @param {Function} opts.apiUpdate       (id, item) => Promise<...>
 * @param {Function} opts.apiDelete       (id) => Promise<...>
 * @param {string} [opts.label]           Optional label for logging.
 * @returns {[Array, Function]}            [items, setItems]
 */
export function useSyncedEntity({ initial, apiCreate, apiUpdate, apiDelete, label = 'entity' }) {
  const [items, setItems] = useState(initial || []);
  const prevRef = useRef(initial || []);
  const skipNextSyncRef = useRef(true); // skip on first mount so we don't POST seed data
  // Count of in-flight create/update/delete requests. Polling reads this so
  // a fresh GET that hasn't yet seen the user's optimistic change can't
  // overwrite local state and "vanish" the new record.
  const pendingWritesRef = useRef(0);
  const hasPendingWrites = () => pendingWritesRef.current > 0;

  useEffect(() => {
    // First render OR sync was suppressed (e.g., refilled from remote)
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      prevRef.current = items;
      return;
    }
    // No token → user is offline / local-only mode; don't try to sync.
    if (!getToken()) {
      prevRef.current = items;
      return;
    }

    const prev = prevRef.current || [];
    const current = items || [];

    const prevById = new Map(prev.map(p => [p.id, p]));
    const currentById = new Map(current.map(c => [c.id, c]));

    const adds = current.filter(c => !prevById.has(c.id));
    const deletes = prev.filter(p => !currentById.has(p.id));
    const updates = current.filter(c => {
      const p = prevById.get(c.id);
      return p && JSON.stringify(p) !== JSON.stringify(c);
    });

    // Fire-and-forget. We don't await — UX shouldn't block on network.
    adds.forEach(async item => {
      pendingWritesRef.current += 1;
      try {
        const res = await apiCreate(item);
        // Reconcile: the backend almost always assigns a different `id` (its
        // own autoincrement). If we leave the local item with the temporary
        // client-side id (e.g. Date.now()), subsequent PUT/DELETE calls
        // target a non-existent row and the next API GET will overwrite the
        // local copy — making the new record appear to "vanish" after a
        // refresh. So swap the id (and only the id) in place and mark the
        // prevRef so the diff doesn't see this as a fresh add or update.
        if (res?.ok && res.data && res.data.id != null && res.data.id !== item.id) {
          skipNextSyncRef.current = true;
          setItems(curr => {
            const reconciled = curr.map(c => (c.id === item.id ? { ...c, id: res.data.id } : c));
            prevRef.current = reconciled;
            return reconciled;
          });
        } else if (!res?.ok) {
          console.warn(`[sync ${label}] create returned error`, res?.error);
        }
      } catch (e) {
        console.warn(`[sync ${label}] create failed`, e);
      } finally {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
      }
    });
    updates.forEach(async item => {
      pendingWritesRef.current += 1;
      try {
        const res = await apiUpdate(item.id, item);
        if (res && res.ok === false) {
          console.warn(`[sync ${label}] update id=${item.id} returned`, res.error);
        }
      } catch (e) {
        console.warn(`[sync ${label}] update failed for id=${item.id}`, e);
      } finally {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
      }
    });
    deletes.forEach(async item => {
      pendingWritesRef.current += 1;
      try {
        const res = await apiDelete(item.id);
        if (res && res.ok === false) {
          console.warn(`[sync ${label}] delete id=${item.id} returned`, res.error);
        }
      } catch (e) {
        console.warn(`[sync ${label}] delete failed for id=${item.id}`, e);
      } finally {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
      }
    });

    prevRef.current = current;
  }, [items, apiCreate, apiUpdate, apiDelete, label]);

  /**
   * Replace items without triggering the diff/sync (used by initial fetch
   * and realtime push so we don't echo backend changes back to itself).
   * Returns false (and is a no-op) if there are still in-flight writes —
   * the caller can retry on the next poll cycle instead of stomping on
   * optimistic local state.
   */
  const setItemsFromRemote = (next) => {
    if (pendingWritesRef.current > 0) return false;
    skipNextSyncRef.current = true;
    setItems(next);
    return true;
  };

  return [items, setItems, setItemsFromRemote, hasPendingWrites];
}
