/**
 * Auth context — surfaces the current user, role checks, and the
 * `auditLog` helper to every page in the app.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 monolith
 * breakup. The PROVIDER stays inline in AppMain (it owns the auth
 * state — current user, login/logout reducers, etc.); only the context
 * object and the `useAuth` consumer hook live here, which is enough for
 * every leaf page and widget to import without a path back through the
 * monolith.
 *
 * Provider shape (set by AppMain):
 *   {
 *     currentUser:     { username, displayName, role, salesId, … } | null,
 *     login:           (username, password) => Promise<boolean>,
 *     logout:          () => void,
 *     canView:         (page: string) => boolean,
 *     canEdit:         (module: string) => boolean,
 *     canExport:       () => boolean,
 *     changePassword:  (oldPw, newPw) => Promise<{ok, error?}>,
 *     auditLog:        (user, action, entity, entityId, details?) => void,
 *   }
 */
import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

/**
 * Consume the auth context. Returns whatever AppMain provides via
 * `<AuthContext.Provider value={…}>` (see provider shape above).
 *
 * @returns {object} the auth context value
 */
export const useAuth = () => useContext(AuthContext);
