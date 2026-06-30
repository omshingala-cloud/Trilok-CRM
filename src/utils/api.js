/**
 * API client for Trilok CRM backend.
 *
 * Backend lives at https://trilok-crm-api.vercel.app (Vercel Serverless Functions).
 * Auth flow: POST /api/auth/login → { token, user, permissions }
 * Subsequent requests carry the token in the Authorization header.
 */

// Base URL — can be overridden via Vite env var for local development
const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'https://trilok-crm-api.vercel.app';

const TOKEN_STORAGE_KEY = 'trilok_api_token';

/** Read the JWT token from localStorage (returns null if absent). */
export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

/** Persist the JWT token. */
export const setToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    /* private browsing / quota */
  }
};

/** Clear the stored token (used on logout / 401). */
export const clearToken = () => setToken(null);

/**
 * Wipe every cached data blob from localStorage while leaving auth alone.
 *
 * Belt-and-braces companion to the LoginPage-level cleanup: anywhere we
 * persist a new JWT we also nuke stale data caches so the next page render
 * draws from the API instead of last session's localStorage.
 *
 * Preserves: JWT, local user table, permissions, session metadata, RBAC
 * roles, and pure config (lead stages, company profile, etc.) — anything
 * users need to log in offline if the API is unreachable.
 */
const AUTH_PRESERVE_KEYS = new Set([
  TOKEN_STORAGE_KEY,
  'trilok_users',
  'trilok_permissions',
  'trilok_session',
  'trilok_user_roles',
  'trilok_lead_stages',
  'trilok_company_profile',
  'trilok_notification_prefs',
  'trilok_terms_conditions',
  'trilok_sales_targets',
  'trilok_smtp_config',
  'trilok_email_templates',
]);

export const purgeDataCache = () => {
  try {
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith('trilok_') && !AUTH_PRESERVE_KEYS.has(key)) {
        toRemove.push(key);
      }
    }
    toRemove.forEach(k => localStorage.removeItem(k));
  } catch {
    /* private-mode / quota — best effort */
  }
};

/**
 * Low-level fetch wrapper. Adds JSON headers, attaches Authorization
 * when a token is present, and parses the JSON response.
 *
 * Returns { ok, status, data, error } so callers don't have to throw/catch.
 */
