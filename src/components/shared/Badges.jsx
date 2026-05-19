import { memo } from "react";
import { Flame, Thermometer, Droplets } from "lucide-react";
import { getSalesperson, stageColors } from "../../utils/helpers.js";
import { T } from "../../theme.js";

// ── Lead Type Config ─────────────────────────────────────────────────────────
export const leadTypeConfig = {
  hot: { color: T.hot, bg: T.hotDim, icon: Flame, label: "Hot" },
  warm: { color: T.warm, bg: T.warmDim, icon: Thermometer, label: "Warm" },
  cold: { color: T.cold, bg: T.coldDim, icon: Droplets, label: "Cold" },
};

export const Badge = memo(({ type }) => {
  const cfg = leadTypeConfig[type];
  const Icon = cfg.icon;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 20, background: cfg.bg, color: cfg.color, fontSize: 10, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase" }}>
      <Icon size={9} /> {cfg.label}
    </span>
  );
});

export const StageDot = memo(({ stage }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 4, background: `${stageColors[stage]}18`, color: stageColors[stage], fontSize: 11, fontWeight: 600, border: `1px solid ${stageColors[stage]}30` }}>
    <span style={{ width: 6, height: 6, borderRadius: "50%", background: stageColors[stage], display: "inline-block" }} />
    {stage}
  </span>
));

// ── Lead Source Config ───────────────────────────────────────────────────────
export const SOURCES = {
  indiamart: { label: "IndiaMart",  color: "#ff6b00", bg: "#ff6b0018", icon: "🏪" },
  meta:      { label: "Meta Ads",   color: "#1877f2", bg: "#1877f218", icon: "📘" },
  justdial:  { label: "JustDial",   color: "#e8412a", bg: "#e8412a18", icon: "📞" },
  direct:    { label: "Direct",     color: "#00d97e", bg: "#00d97e18", icon: "🤝" },
  reference: { label: "Reference",  color: "#9b5de5", bg: "#9b5de518", icon: "👥" },
  website:   { label: "Website",    color: "#1a8cff", bg: "#1a8cff18", icon: "🌐" },
  other:     { label: "Other",      color: "#6b8aaa", bg: "#6b8aaa18", icon: "📋" },
};

export const SourceBadge = memo(({ source }) => {
  const s = SOURCES[source] || SOURCES.other;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 20, background: s.bg, color: s.color, fontSize: 10, fontWeight: 700, border: `1px solid ${s.color}25` }}>
      {s.icon} {s.label}
    </span>
  );
});

export const SpAvatar = memo(({ spId, size = 28 }) => {
  const sp = getSalesperson(spId);
  return (
    <div title={sp.name} style={{ width: size, height: size, borderRadius: "50%", background: sp.color + "28", border: `2px solid ${sp.color}50`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 800, color: sp.color, flexShrink: 0, fontFamily: "Space Mono, monospace" }}>
      {sp.avatar}
    </div>
  );
});
