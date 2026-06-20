/**
 * UserManagement page — admin-only user/role/permission/territory console.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 5
 * monolith breakup. This is the largest page extracted to date (~340 LOC)
 * and it's the one with the most implicit-global dependencies — those
 * needed to be cleaned up at the boundary, not deferred.
 *
 * Changes vs the legacy inline version
 * ------------------------------------
 *  1. **`SALES_TEAM` mutation → `onTeamChange` callback prop.**
 *     The legacy version did `SALES_TEAM = updatedTeam;` directly. An
 *     extracted module can't reach back into the monolith's `let`, so the
 *     page now invokes `onTeamChange?.(next)` and AppMain owns the
 *     assignment. Behaviourally identical, but the page is now pure with
 *     respect to module-scope state.
 *
 *  2. **`addAuditEntry(...)` → `useAuth().auditLog(...)`.**
 *     The auth context already exposes `auditLog` as a synonym for
 *     `addAuditEntry` (set by AppMain when wiring the provider). Going
 *     through the context removes the page's last direct reference to a
 *     monolith helper.
 *
 *  3. **Inline `AVATAR_COLORS` palette stays local.** It's only used here
 *     (for assigning a colour to a newly-added teammate), so there's no
 *     reuse benefit in promoting it to constants.
 *
 * Access guard
 * ------------
 * The component renders an "access denied" panel for non-admin users.
 * That's a defence-in-depth check — the parent should already be gating
 * the route via `canView('settings')` or similar, but keeping the guard
 * here means the page is safe even if a future router change forgets to.
 */
import { useState } from 'react';
import { UserPlus, Lock, Key, Phone, MapPin } from 'lucide-react';
import { T, S } from '../theme.js';
import {
  LS_KEYS, ALL_PAGES, MODAL_Z_INDEX, FEEDBACK_MSG_DURATION_MS,
  DEFAULT_PERMISSIONS, DEFAULT_SALES_TEAM, SEED_SALES_TARGETS,
} from '../constants.js';
import { lsGet, lsSet } from '../utils/storage.js';
import { hashPasswordSync, DEFAULT_USERS } from '../utils/auth.ts';
import { validatePassword } from '../utils/password-policy.js';
import { fmtFull as fmt } from '../utils/format.ts';
import { useAuth } from '../contexts/AuthContext.js';
import { Card, Btn, Input } from '../components/ui/primitives.jsx';
import { SpAvatar } from '../components/shared/SpAvatar.jsx';

// Cycled through to give a new teammate a unique-ish accent colour. Only
// used inside this component, so kept local rather than promoted to the
// shared constants file.
const AVATAR_COLORS = ["#1a8cff", "#00d97e", "#9b5de5", "#ff8c00", "#ff4d4d", "#f77f00", "#06d6a0", "#e63946", "#457b9d", "#2ec4b6"];

const PAGE_LABELS = {
  dashboard: "Dashboard", leads: "Leads & Deals", tasks: "Follow-up Tasks", products: "Product Catalog",
  quotations: "Quotations", payments: "Payments", dispatch: "Dispatch & Supply", reports: "Reports",
  salesteam: "Sales Team", activity: "Activity Log", settings: "Settings",
};

