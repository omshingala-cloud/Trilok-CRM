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
import { WorkflowsPage } from "../src/pages/WorkflowsPage.jsx";
import { CalendarPage } from "../src/pages/CalendarPage.jsx";
import {
  EVENT_TYPES, isSameDay, getDaysInMonth, getWeekDays, expandRecurring,
} from "../src/utils/calendar.js";
import { EmailSettingsTab } from "../src/pages/EmailSettingsTab.jsx";
import { LoginHistoryTab } from "../src/pages/LoginHistoryTab.jsx";
import { RecurringInvoicesTab } from "../src/pages/RecurringInvoicesTab.jsx";
import { ModuleNumberingSettings } from "../src/pages/ModuleNumberingSettings.jsx";
import { DuplicateMergeModal } from "../src/components/shared/DuplicateMergeModal.jsx";
import { resolveTemplate, simulateSendEmail } from "../src/utils/email-engine.js";
import { SettingsPage } from "../src/pages/SettingsPage.jsx";
// R9 — AI sub-tabs + SourceBadge + indiamart helpers + assignSalesperson.
import { SourceBadge } from "../src/components/shared/SourceBadge.jsx";
import { assignSalesperson } from "../src/utils/sales-team.js";
import {
  classifyLeadType, guessProduct, mapIndiaMartToCRM,
  simulateIndiaMartFetch, MOCK_IM_LEADS,
} from "../src/utils/indiamart.js";
import { AIAgents } from "../src/pages/AIAgents.jsx";
import { ElevenLabsPage } from "../src/pages/ElevenLabsPage.jsx";
import { IndiaMart } from "../src/pages/IndiaMart.jsx";
import { MetaLeadsPage } from "../src/pages/MetaLeadsPage.jsx";
import { IndiaMartPanel } from "../src/components/shared/IndiaMartPanel.jsx";
// R10 — SalesTeamPage, LoginPage, ContactsPage.
import { SalesTeamPage } from "../src/pages/SalesTeamPage.jsx";
import { LoginPage } from "../src/pages/LoginPage.jsx";
import { ContactsPage } from "../src/pages/ContactsPage.jsx";
// R11 — Opportunities, Organizations.
import { Opportunities } from "../src/pages/Opportunities.jsx";
import { Organizations } from "../src/pages/Organizations.jsx";
// R12 — ProductCatalog, ReportBuilderPage.
import { ProductCatalog } from "../src/pages/ProductCatalog.jsx";
import { ReportBuilderPage } from "../src/pages/ReportBuilderPage.jsx";
// R13 — SalesOrdersPage, Orders.
import { SalesOrdersPage } from "../src/pages/SalesOrdersPage.jsx";
import { Orders } from "../src/pages/Orders.jsx";
// R14 — Quotations.
import { Quotations } from "../src/pages/Quotations.jsx";
// R15 — Leads (the last major content page).
import { Leads } from "../src/pages/Leads.jsx";
// R16 — workflow engine + audit helpers.
import { executeWorkflows } from "../src/utils/workflow-engine.js";
import { addAuditEntry } from "../src/utils/audit.js";
// R17 — auth bootstrap (the monolith is gone; the file's gone too).
import { initAuth } from "../src/utils/init-auth.js";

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

  // ── R6 — Calendar helpers + WorkflowsPage + CalendarPage ─────────────────
  describe("Calendar helpers (R6)", () => {
    it("isSameDay: returns true for the same calendar date", () => {
      expect(isSameDay(new Date(2026, 5, 1, 8, 0), new Date(2026, 5, 1, 22, 30))).toBe(true);
    });

    it("isSameDay: returns false across day boundary", () => {
      expect(isSameDay(new Date(2026, 5, 1), new Date(2026, 5, 2))).toBe(false);
    });

    it("getDaysInMonth: returns 42 days starting on a Monday", () => {
      const days = getDaysInMonth(2026, 0); // January 2026
      expect(days).toHaveLength(42);
      // First cell must be a Monday (getDay() === 1) OR be the 1st of the
      // month if the 1st itself falls on a Monday.
      expect(days[0].getDay()).toBe(1);
    });

    it("getWeekDays: returns 7 consecutive days starting on Monday", () => {
      const days = getWeekDays(new Date(2026, 5, 4)); // a Thursday
      expect(days).toHaveLength(7);
      expect(days[0].getDay()).toBe(1); // Monday
      expect(days[6].getDay()).toBe(0); // Sunday
      // Days are consecutive
      for (let i = 1; i < days.length; i++) {
        expect(days[i].getTime() - days[i - 1].getTime()).toBe(24 * 60 * 60 * 1000);
      }
    });

    it("expandRecurring: non-recurring events pass through", () => {
      const ev = { id: "e1", start: "2026-05-29T10:00:00.000Z", end: "2026-05-29T11:00:00.000Z" };
      const result = expandRecurring([ev], new Date(2026, 4, 1), new Date(2026, 5, 30));
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("e1");
      expect(result[0].isRecurrenceInstance).toBeUndefined();
    });

    it("expandRecurring: daily recurrence produces instances inside the range", () => {
      const ev = {
        id: "rec-1",
        start: new Date(2026, 5, 1, 10, 0).toISOString(),
        end:   new Date(2026, 5, 1, 11, 0).toISOString(),
        recurrence: { freq: "daily", interval: 1, endDate: new Date(2026, 5, 5).toISOString() },
      };
      const result = expandRecurring([ev], new Date(2026, 5, 1), new Date(2026, 5, 10));
      // Should be 5 instances (June 1, 2, 3, 4, 5)
      expect(result.length).toBeGreaterThanOrEqual(4);
      expect(result.every(r => r.isRecurrenceInstance)).toBe(true);
      expect(result.every(r => r.originalId === "rec-1")).toBe(true);
    });

    it("EVENT_TYPES: contains the six expected event types", () => {
      expect(Object.keys(EVENT_TYPES).sort()).toEqual(
        ["call", "custom", "delivery", "followup", "meeting", "sitevisit"],
      );
    });
  });

  describe("WorkflowsPage", () => {
    it("renders without crashing (auth + toast wrappers)", () => {
      expect(() => render(
        <ToastProvider>
          {withAuth(<WorkflowsPage />)}
        </ToastProvider>,
      )).not.toThrow();
    });

    it("renders the heading and headline KPIs", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<WorkflowsPage />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("Workflows");
      expect(container.textContent).toContain("Total Workflows");
      expect(container.textContent).toContain("Active");
    });

    it("seeds with DEFAULT_WORKFLOWS when localStorage is empty", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<WorkflowsPage />)}</ToastProvider>,
      );
      // DEFAULT_WORKFLOWS contains a row called "Welcome Email on New Lead"
      expect(container.textContent).toContain("Welcome Email on New Lead");
    });
  });

  describe("CalendarPage", () => {
    it("renders empty calendar without crashing", () => {
      expect(() => render(
        <ToastProvider>
          {withAuth(
            <CalendarPage
              calendarEvents={[]}
              setCalendarEvents={() => {}}
              leads={[]}
              salesTeam={[]}
            />,
          )}
        </ToastProvider>,
      )).not.toThrow();
    });

    it("renders the toolbar heading and view toggles", () => {
      const { container } = render(
        <ToastProvider>
          {withAuth(
            <CalendarPage
              calendarEvents={[]}
              setCalendarEvents={() => {}}
              leads={[]}
              salesTeam={[]}
            />,
          )}
        </ToastProvider>,
      );
      expect(container.textContent).toContain("Calendar");
      // View toggles
      ["Month", "Week", "Day", "Agenda"].forEach(label => {
        expect(container.textContent).toMatch(new RegExp(label, "i"));
      });
    });

    it("renders an event title in month view", () => {
      const today = new Date();
      const events = [{
        id: 1,
        title: "Standup Test Event",
        type: "meeting",
        start: today.toISOString(),
        end: new Date(today.getTime() + 3600000).toISOString(),
        assignedTo: "prashant",
      }];
      const { container } = render(
        <ToastProvider>
          {withAuth(
            <CalendarPage
              calendarEvents={events}
              setCalendarEvents={() => {}}
              leads={[]}
              salesTeam={[{ id: "prashant", name: "Prashant", color: "#1a8cff", avatar: "PB" }]}
            />,
          )}
        </ToastProvider>,
      );
      expect(container.textContent).toContain("Standup Test Event");
    });

    it("renders without an onTriggerWorkflow callback (optional prop)", () => {
      expect(() => render(
        <ToastProvider>
          {withAuth(
            <CalendarPage
              calendarEvents={[]}
              setCalendarEvents={() => {}}
              leads={[]}
              salesTeam={[]}
            />,
          )}
        </ToastProvider>,
      )).not.toThrow();
    });
  });

  // ── R7 — Settings sub-tabs + DuplicateMergeModal + email-engine ──────────
  describe("email-engine (R7)", () => {
    it("resolveTemplate: expands single tag in subject and body", () => {
      const out = resolveTemplate(
        { subject: "Hi {{contact}}", body: "<p>Hello, {{contact}}</p>" },
        { contact: "Rajesh" },
      );
      expect(out.subject).toBe("Hi Rajesh");
      expect(out.body).toBe("<p>Hello, Rajesh</p>");
    });

    it("resolveTemplate: leaves unmatched tags in place", () => {
      const out = resolveTemplate(
        { subject: "{{company}} - {{missing}}", body: "" },
        { company: "Trilok" },
      );
      expect(out.subject).toBe("Trilok - {{missing}}");
    });

    it("resolveTemplate: handles falsy template fields", () => {
      const out = resolveTemplate({ subject: null, body: undefined }, {});
      expect(out.subject).toBe("");
      expect(out.body).toBe("");
    });

    it("simulateSendEmail: writes an entry to the email log", () => {
      simulateSendEmail("recipient@example.com", "Subject", "Body", { triggeredBy: "test", templateId: "welcome" });
      // The log is stored as a JSON string under the audit log key.
      const stored = lsStore["trilok_email_log"];
      expect(stored).toBeDefined();
      const parsed = JSON.parse(stored);
      expect(parsed[0].to).toBe("recipient@example.com");
      expect(parsed[0].subject).toBe("Subject");
      expect(parsed[0].status).toBe("sent_simulated");
      expect(parsed[0].triggeredBy).toBe("test");
    });
  });

  describe("EmailSettingsTab", () => {
    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(<EmailSettingsTab />)}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders SMTP heading and the seed templates", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<EmailSettingsTab />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("SMTP Configuration");
      expect(container.textContent).toContain("Email Templates");
      // DEFAULT_EMAIL_TEMPLATES contains "Welcome Email"
      expect(container.textContent).toContain("Welcome Email");
    });
  });

  describe("LoginHistoryTab", () => {
    it("renders without crashing", () => {
      expect(() => render(withAuth(<LoginHistoryTab />))).not.toThrow();
    });

    it("renders empty-state copy when no history is stored", () => {
      const { container } = render(withAuth(<LoginHistoryTab />));
      expect(container.textContent).toContain("Login History");
      expect(container.textContent).toContain("No login history yet");
    });

    it("renders headline tiles", () => {
      const { container } = render(withAuth(<LoginHistoryTab />));
      expect(container.textContent).toContain("Total Logins");
      expect(container.textContent).toContain("Unique Users");
      expect(container.textContent).toContain("Last Login");
    });
  });

  describe("RecurringInvoicesTab", () => {
    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(<RecurringInvoicesTab />)}</ToastProvider>,
      )).not.toThrow();
    });

    it("shows the heading and empty-state copy", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<RecurringInvoicesTab />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("Recurring Invoices");
      expect(container.textContent).toContain("No recurring invoices configured");
    });
  });

  describe("ModuleNumberingSettings", () => {
    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(<ModuleNumberingSettings />)}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders all six module rows", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<ModuleNumberingSettings />)}</ToastProvider>,
      );
      ["Leads", "Opportunities", "Quotations", "Sales Orders", "Invoices", "Purchase Orders"]
        .forEach(label => expect(container.textContent).toContain(label));
    });
  });

  describe("DuplicateMergeModal", () => {
    it("renders empty-state when no duplicates exist", () => {
      const { container } = render(
        <ToastProvider>
          <DuplicateMergeModal
            leads={[{ id: "1", company: "Acme" }, { id: "2", company: "Beta" }]}
            updateLead={() => {}}
            removeLead={() => {}}
            onClose={() => {}}
          />
        </ToastProvider>,
      );
      expect(container.textContent).toContain("Find & Merge Duplicates");
      expect(container.textContent).toContain("No duplicate records found");
    });

    it("groups duplicate leads by company (case-insensitive)", () => {
      const leads = [
        { id: "1", company: "Acme",  contact: "Alice", stage: "Inquiry", value: 100000 },
        { id: "2", company: "acme",  contact: "Bob",   stage: "Follow Up", value: 150000 },
        { id: "3", company: "Other", contact: "Carol", stage: "Inquiry", value: 50000 },
      ];
      const { container } = render(
        <ToastProvider>
          <DuplicateMergeModal
            leads={leads}
            updateLead={() => {}}
            removeLead={() => {}}
            onClose={() => {}}
          />
        </ToastProvider>,
      );
      // "Acme" + "acme" form a group of 2 (case-insensitive); "Other" is unique.
      expect(container.textContent).toContain("acme");
      expect(container.textContent).toContain("(2 records)");
      expect(container.textContent).not.toContain("Other"); // single-instance leads don't appear as duplicate groups
    });
  });

  // ── R8 — SettingsPage container ─────────────────────────────────────────
  describe("SettingsPage (R8)", () => {
    it("renders access-denied for non-admin users", () => {
      const salesAuth = { ...mockAuth, currentUser: { username: "rahul", role: "sales" } };
      const { container } = render(
        <AuthContext.Provider value={salesAuth}>
          <ToastProvider>
            <SettingsPage onTeamChange={() => {}} renderAITab={() => null} />
          </ToastProvider>
        </AuthContext.Provider>,
      );
      expect(container.textContent).toContain("Access denied");
    });

    it("renders heading and all 12 top-level tab labels for admin", () => {
      const { container } = render(
        <ToastProvider>
          {withAuth(<SettingsPage onTeamChange={() => {}} renderAITab={() => null} />)}
        </ToastProvider>,
      );
      expect(container.textContent).toContain("Settings");
      ["Company Profile", "Appearance", "Lead Pipeline", "Notifications",
        "User Management", "Terms & Conditions", "Email",
        "Roles & Hierarchy", "Auto-Numbering", "Login History",
        "Recurring Invoices", "AI",
      ].forEach(label => expect(container.textContent).toContain(label));
    });

    it("renders the Company tab content by default", () => {
      const { container } = render(
        <ToastProvider>
          {withAuth(<SettingsPage onTeamChange={() => {}} renderAITab={() => null} />)}
        </ToastProvider>,
      );
      expect(container.textContent).toContain("Company Information");
      // The default Company Name input gets seeded from DEFAULT_COMPANY_PROFILE.
      expect(container.textContent).toContain("Company Logo");
    });

    it("does not invoke renderAITab on initial render (AI tab not active)", () => {
      const renderAITab = vi.fn(() => null);
      render(
        <ToastProvider>
          {withAuth(<SettingsPage onTeamChange={() => {}} renderAITab={renderAITab} />)}
        </ToastProvider>,
      );
      // Default tab is "company", so the AI render prop should not fire.
      expect(renderAITab).not.toHaveBeenCalled();
    });

    it("renders without optional callbacks", () => {
      expect(() => render(
        <ToastProvider>{withAuth(<SettingsPage />)}</ToastProvider>,
      )).not.toThrow();
    });
  });

  // ── R9 — AI sub-tabs + SourceBadge + indiamart helpers ───────────────────
  describe("SourceBadge (R9)", () => {
    it("renders the known-source label and icon", () => {
      const { container } = render(<SourceBadge source="indiamart" />);
      expect(container.textContent).toContain("IndiaMart");
      expect(container.textContent).toContain("🏪");
    });

    it("falls back to 'Other' for an unknown source id", () => {
      const { container } = render(<SourceBadge source="this-source-does-not-exist" />);
      expect(container.textContent).toContain("Other");
    });

    it("renders all 7 known sources without throwing", () => {
      const ids = ["indiamart", "meta", "justdial", "direct", "reference", "website", "other"];
      ids.forEach(id => expect(() => render(<SourceBadge source={id} />)).not.toThrow());
    });
  });

  describe("indiamart helpers (R9)", () => {
    it("classifyLeadType: hot keywords → 'hot'", () => {
      expect(classifyLeadType("URGENT requirement", "")).toBe("hot");
      expect(classifyLeadType("", "Need to confirm order today")).toBe("hot");
    });

    it("classifyLeadType: cold keywords → 'cold'", () => {
      expect(classifyLeadType("", "Just checking prices")).toBe("cold");
      expect(classifyLeadType("Brochure request", "")).toBe("cold");
    });

    it("classifyLeadType: defaults to 'warm'", () => {
      expect(classifyLeadType("Quotation request", "Looking for FT flume")).toBe("warm");
    });

    it("guessProduct: maps drain-related text", () => {
      expect(guessProduct("", "U shape drain 600x600")).toBe("U Shape Drain (Heavy)");
      expect(guessProduct("FT flume", "")).toBe("FT Flume");
      expect(guessProduct("", "earth retaining wall")).toBe("Earth Retaining Wall");
    });

    it("guessProduct: returns 'Custom Precast Product' when nothing matches", () => {
      expect(guessProduct("hello", "world")).toBe("Custom Precast Product");
    });

    it("simulateIndiaMartFetch: returns 3 records with expected shape", () => {
      const records = simulateIndiaMartFetch();
      expect(records).toHaveLength(3);
      records.forEach(r => {
        expect(r).toHaveProperty("UNIQUE_QUERY_ID");
        expect(r).toHaveProperty("SENDER_NAME");
        expect(r).toHaveProperty("SENDER_MOBILE");
        expect(r).toHaveProperty("QUERY_MESSAGE");
      });
    });

    it("mapIndiaMartToCRM: maps an IndiaMart record to a CRM lead", () => {
      // Custom fixture so the productMap substring matches exactly — using
      // MOCK_IM_LEADS[0] would only catch "u shape drain" (which the map
      // doesn't have as a key), so it'd legitimately fall through to the
      // "Custom Precast Product" default.
      const im = {
        UNIQUE_QUERY_ID: "TEST-0001",
        QUERY_PRODUCT_NAME: "U Shape Drain Heavy",
        QUERY_MESSAGE: "We need 500 nos urgently.",
        SENDER_NAME: "Test Contact",
        SENDER_COMPANY: "Test Co",
        SENDER_MOBILE: "9876543210",
        SENDER_EMAIL: "t@example.com",
        SENDER_CITY: "Surat",
        SENDER_STATE: "Gujarat",
        QUERY_TIME: "2026-05-29 10:00:00",
      };
      const lead = mapIndiaMartToCRM(im);
      expect(lead.company).toBe("Test Co");
      expect(lead.contact).toBe("Test Contact");
      expect(lead.source).toBe("IndiaMart");
      expect(lead.indiamartId).toBe("TEST-0001");
      expect(lead.product).toBe("U Shape Drain (Heavy)");
      expect(lead.qty).toBe(500); // regex pulled from "500 nos"
    });

    it("mapIndiaMartToCRM: falls back to 'Custom Precast Product' when no map match", () => {
      const im = {
        UNIQUE_QUERY_ID: "TEST-0002",
        QUERY_PRODUCT_NAME: "Something Odd",
        QUERY_MESSAGE: "Unrelated text.",
        SENDER_NAME: "X", SENDER_COMPANY: "Y", SENDER_MOBILE: "1", SENDER_EMAIL: "z@x.com",
        SENDER_CITY: "City", SENDER_STATE: "State", QUERY_TIME: "2026-05-29",
      };
      const lead = mapIndiaMartToCRM(im);
      expect(lead.product).toBe("Custom Precast Product");
      expect(lead.qty).toBe(50); // default when regex doesn't match
    });
  });

  describe("assignSalesperson (R9 extension)", () => {
    const team = [
      { id: "north", name: "North Sales", regions: ["delhi"],    states: ["delhi"] },
      { id: "west",  name: "West Sales",  regions: ["mumbai"],   states: ["maharashtra"] },
      { id: "south", name: "South Sales", regions: ["chennai"],  states: ["tamil nadu"] },
    ];

    it("matches by region", () => {
      expect(assignSalesperson(team, "delhi")).toBe("north");
      expect(assignSalesperson(team, "mumbai office")).toBe("west");
    });

    it("matches by state when no region matches", () => {
      expect(assignSalesperson(team, "some district", "tamil nadu")).toBe("south");
    });

    it("falls back to 'prashant' on no match", () => {
      expect(assignSalesperson(team, "alaska")).toBe("prashant");
    });

    it("returns 'prashant' on missing/empty team", () => {
      expect(assignSalesperson([], "delhi")).toBe("prashant");
      expect(assignSalesperson(null, "delhi")).toBe("prashant");
    });
  });

  describe("ElevenLabsPage", () => {
    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(<ElevenLabsPage leads={[]} payments={[]} salesTeam={[]} />)}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders the AI VOICE heading + config tab fields by default", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<ElevenLabsPage leads={[]} payments={[]} salesTeam={[]} />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("ElevenLabs AI Calling");
      expect(container.textContent).toContain("ElevenLabs API Setup");
    });
  });

  describe("MetaLeadsPage", () => {
    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(<MetaLeadsPage leads={[]} createLead={vi.fn()} salesTeam={[]} />)}</ToastProvider>,
      )).not.toThrow();
    });

    it("shows the Meta heading + API setup tab", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<MetaLeadsPage leads={[]} createLead={vi.fn()} salesTeam={[]} />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("Meta Leads");
      expect(container.textContent).toContain("Meta Graph API");
    });
  });

  describe("IndiaMartPanel (R9)", () => {
    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(
          <IndiaMartPanel onImport={vi.fn()} importedIds={new Set()} />,
        )}</ToastProvider>,
      )).not.toThrow();
    });

    it("shows the IndiaMart Lead Sync header", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <IndiaMartPanel onImport={vi.fn()} importedIds={new Set()} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("IndiaMart Lead Sync");
      expect(container.textContent).toContain("OFFICIAL API");
    });
  });

  describe("AIAgents", () => {
    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(
          <AIAgents createLead={vi.fn()} importedIndiamartIds={new Set()} setImportedIndiamartIds={vi.fn()} />,
        )}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders the IndiaMartPanel and a few of the other-agent rows", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <AIAgents createLead={vi.fn()} importedIndiamartIds={new Set()} setImportedIndiamartIds={vi.fn()} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("AI Agents & API Integrations");
      expect(container.textContent).toContain("IndiaMart Lead Sync"); // nested panel
      expect(container.textContent).toContain("Follow-up Reminder Agent");
    });
  });

  describe("IndiaMart page", () => {
    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(
          <IndiaMart leads={[]} createLead={vi.fn()} />,
        )}</ToastProvider>,
      )).not.toThrow();
    });

    it("shows the IndiaMart Integration heading + setup tab", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <IndiaMart leads={[]} createLead={vi.fn()} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("IndiaMart Integration");
      expect(container.textContent).toContain("Pull API");
    });
  });

  // ── R10 — SalesTeamPage, LoginPage, ContactsPage ─────────────────────────
  describe("SalesTeamPage (R10)", () => {
    const team = [
      { id: "prashant", name: "Prashant",  color: "#1a8cff", avatar: "PB", phone: "+91 1", email: "p@x.com", regions: ["surat"], states: ["gujarat"] },
      { id: "rahul",    name: "Rahul",     color: "#9b5de5", avatar: "RB", phone: "+91 2", email: "r@x.com", regions: ["mumbai"], states: ["maharashtra"] },
    ];

    it("renders empty-team copy when salesTeam is missing", () => {
      const { container } = render(<SalesTeamPage leads={[]} salesTeam={[]} />);
      expect(container.textContent).toContain("Sales Team & Territory");
      expect(container.textContent).toContain("No salespeople configured yet");
    });

    it("renders the heading and roster cards", () => {
      const { container } = render(<SalesTeamPage leads={[]} salesTeam={team} />);
      expect(container.textContent).toContain("Sales Team & Territory");
      expect(container.textContent).toContain("Prashant");
      expect(container.textContent).toContain("Rahul");
    });

    it("renders the auto-assignment rules table", () => {
      const { container } = render(<SalesTeamPage leads={[]} salesTeam={team} />);
      expect(container.textContent).toContain("Auto-Assignment Rules");
    });

    it("renders a lead row for the selected salesperson", () => {
      const leads = [
        { id: "L1", company: "Acme",  contact: "Alice", value: 100000, type: "hot",  stage: "Inquiry",  assignedTo: "prashant", products: [{ product: "FT Flume", qty: 1 }], location: "Surat", source: "direct" },
        { id: "L2", company: "Other", contact: "Bob",   value:  50000, type: "warm", stage: "Inquiry",  assignedTo: "rahul",    products: [{ product: "U Shape Drain (Heavy)", qty: 1 }], location: "Pune",  source: "indiamart" },
      ];
      const { container } = render(<SalesTeamPage leads={leads} salesTeam={team} />);
      // Default selected is the first salesperson (prashant), so we should
      // see Acme but not Other (which belongs to rahul).
      expect(container.textContent).toContain("Acme");
    });
  });

  describe("LoginPage (R10)", () => {
    it("renders without crashing", () => {
      expect(() => render(<LoginPage onLogin={vi.fn()} />)).not.toThrow();
    });

    it("shows the brand heading and the Sign In button", () => {
      const { container } = render(<LoginPage onLogin={vi.fn()} />);
      expect(container.textContent).toContain("TRILOK INFRATECH");
      expect(container.textContent).toContain("Sign in to CRM");
      expect(container.textContent).toContain("Sign In");
    });

    // PR #27 removed the Demo Accounts row from the production login screen
    // (was a username-enumeration hint). No replacement assertion is needed.
  });

  describe("ContactsPage (R10)", () => {
    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(<ContactsPage />)}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders the heading and the 4 KPI tiles", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<ContactsPage />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("Contacts");
      ["Total Contacts", "With Organization", "Do Not Call", "Email Opt-Out"]
        .forEach(label => expect(container.textContent).toContain(label));
    });

    it("shows the empty-state copy when no contacts are stored", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<ContactsPage />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("No contacts yet");
    });

    it("renders a row when a contact is seeded via localStorage", () => {
      lsStore["trilok_contacts"] = JSON.stringify([
        { id: "ct_1", name: "Jane Doe", phone: "+91 99999", email: "jane@x.com", designation: "Manager", department: "Procurement", preferredContact: "phone", createdDate: "2026-05-01" },
      ]);
      const { container } = render(
        <ToastProvider>{withAuth(<ContactsPage />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("Jane Doe");
      expect(container.textContent).toContain("Manager");
    });
  });

  // ── R11 — Opportunities + Organizations ───────────────────────────────────
  describe("Opportunities (R11)", () => {
    const team = [
      { id: "prashant", name: "Prashant", color: "#1a8cff", avatar: "PB" },
      { id: "rahul",    name: "Rahul",    color: "#9b5de5", avatar: "RB" },
    ];

    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(<Opportunities leads={[]} salesTeam={team} />)}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders the heading and the 4 KPI tiles", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<Opportunities leads={[]} salesTeam={team} />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("Opportunities");
      ["TOTAL PIPELINE", "WEIGHTED REVENUE", "WIN RATE", "AVG DEAL SIZE"]
        .forEach(label => expect(container.textContent).toContain(label));
    });

    it("shows empty-state copy when no opportunities are stored", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<Opportunities leads={[]} salesTeam={team} />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("No opportunities yet");
    });

    it("renders an opportunity row from the opportunities prop", () => {
      // Opportunities are now backend-backed and passed in as a prop (was
      // localStorage). Seed via the prop the page actually reads.
      const opportunities = [{
        id: "opp_1", name: "NHAI Box Culvert", company: "NHAI", contact: "Mr. Verma",
        amount: 5000000, stage: "Qualification", probability: 10, weightedAmount: 500000,
        assignedTo: "prashant", expectedClose: "2026-06-30", source: "direct",
        createdDate: "2026-05-01", updatedDate: "2026-05-01",
      }];
      const { container } = render(
        <ToastProvider>{withAuth(<Opportunities leads={[]} salesTeam={team} opportunities={opportunities} />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("NHAI Box Culvert");
      expect(container.textContent).toContain("Qualification");
    });
  });

  describe("Organizations (R11)", () => {
    const team = [
      { id: "prashant", name: "Prashant", color: "#1a8cff", avatar: "PB", regions: ["surat"], states: ["gujarat"] },
    ];

    it("renders without crashing", () => {
      expect(() => render(
        <Organizations leads={[]} quotations={[]} payments={[]} salesTeam={team} />,
      )).not.toThrow();
    });

    it("renders empty-state copy when there are no confirmed-stage leads", () => {
      const { container } = render(
        <Organizations leads={[]} quotations={[]} payments={[]} salesTeam={team} />,
      );
      expect(container.textContent).toContain("Organizations");
      expect(container.textContent).toContain("No organizations found");
    });

    it("groups leads into an organization row by company name", () => {
      const leads = [
        { id: "L1", company: "Acme", contact: "Alice", phone: "+91 11", email: "a@x", customerType: "Government / Municipality", location: "Surat", assignedTo: "prashant", value: 100000, stage: "Order Confirmed", products: [{ product: "FT Flume", qty: 1 }] },
        { id: "L2", company: "Acme", contact: "Alice", phone: "+91 11", email: "a@x", customerType: "Government / Municipality", location: "Surat", assignedTo: "prashant", value: 200000, stage: "Payment Collected", products: [{ product: "FT Flume", qty: 2 }] },
      ];
      const { container } = render(
        <Organizations leads={leads} quotations={[]} payments={[]} salesTeam={team} />,
      );
      expect(container.textContent).toContain("Acme");
      // Two leads on Acme rolled into one org row
      expect(container.textContent).toContain("2 orders");
    });
  });

  // ── R12 — ProductCatalog + ReportBuilderPage ─────────────────────────────
  describe("ProductCatalog (R12)", () => {
    const productList = [
      { id: "PRO1", name: "FT Drain 600x600",          category: "FT Flume",   unit: "RMTR" },
      { id: "PRO2", name: "Box Culvert 1200x1200",     category: "Box Culvert", unit: "NOS" },
    ];

    it("renders without crashing", () => {
      expect(() => render(
        <ProductCatalog quotations={[]} leads={[]} productList={productList} salesTeam={[]} onProductListChange={vi.fn()} />,
      )).not.toThrow();
    });

    it("renders the heading and product count", () => {
      const { container } = render(
        <ProductCatalog quotations={[]} leads={[]} productList={productList} salesTeam={[]} onProductListChange={vi.fn()} />,
      );
      expect(container.textContent).toContain("Product Catalog");
      expect(container.textContent).toContain("2 products");
    });

    it("renders each product row", () => {
      const { container } = render(
        <ProductCatalog quotations={[]} leads={[]} productList={productList} salesTeam={[]} onProductListChange={vi.fn()} />,
      );
      expect(container.textContent).toContain("FT Drain 600x600");
      expect(container.textContent).toContain("Box Culvert 1200x1200");
    });

    it("renders empty-state copy when productList is empty", () => {
      const { container } = render(
        <ProductCatalog quotations={[]} leads={[]} productList={[]} salesTeam={[]} onProductListChange={vi.fn()} />,
      );
      expect(container.textContent).toContain("No products found");
    });
  });

  describe("ReportBuilderPage (R12)", () => {
    it("renders without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(<ReportBuilderPage leads={[]} payments={[]} />)}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders the heading and empty-state copy", () => {
      const { container } = render(
        <ToastProvider>{withAuth(<ReportBuilderPage leads={[]} payments={[]} />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("Report Builder");
      expect(container.textContent).toContain("No custom reports yet");
    });

    it("renders a seeded report card from localStorage", () => {
      lsStore["trilok_custom_reports"] = JSON.stringify([
        { id: "rpt_1", name: "Leads by Stage", source: "leads", groupBy: "stage", metric: "count", chartType: "bar", createdAt: "2026-05-01" },
      ]);
      const { container } = render(
        <ToastProvider>{withAuth(<ReportBuilderPage leads={[]} payments={[]} />)}</ToastProvider>,
      );
      expect(container.textContent).toContain("Leads by Stage");
      expect(container.textContent).toContain("Source: Leads");
    });
  });

  describe("SalesOrdersPage (R13)", () => {
    const salesTeam = [
      { id: "prashant", name: "Prashant Sharma" },
      { id: "ramesh",   name: "Ramesh Kumar" },
    ];
    const productList = [
      { id: "PRO1", name: "U Shape Drain 600", category: "Drain",       unit: "RMTR" },
      { id: "PRO2", name: "Box Culvert 1200",  category: "Box Culvert", unit: "NOS" },
    ];

    it("renders empty-state without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(
          <SalesOrdersPage leads={[]} quotations={[]} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders the heading + empty-state copy", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <SalesOrdersPage leads={[]} quotations={[]} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("Sales Orders");
      expect(container.textContent).toContain("No sales orders yet");
    });

    it("renders the KPI cards", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <SalesOrdersPage leads={[]} quotations={[]} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("TOTAL ORDERS");
      expect(container.textContent).toContain("ORDER VALUE");
      expect(container.textContent).toContain("AMOUNT RECEIVED");
      expect(container.textContent).toContain("PENDING");
    });

    it("renders a seeded sales order row", () => {
      lsStore["trilok_sales_orders"] = JSON.stringify([
        {
          id: "so_1", soNumber: "SO101", company: "Acme Builders", contact: "Mr. Patel",
          items: [{ product: "U Shape Drain 600", qty: 10, rate: 1200 }],
          subtotal: 12000, discount: 0, gstPercent: 18, gstAmount: 2160,
          grandTotal: 14160, paidAmount: 5000, status: "Approved",
          assignedTo: "prashant", poNumber: "PO/2026/045",
          createdDate: "2026-05-15", updatedDate: "2026-05-15",
        },
      ]);
      const { container } = render(
        <ToastProvider>{withAuth(
          <SalesOrdersPage leads={[]} quotations={[]} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("SO101");
      expect(container.textContent).toContain("Acme Builders");
      expect(container.textContent).toContain("PO/2026/045");
      expect(container.textContent).toContain("Prashant Sharma");
    });
  });

  describe("Orders (R13)", () => {
    it("renders empty-state without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(
          <Orders leads={[]} payments={[]} salesOrders={[]} />,
        )}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders the heading + empty-state copy", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <Orders leads={[]} payments={[]} salesOrders={[]} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("Orders");
      expect(container.textContent).toContain("No orders found");
    });

    it("renders the summary cards", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <Orders leads={[]} payments={[]} salesOrders={[]} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("Total Orders");
      expect(container.textContent).toContain("Total Order Value");
      expect(container.textContent).toContain("Advance Received");
      expect(container.textContent).toContain("Pending Amount");
    });

    it("filters leads down to the canonical ORDER_STAGES", () => {
      const leads = [
        { id: "L1", company: "Acme Builders",   contact: "Mr. Patel",  stage: "Purchase Order",   value: 50000 },
        { id: "L2", company: "Beta Constructs", contact: "Ms. Sharma", stage: "Order Confirmed",  value: 75000 },
        // The next two should be filtered out — neither stage is in ORDER_STAGES.
        { id: "L3", company: "Cosmic Civil",    contact: "Mr. Khan",   stage: "Qualification",    value: 25000 },
        { id: "L4", company: "Delta Roads",     contact: "Mr. Singh",  stage: "Closed Lost",      value: 0 },
      ];
      const { container } = render(
        <ToastProvider>{withAuth(
          <Orders leads={leads} payments={[]} salesOrders={[]} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("Acme Builders");
      expect(container.textContent).toContain("Beta Constructs");
      expect(container.textContent).not.toContain("Cosmic Civil");
      expect(container.textContent).not.toContain("Delta Roads");
    });

    it("shows the linked SO number in the table row", () => {
      const leads = [
        { id: "L1", company: "Acme Builders", contact: "Mr. Patel", stage: "Production", value: 100000 },
      ];
      const salesOrders = [
        { id: "so_1", soNumber: "SO202", company: "Acme Builders", status: "Approved", grandTotal: 100000, poNumber: "PO/2026/099" },
      ];
      const { container } = render(
        <ToastProvider>{withAuth(
          <Orders leads={leads} payments={[]} salesOrders={salesOrders} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("SO202");
    });
  });

  describe("Quotations (R14)", () => {
    const salesTeam = [
      { id: "prashant", name: "Prashant Sharma", phone: "+91 99999 11111", email: "prashant@trilok.com" },
      { id: "ramesh",   name: "Ramesh Kumar",    phone: "+91 99999 22222", email: "ramesh@trilok.com" },
    ];
    const productList = [
      { id: "PRO1", name: "U Shape Drain 600", category: "Drain", unit: "RMTR" },
    ];
    const noopMutations = { createQuotation: vi.fn(), updateQuotation: vi.fn(), removeQuotation: vi.fn() };

    it("renders empty-state without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(
          <Quotations quotations={[]} {...noopMutations} leads={[]} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders the heading + empty-state copy", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <Quotations quotations={[]} {...noopMutations} leads={[]} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("Quotation Tracker");
      expect(container.textContent).toContain("No quotations found");
    });

    it("renders the KPI cards", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <Quotations quotations={[]} {...noopMutations} leads={[]} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("Total Quoted");
      expect(container.textContent).toContain("Accepted");
      expect(container.textContent).toContain("Awaiting Decision");
      expect(container.textContent).toContain("Conversion");
    });

    it("renders a seeded quotation row + computes conversion %", () => {
      const quotations = [
        {
          id: "TI-Q-2026-001", company: "Acme Builders", contact: "Mr. Patel",
          items: [{ product: "U Shape Drain 600", unit: "RMTR", qty: 10, rate: 1200 }],
          subtotal: 12000, gstPercent: 18, gstAmount: 2160, grandTotal: 14160,
          status: "Accepted", date: "2026-05-15", validTill: "2026-06-15",
          assignedTo: "prashant",
        },
        {
          id: "TI-Q-2026-002", company: "Beta Constructs", contact: "Ms. Sharma",
          items: [{ product: "U Shape Drain 600", unit: "RMTR", qty: 5, rate: 1200 }],
          subtotal: 6000, gstPercent: 18, gstAmount: 1080, grandTotal: 7080,
          status: "Pending", date: "2026-05-20", validTill: "2026-06-20",
          assignedTo: "ramesh",
        },
      ];
      const { container } = render(
        <ToastProvider>{withAuth(
          <Quotations quotations={quotations} {...noopMutations} leads={[]} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("TI-Q-2026-001");
      expect(container.textContent).toContain("TI-Q-2026-002");
      expect(container.textContent).toContain("Acme Builders");
      expect(container.textContent).toContain("Beta Constructs");
      // Conversion = accepted / total quoted = 14160 / (14160+7080) = ~67%
      expect(container.textContent).toContain("67%");
    });
  });

  describe("Leads (R15)", () => {
    const salesTeam = [
      { id: "prashant", name: "Prashant Sharma" },
      { id: "ramesh",   name: "Ramesh Kumar" },
    ];
    const productList = [
      { id: "PRO1", name: "U Shape Drain 600", category: "Drainage", unit: "RMTR" },
      { id: "PRO2", name: "Box Culvert 1200",  category: "Box Culvert", unit: "NOS" },
    ];
    const noopMutations = { createLead: vi.fn(), updateLead: vi.fn(), removeLead: vi.fn() };

    it("renders empty-state without crashing", () => {
      expect(() => render(
        <ToastProvider>{withAuth(
          <Leads leads={[]} {...noopMutations} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      )).not.toThrow();
    });

    it("renders the heading + empty-state copy", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <Leads leads={[]} {...noopMutations} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("Leads & Deals");
      expect(container.textContent).toContain("No leads found");
    });

    it("renders pipeline summary with seeded leads", () => {
      const leads = [
        { id: "L1", company: "Acme Builders", contact: "Mr. Patel",  phone: "+91 99999 11111", email: "patel@acme.in",  location: "Surat",  stage: "Inquiry",   type: "hot",  value: 100000, source: "direct",   assignedTo: "prashant", createdDate: "2026-05-01", lastContact: "2026-05-15" },
        { id: "L2", company: "Beta Civil",    contact: "Ms. Sharma", phone: "+91 99999 22222", email: "sharma@beta.in", location: "Mumbai", stage: "Follow Up", type: "warm", value: 50000,  source: "indiamart", assignedTo: "ramesh",   createdDate: "2026-05-05", lastContact: "2026-05-18" },
      ];
      const { container } = render(
        <ToastProvider>{withAuth(
          <Leads leads={leads} {...noopMutations} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("Acme Builders");
      expect(container.textContent).toContain("Beta Civil");
      expect(container.textContent).toContain("2 total");
      expect(container.textContent).toContain("1 🔥 hot");
    });

    it("flags duplicate leads by company name", () => {
      const leads = [
        { id: "L1", company: "Acme Builders", contact: "Mr. Patel",  phone: "+91 99999 11111", email: "patel@acme.in",  location: "Surat", stage: "Inquiry",   type: "hot",  value: 100000, source: "direct", assignedTo: "prashant" },
        { id: "L2", company: "Acme Builders", contact: "Mr. Other",  phone: "+91 99999 33333", email: "other@acme.in",  location: "Pune",  stage: "Follow Up", type: "warm", value: 50000,  source: "direct", assignedTo: "ramesh" },
      ];
      const { container } = render(
        <ToastProvider>{withAuth(
          <Leads leads={leads} {...noopMutations} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("1 Duplicates");
      expect(container.textContent).toContain("DUPLICATE");
    });

    it("renders the duplicate-merge + CSV import buttons", () => {
      const { container } = render(
        <ToastProvider>{withAuth(
          <Leads leads={[]} {...noopMutations} salesTeam={salesTeam} productList={productList} />,
        )}</ToastProvider>,
      );
      expect(container.textContent).toContain("Merge Duplicates");
      expect(container.textContent).toContain("Import CSV");
    });
  });

  describe("addAuditEntry (R16)", () => {
    it("appends an entry to localStorage with the canonical shape", () => {
      const user = { displayName: "Admin", username: "admin" };
      addAuditEntry(user, "create", "lead", "L1", { company: "Acme Builders" });
      const stored = JSON.parse(lsStore["trilok_audit_log"]);
      expect(stored).toHaveLength(1);
      expect(stored[0]).toMatchObject({
        user: "Admin",
        username: "admin",
        action: "create",
        entity: "lead",
        entityId: "L1",
        details: { company: "Acme Builders" },
      });
      expect(stored[0].id).toBeDefined();
      expect(stored[0].timestamp).toBeDefined();
    });

    it("falls back to System / system when user is null", () => {
      addAuditEntry(null, "boot", "system", "init");
      const stored = JSON.parse(lsStore["trilok_audit_log"]);
      expect(stored[0].user).toBe("System");
      expect(stored[0].username).toBe("system");
    });

    it("prepends new entries (most-recent first)", () => {
      addAuditEntry({ username: "u1", displayName: "U1" }, "create", "lead", "L1");
      addAuditEntry({ username: "u2", displayName: "U2" }, "update", "lead", "L1");
      const stored = JSON.parse(lsStore["trilok_audit_log"]);
      expect(stored[0].action).toBe("update");
      expect(stored[1].action).toBe("create");
    });

    it("caps the log at 1000 entries (FIFO)", () => {
      // Pre-seed 1001 entries; addAuditEntry should trim to 1000.
      const seed = Array.from({ length: 1001 }, (_, i) => ({ id: i, action: "fill", entity: "x", entityId: String(i) }));
      lsStore["trilok_audit_log"] = JSON.stringify(seed);
      addAuditEntry({ username: "admin", displayName: "Admin" }, "create", "lead", "NEW");
      const stored = JSON.parse(lsStore["trilok_audit_log"]);
      expect(stored).toHaveLength(1000);
      expect(stored[0].entityId).toBe("NEW");
    });
  });

  describe("executeWorkflows (R16)", () => {
    it("no-ops when no workflows are enabled for the trigger", () => {
      lsStore["trilok_workflows"] = JSON.stringify([]);
      expect(() => executeWorkflows("lead.created", { company: "Acme" })).not.toThrow();
      // No log entries written when no workflow matched.
      expect(lsStore["trilok_workflow_log"]).toBeUndefined();
    });

    it("fires a matching workflow and appends a log entry", () => {
      const wf = { id: "wf1", name: "Lead Welcome", enabled: true, trigger: "lead.created", actions: [{ type: "notify", config: { message: "New lead!" } }], runCount: 0 };
      lsStore["trilok_workflows"] = JSON.stringify([wf]);
      const toast = vi.fn();
      executeWorkflows("lead.created", { company: "Acme", contact: "Mr. Patel" }, toast);
      expect(toast).toHaveBeenCalledWith("New lead!", "info");
      const log = JSON.parse(lsStore["trilok_workflow_log"]);
      expect(log).toHaveLength(1);
      expect(log[0]).toMatchObject({
        workflowId: "wf1",
        workflowName: "Lead Welcome",
        trigger: "lead.created",
        triggerData: { company: "Acme", contact: "Mr. Patel" },
        status: "success",
      });
    });

    it("increments runCount on the matched workflow", () => {
      const wf = { id: "wf1", name: "Lead Welcome", enabled: true, trigger: "lead.created", actions: [{ type: "notify", config: { message: "x" } }], runCount: 4 };
      lsStore["trilok_workflows"] = JSON.stringify([wf]);
      executeWorkflows("lead.created", { company: "Acme" }, vi.fn());
      const updated = JSON.parse(lsStore["trilok_workflows"]);
      expect(updated[0].runCount).toBe(5);
      expect(updated[0].lastRun).toBeDefined();
    });

    it("skips disabled workflows even when the trigger matches", () => {
      const wf = { id: "wf1", name: "Off", enabled: false, trigger: "lead.created", actions: [{ type: "notify" }], runCount: 0 };
      lsStore["trilok_workflows"] = JSON.stringify([wf]);
      const toast = vi.fn();
      executeWorkflows("lead.created", { company: "Acme" }, toast);
      expect(toast).not.toHaveBeenCalled();
      expect(lsStore["trilok_workflow_log"]).toBeUndefined();
    });
  });

  describe("initAuth (R17)", () => {
    it("seeds users + permissions + auditLog when localStorage is empty", () => {
      // Sanity: store is empty before the call.
      expect(lsStore["trilok_users"]).toBeUndefined();
      expect(lsStore["trilok_permissions"]).toBeUndefined();
      expect(lsStore["trilok_audit_log"]).toBeUndefined();

      initAuth();

      const users = JSON.parse(lsStore["trilok_users"]);
      const perms = JSON.parse(lsStore["trilok_permissions"]);
      const audit = JSON.parse(lsStore["trilok_audit_log"]);
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
      expect(perms.admin).toBeDefined();
      expect(audit).toEqual([]);
    });

    it("is idempotent — calling twice doesn't duplicate seeds", () => {
      initAuth();
      const firstUsers = lsStore["trilok_users"];
      const firstPerms = lsStore["trilok_permissions"];
      initAuth();
      // Same shape; idempotent calls don't reseed already-present keys.
      expect(JSON.parse(lsStore["trilok_users"]).length).toBe(JSON.parse(firstUsers).length);
      expect(lsStore["trilok_permissions"]).toBe(firstPerms);
    });

    it("seeds opportunities + sales-orders + soCounter on first run", () => {
      initAuth();
      const opps = JSON.parse(lsStore["trilok_opportunities"]);
      expect(Array.isArray(opps)).toBe(true);
      expect(opps.length).toBe(10);
      expect(opps[0]).toMatchObject({ id: "opp_1", stage: "Negotiation" });
      const so = JSON.parse(lsStore["trilok_sales_orders"]);
      expect(so).toEqual([]);
      expect(JSON.parse(lsStore["trilok_so_counter"])).toBe(100);
    });

    it("migrates 'usermanagement' page id to 'settings' in saved permissions", () => {
      lsStore["trilok_permissions"] = JSON.stringify({
        admin: { viewPages: ["dashboard", "usermanagement"], editPages: ["usermanagement"], canExport: true },
      });
      initAuth();
      const perms = JSON.parse(lsStore["trilok_permissions"]);
      expect(perms.admin.viewPages).toContain("settings");
      expect(perms.admin.viewPages).not.toContain("usermanagement");
      expect(perms.admin.editPages).toContain("settings");
      expect(perms.admin.editPages).not.toContain("usermanagement");
    });

    it("renames legacy lead stages in the trilok_leads cache", () => {
      lsStore["trilok_leads"] = JSON.stringify([
        { id: "L1", company: "Acme", stage: "Inquiry / Lead" },
        { id: "L2", company: "Beta", stage: "Site Visit" },
        { id: "L3", company: "Gamma", stage: "Negotiation" },
      ]);
      initAuth();
      const leads = JSON.parse(lsStore["trilok_leads"]);
      expect(leads[0].stage).toBe("Inquiry");
      expect(leads[1].stage).toBe("Planning Site Visit");
      expect(leads[2].stage).toBe("Under Discussion");
    });
  });
});
