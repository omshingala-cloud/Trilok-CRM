/**
 * Page render smoke tests for Phase 4 round 4 extracted pages.
 *
 * The point of these tests is NOT to assert on behaviour — it's to verify
 * that each extracted page mounts without a `ReferenceError`. This is the
 * safety net that would have caught the `leadTypeConfig is not defined`
 * production bug from PR #9: the monolith built fine because esbuild can't
 * see unresolved free variables until runtime, but a one-line render test
 * triggers the same evaluation path that crashes in production.
 *
 * If you add a new page to `src/pages/`, add a smoke test here.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { AuthContext } from "../src/contexts/AuthContext.js";
import { ToastProvider } from "../src/contexts/ToastContext.jsx";
import { Payments } from "../src/pages/Payments.jsx";
import { Reports } from "../src/pages/Reports.jsx";
import { ActivityLog } from "../src/pages/ActivityLog.jsx";
import { WebformsPage } from "../src/pages/WebformsPage.jsx";

// ── Global mocks ────────────────────────────────────────────────────────────
// jsdom doesn't ship ResizeObserver, which Recharts needs for the
// ResponsiveContainer in Reports.jsx. We mock the bare minimum (the
// constructor + the three methods Recharts calls) so the render path
// completes without throwing.
class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = globalThis.ResizeObserver || MockResizeObserver;

// localStorage shim — ActivityLog and WebformsPage both hydrate state from
// localStorage on mount. An in-memory backing store is plenty for the smoke
// test (no need to test persistence behaviour here).
const lsStore = {};
const localStorageMock = {
  getItem: vi.fn((key) => lsStore[key] || null),
  setItem: vi.fn((key, value) => { lsStore[key] = value; }),
  removeItem: vi.fn((key) => { delete lsStore[key]; }),
  clear: vi.fn(() => { Object.keys(lsStore).forEach((k) => delete lsStore[k]); }),
};
Object.defineProperty(window, "localStorage", { value: localStorageMock });

// Minimal auth context value. canExport returns a function; the actual
// monolith implementation reads role/permissions, but for the smoke test
// we just need a callable that returns a boolean.
const mockAuth = {
  currentUser: { username: "admin", displayName: "Admin", role: "admin" },
  login: vi.fn(),
  logout: vi.fn(),
  canView: () => true,
  canEdit: () => true,
  canExport: () => true,
  changePassword: vi.fn(),
  auditLog: vi.fn(),
};

const withAuth = (children) => (
  <AuthContext.Provider value={mockAuth}>{children}</AuthContext.Provider>
);

beforeEach(() => {
  localStorageMock.clear();
  vi.clearAllMocks();
});

describe("Page render smoke tests (Phase 4 R4)", () => {
  describe("Payments", () => {
    it("renders empty state without crashing", () => {
      expect(() => render(<Payments payments={[]} />)).not.toThrow();
    });

    it("renders with a single payment row", () => {
      const payments = [
        { id: "INV-001", company: "Acme", amount: 100000, type: "Advance", status: "Received", date: "2024-05-01", dueDate: "2024-05-15" },
      ];
      const { container } = render(<Payments payments={payments} />);
      expect(container.textContent).toContain("Acme");
      expect(container.textContent).toContain("INV-001");
    });

    it("renders heading", () => {
      const { container } = render(<Payments payments={[]} />);
      expect(container.textContent).toContain("Payment & Invoice Tracker");
    });
  });

  describe("Reports", () => {
    it("renders empty state without crashing", () => {
      expect(() => render(<Reports leads={[]} payments={[]} />)).not.toThrow();
    });

    it("renders with sample leads", () => {
      const leads = [
        { id: "L1", company: "Acme", type: "hot",  value: 1_000_000, stage: "Inquiry",  products: [] },
        { id: "L2", company: "Beta", type: "warm", value:   500_000, stage: "Follow Up", products: [] },
      ];
      const { container } = render(<Reports leads={leads} payments={[]} />);
      expect(container.textContent).toContain("Reports & Analytics");
      expect(container.textContent).toContain("Acme");
    });

    it("renders the headline KPI tiles", () => {
      const { container } = render(<Reports leads={[]} payments={[]} />);
      expect(container.textContent).toContain("Monthly Revenue");
      expect(container.textContent).toContain("Key Metrics");
    });
  });

  describe("ActivityLog", () => {
    it("renders empty state without crashing (auth-wrapped)", () => {
      expect(() => render(withAuth(<ActivityLog salesTeam={[]} />))).not.toThrow();
    });

    it("shows the empty-state copy when no entries exist", () => {
      const { container } = render(withAuth(<ActivityLog salesTeam={[]} />));
      expect(container.textContent).toContain("No activity logged yet");
    });

    it("renders heading and entry count", () => {
      const { container } = render(withAuth(<ActivityLog salesTeam={[]} />));
      expect(container.textContent).toContain("Activity Log");
      expect(container.textContent).toContain("0 entries");
    });

    it("renders a row when a log entry is supplied via localStorage", () => {
      const fakeLog = [{
        id: "log-1", timestamp: new Date().toISOString(), user: "admin",
        username: "admin", action: "create", entity: "lead", entityId: "L1",
        details: { note: "seeded" },
      }];
      lsStore["trilok_audit_log"] = JSON.stringify(fakeLog);
      const { container } = render(withAuth(<ActivityLog salesTeam={[]} />));
      expect(container.textContent).toContain("create");
      expect(container.textContent).toContain("lead");
    });
  });

  describe("WebformsPage", () => {
    it("renders empty state without crashing", () => {
      // ToastProvider wrap is technically optional (page uses `toast?.showToast(...)`),
      // but wrapping mirrors the production tree shape.
      expect(() => render(
        <ToastProvider>
          <WebformsPage salesTeam={[{ id: "prashant", name: "Prashant" }]} />
        </ToastProvider>,
      )).not.toThrow();
    });

    it("renders heading and empty-state copy", () => {
      const { container } = render(
        <ToastProvider>
          <WebformsPage salesTeam={[]} />
        </ToastProvider>,
      );
      expect(container.textContent).toContain("Web Forms");
      expect(container.textContent).toContain("No webforms yet");
    });

    it("renders without a ToastProvider (page uses optional chaining)", () => {
      expect(() => render(<WebformsPage salesTeam={[]} />)).not.toThrow();
    });
  });
});
