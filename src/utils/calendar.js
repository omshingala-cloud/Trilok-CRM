/**
 * Calendar helpers.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 6
 * monolith breakup. These are pure date/event utilities used by the
 * Calendar page (and only the Calendar page today) — kept in their own
 * module so the page extraction is a clean cut and the helpers are
 * unit-testable in isolation.
 *
 * All week-related helpers treat **Monday as the start of the week**
 * (matching the legacy behaviour). The Date instances returned/consumed
 * are local-time Dates, not UTC — consistent with how the legacy code
 * computed cell positions in the month grid.
 */
import {
  Users, PhoneCall, Bell, MapPin, Truck, Tag,
} from 'lucide-react';

/**
 * Visual config per event type. The Calendar page uses these to colour
 * cells/badges and to pick an icon for the type dropdown.
 */
export const EVENT_TYPES = {
  meeting:   { label: 'Meeting',    color: '#1a8cff', icon: Users },
  call:      { label: 'Call',       color: '#00d97e', icon: PhoneCall },
  followup:  { label: 'Follow-up',  color: '#ff8c00', icon: Bell },
  sitevisit: { label: 'Site Visit', color: '#9b5de5', icon: MapPin },
  delivery:  { label: 'Delivery',   color: '#00c8e0', icon: Truck },
  custom:    { label: 'Custom',     color: '#6b8aaa', icon: Tag },
};

/**
 * Returns a 42-cell array of Date instances for the month grid. The first
 * cell is the Monday on/before the 1st of the given month — so the grid
 * always starts on a Monday and the calling code can lay it out as a
 * 6-week × 7-day grid without juggling offsets.
 *
 * @param {number} year   — 4-digit year (e.g. 2026)
 * @param {number} month  — 0-indexed month (0 = January)
 * @returns {Date[]}
 */
export const getDaysInMonth = (year, month) => {
  const first = new Date(year, month, 1);
  const startDay = (first.getDay() + 6) % 7; // Monday=0
  const days = [];
  for (let i = -startDay; i < 42 - startDay; i++) {
    days.push(new Date(year, month, 1 + i));
  }
  return days;
};

/**
 * Returns the 7 days (Mon..Sun) of the week that contains `date`.
 *
 * @param {Date | string | number} date
 * @returns {Date[]}
 */
export const getWeekDays = (date) => {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7;
  const mon = new Date(d);
  mon.setDate(d.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => {
    const dd = new Date(mon);
    dd.setDate(mon.getDate() + i);
    return dd;
  });
};

/**
 * Expands recurring events into concrete instances inside a date range.
 * Non-recurring events pass through unchanged.
 *
 * Each recurring instance gets:
 *   - `isRecurrenceInstance: true`
 *   - `originalId`: the parent event's id
 *
 * Supports `freq` values: `daily`, `weekly`, `monthly`. An unknown freq
 * breaks the loop (the original event is still emitted once at its
 * start time as long as that's inside the range).
 *
 * @param {Array<{ id: any, start: string, end: string, recurrence?: { freq: string, interval?: number, endDate?: string } | null }>} events
 * @param {Date} rangeStart
 * @param {Date} rangeEnd
 */
export const expandRecurring = (events, rangeStart, rangeEnd) => {
  const result = [];
  events.forEach(ev => {
    if (!ev.recurrence) { result.push(ev); return; }
    const start = new Date(ev.start);
    const end = ev.recurrence.endDate ? new Date(ev.recurrence.endDate) : rangeEnd;
    const dur = new Date(ev.end).getTime() - start.getTime();
    let cur = new Date(start);
    while (cur <= end && cur <= rangeEnd) {
      if (cur >= rangeStart) {
        result.push({
          ...ev,
          start: cur.toISOString(),
          end: new Date(cur.getTime() + dur).toISOString(),
          isRecurrenceInstance: true,
          originalId: ev.id,
        });
      }
      if (ev.recurrence.freq === 'daily')   cur.setDate(cur.getDate() + (ev.recurrence.interval || 1));
      else if (ev.recurrence.freq === 'weekly')  cur.setDate(cur.getDate() + 7 * (ev.recurrence.interval || 1));
      else if (ev.recurrence.freq === 'monthly') cur.setMonth(cur.getMonth() + (ev.recurrence.interval || 1));
      else break;
    }
  });
  return result;
};

/**
 * True when `a` and `b` fall on the same local calendar date.
 *
 * @param {Date} a
 * @param {Date} b
 * @returns {boolean}
 */
export const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear()
  && a.getMonth() === b.getMonth()
  && a.getDate() === b.getDate();
