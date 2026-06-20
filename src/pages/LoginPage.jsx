/**
 * LoginPage — the sign-in screen rendered when no session is active.
 *
 * Auth flow
 * ---------
 *  1. Try the backend (`apiLogin` → Supabase / Express via prisma).
 *  2. If the backend authenticated, wipe stale localStorage caches so the
 *     API becomes the single source of truth, then merge the API user
 *     into the cached users list and persist its permissions.
 *  3. If the backend is *unreachable* (`status === 0`), fall back to the
 *     local-only password hash check — keeps the app usable when the
 *     API is down or in dev without internet.
 *  4. After `MAX_LOGIN_ATTEMPTS` failed attempts, lock the form for
 *     `LOCKOUT_DURATION_MS` (rate-limiting against credential stuffing).
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 10
 * monolith breakup. Contract is unchanged: takes one prop, `onLogin`,
 * which is the same setter AppMain has always used to set the session.
 */
import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { T, FontLoader } from '../theme.js';
import {
  LS_KEYS, MAX_LOGIN_ATTEMPTS, LOCKOUT_DURATION_MS, DEFAULT_COMPANY_PROFILE,
} from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import { hashPasswordSync, DEFAULT_USERS } from '../utils/auth.ts';
import { apiLogin } from '../utils/api.js';
import { Card, Btn, Input } from '../components/ui/primitives.jsx';

// Keys that hold transactional data which should be wiped on a successful
// backend login so the API result is the single source of truth.
//
// IMPORTANT: only list keys whose data the API will re-populate on the
// next mount. Wiping a localStorage-only key (one with no backend table)
// = permanent data loss for the user.
//
// Backend-backed (will be refetched, safe to wipe):
//   - leads, quotations, tasks, dispatches, payments, audit_log,
//     login_history (audit_log mirrors backend ActivityLog).
//
// localStorage-only (intentionally preserved across login):
//   - opportunities, organizations, contacts, sales_orders, so_counter,
//     calendar_events, recycle_bin, comments, follows,
//     recurring_invoices, custom_reports, webforms, workflows,
//     workflow_log, email_log, saved_views — none of these have a
//     Prisma model yet. Until they do, leaving them in place means a
//     user logging back in still sees their previous work.
const STALE_KEYS_ON_LOGIN = [
  'trilok_leads', 'trilok_quotations', 'trilok_tasks', 'trilok_dispatches',
  'trilok_payments', 'trilok_audit_log', 'trilok_login_history',
];

