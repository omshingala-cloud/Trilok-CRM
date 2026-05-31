/**
 * Runtime singletons that used to live as `let` globals in the
 * top-level monolith (`trilok-infratech-crm.jsx`). Promoted out in
 * Phase 4 R17 — the monolith is gone, so the mutable bindings need
 * their own home where AppMain + the rest of the tree can reach them.
 *
 * ESM live-binding semantics preserve the original semantics: a
 * consumer that does `import { SALES_TEAM } from "../runtime-globals.js"`
 * reads the latest reassigned value because the binding (not the
 * snapshot) is what gets imported.
 *
 * Mutations must go through the exported setters — direct re-assignment
 * to an imported binding from outside this module is forbidden by ESM
 * and would silently no-op in some bundler configurations.
 */
import { lsGet, lsSet } from "./utils/storage.js";
import { LS_KEYS, DEFAULT_SALES_TEAM } from "./constants.js";
import { DEFAULT_PRODUCT_LIST } from "./data/products-catalog.js";

/** Read the persisted sales-team list, falling back to the seeded defaults. */
export const getSalesTeam = () => lsGet(LS_KEYS.salesTeam, DEFAULT_SALES_TEAM);

/**
 * Mutable singleton — admins edit it from Settings → User Management.
 * Initialised from localStorage (or defaults) at module-load time, then
 * refreshed once by initAuth after migrations complete.
 */
export let SALES_TEAM = getSalesTeam();

/** Setter for the sales-team binding. Use from AppMain / Settings callbacks. */
export const setSalesTeam = (next) => { SALES_TEAM = next; };

/**
 * Mutable singleton — admins edit it from the Product Catalog page.
 * Initialised from localStorage (raw 4-tuple rows or full objects) and
 * normalised into the {name, category, unit, id} object shape every page
 * downstream expects.
 */
export let PRODUCT_LIST = (lsGet(LS_KEYS.products, null) || DEFAULT_PRODUCT_LIST)
  .map((p) => (Array.isArray(p) ? { name: p[0], category: p[1], unit: p[2], id: p[3] } : p));

/**
 * Setter for the product-list binding. Persists to localStorage as a
 * side-effect — keeps the in-memory binding and the storage cache in lockstep.
 */
export const setProductList = (next) => {
  PRODUCT_LIST = next;
  lsSet(LS_KEYS.products, next);
};
