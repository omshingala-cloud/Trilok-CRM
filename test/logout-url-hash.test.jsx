/**
 * Regression test for: "when I log out the URL still shows the previous page".
 *
 * AppMain owns the hash router while mounted (`window.location.hash = page`).
 * On logout it unmounts, which used to strand the previous page (e.g.
 * `#dashboard`) in the address bar while the login screen showed. App now
 * strips the hash whenever there is no authenticated user.
 *
 * We exercise that effect by rendering App with no session and a stale hash
 * present — the same `(!currentUser && hash)` path the logout transition hits.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

const store = {};
const localStorageMock = {
  getItem: vi.fn((k) => store[k] ?? null),
  setItem: vi.fn((k, v) => { store[k] = String(v); }),
  removeItem: vi.fn((k) => { delete store[k]; }),
  clear: vi.fn(() => { Object.keys(store).forEach((k) => delete store[k]); }),
};
Object.defineProperty(window, "localStorage", { value: localStorageMock, configurable: true });

import App from "../src/App.jsx";

describe("URL hash when logged out", () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
    // Pretend the address bar is still pointing at a logged-in page.
    window.history.replaceState(null, "", "/#dashboard");
  });

  it("strips the stale page hash when there is no authenticated user", () => {
    expect(window.location.hash).toBe("#dashboard"); // precondition

    render(<App />);

    // The login screen is shown (no valid session)...
    expect(screen.getByText(/sign in to crm/i)).toBeTruthy();
    // ...and the stale page hash has been cleared from the URL.
    expect(window.location.hash).toBe("");
  });
});
