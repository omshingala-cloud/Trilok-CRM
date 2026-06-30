/**
 * Tests for the dashboard month-over-month delta helper (replaces the old
 * hardcoded "+24% / +38% vs last month").
 */
import { describe, it, expect } from "vitest";
import { monthOverMonthDelta } from "../src/utils/dashboard-metrics.js";

// Fixed "now" = 15 Jun 2026 → this month = June, last month = May.
const NOW = new Date(2026, 5, 15);
const getDate = (x) => x.date;
const getValue = (x) => x.value;

describe("monthOverMonthDelta", () => {
  it("computes a positive month-over-month increase", () => {
    const items = [
      { date: "2026-06-10", value: 120 }, // this month
      { date: "2026-05-10", value: 100 }, // last month
    ];
    expect(monthOverMonthDelta(items, getDate, getValue, NOW)).toBe(20);
  });

  it("computes a negative change (decline)", () => {
    const items = [
      { date: "2026-06-10", value: 80 },
      { date: "2026-05-10", value: 100 },
    ];
    expect(monthOverMonthDelta(items, getDate, getValue, NOW)).toBe(-20);
  });

  it("returns null when there is no prior-month baseline", () => {
    const items = [{ date: "2026-06-10", value: 500 }]; // this month only
    expect(monthOverMonthDelta(items, getDate, getValue, NOW)).toBeNull();
  });

  it("ignores items outside the current and previous month", () => {
    const items = [
      { date: "2026-06-10", value: 120 },
      { date: "2026-05-10", value: 100 },
      { date: "2026-04-10", value: 9999 }, // April — ignored
      { date: "2026-01-01", value: 9999 }, // ignored
    ];
    expect(monthOverMonthDelta(items, getDate, getValue, NOW)).toBe(20);
  });

  it("skips items with missing/unparseable dates", () => {
    const items = [
      { date: "2026-06-10", value: 120 },
      { date: "2026-05-10", value: 100 },
      { date: null, value: 9999 },
      { date: "", value: 9999 },
      { date: "not-a-date", value: 9999 },
    ];
    expect(monthOverMonthDelta(items, getDate, getValue, NOW)).toBe(20);
  });

  it("returns null for non-array input", () => {
    expect(monthOverMonthDelta(undefined, getDate, getValue, NOW)).toBeNull();
  });
});
