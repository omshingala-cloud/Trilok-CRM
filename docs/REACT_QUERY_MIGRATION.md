# React Query Migration Guide

This document was the operational recipe for replacing the hand-rolled
`useSyncedEntity` hook with `@tanstack/react-query`. The migration is now
complete — `src/utils/useSyncedEntity.js` has been deleted. This file is
retained as a reference for the migration pattern in case more entities
are added later.

---

## Status — DONE

| Entity      | Status                                   | Migrated in     |
| ----------- | ---------------------------------------- | --------------- |
| dispatches  | ✅ Migrated to `useEntityQuery`           | Phase 2 PR      |
| tasks       | ✅ Migrated to `useEntityQuery`           | Phase 2 PR      |
| leads       | ✅ Migrated to `useEntityQuery`           | Phase 2 PR      |
| quotations  | ✅ Migrated to `useEntityQuery`           | Phase 2 PR      |
| products    | ⚪ Deliberately left on legacy lsGet path | (see note below) |
| salesTeam   | ⚪ Deliberately left on legacy lsGet path | (see note below) |
| activityLog | ⚪ Not actually consumed in the monolith  | n/a             |

### Note on the read-only entities

`products` and `salesTeam` are accessed throughout the monolith via
synchronous `lsGet(LS_KEYS.products, ...)` and `lsGet(LS_KEYS.salesTeam, ...)`
calls — dozens of consumer sites. Each lookup is hot-path (e.g. inside
list-row renderers).

Migrating them to `useQuery` would require:
1. Adding a `useEntityQuery({ queryKey: ['products'], apiList: apiGetProducts })`
   call at App level.
2. Touching every `lsGet(LS_KEYS.products, ...)` site to either read the
   query result via context, or accept a `products` prop drilled from above.
3. Keeping the localStorage mirror anyway, because some non-React code paths
   (CSV export, PDF generation) read it synchronously.

The cost/benefit doesn't justify the churn right now. The legacy 15s poll
effect in `runSync` still hydrates these caches identically to before. If
a future PR wants to remove the lsGet pattern, that's a separate cleanup —
the React Query infrastructure is in place to support it.

---

## Why we are doing this

`src/utils/useSyncedEntity.js` re-implements a long list of solved problems
on top of `useState`:

- **Diff via `JSON.stringify`** — O(n × shape) on every state change. The
  monolith has 9.6k LOC, and arrays threaded through forms trigger the
  diff on every keystroke.
