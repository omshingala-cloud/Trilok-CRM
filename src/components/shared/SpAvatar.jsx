/**
 * SpAvatar — circular avatar chip for a salesperson.
 *
 * Renders the salesperson's `avatar` glyph (initials in the legacy data)
 * inside a coloured circle. The colour comes from the salesperson record;
 * if the id doesn't match any team member, falls back to the first one
 * (same as the legacy inline implementation).
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 5
 * monolith breakup. Takes `salesTeam` as a prop instead of reading the
 * module-scope SALES_TEAM `let` directly — that severs the one implicit
 * global Round 4 left in place and matches the prop-driven pattern every
 * other extracted page now uses.
 *
 * Renders nothing (`null`) when:
 *   - `salesTeam` is empty (no possible lookup), or
 *   - the lookup returns null (treated as a graceful skip rather than
 *     throwing — keeps the page render path resilient when an audit log
 *     references a now-deleted teammate).
 */
import { memo } from 'react';
import { getSalesperson } from '../../utils/sales-team.js';

export const SpAvatar = memo(({ salesTeam, spId, size = 28 }) => {
  const sp = getSalesperson(salesTeam, spId);
  if (!sp) return null;
  return (
    <div
      title={sp.name}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: sp.color + '28',
        border: `2px solid ${sp.color}50`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.35,
        fontWeight: 800,
        color: sp.color,
        flexShrink: 0,
        fontFamily: 'Space Mono, monospace',
      }}
    >
      {sp.avatar}
    </div>
  );
});