export const UserManagement = ({ onTeamChange }) => {
  const { currentUser, auditLog } = useAuth();
  const [users, setUsers] = useState(() => lsGet(LS_KEYS.users, DEFAULT_USERS));
  const [perms, setPerms] = useState(() => lsGet(LS_KEYS.permissions, {}));
  const [team, setTeam] = useState(() => lsGet(LS_KEYS.salesTeam, DEFAULT_SALES_TEAM));
  const [selectedUser, setSelectedUser] = useState("prashant");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ displayName: "", username: "", password: "", phone: "", email: "", regions: "", states: "" });
  const [addMsg, setAddMsg] = useState("");
  // Seed the per-user edit fields directly from the initial team snapshot
  // so we don't have to schedule a setState during the first render. The
  // legacy code abused `useState(() => { setXyz(...) })` as an on-mount
  // side effect, which React warns about and produces flicker.
  const initialTeam = team.find(s => s.id === "prashant");
  const [editRegions, setEditRegions] = useState(() => initialTeam?.regions?.join(", ") || "");
  const [editStates, setEditStates]   = useState(() => initialTeam?.states?.join(", ") || "");
  const [regionMsg, setRegionMsg]     = useState("");
  const [editPhone, setEditPhone]     = useState(() => initialTeam?.phone || "");
  const [editEmail, setEditEmail]     = useState(() => initialTeam?.email || "");
  const [contactMsg, setContactMsg]   = useState("");
  const [editTarget, setEditTarget]   = useState(() => lsGet(LS_KEYS.salesTargets, SEED_SALES_TARGETS)["prashant"] || "");

  if (currentUser?.role !== "admin") return <div style={{ padding: 48, textAlign: "center", color: T.muted }}>Access denied. Admin only.</div>;

  const selUserData = users.find(u => u.username === selectedUser);
  const selPerms = perms[selectedUser] || DEFAULT_PERMISSIONS[selUserData?.role || "sales"];
  const selTeamMember = team.find(s => s.id === selectedUser);

  // Lift the team change up to the monolith so SALES_TEAM stays in sync.
  // Local `team` state still drives this component's render path; the
  // callback is purely for cross-tree consistency.
  const commitTeam = (next) => {
    setTeam(next);
    lsSet(LS_KEYS.salesTeam, next);
    onTeamChange?.(next);
  };

  // Sync editRegions/editStates when user changes
  const selectUser = (uname) => {
    setSelectedUser(uname);
    setPwMsg(""); setNewPw(""); setRegionMsg(""); setContactMsg("");
    const sp = team.find(s => s.id === uname);
    setEditRegions(sp ? sp.regions.join(", ") : "");
    setEditStates(sp ? sp.states.join(", ") : "");
    setEditPhone(sp?.phone || "");
    setEditEmail(sp?.email || "");
    setEditTarget(lsGet(LS_KEYS.salesTargets, SEED_SALES_TARGETS)[uname] || "");
  };

  const togglePerm = (type, page) => {
    const current = perms[selectedUser] || { viewPages: [], editPages: [], canExport: false };
    const list = current[type] || [];
    const has = list.includes(page);
    const newList = has ? list.filter(p => p !== page) : [...list, page];
    let newViewPages = type === "viewPages" ? newList : [...(current.viewPages || [])];
    if (type === "editPages" && !has && !newViewPages.includes(page)) {
      newViewPages = [...newViewPages, page];
    }
    const up = { ...current, [type]: newList, viewPages: newViewPages };
    const updated = { ...perms, [selectedUser]: up };
    setPerms(updated);
    lsSet(LS_KEYS.permissions, updated);
  };

  const toggleExport = () => {
    const updated = { ...perms };
    const up = { ...updated[selectedUser] || { viewPages: [], editPages: [], canExport: false } };
    up.canExport = !up.canExport;
    updated[selectedUser] = up;
    setPerms(updated);
    lsSet(LS_KEYS.permissions, updated);
  };

  const toggleLock = () => {
    const isLocked = !selUserData?.locked;
    const updated = users.map(u => u.username === selectedUser ? { ...u, locked: isLocked } : u);
    setUsers(updated);
    lsSet(LS_KEYS.users, updated);
    auditLog?.(currentUser, "update", "user", selectedUser, { field: "locked", value: isLocked, note: isLocked ? "User locked out by admin" : "User unlocked by admin" });
    if (isLocked) {
      const session = lsGet(LS_KEYS.session, null);
      if (session?.username === selectedUser) localStorage.removeItem(LS_KEYS.session);
    }
  };

  const resetPassword = () => {
    const pwError = validatePassword(newPw);
    if (pwError) { setPwMsg(pwError); return; }
    const updated = users.map(u => u.username === selectedUser ? { ...u, passwordHash: hashPasswordSync(newPw), password: undefined } : u);
    setUsers(updated);
    lsSet(LS_KEYS.users, updated);
    auditLog?.(currentUser, "update", "user", selectedUser, { field: "password", note: "Password reset by admin" });
    setNewPw(""); setPwMsg("Password updated!");
    setTimeout(() => setPwMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const saveRegions = () => {
    const regions = editRegions.split(",").map(r => r.trim().toLowerCase()).filter(Boolean);
    const states = editStates.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
    const updatedTeam = team.map(s => s.id === selectedUser ? { ...s, regions, states } : s);
    commitTeam(updatedTeam);
    auditLog?.(currentUser, "update", "user", selectedUser, { field: "regions", regions, states });
    setRegionMsg("Regions updated!");
    setTimeout(() => setRegionMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const saveContact = () => {
    const updatedTeam = team.map(s => s.id === selectedUser ? { ...s, phone: editPhone.trim(), email: editEmail.trim() } : s);
    commitTeam(updatedTeam);
    auditLog?.(currentUser, "update", "user", selectedUser, { field: "contact", phone: editPhone.trim(), email: editEmail.trim() });
    setContactMsg("Contact info updated!");
    setTimeout(() => setContactMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const addNewUser = () => {
    const { displayName, username, password, phone, email, regions, states } = newUser;
    if (!displayName.trim() || !username.trim() || !password.trim()) { setAddMsg("Name, username, and password are required"); return; }
    const pwError = validatePassword(password);
    if (pwError) { setAddMsg(pwError); return; }
    if (users.some(u => u.username === username)) { setAddMsg("Username already exists"); return; }
    const salesId = username.toLowerCase().replace(/[^a-z0-9]/g, "");
    const avatar = displayName.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
    const color = AVATAR_COLORS[team.length % AVATAR_COLORS.length];
    const regionList = regions.split(",").map(r => r.trim().toLowerCase()).filter(Boolean);
    const stateList = states.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);

    // Add to users (store hashed password, never plaintext)
    const newUserObj = { username: salesId, passwordHash: hashPasswordSync(password), role: "sales", salesId, displayName };
    const updatedUsers = [...users, newUserObj];
    setUsers(updatedUsers);
    lsSet(LS_KEYS.users, updatedUsers);

    // Add to sales team
    const newTeamMember = { id: salesId, name: displayName, phone: phone || "", email: email || "", avatar, color, regions: regionList, states: stateList };
    const updatedTeam = [...team, newTeamMember];
    commitTeam(updatedTeam);

    // Set default permissions
    const updatedPerms = { ...perms, [salesId]: { ...DEFAULT_PERMISSIONS.sales } };
    setPerms(updatedPerms);
    lsSet(LS_KEYS.permissions, updatedPerms);

    auditLog?.(currentUser, "create", "user", salesId, { displayName, note: "New sales user created by admin" });
    setNewUser({ displayName: "", username: "", password: "", phone: "", email: "", regions: "", states: "" });
    setAddMsg("");
    setShowAddUser(false);
    setSelectedUser(salesId);
    selectUser(salesId);
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>User Management</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Manage users, permissions, export access, and lockout</p>
        </div>
        <Btn onClick={() => { setShowAddUser(true); setAddMsg(""); setNewUser({ displayName: "", username: "", password: "", phone: "", email: "", regions: "", states: "" }); }}>
          <UserPlus size={14} /> Add New User
        </Btn>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 16 }}>
        {/* User List */}
        <Card style={{ padding: 16 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Sales Team ({users.filter(u => u.role !== "admin").length})</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {users.filter(u => u.role !== "admin").map(u => {
              const active = selectedUser === u.username;
              const sp = team.find(s => s.id === u.salesId);
              return (
                <button key={u.username} onClick={() => selectUser(u.username)}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 8, border: "none", cursor: "pointer",
                    background: active ? T.accentDim : "transparent", color: active ? T.accent : u.locked ? T.hot : T.text, textAlign: "left", fontFamily: "inherit", fontSize: 13, fontWeight: active ? 700 : 400, opacity: u.locked ? 0.6 : 1 }}>
                  {sp ? <SpAvatar salesTeam={team} spId={sp.id} size={24} /> : <div style={{ width: 24, height: 24, borderRadius: "50%", background: T.surface, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: T.muted }}>{u.displayName?.slice(0, 2)}</div>}
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 600 }}>{u.displayName}</p>
                    <p style={{ margin: 0, fontSize: 10, color: T.muted }}>{u.username}</p>
                  </div>
                  {u.locked && <span style={{ background: T.hotDim, color: T.hot, fontSize: 8, fontWeight: 800, padding: "2px 6px", borderRadius: 10, border: `1px solid ${T.hot}30` }}>LOCKED</span>}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Permissions Panel */}
        <Card style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h3 style={{ color: T.text, fontSize: 16, fontWeight: 700, margin: 0 }}>{selUserData?.displayName}</h3>
                {selUserData?.locked && <span style={{ background: T.hotDim, color: T.hot, fontSize: 10, fontWeight: 700, padding: "2px 10px", borderRadius: 20, border: `1px solid ${T.hot}30` }}>LOCKED</span>}
              </div>
              <p style={{ color: T.muted, fontSize: 12, margin: "2px 0 0" }}>Role: {selUserData?.role} · Username: {selectedUser}</p>
            </div>
            <button onClick={toggleLock}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, border: `1px solid ${selUserData?.locked ? T.green + "40" : T.hot + "40"}`, cursor: "pointer",
                background: selUserData?.locked ? T.greenDim : T.hotDim, color: selUserData?.locked ? T.green : T.hot, fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}>
              {selUserData?.locked ? <><Lock size={13} /> Unlock User</> : <><Lock size={13} /> Lock Out User</>}
            </button>
          </div>

          {/* Password Reset */}
          <div style={{ display: "flex", gap: 8, marginBottom: 16, alignItems: "flex-end" }}>
            <div style={{ flex: 1 }}>
              <Input label="Reset Password" type="text" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="Min 12 chars · mixed case · number · symbol" />
            </div>
            <Btn variant="ghost" onClick={resetPassword} style={{ padding: "9px 14px" }}><Key size={13} /> Reset</Btn>
            {pwMsg && <span style={{ color: pwMsg.includes("updated") ? T.green : T.hot, fontSize: 11, fontWeight: 600 }}>{pwMsg}</span>}
          </div>

          {/* Contact Info */}
          {selTeamMember && (
            <div style={{ marginBottom: 16, padding: "14px 16px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Contact Information</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                <Input label="Phone" value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="+91 98765 XXXXX" />
                <Input label="Email" value={editEmail} onChange={e => setEditEmail(e.target.value)} placeholder="name@trilokinfratech.com" />
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Btn variant="ghost" onClick={saveContact} style={{ padding: "7px 14px" }}><Phone size={13} /> Save Contact</Btn>
                {contactMsg && <span style={{ color: T.green, fontSize: 11, fontWeight: 600 }}>{contactMsg}</span>}
              </div>
            </div>
          )}

          {/* Region / City Assignment */}
          {selTeamMember && (
            <div style={{ marginBottom: 16, padding: "14px 16px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Region / City Assignment</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Input label="Cities / Regions (comma separated)" value={editRegions} onChange={e => setEditRegions(e.target.value)} placeholder="e.g. surat, valsad, navsari, bharuch" />
                <Input label="States (comma separated)" value={editStates} onChange={e => setEditStates(e.target.value)} placeholder="e.g. gujarat, rajasthan" />
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Btn variant="ghost" onClick={saveRegions} style={{ padding: "7px 14px" }}><MapPin size={13} /> Save Regions</Btn>
                  {regionMsg && <span style={{ color: T.green, fontSize: 11, fontWeight: 600 }}>{regionMsg}</span>}
                </div>
              </div>
            </div>
          )}

          {/* Monthly Sales Target */}
          {selTeamMember && (
            <div style={{ marginBottom: 16, padding: "14px 16px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Monthly Sales Target</p>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
                <div style={{ flex: 1 }}>
                  <Input label="Target Amount (₹)" type="number" value={editTarget} onChange={e => { setEditTarget(e.target.value); const targets = { ...lsGet(LS_KEYS.salesTargets, SEED_SALES_TARGETS), [selectedUser]: Number(e.target.value) || 0 }; lsSet(LS_KEYS.salesTargets, targets); }} placeholder="e.g. 10000000" />
                </div>
                <div style={{ paddingBottom: 2 }}>
                  <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>Current: <strong style={{ color: T.accent, fontFamily: "Space Mono, monospace" }}>{fmt(Number(editTarget) || 0)}</strong></p>
                </div>
              </div>
            </div>
          )}

          {/* Export Data Toggle */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", marginBottom: 16, background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
            <div>
              <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>Export Data</p>
              <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>Allow this user to export CSV files and download data</p>
            </div>
            <button onClick={toggleExport}
              style={{ background: selPerms.canExport ? T.greenDim : T.surface, border: `1px solid ${selPerms.canExport ? T.green + "40" : T.border}`, borderRadius: 8, padding: "6px 16px", cursor: "pointer", color: selPerms.canExport ? T.green : T.muted, fontSize: 11, fontWeight: 700, fontFamily: "inherit", minWidth: 60 }}>
              {selPerms.canExport ? "ON" : "OFF"}
            </button>
          </div>

          {/* Page Permissions */}
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Page Permissions</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px", gap: 0, borderRadius: 8, overflow: "hidden", border: `1px solid ${T.border}` }}>
            <div style={{ background: T.surface, padding: "8px 12px", borderBottom: `1px solid ${T.border}` }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, margin: 0 }}>PAGE</p>
            </div>
            <div style={{ background: T.surface, padding: "8px 12px", borderBottom: `1px solid ${T.border}`, textAlign: "center" }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, margin: 0 }}>VIEW</p>
            </div>
            <div style={{ background: T.surface, padding: "8px 12px", borderBottom: `1px solid ${T.border}`, textAlign: "center" }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, margin: 0 }}>EDIT</p>
            </div>
            {[...ALL_PAGES, "activity"].map(page => {
              const canV = (selPerms.viewPages || []).includes(page);
              const canE = (selPerms.editPages || []).includes(page);
              return [
                <div key={page + "l"} style={{ padding: "8px 12px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center" }}>
                  <span style={{ color: T.text, fontSize: 12 }}>{PAGE_LABELS[page] || page}</span>
                </div>,
                <div key={page + "v"} style={{ padding: "8px 12px", borderBottom: `1px solid ${T.border}`, textAlign: "center" }}>
                  <button onClick={() => togglePerm("viewPages", page)} style={{ background: canV ? T.greenDim : T.surface, border: `1px solid ${canV ? T.green + "40" : T.border}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: canV ? T.green : T.muted, fontSize: 10, fontWeight: 700, fontFamily: "inherit" }}>
                    {canV ? "ON" : "OFF"}
                  </button>
                </div>,
                <div key={page + "e"} style={{ padding: "8px 12px", borderBottom: `1px solid ${T.border}`, textAlign: "center" }}>
                  <button onClick={() => togglePerm("editPages", page)} style={{ background: canE ? T.accentDim : T.surface, border: `1px solid ${canE ? T.accent + "40" : T.border}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: canE ? T.accent : T.muted, fontSize: 10, fontWeight: 700, fontFamily: "inherit" }}>
                    {canE ? "ON" : "OFF"}
                  </button>
                </div>,
              ];
            })}
          </div>
        </Card>
      </div>

      {/* Add New User Modal */}
      {showAddUser && (
        <div role="dialog" aria-label="Add new sales user" style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX }}>
          <Card style={{ width: 480, padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 700, margin: 0 }}>Add New Sales User</h3>
              <button aria-label="Close" onClick={() => setShowAddUser(false)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 18 }}>&times;</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={S.grid2}>
                <Input label="Full Name *" value={newUser.displayName} onChange={e => setNewUser(p => ({ ...p, displayName: e.target.value }))} placeholder="e.g. Amit Bhai" />
                <Input label="Username *" value={newUser.username} onChange={e => setNewUser(p => ({ ...p, username: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "") }))} placeholder="e.g. amit" />
              </div>
              <div style={S.grid2}>
                <Input label="Password *" type="text" value={newUser.password} onChange={e => setNewUser(p => ({ ...p, password: e.target.value }))} placeholder="Min 12 chars · mixed case · number · symbol" />
                <Input label="Phone" value={newUser.phone} onChange={e => setNewUser(p => ({ ...p, phone: e.target.value }))} placeholder="+91 98765 XXXXX" />
              </div>
              <Input label="Email" value={newUser.email} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))} placeholder="name@trilokinfratech.com" />
              <Input label="Cities / Regions (comma separated)" value={newUser.regions} onChange={e => setNewUser(p => ({ ...p, regions: e.target.value }))} placeholder="e.g. ahmedabad, gandhinagar, rajkot" />
              <Input label="States (comma separated)" value={newUser.states} onChange={e => setNewUser(p => ({ ...p, states: e.target.value }))} placeholder="e.g. gujarat, rajasthan" />
              {addMsg && <p style={{ color: T.hot, fontSize: 12, margin: 0, fontWeight: 600 }}>{addMsg}</p>}
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
                <Btn variant="ghost" onClick={() => setShowAddUser(false)}>Cancel</Btn>
                <Btn onClick={addNewUser}><UserPlus size={13} /> Create User</Btn>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