- **Pending-write accounting via a `useRef` counter** — added retroactively
  after the "vanishing row" bug (PR #2). React Query already tracks
  mutation state.
- **Polling logic in the consumer component** — every consumer of the hook
  has to know to gate `setItemsFromRemote` behind `hasPendingWrites()`.
  With React Query, the gate moves into the hook itself.
- **No retry, no cancellation, no devtools.**

The replacement is `src/hooks/useEntityQuery.js`. It exposes a similar
call-site shape but delegates caching, polling, optimistic updates, and id
reconciliation to React Query.

---

## Per-entity migration steps

Take **one entity** per PR. Don't batch — small diffs are easier to revert
if a regression slips through.

### 1. Locate the call site

```bash
# In the worktree root:
grep -n "useSyncedEntity" trilok-infratech-crm.jsx
```

You will see the destructure: typically

```jsx
const [items, setItems, setItemsFromRemote, itemsHasPending] = useSyncedEntity({
  initial: ...,
  apiCreate, apiUpdate, apiDelete,
  label: '...',
});
```

### 2. Replace the destructure

```jsx
import { useEntityQuery } from './src/hooks/useEntityQuery.js';

const {
  items,           // renamed from `leads` etc — keep the original local name
  create,          // replaces calls to `setLeads(curr => [...curr, lead])`
  update,          // replaces calls to `setLeads(curr => curr.map(...))`
  remove,          // replaces calls to `setLeads(curr => curr.filter(...))`
  refetch,         // replaces the manual `runSync` re-trigger
} = useEntityQuery({
  queryKey: ['leads'],          // ← MUST be stable across renders
  apiList:   apiGetLeads,
  apiCreate: apiCreateLead,
  apiUpdate: apiUpdateLead,
  apiDelete: apiDeleteLead,
  label: 'leads',
});
```

Keep the original variable name (`leads`, `tasks`, etc.) so the thousands
of references downstream don't need to change. Use the rename-form of
destructuring if needed:

```jsx
const { items: leads, create: createLead, /* ... */ } = useEntityQuery({ ... });
```

### 3. Update consumer call sites

The legacy hook returns a `setState`-style setter. Consumers do things like:

```jsx
// LEGACY
setLeads(curr => [...curr, newLead]);                          // create
setLeads(curr => curr.map(l => l.id === id ? { ...l, ...patch } : l)); // update
setLeads(curr => curr.filter(l => l.id !== id));               // delete
```

Each becomes a mutation call:

```jsx
// NEW
await create(newLead);
await update({ id, ...patch });
await remove(id);
```

The UI updates **before** the await resolves (optimistic). If the mutation
fails, the cache rolls back automatically and a `console.warn` fires. If
you want a toast on failure, await the call inside a `try/catch`.

### 4. Remove the entity from the legacy polling loop

In the polling effect (around `trilok-infratech-crm.jsx:9131`), remove the
entity's `Promise.allSettled` entry and its `setItemsFromRemote` branch.

Also remove its entry from the polling-guard guard at the top of `runSync`:

```jsx
// Before
if (leadsHasPending?.() || tasksHasPending?.() || ...) return;

// After (if leads has migrated)
if (tasksHasPending?.() || ...) return;
```

React Query owns the polling for migrated entities now.

### 5. Verify

```bash
npm run build
```

Then in the browser:

1. Create a row — appears immediately, persists after refresh.
2. Edit a row — change persists after refresh.
3. Delete a row — gone after refresh.
4. Open the React Query devtools (optional — add `<ReactQueryDevtools />`
   under the provider) and watch the query state change.
5. Open a second browser tab — the change should appear within 15s.

### 6. Tick the box

Update the status table at the top of this file in the same PR.

---

## When NOT to migrate yet

- Don't migrate `quotations` until you have a happy-path E2E test in place.
  Quotation creation has the most complex form state and the most
  destructive failure mode (a half-saved quote is worse than a half-saved
  lead).
- Don't migrate `leads` until you understand the RBAC override (the
  backend forces `assignedTo = req.user.salesId` for sales-role callers
  — see `backend/src/routes/leads.routes.ts`). Optimistic creates from a
  sales user with `assignedTo` set to someone else will visibly flip after
  the round-trip.

Recommended migration order: **products → salesTeam → activityLog →
dispatches → tasks → leads → quotations.** The first three are read-only,
the last is the most complex.

---

## Cleanup (after every entity is migrated)

When the status table is fully ticked:

1. Delete `src/utils/useSyncedEntity.js`.
2. Delete the `runSync` effect at `trilok-infratech-crm.jsx:9131-9210`.
3. Delete the local-storage `lsSet` mirrors for entities now owned by
   React Query (`trilok_leads`, `trilok_quotations`, etc.) — React Query
   can persist to localStorage via `@tanstack/query-sync-storage-persister`
   if offline support is required, which is the right way to do it.
4. Promote `useEntityQuery` to `useSyncedEntity` (just a rename) so the
   call sites read naturally without two-tier nomenclature.

---

## Open questions for the next migrator

- Should we add `@tanstack/react-query-devtools` as a dev-only import?
  Strong yes from a debugging-quality-of-life perspective, but it pulls in
  ~30 KB. Decision deferred to the first real migration PR.
- Should the polling cadence be longer than 15s now that the UI updates
  optimistically? The 15s cadence was tuned to feel "real-time" when the
  *only* refresh mechanism was the poll. With optimistic updates, 30s or
  60s would cut backend cost by 2-4x with no perceptible UX change.
- Long-running mutations (a slow PUT) currently leave the optimistic row
  in place until they resolve. If we want a spinner per row, add an
  `isPending` flag to the entity in the cache during `onMutate`.
