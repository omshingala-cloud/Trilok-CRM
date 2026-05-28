/**
 * Tests for src/hooks/useEntityQuery.js — the React Query–backed entity
 * hook that replaced the hand-rolled useSyncedEntity in Phase 2.
 *
 * The hook is the new infrastructure layer underneath every mutating
 * entity in the monolith (leads, tasks, dispatches, quotations), so the
 * coverage here doubles as confidence that Phase 2 didn't break the
 * optimistic-UI / id-reconciliation / rollback flows that the monolith
 * relies on.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock the api module so the hook never tries to make real fetch calls.
// `getToken` is consulted by the hook to gate the query on auth.
vi.mock('../src/utils/api.js', () => ({
  getToken: vi.fn(() => 'fake-jwt'),
}));

import { useEntityQuery } from '../src/hooks/useEntityQuery.js';
import { getToken } from '../src/utils/api.js';

/**
 * Helper — every test gets a fresh QueryClient with retries off so the
 * mutation/error paths resolve on the first attempt. Without `retry: 0`
 * the default `retry: 3` would mask failure tests by silently retrying.
 */
const renderEntityHook = (opts) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: 0 },
      mutations: { retry: 0 },
    },
  });
  const wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const utils = renderHook(() => useEntityQuery(opts), { wrapper });
  return { ...utils, queryClient };
};

beforeEach(() => {
  // Default to "logged in" so the auth-gated `enabled` flag is true.
  // Individual tests override this when they need to test the logged-out
  // short-circuit.
  getToken.mockReturnValue('fake-jwt');
});

// ── Initial load ──────────────────────────────────────────────────────────
describe('useEntityQuery — initial fetch', () => {
  it('calls apiList on mount and exposes the returned items', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [{ id: 1, name: 'A' }] });
    const { result } = renderEntityHook({ queryKey: ['leads'], apiList });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(apiList).toHaveBeenCalledTimes(1);
    expect(result.current.items).toEqual([{ id: 1, name: 'A' }]);
    expect(result.current.error).toBeNull();
  });

  it('surfaces apiList errors via the `error` field', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: false, error: 'boom' });
    const { result } = renderEntityHook({ queryKey: ['leads'], apiList });

    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });

    expect(result.current.error.message).toBe('boom');
    expect(result.current.items).toEqual([]);
  });

  it('is disabled when getToken() returns null (logged-out short-circuit)', async () => {
    getToken.mockReturnValue(null);
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [] });
    renderEntityHook({ queryKey: ['leads'], apiList });

    // Give React Query a chance to fire the query if it were going to.
    await new Promise(r => setTimeout(r, 50));
    expect(apiList).not.toHaveBeenCalled();
  });

  it('shows initialData seed immediately, then refetches in the background', async () => {
    const seed = [{ id: 99, name: 'cached' }];
    const fresh = [{ id: 1, name: 'fresh' }];
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: fresh });
    const { result } = renderEntityHook({
      queryKey: ['leads'],
      apiList,
      initialData: () => seed,
    });

    // Seed is visible on the first render — no flash of empty.
    expect(result.current.items).toEqual(seed);

    // Background refetch then overwrites with fresh data.
    await waitFor(() => {
      expect(result.current.items).toEqual(fresh);
    });
  });
});

// ── Create mutation ───────────────────────────────────────────────────────
describe('useEntityQuery — create mutation', () => {
  it('optimistically inserts a row before the POST returns', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [] });
    // Long-running POST so we can observe the optimistic state.
    let resolveCreate;
    const apiCreate = vi.fn().mockImplementation(
      () => new Promise(r => { resolveCreate = r; }),
    );
    const { result } = renderEntityHook({
      queryKey: ['leads'], apiList, apiCreate,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Fire create without awaiting — like the consumer code does.
    act(() => {
      result.current.create({ id: 12345, name: 'optimistic row' });
    });

    // Optimistic insert is visible immediately (no need to wait for POST).
    await waitFor(() => {
      expect(result.current.items).toContainEqual({ id: 12345, name: 'optimistic row' });
    });

    // Resolve the POST so the test cleans up.
    resolveCreate({ ok: true, data: { id: 12345, name: 'optimistic row' } });
  });

  it('reconciles a temporary client-side id with the backend id on success', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [] });
    // Backend assigns id=500 even though client sent id=999.
    const apiCreate = vi.fn().mockResolvedValue({
      ok: true,
      data: { id: 500, name: 'new', extraServerField: 'x' },
    });
    const { result } = renderEntityHook({
      queryKey: ['leads'], apiList, apiCreate,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.create({ id: 999, name: 'new' });
    });

    // `await mutateAsync` resolves once mutationFn + onSuccess have run,
    // but the React Query observer that drives `result.current` is one
    // microtask behind — waitFor for the visible reconciliation.
    await waitFor(() => {
      expect(result.current.items).toEqual([{ id: 500, name: 'new' }]);
    });
  });

  it('rolls back the optimistic insert when the POST fails', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [{ id: 1, name: 'A' }] });
    const apiCreate = vi.fn().mockResolvedValue({ ok: false, error: 'server rejected' });
    const { result } = renderEntityHook({
      queryKey: ['leads'], apiList, apiCreate,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      // mutateAsync throws on error — we swallow it to mirror the
      // monolith's `void create(...)` fire-and-forget pattern.
      await result.current.create({ id: 999, name: 'doomed' }).catch(() => {});
    });

    // The original 'A' is still there, the 'doomed' row was rolled back.
    expect(result.current.items).toEqual([{ id: 1, name: 'A' }]);
  });

  it('throws a useful error when apiCreate is not configured', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [] });
    const { result } = renderEntityHook({ queryKey: ['leads'], apiList });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    let caught;
    await act(async () => {
      try { await result.current.create({ id: 1 }); }
      catch (e) { caught = e; }
    });
    expect(caught?.message).toMatch(/create is not supported/i);
  });
});