const request = async (path, { method = 'GET', body, signal } = {}) => {
  const url = `${API_BASE_URL}${path}`;
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });

    let data = null;
    try {
      data = await res.json();
    } catch {
      /* Response was not JSON (e.g., 502 from Vercel) */
    }

    if (!res.ok) {
      // Auto-clear token on 401 so the app falls back to the login screen.
      if (res.status === 401) clearToken();
      // Flatten the backend Zod `flatten()` error tree into a readable
      // suffix so toasts surface WHICH field is wrong, not just
      // "Invalid request body". The errorHandler middleware only
      // includes `details` on 4xx responses, never 5xx.
      const baseMessage = data?.error || data?.message || `Request failed (${res.status})`;
      const fieldErrors = data?.details?.fieldErrors;
      let suffix = '';
      if (fieldErrors && typeof fieldErrors === 'object') {
        const parts = Object.entries(fieldErrors)
          .filter(([, msgs]) => Array.isArray(msgs) && msgs.length > 0)
          .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`);
        if (parts.length > 0) suffix = ` — ${parts.join('; ')}`;
      }
      // Some routes return top-level form errors (non-field) too.
      const formErrors = data?.details?.formErrors;
      if (Array.isArray(formErrors) && formErrors.length > 0) {
        suffix += ` (${formErrors.join('; ')})`;
      }
      return {
        ok: false,
        status: res.status,
        data: null,
        error: `${baseMessage}${suffix}`,
      };
    }

    return { ok: true, status: res.status, data, error: null };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: err?.message || 'Network error',
    };
  }
};

// ── Auth endpoints ───────────────────────────────────────────────────────────

/**
 * Log in with username + password.
 * On success the JWT is persisted and the backend payload is returned.
 *
 * Response shape: { success, data: { token, user, permissions } }
 */
export const apiLogin = async (username, password) => {
  const result = await request('/api/auth/login', {
    method: 'POST',
    body: { username, password },
  });

  if (!result.ok) return result;

  const payload = result.data?.data || result.data;
  if (payload?.token) {
    // Belt-and-braces: drop any stale data cache before persisting the new
    // JWT so the next page render always pulls fresh data from the API.
    purgeDataCache();
    setToken(payload.token);
  }

  return { ok: true, status: result.status, data: payload, error: null };
};

/** Change the logged-in user's password through the backend. */
export const apiChangePassword = (oldPassword, newPassword) =>
  request('/api/auth/change-password', {
    method: 'POST',
    body: { oldPassword, newPassword },
  });

// ── Generic CRUD helpers ─────────────────────────────────────────────────────
// These thin wrappers make it easy to call any backend route from the UI.

export const apiGet = (path) => request(path);
export const apiPost = (path, body) => request(path, { method: 'POST', body });
export const apiPut = (path, body) => request(path, { method: 'PUT', body });
export const apiDelete = (path) => request(path, { method: 'DELETE' });

// ── Domain endpoint helpers ──────────────────────────────────────────────────
// Backend response shape: { success, data, error }. These helpers unwrap the
// envelope so callers just receive the array/object they care about, falling
// back to a sensible default if the request fails.

const unwrap = async (promise, fallback) => {
  const res = await promise;
  if (!res.ok) return { ok: false, data: fallback, error: res.error };
  // Backend wraps payload in { success, data }, but some routes return raw arrays.
  const payload = res.data?.data !== undefined ? res.data.data : res.data;
  return { ok: true, data: payload ?? fallback, error: null };
};

// ── GET enrichers ───────────────────────────────────────────────────────────
// The Lead UI reads top-level `product`, `productSize`, and `qty` fields that
// don't exist in the backend Lead schema (where the data lives in the
// `products` relation). After the backend returns leads we re-derive those
// flat fields from `products[0]` so the lead list, kanban, and detail views
// render the same as locally-created leads.
const enrichLead = (lead) => {
  if (!lead) return lead;
  const primary = Array.isArray(lead.products) && lead.products.length ? lead.products[0] : null;
  return {
    ...lead,
    products: lead.products || [],
    product: lead.product ?? primary?.product ?? '',
    productSize: lead.productSize ?? primary?.size ?? '',
    qty: lead.qty ?? (Array.isArray(lead.products) ? lead.products.reduce((s, p) => s + (Number(p.qty) || 0), 0) : 0),
  };
};

// Reads
export const apiGetLeads = async () => {
  const res = await unwrap(apiGet('/api/leads'), []);
  return { ...res, data: Array.isArray(res.data) ? res.data.map(enrichLead) : [] };
};
export const apiGetProducts = () => unwrap(apiGet('/api/products'), []);
export const apiGetTasks = () => unwrap(apiGet('/api/tasks'), []);
/** Ensure every quotation has a well-shaped items/totals structure.
 *  Backend now returns nested `items` via the QuotationItem relation.
 *  This enricher is a no-op for properly shaped rows but still handles
 *  legacy flat rows (product/qty/rate columns) that may exist in the DB. */
const enrichQuotation = (q) => {
  if (!q) return q;
  // Already has nested items + totals from the new schema → pass through.
  if (Array.isArray(q.items) && q.items.length > 0 && q.grandTotal != null) return q;
  // Legacy fallback: reconstruct from flat single-row columns.
  const items = q.product
    ? [{ product: q.product, unit: 'RMTR', size: q.size || '', qty: Number(q.qty) || 0, rate: Number(q.rate) || 0, amount: (Number(q.qty) || 0) * (Number(q.rate) || 0) }]
    : [];
  const subtotal = items.reduce((s, it) => s + (it.amount || 0), 0);
  const gstPercent = Number(q.gstPercent) || 18;
  const gstAmount = Number(q.gstAmount) || Math.round(subtotal * gstPercent / 100);
  const grandTotal = Number(q.grandTotal) || Number(q.total) || (subtotal + gstAmount);
  return { ...q, items, subtotal, gstPercent, gstAmount, grandTotal };
};
export const apiGetQuotations = async () => {
  const res = await unwrap(apiGet('/api/quotations'), []);
  return { ...res, data: Array.isArray(res.data) ? res.data.map(enrichQuotation) : [] };
};
export const apiGetPayments = () => unwrap(apiGet('/api/payments'), []);
export const apiGetDispatches = () => unwrap(apiGet('/api/dispatches'), []);
export const apiGetSalesTeam = () => unwrap(apiGet('/api/sales-team'), []);
export const apiGetUsers = () => unwrap(apiGet('/api/users'), []);
export const apiGetActivityLog = () => unwrap(apiGet('/api/activity-log'), []);
export const apiGetOpportunities = () => unwrap(apiGet('/api/opportunities'), []);

// ── Request-body sanitizers ─────────────────────────────────────────────────
// The frontend lead/task/quotation objects carry several local-only fields
// (UI-derived primary product, qty totals, conversion metadata, etc.) that
// are NOT in the Prisma schema. Sending them as-is causes Prisma to throw
// "Unknown arg" errors and the row never persists.
//
// Phase 3 update: Lead / Task / Dispatch ids are now UUID strings generated
// client-side (via `crypto.randomUUID()`), so we KEEP the `id` field in the
// POST body. The backend honours the supplied id; if absent, Prisma's
// `@default(uuid())` fills one in. No more reconciliation of temp ids.
//
// Quotations use STRING ids generated client-side (e.g. "TI-Q-2026-001"),
// same pattern as everything else now.

const pick = (obj, keys) => {
  const out = {};
  for (const k of keys) if (obj?.[k] !== undefined) out[k] = obj[k];
  return out;
};

/**
 * Trim every string-valued property of an object (shallow). Defends against
 * a class of "Invalid request body — email: Invalid email address" failures
 * caused by users (or copy-paste) leaving trailing whitespace in form inputs.
 * The backend Zod schemas validate emails strictly (`z.string().email()`),
 * so an email like "user@x.com " is rejected before the server ever sees the
 * real value.
 */
const trimStrings = (obj) => {
  const out = {};
  for (const k in obj) {
    const v = obj[k];
    out[k] = typeof v === 'string' ? v.trim() : v;
  }
  return out;
};

// Backend Lead model columns (now includes id — see header above).
const LEAD_FIELDS = [
  'id',
  'company', 'contact', 'phone', 'email', 'type', 'stage', 'value',
  'location', 'lastContact', 'nextFollowUp', 'notes', 'customerType',
  'source', 'assignedTo', 'createdDate', 'quotationSentDate',
  'converted', 'convertedDate',
];
const sanitizeLead = (lead) => {
  const out = trimStrings(pick(lead, LEAD_FIELDS));
  // `value` must be numeric; some flows store strings.
  if (out.value !== undefined) out.value = Number(out.value) || 0;
  // Reshape products[] to match the LeadProduct schema (product + qty only).
  if (Array.isArray(lead?.products)) {
    out.products = lead.products
      .filter(p => p && p.product)
      .map(p => ({ product: String(p.product).trim(), qty: Number(p.qty) || 0 }));
  }
  return out;
};

// Backend Task model columns.
const TASK_FIELDS = ['id', 'title', 'dueDate', 'priority', 'done', 'company', 'description'];
const sanitizeTask = (task) => trimStrings(pick(task, TASK_FIELDS));

// Backend Dispatch model columns. `leadId` is now a UUID string (was Int
// before Phase 3); the Number(...) coercion would corrupt it now, so it's
// gone. `id` is included so the client-generated UUID flows through.
const DISPATCH_FIELDS = [
  'id', 'leadId', 'qty', 'dispatchDate', 'transporter', 'vehicleNo',
  'driverName', 'driverPhone', 'challanNo', 'notes',
];
const sanitizeDispatch = (d) => {
  const out = trimStrings(pick(d, DISPATCH_FIELDS));
  if (out.qty !== undefined) out.qty = Number(out.qty) || 0;
  return out;
};

// Quotation now uses a rich schema with nested QuotationItem rows.
const QUOTATION_FIELDS = [
  'id', 'company', 'contact', 'phone', 'email', 'location',
  'subtotal', 'gstPercent', 'gstAmount', 'grandTotal',
  'status', 'date', 'validTill', 'assignedTo',
  'notes', 'termsConditions', 'createdDate', 'updatedDate',
  'preparedByName', 'preparedByPhone', 'preparedByEmail',
];
const QUOTATION_ITEM_FIELDS = ['product', 'unit', 'size', 'qty', 'rate', 'amount'];
const sanitizeQuotation = (q) => {
  const out = trimStrings(pick(q, QUOTATION_FIELDS));
  // Ensure numeric fields are numbers.
  if (out.subtotal !== undefined) out.subtotal = Number(out.subtotal) || 0;
  if (out.gstPercent !== undefined) out.gstPercent = Number(out.gstPercent) || 18;
  if (out.gstAmount !== undefined) out.gstAmount = Number(out.gstAmount) || 0;
  if (out.grandTotal !== undefined) out.grandTotal = Number(out.grandTotal) || 0;
  // Sanitize nested items array for the QuotationItem relation.
  if (Array.isArray(q?.items)) {
    out.items = q.items
      .filter(it => it && it.product)
      .map(it => {
        const item = trimStrings(pick(it, QUOTATION_ITEM_FIELDS));
        item.qty = Number(item.qty) || 0;
        item.rate = Number(item.rate) || 0;
        item.amount = Number(item.amount) || (item.qty * item.rate);
        return item;
      });
  }
  return out;
};

// Payment uses a string id (like quotations).
const PAYMENT_FIELDS = ['id', 'company', 'amount', 'type', 'status', 'date', 'dueDate'];
const sanitizePayment = (p) => {
  const out = trimStrings(pick(p, PAYMENT_FIELDS));
  if (out.amount !== undefined) out.amount = Number(out.amount) || 0;
  return out;
};

// Backend Opportunity model columns. `leadId` is a UUID string (or null for
// manually-created opps); numeric fields are coerced.
const OPPORTUNITY_FIELDS = [
  'id', 'name', 'company', 'contact', 'phone', 'email', 'amount', 'stage',
  'probability', 'weightedAmount', 'assignedTo', 'expectedClose', 'source',
  'notes', 'organizationId', 'contactId', 'createdDate', 'updatedDate', 'leadId',
];
const sanitizeOpportunity = (o) => {
  const out = trimStrings(pick(o, OPPORTUNITY_FIELDS));
  if (out.amount !== undefined) out.amount = Number(out.amount) || 0;
  if (out.probability !== undefined) out.probability = Number(out.probability) || 0;
  if (out.weightedAmount !== undefined) out.weightedAmount = Number(out.weightedAmount) || 0;
  return out;
};

// Writes (called fire-and-forget from UI handlers so failures don't block UX)
export const apiCreateLead = (lead) => unwrap(apiPost('/api/leads', sanitizeLead(lead)), null);
export const apiUpdateLead = (id, lead) => unwrap(apiPut(`/api/leads/${id}`, sanitizeLead(lead)), null);
export const apiDeleteLead = (id) => unwrap(apiDelete(`/api/leads/${id}`), null);

export const apiCreateOpportunity = (o) => unwrap(apiPost('/api/opportunities', sanitizeOpportunity(o)), null);
export const apiUpdateOpportunity = (id, o) => unwrap(apiPut(`/api/opportunities/${id}`, sanitizeOpportunity(o)), null);
export const apiDeleteOpportunity = (id) => unwrap(apiDelete(`/api/opportunities/${id}`), null);

export const apiCreateTask = (task) => unwrap(apiPost('/api/tasks', sanitizeTask(task)), null);
export const apiUpdateTask = (id, task) => unwrap(apiPut(`/api/tasks/${id}`, sanitizeTask(task)), null);
export const apiDeleteTask = (id) => unwrap(apiDelete(`/api/tasks/${id}`), null);

export const apiCreateQuotation = (q) => unwrap(apiPost('/api/quotations', sanitizeQuotation(q)), null);
export const apiUpdateQuotation = (id, q) => unwrap(apiPut(`/api/quotations/${id}`, sanitizeQuotation(q)), null);
export const apiDeleteQuotation = (id) => unwrap(apiDelete(`/api/quotations/${id}`), null);

export const apiCreatePayment = (p) => unwrap(apiPost('/api/payments', sanitizePayment(p)), null);
export const apiUpdatePayment = (id, p) => unwrap(apiPut(`/api/payments/${id}`, sanitizePayment(p)), null);
export const apiDeletePayment = (id) => unwrap(apiDelete(`/api/payments/${id}`), null);

export const apiCreateDispatch = (d) => unwrap(apiPost('/api/dispatches', sanitizeDispatch(d)), null);
export const apiUpdateDispatch = (id, d) => unwrap(apiPut(`/api/dispatches/${id}`, sanitizeDispatch(d)), null);
export const apiDeleteDispatch = (id) => unwrap(apiDelete(`/api/dispatches/${id}`), null);

// ── Convenience: check connectivity ──────────────────────────────────────────

export const apiHealth = () => request('/api/health');

export const API_BASE = API_BASE_URL;
