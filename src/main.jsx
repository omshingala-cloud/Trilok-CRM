import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import TrilokCRM from '../trilok-infratech-crm.jsx'

/**
 * React Query client.
 *
 * Defaults are tuned to mirror the existing useSyncedEntity behaviour so the
 * incremental migration is invisible to the user:
 *
 *   • refetchInterval: 15s    — matches the legacy polling cadence
 *   • staleTime:       10s    — keeps repeat renders cheap, still picks up
 *                                changes from other devices within a poll
 *   • refetchOnFocus:  true   — same as the legacy `visibilitychange` hook
 *   • retry:           1      — fire-and-forget GETs shouldn't hammer a
 *                                flaky backend; a single retry covers
 *                                transient cold-start failures
 *   • throwOnError:    false  — error surfaces via `query.error`; we never
 *                                want a transient backend hiccup to crash
 *                                the whole tree (the legacy hook swallowed)
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchInterval: 15_000,
      staleTime: 10_000,
      refetchOnWindowFocus: true,
      retry: 1,
      throwOnError: false,
    },
    mutations: {
      // Mutations are user-driven optimistic writes; failing silently here
      // would hide bugs. Per-mutation onError handlers will log and revert.
      retry: 0,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <TrilokCRM />
    </QueryClientProvider>
  </React.StrictMode>
)
