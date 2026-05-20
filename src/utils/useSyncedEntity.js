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
      try {
        await apiCreate(item);
      } catch (e) {
        console.warn(`[sync ${label}] create failed`, e);
      }
    });
    updates.forEach(async item => {
      try {
        await apiUpdate(item.id, item);
      } catch (e) {
        console.warn(`[sync ${label}] update failed for id=${item.id}`, e);
      }
    });
    deletes.forEach(async item => {
      try {
        await apiDelete(item.id);
      } catch (e) {
        console.warn(`[sync ${label}] delete failed for id=${item.id}`, e);
      }
    });

    prevRef.current = current;
  }, [items, apiCreate, apiUpdate, apiDelete, label]);

  /**
   * Replace items without triggering the diff/sync (used by initial fetch
   * and realtime push so we don't echo backend changes back to itself).
   */
  const setItemsFromRemote = (next) => {
    skipNextSyncRef.current = true;
    setItems(next);
  };

  return [items, setItems, setItemsFromRemote];
}
