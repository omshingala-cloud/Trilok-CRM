/**
 * Sales-team lookup helpers.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 5
 * monolith breakup. The monolith historically defined `getSalesperson(id)`
 * as a closure over the module-scope `SALES_TEAM` `let` — that worked
 * because every read happened in the same file, but it made the function
 * impossible to import without dragging the global with it.
 *
 * The version here takes the team list as a parameter, which:
 *   1. Lets extracted pages/components call it without needing a back-door
 *      to the monolith's runtime state.
 *   2. Makes it trivially unit-testable (pass in a fake team).
 *   3. Removes one of the implicit globals that made past extractions
 *      brittle.
 *
 * The monolith call sites now read `getSalesperson(SALES_TEAM, id)` — the
 * `let` still lives in the monolith for now (it gets reassigned on login
 * by `getSalesTeam()`), but every consumer is one hop closer to receiving
 * it as a prop / context value.
 */

/**
 * @typedef {Object} SalesPerson
 * @property {string} id
 * @property {string} name
 * @property {string} color
 * @property {string} avatar
 */

/**
 * Looks up a salesperson by id in the given team list. Falls back to the
 * first member when there's no match — matches the legacy behaviour where
 * an unknown id rendered as the default salesperson rather than blanking
 * out a row.
 *
 * Returns `null` only when the team itself is empty (an unrecoverable
 * state — the caller decides whether to render a placeholder or skip).
 *
 * @param {SalesPerson[]} salesTeam
 * @param {string | null | undefined} id
 * @returns {SalesPerson | null}
 */
export const getSalesperson = (salesTeam, id) => {
  if (!salesTeam || salesTeam.length === 0) return null;
  return salesTeam.find(s => s.id === id) || salesTeam[0];
};
