/**
 * Dashboard metric helpers.
 *
 * The KPI cards used to show hardcoded "+24% / +38% vs last month" deltas.
 * These compute the real month-over-month change from the live data instead.
 */

/** Parse a date string (YYYY-MM-DD or full ISO); null if unparseable/empty. */
const parseDate = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

/**
 * Month-over-month % change in a summed value: items dated in the current
 * calendar month vs the previous one.
 *
 * Returns `null` when there is no prior-month baseline (lastSum <= 0) so the
 * UI can hide the delta rather than show a misleading "+100%" / "+0%".
 *
 * @param {Array<object>} items
 * @param {(item: object) => string|Date|null|undefined} getDate
 * @param {(item: object) => number} getValue
 * @param {Date} [now]
 * @returns {number|null} rounded integer percent (may be negative), or null
 */
export function monthOverMonthDelta(items, getDate, getValue, now = new Date()) {
  if (!Array.isArray(items)) return null;
  const thisStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  let thisSum = 0;
  let lastSum = 0;
  for (const it of items) {
    const d = parseDate(getDate(it));
    if (!d) continue;
    const v = Number(getValue(it)) || 0;
    if (d >= thisStart) thisSum += v;
    else if (d >= lastStart && d < thisStart) lastSum += v;
  }

  if (lastSum <= 0) return null;
  return Math.round(((thisSum - lastSum) / lastSum) * 100);
}
