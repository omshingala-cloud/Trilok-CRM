/**
 * App — root component / default export.
 *
 * Owns the session lifecycle: hydrates the persisted session from
 * localStorage (with timeout enforcement), exposes login / logout /
 * changePassword / canView / canEdit / canExport via AuthContext, and
 * mounts AppMain inside ErrorBoundary + ToastProvider once a user is
 * authenticated. Renders LoginPage otherwise.
 *
 * Extracted from the monolith in Phase 4 R17 alongside AppMain and
 * the runtime-globals split.
 */
import { useState, useEffect, useCallback } from "react";
import { ErrorBoundary } from "./components/shared/ErrorBoundary.jsx";
import { lsGet, lsSet } from "./utils/storage.js";
import { hashPasswordSync, DEFAULT_USERS } from "./utils/auth.js";
import { apiChangePassword, clearToken, getToken } from "./utils/api.js";
import { validatePassword } from "./utils/password-policy.js";
import {
  LS_KEYS, SESSION_TIMEOUT_MS, DEFAULT_PERMISSIONS,
} from "./constants.js";
import { AuthContext } from "./contexts/AuthContext.js";
import { ToastProvider } from "./contexts/ToastContext.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { AppMain } from "./AppMain.jsx";
import { addAuditEntry } from "./utils/audit.js";
import { initAuth } from "./utils/init-auth.js";

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const session = lsGet(LS_KEYS.session, null);
    if (!session) return null;
    // Enforce session timeout on reload
    const loginAt = session.loginAt || 0;
    if (Date.now() - loginAt > SESSION_TIMEOUT_MS) {
      localStorage.removeItem(LS_KEYS.session);
      return null;
    }
    // Require an API token alongside the session — otherwise the user
    // signed in before backend auth was wired up and would never sync
    // data from Supabase. Clear stale session to force fresh API login.
    if (!getToken()) {
      localStorage.removeItem(LS_KEYS.session);
      // Also wipe cached demo data so dashboard starts clean after re-login
      ["trilok_leads", "trilok_quotations", "trilok_tasks", "trilok_dispatches",
       "trilok_calendar_events", "trilok_audit_log", "trilok_login_history",
       "trilok_opportunities", "trilok_organizations", "trilok_contacts",
       "trilok_sales_orders", "trilok_so_counter"].forEach((k) => localStorage.removeItem(k));
      return null;
    }
    return session;
  });

  // Session timeout check — runs every 60s
  useEffect(() => {
    if (!currentUser) return;
    const interval = setInterval(() => {
      const session = lsGet(LS_KEYS.session, null);
      if (!session || (Date.now() - (session.loginAt || 0)) > SESSION_TIMEOUT_MS) {
        setCurrentUser(null);
        localStorage.removeItem(LS_KEYS.session);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [currentUser]);

  useEffect(() => { initAuth(); }, []);

  // Keep the address bar honest when logged out. While AppMain is mounted it
  // owns the hash router (`window.location.hash = page`); on logout it
  // unmounts and would otherwise strand the previous page (e.g. `#dashboard`)
  // in the URL while the login screen is showing. Strip the hash whenever
  // there's no user — covers explicit logout, session timeout, and token
  // expiry alike. AppMain re-derives the page from the (now empty) hash on the
  // next login, falling back to the first visible page.
  useEffect(() => {
    if (!currentUser && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, [currentUser]);

  const login = (user) => {
    // Check if user is locked out
    const latestUsers = lsGet(LS_KEYS.users, DEFAULT_USERS);
    const latestUser = latestUsers.find((u) => u.username === user.username);
    if (latestUser?.locked) return { error: "Account locked. Contact admin." };
    const sessionUser = { username: user.username, role: user.role, salesId: user.salesId, displayName: user.displayName, loginAt: Date.now() };
    setCurrentUser(sessionUser);
    lsSet(LS_KEYS.session, sessionUser);
    addAuditEntry(sessionUser, "login", "session", sessionUser.username, { note: "User logged in" });
    // Track login history
    const prevHistory = lsGet(LS_KEYS.loginHistory, []);
    const newEntry = { username: user.username, displayName: user.displayName, role: user.role, loginAt: new Date().toISOString(), userAgent: navigator.userAgent?.substring(0, 80) || "" };
    const updatedHistory = [newEntry, ...prevHistory].slice(0, 200);
    lsSet(LS_KEYS.loginHistory, updatedHistory);
    return { error: null };
  };

  const logout = useCallback(() => {
    addAuditEntry(currentUser, "logout", "session", currentUser.username, { note: "User logged out" });
    setCurrentUser(null);
    localStorage.removeItem(LS_KEYS.session);
    clearToken(); // Invalidate backend JWT
  }, [currentUser]);

  const changePassword = useCallback(async (oldPw, newPw) => {
    // Local pre-flight checks first so we don't burn a backend call on a
    // typo or a length violation. These mirror the backend's requirements.
    const users = lsGet(LS_KEYS.users, DEFAULT_USERS);
    const user = users.find((u) => u.username === currentUser.username);
    const oldHash = hashPasswordSync(oldPw);
    if (!user || user.passwordHash !== oldHash) return { error: "Current password is incorrect" };
    const pwError = validatePassword(newPw);
    if (pwError) return { error: pwError };

    // Backend is the source of truth — push the change first. If the
    // backend has a token and accepts the change, we mirror the new hash
    // into local storage so offline login keeps working. If the backend
    // rejects (e.g. JWT expired, rate-limited), we surface that error
    // and leave the local hash untouched so the two stay in sync.
    if (getToken()) {
      const res = await apiChangePassword(oldPw, newPw);
      if (!res.ok) {
        return { error: res.error || "Failed to change password on server" };
      }
    }

    const newHash = hashPasswordSync(newPw);
    const updated = users.map((u) => u.username === currentUser.username ? { ...u, passwordHash: newHash, password: undefined } : u);
    lsSet(LS_KEYS.users, updated);
    addAuditEntry(currentUser, "update", "user", currentUser.username, { field: "password", note: "Password changed by user" });
    return { error: null };
  }, [currentUser]);

  const permissions = lsGet(LS_KEYS.permissions, {});
  const userPerms = currentUser ? (permissions[currentUser.username] || DEFAULT_PERMISSIONS[currentUser.role] || DEFAULT_PERMISSIONS.sales) : null;

  const canView = (pageId) => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    return userPerms?.viewPages?.includes(pageId) ?? false;
  };

  const canEdit = (pageId) => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    return userPerms?.editPages?.includes(pageId) ?? false;
  };

  const canExport = () => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    return userPerms?.canExport ?? false;
  };

  if (!currentUser) return <LoginPage onLogin={login} />;

  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthContext.Provider value={{ currentUser, login, logout, canView, canEdit, canExport, changePassword, auditLog: addAuditEntry }}>
          <AppMain />
        </AuthContext.Provider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
