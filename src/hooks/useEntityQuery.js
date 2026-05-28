/**
 * useEntityQuery — React-Query-backed replacement for `useSyncedEntity`.
 *
 * Why this exists
 * ---------------
 * The legacy `src/utils/useSyncedEntity.js` re-implements caching, polling,
 * diffing, optimistic updates, id reconciliation, and pending-write
 * accounting on top of `useState`. Every one of those is a solved problem
 * in @tanstack/react-query, and the hand-rolled diff has subtle hazards:
 *
 *   • `JSON.stringify` is O(n × shape) on every state change.
 *   • The diff fires on *every* keystroke into a form bound to the array,
 *     not just on commit — so updates and PUTs can pile up.
 *   • A failed POST silently leaves a row with a temporary client-side id
 *     that the next GET will appear to delete (the "vanishing row" bug
 *     that drove the original `pendingWritesRef` workaround).
 *   • Multi-tab sync, retry, throttling, devtools — all hand-rolled or
 *     missing.
 *
 * `useEntityQuery` keeps the same call-site ergonomics (returns an
 * `[items, mutate, refetch, status]` tuple) so the migration can happen
 * one entity at a time. The legacy hook stays in place and continues to
 * work for the rest of the app until the migration is finished.
 *
 * Migration recipe
 * ----------------
 * See `docs/REACT_QUERY_MIGRATION.md` for the per-entity checklist.
 *
 * Behavioural parity matrix
 * -------------------------
 *   Legacy useSyncedEntity            → useEntityQuery
 *   ───────────────────────────────────────────────────────────────────
 *   Initial fetch (in App effect)     → Automatic on mount
 *   15s polling (in App effect)       → refetchInterval (set globally
 *                                        in src/main.jsx — override here
 *                                        if needed per entity)
 *   visibilitychange re-fetch         → refetchOnWindowFocus (global)
 *   pendingWritesRef gating           → query is paused while any mutation
 *                                        for this entity is `pending`
 *   id reconciliation (Date.now → DB) → onSuccess of `create` rewrites
 *                                        the temp id in cache; consumers
 *                                        see the swap atomically
 *   fire-and-forget POST/PUT/DELETE   → mutations are async but the UI
 *                                        updates optimistically via
 *                                        onMutate (matches legacy feel)
 *
 * Public API
 * ----------
 *   const {
 *     items,        // Array<Entity>          — current cache contents
 *     isLoading,    // boolean                — true on the initial fetch only
 *     isFetching,   // boolean                — true on background refetches
 *     error,        // Error | null           — last GET error, if any
 *     create,       // (entity)   => Promise  — POST + optimistic insert
 *     update,       // (entity)   => Promise  — PUT  + optimistic replace
 *     remove,       // (id)       => Promise  — DELETE + optimistic delete
 *     refetch,      // ()         => Promise  — force a GET right now
 *     isMutating,   // boolean                — any create/update/remove in-flight
 *   } = useEntityQuery({ ... });
 */

import { useCallback } from 'react';
import {
  useQuery,
  useMutation,
  useQueryClient,
  useIsMutating,
} from '@tanstack/react-query';
import { getToken } from '../utils/api.js';

/**
 * @typedef {object} EntityQueryOptions
 * @property {readonly unknown[]} queryKey
 *   Stable key for this entity (e.g. `['leads']`). MUST be the same across
 *   renders — use a module-level constant or `useMemo`. Determines which
 *   queries share a cache and which mutations invalidate which lists.
 * @property {() => Promise<{ok: boolean, data: any, error?: string|null}>} apiList
 *   GET endpoint — must return the existing `{ok, data, error}` envelope so
 *   the hook can normalise errors. Use the helpers in `src/utils/api.js`.
 * @property {(entity: any) => Promise<{ok: boolean, data: any}>} [apiCreate]
 *   POST endpoint. Omit for read-only entities (e.g. activity log).
 * @property {(id: any, entity: any) => Promise<{ok: boolean, data: any}>} [apiUpdate]
 *   PUT endpoint. Omit for append-only entities.
 * @property {(id: any) => Promise<{ok: boolean}>} [apiDelete]
 *   DELETE endpoint. Omit for entities that should never be deleted.
 * @property {string} [label]
 *   Free-form label used in console warnings. Defaults to `queryKey[0]`.
 * @property {() => any[]} [initialData]
 *   Optional thunk returning the value to show before the first GET resolves.
 *   Typically a `lsGet(...)` localStorage read so cold-start renders feel
 *   instant. The hook marks the seeded data as stale immediately so the
 *   background refetch still runs.
 * @property {boolean} [enabled]
 *   Override the default auth-gated `enabled` rule. Use this only for hooks
 *   that should run regardless of whether the user is logged in (rare).
 */

/**
 * @param {EntityQueryOptions} opts
 */
