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
import { UserManagement } from "../src/pages/UserManagement.jsx";
import { SpAvatar } from "../src/components/shared/SpAvatar.jsx";
import { getSalesperson } from "../src/utils/sales-team.js";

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

  // ── R5 — SpAvatar component + UserManagement page ────────────────────────
  describe("SpAvatar (R5 extracted)", () => {
    const team = [
      { id: "prashant", name: "Prashant", color: "#1a8cff", avatar: "PB" },
      { id: "mayur",    name: "Mayur",    color: "#00d97e", avatar: "MB" },
    ];

    it("renders the matching salesperson's initials", () => {
      const { container } = render(<SpAvatar salesTeam={team} spId="mayur" />);
      expect(container.textContent).toContain("MB");
    });

    it("falls back to the first teammate when id is unknown", () => {
      // Same behaviour as the legacy inline implementation: unknown ids
      // render as the default salesperson rather than blanking out.
      const { container } = render(<SpAvatar salesTeam={team} spId="ghost" />);
      expect(container.textContent).toContain("PB");
    });

    it("renders null when the team is empty (no possible lookup)", () => {
      const { container } = render(<SpAvatar salesTeam={[]} spId="prashant" />);
      // jsdom wraps the render in a div; an empty render leaves no text.
      expect(container.textContent).toBe("");
    });

    it("respects the size prop", () => {
      const { container } = render(<SpAvatar salesTeam={team} spId="prashant" size={48} />);
      const div = container.querySelector("div");
      expect(div?.style.width).toBe("48px");
      expect(div?.style.height).toBe("48px");
    });
  });

  describe("getSalesperson helper (R5)", () => {
    const team = [
      { id: "a", name: "A" },
      { id: "b", name: "B" },
    ];

    it("returns the matching salesperson", () => {
      expect(getSalesperson(team, "b")).toEqual({ id: "b", name: "B" });
    });

    it("falls back to the first when id is unknown", () => {
      expect(getSalesperson(team, "ghost")).toEqual({ id: "a", name: "A" });
    });

    it("returns null on an empty team", () => {
      expect(getSalesperson([], "a")).toBeNull();
    });

    it("returns null on a missing team", () => {
      expect(getSalesperson(null, "a")).toBeNull();
      expect(getSalesperson(undefined, "a")).toBeNull();
    });
  });

  describe("UserManagement", () => {
    it("renders the access-denied panel for non-admin users", () => {
      const salesAuth = { ...mockAuth, currentUser: { username: "rahul", role: "sales" } };
      const { container } = render(
        <AuthContext.Provider value={salesAuth}>
          <UserManagement />
        </AuthContext.Provider>,
      );
      expect(container.textContent).toContain("Access denied");
      expect(container.textContent).toContain("Admin only");
    });

    it("renders the full admin console heading", () => {
      const { container } = render(withAuth(<UserManagement />));
      expect(container.textContent).toContain("User Management");
      expect(container.textContent).toContain("Manage users, permissions");
    });

    it("renders the page-permissions matrix headers", () => {
      const { container } = render(withAuth(<UserManagement />));
      expect(container.textContent).toContain("PAGE");
      expect(container.textContent).toContain("VIEW");
      expect(container.textContent).toContain("EDIT");
    });

    it("renders without an onTeamChange callback (optional prop)", () => {
      // The legacy version unconditionally reassigned SALES_TEAM. The
      // extracted version uses `onTeamChange?.()`, so omitting the prop
      // should still let the page mount without throwing.
      expect(() => render(withAuth(<UserManagement />))).not.toThrow();
    });
  });
});