// ── Update mutation ───────────────────────────────────────────────────────
describe('useEntityQuery — update mutation', () => {
  it('optimistically patches an existing row, then keeps it on success', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [{ id: 1, name: 'A', value: 10 }] });
    const apiUpdate = vi.fn().mockResolvedValue({ ok: true, data: { id: 1, name: 'A', value: 99 } });
    const { result } = renderEntityHook({
      queryKey: ['leads'], apiList, apiUpdate,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.update({ id: 1, name: 'A', value: 99 });
    });

    expect(apiUpdate).toHaveBeenCalledWith(1, { id: 1, name: 'A', value: 99 });
    await waitFor(() => {
      expect(result.current.items).toEqual([{ id: 1, name: 'A', value: 99 }]);
    });
  });

  it('rolls back the patch when the PUT fails', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [{ id: 1, value: 10 }] });
    const apiUpdate = vi.fn().mockResolvedValue({ ok: false, error: 'nope' });
    const { result } = renderEntityHook({
      queryKey: ['leads'], apiList, apiUpdate,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.update({ id: 1, value: 99 }).catch(() => {});
    });

    expect(result.current.items).toEqual([{ id: 1, value: 10 }]);
  });
});

// ── Remove mutation ───────────────────────────────────────────────────────
describe('useEntityQuery — remove mutation', () => {
  it('optimistically deletes a row, keeps it gone on success', async () => {
    const apiList = vi.fn().mockResolvedValue({
      ok: true,
      data: [{ id: 1 }, { id: 2 }, { id: 3 }],
    });
    const apiDelete = vi.fn().mockResolvedValue({ ok: true });
    const { result } = renderEntityHook({
      queryKey: ['leads'], apiList, apiDelete,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.remove(2);
    });

    expect(apiDelete).toHaveBeenCalledWith(2);
    await waitFor(() => {
      expect(result.current.items).toEqual([{ id: 1 }, { id: 3 }]);
    });
  });

  it('rolls back the deletion when the DELETE fails', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [{ id: 1 }, { id: 2 }] });
    const apiDelete = vi.fn().mockResolvedValue({ ok: false, error: 'forbidden' });
    const { result } = renderEntityHook({
      queryKey: ['leads'], apiList, apiDelete,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.remove(1).catch(() => {});
    });

    expect(result.current.items).toEqual([{ id: 1 }, { id: 2 }]);
  });
});

// ── Bulk operations (the IndiaMart / Meta / CSV import flows) ─────────────
describe('useEntityQuery — bulk operations', () => {
  it('handles N parallel creates correctly (replicates IndiaMart bulk import)', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [] });
    let i = 100;
    // Each POST gets its own server-assigned id starting from 100.
    const apiCreate = vi.fn().mockImplementation(async (item) => ({
      ok: true,
      data: { ...item, id: i++ },
    }));
    const { result } = renderEntityHook({
      queryKey: ['leads'], apiList, apiCreate,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Fire 5 creates in parallel — matches `imports.forEach(l => createLead(l))`.
    await act(async () => {
      await Promise.all([
        result.current.create({ id: 9001, name: 'L1' }),
        result.current.create({ id: 9002, name: 'L2' }),
        result.current.create({ id: 9003, name: 'L3' }),
        result.current.create({ id: 9004, name: 'L4' }),
        result.current.create({ id: 9005, name: 'L5' }),
      ]);
    });

    // All 5 rows landed, each got a unique reconciled server id.
    await waitFor(() => {
      expect(result.current.items).toHaveLength(5);
      const ids = result.current.items.map(r => r.id).sort();
      expect(ids).toEqual([100, 101, 102, 103, 104]);
    });
  });

  it('handles N parallel removes correctly (replicates bulk-delete flow)', async () => {
    const apiList = vi.fn().mockResolvedValue({
      ok: true,
      data: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }],
    });
    const apiDelete = vi.fn().mockResolvedValue({ ok: true });
    const { result } = renderEntityHook({
      queryKey: ['leads'], apiList, apiDelete,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Bulk-delete 3 of the 5 rows.
    await act(async () => {
      await Promise.all([
        result.current.remove(2),
        result.current.remove(3),
        result.current.remove(5),
      ]);
    });

    await waitFor(() => {
      expect(result.current.items.map(r => r.id).sort()).toEqual([1, 4]);
    });
  });
});

// ── isMutating flag ───────────────────────────────────────────────────────
describe('useEntityQuery — isMutating flag', () => {
  it('reflects pending mutation state', async () => {
    const apiList = vi.fn().mockResolvedValue({ ok: true, data: [] });
    let resolveCreate;
    const apiCreate = vi.fn().mockImplementation(
      () => new Promise(r => { resolveCreate = r; }),
    );
    const { result } = renderEntityHook({
      queryKey: ['leads'], apiList, apiCreate,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isMutating).toBe(false);

    // Fire-and-forget create; isMutating flips to true immediately.
    act(() => { result.current.create({ id: 1, name: 'x' }); });

    await waitFor(() => expect(result.current.isMutating).toBe(true));

    // Resolve the POST; flag flips back to false.
    await act(async () => {
      resolveCreate({ ok: true, data: { id: 1, name: 'x' } });
    });

    await waitFor(() => expect(result.current.isMutating).toBe(false));
  });
});