export const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleLogin = async () => {
    // Rate-limiting check
    if (lockoutUntil && Date.now() < lockoutUntil) {
      const secs = Math.ceil((lockoutUntil - Date.now()) / 1000);
      setError(`Too many failed attempts. Try again in ${secs}s`);
      return;
    }
    if (lockoutUntil && Date.now() >= lockoutUntil) {
      setLockoutUntil(null);
      setLoginAttempts(0);
    }

    setIsAuthenticating(true);
    setError('');

    // Try backend authentication first (real DB-backed login via Supabase)
    const apiResult = await apiLogin(username, password);
    setIsAuthenticating(false);

    if (apiResult.ok && apiResult.data?.user) {
      // Backend authenticated. Sync user + permissions into local cache so
      // the rest of the app (which still reads from localStorage) works.
      // Also wipe any stale cached transactional data so the API becomes
      // the single source of truth.
      STALE_KEYS_ON_LOGIN.forEach(k => localStorage.removeItem(k));

      const apiUser = apiResult.data.user;
      const apiPerms = apiResult.data.permissions;
      const localUser = {
        username:    apiUser.username,
        role:        apiUser.role,
        salesId:     apiUser.salesId,
        displayName: apiUser.displayName,
        locked:      false,
        // Hash kept for any local-only flows that still check it
        passwordHash: hashPasswordSync(password),
      };
      // Merge into the cached users list so other screens still work
      const cachedUsers = lsGet(LS_KEYS.users, DEFAULT_USERS);
      const mergedUsers = (() => {
        const idx = cachedUsers.findIndex(u => u.username === apiUser.username);
        if (idx === -1) return [...cachedUsers, localUser];
        const copy = [...cachedUsers];
        copy[idx] = { ...copy[idx], ...localUser };
        return copy;
      })();
      lsSet(LS_KEYS.users, mergedUsers);
      // Persist permissions keyed by username
      if (apiPerms) {
        const allPerms = lsGet(LS_KEYS.permissions, {});
        lsSet(LS_KEYS.permissions, { ...allPerms, [apiUser.username]: apiPerms });
      }
      setLoginAttempts(0);
      setLockoutUntil(null);
      const result = onLogin(localUser);
      if (result?.error) { setError(result.error); }
      return;
    }

    // Backend unreachable or rejected → fall back to local-only auth so the
    // app still works if the API is down or in dev without internet.
    if (apiResult.status === 0) {
      const users = lsGet(LS_KEYS.users, DEFAULT_USERS);
      const inputHash = hashPasswordSync(password);
      const user = users.find(u => u.username === username && u.passwordHash === inputHash);
      if (user && !user.locked) {
        setLoginAttempts(0);
        setLockoutUntil(null);
        const result = onLogin(user);
        if (result?.error) { setError(result.error); }
        return;
      }
    }

    // The server is now the source of truth for lockout (durable, per-account —
    // see backend utils/lockout.ts). If it rate-limited / locked us (429),
    // surface its precise countdown and mirror the lock client-side rather than
    // guessing a duration.
    if (apiResult.status === 429) {
      setLockoutUntil(Date.now() + LOCKOUT_DURATION_MS);
      setLoginAttempts(0);
      setError(apiResult.error || 'Too many failed attempts. Please wait and try again.');
      return;
    }

    // Otherwise it's an invalid-credentials failure — bump the soft client-side
    // counter so the form gives instant feedback before the server cap is hit.
    setLoginAttempts(prev => {
      const next = prev + 1;
      if (next >= MAX_LOGIN_ATTEMPTS) {
        setLockoutUntil(Date.now() + LOCKOUT_DURATION_MS);
        setError(apiResult.error || 'Too many failed attempts. Please wait a few minutes and try again.');
        return 0;
      }
      setError(apiResult.error || `Invalid username or password (${MAX_LOGIN_ATTEMPTS - next} attempts left)`);
      return next;
    });
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !isAuthenticating) handleLogin(); };

  return (
    <div style={{ minHeight: '100vh', background: T.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Outfit', sans-serif" }}>
      <FontLoader />
      <Card style={{ width: 400, padding: 36 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          {(() => {
            const cp = lsGet(LS_KEYS.companyProfile, DEFAULT_COMPANY_PROFILE);
            const logoSrc = cp.logoData || '/logo.png';
            return (
              <img src={logoSrc} alt="Trilok Infratech Logo" style={{ maxWidth: 220, maxHeight: 80, objectFit: 'contain', marginBottom: 14 }} />
            );
          })()}
          <h2 style={{ color: T.text, fontWeight: 800, margin: '0 0 4px', fontSize: 18 }}>TRILOK INFRATECH</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>Sign in to CRM</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Username" value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. prashant" onKeyDown={handleKey} />
          <div style={{ position: 'relative' }}>
            <Input label="Password" type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" onKeyDown={handleKey} />
            <button aria-label="Toggle password visibility" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 10, top: 30, background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {error && <p style={{ color: T.hot, fontSize: 12, margin: 0 }}>{error}</p>}
          <Btn onClick={handleLogin} disabled={isAuthenticating} style={{ width: '100%', justifyContent: 'center', marginTop: 4, opacity: isAuthenticating ? 0.6 : 1, cursor: isAuthenticating ? 'not-allowed' : 'pointer' }}>
            <Lock size={14} /> {isAuthenticating ? 'Signing in...' : 'Sign In'}
          </Btn>
        </div>
      </Card>
    </div>
  );
};
