import { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";
import { T, FontLoader } from "../../theme.js";
import { Card, Input, Btn } from "../shared/UIComponents.jsx";
import { lsGet, lsSet } from "../../utils/storage.js";
import { LS_KEYS, MAX_LOGIN_ATTEMPTS, LOCKOUT_DURATION_MS, DEFAULT_COMPANY_PROFILE } from "../../constants.js";
import { hashPasswordSync, DEMO_ACCOUNTS, DEFAULT_USERS } from "../../utils/auth.js";

const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(null);

  const handleLogin = () => {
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
    const users = lsGet(LS_KEYS.users, DEFAULT_USERS);
    const inputHash = hashPasswordSync(password);
    const user = users.find(u => u.username === username && u.passwordHash === inputHash);
    if (!user) {
      setLoginAttempts(prev => {
        const next = prev + 1;
        if (next >= MAX_LOGIN_ATTEMPTS) {
          setLockoutUntil(Date.now() + LOCKOUT_DURATION_MS);
          setError(`Too many failed attempts. Locked out for 60s`);
          return 0;
        }
        setError(`Invalid username or password (${MAX_LOGIN_ATTEMPTS - next} attempts left)`);
        return next;
      });
      return;
    }
    if (user.locked) { setError("Account locked. Contact admin."); return; }
    // Auto-clean any legacy password field if present
    if (user.password) {
      const migrated = users.map(u => u.username === user.username ? { ...u, password: undefined } : u);
      lsSet(LS_KEYS.users, migrated);
    }
    setLoginAttempts(0);
    setLockoutUntil(null);
    setError("");
    const result = onLogin(user);
    if (result?.error) { setError(result.error); }
  };
  const handleKey = (e) => { if (e.key === "Enter") handleLogin(); };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Outfit', sans-serif" }}>
      <FontLoader />
      <Card style={{ width: 400, padding: 36 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          {(() => { const cp = lsGet(LS_KEYS.companyProfile, DEFAULT_COMPANY_PROFILE); const logoSrc = cp.logoData || "/logo.png"; return (
            <img src={logoSrc} alt="Trilok Infratech Logo" style={{ maxWidth: 220, maxHeight: 80, objectFit: "contain", marginBottom: 14 }} />
          ); })()}
          <h2 style={{ color: T.text, fontWeight: 800, margin: "0 0 4px", fontSize: 18 }}>TRILOK INFRATECH</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>Sign in to CRM</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Input label="Username" value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. prashant" onKeyDown={handleKey} />
          <div style={{ position: "relative" }}>
            <Input label="Password" type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" onKeyDown={handleKey} />
            <button aria-label="Toggle password visibility" onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 10, top: 30, background: "none", border: "none", cursor: "pointer", color: T.muted }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {error && <p style={{ color: T.hot, fontSize: 12, margin: 0 }}>{error}</p>}
          <Btn onClick={handleLogin} style={{ width: "100%", justifyContent: "center", marginTop: 4 }}><Lock size={14} /> Sign In</Btn>
        </div>
        <div style={{ marginTop: 20, padding: "14px 16px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: "0 0 8px", fontWeight: 600 }}>Demo Accounts:</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
            {DEMO_ACCOUNTS.map(name => (
              <p key={name} style={{ color: T.accent, fontSize: 10, margin: 0, cursor: "pointer", fontWeight: 600 }} onClick={() => setUsername(name)}>
                {name}
              </p>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
