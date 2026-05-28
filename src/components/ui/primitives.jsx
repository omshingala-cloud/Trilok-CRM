/**
 * Shared UI primitives.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 monolith
 * breakup. These six leaf components are used across every page; keeping
 * them in their own module means a page component can import just what
 * it needs instead of pulling the entire 9.7k-LOC monolith into its
 * dependency graph.
 *
 * Public API
 * ----------
 *   <Card>            — boxed container with a subtle border
 *   <Btn>             — primary / ghost / danger button
 *   <Input>           — labelled text input
 *   <Select>          — labelled <select>
 *   <Badge>           — hot / warm / cold lead-type chip
 *   <StageDot>        — coloured pill for a lead's pipeline stage
 *
 * None of these own state or open network calls; they're pure styling
 * wrappers. Wrapped in `memo` so they don't re-render when their parents
 * re-render with the same props (matches the legacy behaviour).
 */
import { memo } from 'react';
import { Flame, Thermometer, Droplets } from 'lucide-react';
import { T } from '../../theme.js';
import { stageColors } from '../../constants.js';

// ── Lead-type config ──────────────────────────────────────────────────────
// Exported because a few monolith call sites read it directly (instead of
// going through <Badge>) to render compact inline chips with the same
// colour palette. Keep this as the single source of truth.
export const leadTypeConfig = {
  hot:  { color: T.hot,  bg: T.hotDim,  icon: Flame,       label: 'Hot'  },
  warm: { color: T.warm, bg: T.warmDim, icon: Thermometer, label: 'Warm' },
  cold: { color: T.cold, bg: T.coldDim, icon: Droplets,    label: 'Cold' },
};

// ── Card ──────────────────────────────────────────────────────────────────
export const Card = memo(({ children, style = {}, ...rest }) => (
  <div
    {...rest}
    style={{
      background: T.card,
      border: `1px solid ${T.border}`,
      borderRadius: 12,
      ...style,
    }}
  >
    {children}
  </div>
));

// ── Btn ───────────────────────────────────────────────────────────────────
export const Btn = memo(({ children, onClick, variant = 'primary', style = {} }) => {
  const styles = {
    primary: { background: T.accent,  color: '#fff',  border: 'none' },
    ghost:   { background: T.surface, color: T.text,  border: `1px solid ${T.border}` },
    danger:  { background: T.hotDim,  color: T.hot,   border: `1px solid ${T.hot}30` },
  };
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        borderRadius: 8,
        padding: '9px 18px',
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: 600,
        fontFamily: 'inherit',
        ...styles[variant],
        ...style,
      }}
    >
      {children}
    </button>
  );
});

// ── Input ─────────────────────────────────────────────────────────────────
export const Input = memo(({ label, ...props }) => (
  <div>
    {label && (
      <label style={{ color: T.muted, fontSize: 12, display: 'block', marginBottom: 6, fontWeight: 500 }}>
        {label}
      </label>
    )}
    <input
      {...props}
      style={{
        width: '100%',
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: 8,
        padding: '9px 12px',
        color: T.text,
        fontSize: 13,
        outline: 'none',
        boxSizing: 'border-box',
        fontFamily: 'inherit',
        ...props.style,
      }}
    />
  </div>
));

// ── Select ────────────────────────────────────────────────────────────────
export const Select = memo(({ label, children, ...props }) => (
  <div>
    {label && (
      <label style={{ color: T.muted, fontSize: 12, display: 'block', marginBottom: 6, fontWeight: 500 }}>
        {label}
      </label>
    )}
    <select
      {...props}
      style={{
        width: '100%',
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: 8,
        padding: '9px 12px',
        color: T.text,
        fontSize: 13,
        outline: 'none',
        fontFamily: 'inherit',
      }}
    >
      {children}
    </select>
  </div>
));

// ── Badge (hot / warm / cold) ─────────────────────────────────────────────
export const Badge = memo(({ type }) => {
  const cfg = leadTypeConfig[type];
  if (!cfg) return null;
  const Icon = cfg.icon;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 8px',
        borderRadius: 20,
        background: cfg.bg,
        color: cfg.color,
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: '0.5px',
        textTransform: 'uppercase',
      }}
    >
      <Icon size={9} /> {cfg.label}
    </span>
  );
});

// ── StageDot (pipeline stage pill) ────────────────────────────────────────
export const StageDot = memo(({ stage }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '3px 10px',
      borderRadius: 4,
      background: `${stageColors[stage]}18`,
      color: stageColors[stage],
      fontSize: 11,
      fontWeight: 600,
      border: `1px solid ${stageColors[stage]}30`,
    }}
  >
    <span
      style={{
        width: 6,
        height: 6,
        borderRadius: '50%',
        background: stageColors[stage],
        display: 'inline-block',
      }}
    />
    {stage}
  </span>
));
