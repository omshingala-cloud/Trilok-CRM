/**
 * Instant-close save behaviour — regression test for the cloud-sync latency fix.
 *
 * The modal save handlers used to `await` the create/update mutation and only
 * close the form on success. That froze the form for the entire serverless
 * round-trip — the "cloud sync is taking more time to push data upon data
 * entry" report. The fix closes the form immediately after the optimistic
 * cache write (useEntityQuery `onMutate`) and lets the POST/PUT resolve in the
 * background, with rollback + an error toast as the safety net.
 *
 * This locks that contract in deterministically: the page is handed a
 * `createTask` whose promise NEVER resolves (a maximally-slow backend). The
 * modal must still close, proving the UI does not block on the network. If a
 * future change re-introduces `await mutate()` before the close, this fails.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import { AuthContext } from "../src/contexts/AuthContext.js";
import { ToastProvider } from "../src/contexts/ToastContext.jsx";
import { Tasks } from "../src/pages/Tasks.jsx";

// In-memory localStorage shim (Tasks doesn't persist, but keep the env sane).
const lsStore = {};
Object.defineProperty(window, "localStorage", {
  configurable: true,
  value: {
    getItem: vi.fn((k) => lsStore[k] ?? null),
    setItem: vi.fn((k, v) => { lsStore[k] = v; }),
    removeItem: vi.fn((k) => { delete lsStore[k]; }),
    clear: vi.fn(() => { Object.keys(lsStore).forEach((k) => delete lsStore[k]); }),
  },
});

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

const renderTasks = (createTask) =>
  render(
    <AuthContext.Provider value={mockAuth}>
      <ToastProvider>
        <Tasks tasks={[]} createTask={createTask} updateTask={vi.fn()} removeTask={vi.fn()} />
      </ToastProvider>
    </AuthContext.Provider>
  );

/** Open the "Add Task" modal and fill the two required fields. Returns the dialog node. */
const openAddModalAndFill = () => {
  // Modal closed → the only "Add Task" button is the page-header trigger.
  fireEvent.click(screen.getByRole("button", { name: /^add task$/i }));
  const dialog = screen.getByRole("dialog");
  fireEvent.change(within(dialog).getByPlaceholderText(/follow up on quotation/i), {
    target: { value: "Call the client back" },
  });
  // The Input primitive doesn't associate <label> with <input>, so select the
  // date field structurally.
  const dateInput = dialog.querySelector('input[type="date"]');
  fireEvent.change(dateInput, { target: { value: "2026-06-10" } });
  return dialog;
};

describe("Instant-close save behaviour (cloud-sync latency fix)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.keys(lsStore).forEach((k) => delete lsStore[k]);
  });

  it("closes the task modal immediately, without awaiting the create round-trip", async () => {
    const createTask = vi.fn(() => new Promise(() => {})); // never resolves
    renderTasks(createTask);

    const dialog = openAddModalAndFill();
    // Inside the dialog the Save button is labelled "Add Task" in create mode.
    fireEvent.click(within(dialog).getByRole("button", { name: /^add task$/i }));

    // The mutation was fired exactly once...
    expect(createTask).toHaveBeenCalledTimes(1);
    // ...and the modal closed even though the create promise is still pending.
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("fires the create with the entered values, a generated id, and done:false", async () => {
    const createTask = vi.fn(() => new Promise(() => {}));
    renderTasks(createTask);

    const dialog = openAddModalAndFill();
    fireEvent.click(within(dialog).getByRole("button", { name: /^add task$/i }));

    expect(createTask).toHaveBeenCalledTimes(1);
    const payload = createTask.mock.calls[0][0];
    expect(payload.title).toBe("Call the client back");
    expect(payload.dueDate).toBe("2026-06-10");
    expect(payload.done).toBe(false);
    expect(typeof payload.id).toBe("string");
    expect(payload.id.length).toBeGreaterThan(0);
  });

  it("blocks the save and keeps the modal open when a required field is missing", () => {
    const createTask = vi.fn(() => new Promise(() => {}));
    renderTasks(createTask);

    // Open + fill ONLY the title, leave due date blank.
    fireEvent.click(screen.getByRole("button", { name: /^add task$/i }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByPlaceholderText(/follow up on quotation/i), {
      target: { value: "Missing the due date" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: /^add task$/i }));

    // Validation short-circuits before any mutation, and the modal stays open.
    expect(createTask).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