export function useEntityQuery({
  queryKey,
  apiList,
  apiCreate,
  apiUpdate,
  apiDelete,
  label,
  initialData,
  enabled,
}) {
  const qc = useQueryClient();
  const logLabel = label || (Array.isArray(queryKey) ? String(queryKey[0]) : 'entity');

  // The query is enabled only while the user is authenticated. The legacy
  // hook short-circuited via `if (!getToken()) return;` inside its effect;
  // doing the same here means a logged-out user never sees a 401 cascade.
  const query = useQuery({
    queryKey,
    queryFn: async ({ signal }) => {
      // All `src/utils/api.js` helpers already use the global `fetch`, so
      // signal-based cancellation is forwarded automatically when callers
      // wire it through. Most helpers ignore it today — that's fine: the
      // next refetch overwrites the cache anyway. We accept the signal here
      // to leave room for future plumbing without an API change.
      void signal;
      const res = await apiList();
      if (!res.ok) {
        // Throw so React Query surfaces it as `query.error` rather than
        // silently caching the legacy `{ok:false}` envelope as data.
        throw new Error(res.error || `Failed to load ${logLabel}`);
      }
      return Array.isArray(res.data) ? res.data : [];
    },
    enabled: typeof enabled === 'boolean' ? enabled : !!getToken(),
    // Show the legacy localStorage seed immediately so cold-start renders
    // don't flash empty. `initialDataUpdatedAt: 0` flags it as stale so
    // React Query still fires a fresh GET in the background.
    initialData: typeof initialData === 'function' ? initialData : undefined,
    initialDataUpdatedAt: typeof initialData === 'function' ? 0 : undefined,
    // Pause polling while mutations are in flight for this entity so a
    // stale GET can't roll back optimistic writes — direct replacement
    // for the legacy `pendingWritesRef` gate. `useIsMutating` returns a
    // count; `> 0` means at least one create/update/remove is pending.
    refetchInterval: () => {
      const inFlight = qc.isMutating({ mutationKey: queryKey });
      return inFlight ? false : 15_000;
    },
  });

  // ── create ────────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationKey: queryKey,
    mutationFn: async (entity) => {
      if (!apiCreate) throw new Error(`[${logLabel}] create is not supported`);
      const res = await apiCreate(entity);
      if (!res?.ok) {
        throw new Error(res?.error || `Failed to create ${logLabel}`);
      }
      return res.data;
    },
    // Optimistic insert: write the new row into the cache immediately so
    // the UI updates without waiting for the round-trip.
    //
    // Phase 3 update — entity.id is now a client-generated UUID
    // (`crypto.randomUUID()`) that the backend honours as-is, so the
    // reconciliation below is normally a no-op (serverData.id ===
    // ctx.tempId). The code is kept as a safety net in case a future
    // endpoint reassigns ids server-side, and as documentation of the
    // contract: whatever id the cache holds optimistically MUST end up
    // pointing at the same backend row after the POST resolves.
    onMutate: async (entity) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData(queryKey) || [];
      qc.setQueryData(queryKey, [...prev, entity]);
      return { prev, tempId: entity?.id };
    },
    onSuccess: (serverData, _vars, ctx) => {
      // Safety net: if the backend assigned a different id than the
      // client supplied, swap it in the cache. With Phase 3's UUID
      // strategy this branch is unreachable in practice.
      if (serverData?.id != null && ctx?.tempId != null && serverData.id !== ctx.tempId) {
        qc.setQueryData(queryKey, (curr) => {
          if (!Array.isArray(curr)) return curr;
          return curr.map((row) => (row?.id === ctx.tempId ? { ...row, id: serverData.id } : row));
        });
      }
    },
    onError: (err, _vars, ctx) => {
      // Roll back to the pre-mutation snapshot so the UI doesn't keep a
      // ghost row that the backend never accepted.
      if (ctx?.prev) qc.setQueryData(queryKey, ctx.prev);
      // eslint-disable-next-line no-console
      console.warn(`[useEntityQuery ${logLabel}] create failed`, err);
    },
  });

  // ── update ────────────────────────────────────────────────────────────────
  const updateMutation = useMutation({
    mutationKey: queryKey,
    mutationFn: async (entity) => {
      if (!apiUpdate) throw new Error(`[${logLabel}] update is not supported`);
      const res = await apiUpdate(entity.id, entity);
      if (!res?.ok) {
        throw new Error(res?.error || `Failed to update ${logLabel}`);
      }
      return res.data;
    },
    onMutate: async (entity) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData(queryKey) || [];
      qc.setQueryData(queryKey, prev.map((row) => (row?.id === entity.id ? { ...row, ...entity } : row)));
      return { prev };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(queryKey, ctx.prev);
      // eslint-disable-next-line no-console
      console.warn(`[useEntityQuery ${logLabel}] update failed`, err);
    },
  });

  // ── remove ────────────────────────────────────────────────────────────────
  const removeMutation = useMutation({
    mutationKey: queryKey,
    mutationFn: async (id) => {
      if (!apiDelete) throw new Error(`[${logLabel}] delete is not supported`);
      const res = await apiDelete(id);
      if (!res?.ok) {
        throw new Error(res?.error || `Failed to delete ${logLabel}`);
      }
      return id;
    },
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData(queryKey) || [];
      qc.setQueryData(queryKey, prev.filter((row) => row?.id !== id));
      return { prev };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(queryKey, ctx.prev);
      // eslint-disable-next-line no-console
      console.warn(`[useEntityQuery ${logLabel}] delete failed`, err);
    },
  });

  // ── public surface ────────────────────────────────────────────────────────
  // Stable refs so consumers don't re-render every poll cycle.
  const create = useCallback((entity) => createMutation.mutateAsync(entity), [createMutation]);
  const update = useCallback((entity) => updateMutation.mutateAsync(entity), [updateMutation]);
  const remove = useCallback((id) => removeMutation.mutateAsync(id), [removeMutation]);
  const refetch = useCallback(() => query.refetch(), [query]);

  const isMutating = useIsMutating({ mutationKey: queryKey }) > 0;

  return {
    items: Array.isArray(query.data) ? query.data : [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error || null,
    create,
    update,
    remove,
    refetch,
    isMutating,
  };
}
