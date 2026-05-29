/**
 * SourceBadge — small chip showing where a lead came from (IndiaMart,
 * Meta Ads, Direct, etc.), styled with the source-specific colour.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 9
 * monolith breakup. Consumes `SOURCES` from constants.js so other call
 * sites (Lead form select, Lead filter, etc.) can read the same source
 * catalogue.
 *
 * Falls back to the "other" source entry when an unrecognised id is
 * passed — same as the legacy inline implementation.
 */
import { memo } from 'react';
import { SOURCES } from '../../constants.js';

export const SourceBadge = memo(({ source }) => {
  const s = SOURCES[source] || SOURCES.other;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 8px',
        borderRadius: 20,
        background: s.bg,
        color: s.color,
        fontSize: 10,
        fontWeight: 700,
        border: `1px solid ${s.color}25`,
      }}
    >
      {s.icon} {s.label}
    </span>
  );
});
