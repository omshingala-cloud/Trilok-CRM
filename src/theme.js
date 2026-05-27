import { useEffect } from "react";

// ── Fonts ────────────────────────────────────────────────────────────────────
const FontLoader = () => {
  useEffect(() => {
    // Font loaded via index.html <link rel="preload"> — no duplicate needed here
    // Scrollbar theming
    const style = document.createElement("style");
    style.textContent = `
      * { scrollbar-width: thin; scrollbar-color: #1e2d42 #0e1420; }
      *::-webkit-scrollbar { width: 8px; height: 8px; }
      *::-webkit-scrollbar-track { background: #0e1420; border-radius: 4px; }
      *::-webkit-scrollbar-thumb { background: #1e2d42; border-radius: 4px; border: 2px solid #0e1420; }
      *::-webkit-scrollbar-thumb:hover { background: #2a3f5f; }
      *::-webkit-scrollbar-corner { background: #0e1420; }
    `;
    document.head.appendChild(style);
  }, []);
  return null;
};

// ── Theme ────────────────────────────────────────────────────────────────────
const DARK_THEME = {
  bg: "#080b12", surface: "#0e1420", card: "#111927", cardHover: "#141e2e",
  border: "#1e2d42", borderLight: "#253650", text: "#e8eef6", muted: "#6b8aaa",
  accent: "#1a8cff", accentDark: "#0d6fd4", accentDim: "#1a8cff18",
  hot: "#ff4d4d", hotDim: "#ff4d4d18", warm: "#ff8c00", warmDim: "#ff8c0018",
  cold: "#3b9eff", coldDim: "#3b9eff18", green: "#00d97e", greenDim: "#00d97e18",
  purple: "#9b5de5", purpleDim: "#9b5de518", cyan: "#00c8e0", cyanDim: "#00c8e018",
  yellow: "#ffd60a", yellowDim: "#ffd60a18",
};
const LIGHT_THEME = {
  bg: "#f0f2f5", surface: "#ffffff", card: "#ffffff", cardHover: "#f5f7fa",
  border: "#dce1e8", borderLight: "#c8d0da", text: "#1a1d23", muted: "#5f6b7a",
  accent: "#1a8cff", accentDark: "#0d6fd4", accentDim: "#1a8cff15",
  hot: "#e63e3e", hotDim: "#e63e3e12", warm: "#e07800", warmDim: "#e0780012",
  cold: "#2b88e6", coldDim: "#2b88e612", green: "#00b368", greenDim: "#00b36812",
  purple: "#8549cc", purpleDim: "#8549cc12", cyan: "#00a8bf", cyanDim: "#00a8bf12",
  yellow: "#d4b000", yellowDim: "#d4b00012",
};
const _savedTheme = (() => { try { return localStorage.getItem("trilok_theme") || "dark"; } catch { return "dark"; } })();
const T = _savedTheme === "light" ? LIGHT_THEME : DARK_THEME;

// ── Modal / layout constants used by S ───────────────────────────────────────
const MODAL_Z_INDEX = 999;
const MAX_MODAL_WIDTH = 600;
const MAX_MODAL_WIDTH_WIDE = 900;

// ── Shared Styles ─────────────────────────────────────────────────────────────
const S = {
  // Page container
  page: { padding: 24 },
  // Section header
  pageTitle: { color: T.text, fontSize: 20, fontWeight: 800, margin: 0 },
  pageSubtitle: { color: T.muted, fontSize: 13, margin: "4px 0 0" },
  // Card
  card: { background: T.card, borderRadius: 12, border: `1px solid ${T.border}`, padding: 20 },
  cardHover: { background: T.card, borderRadius: 12, border: `1px solid ${T.border}`, padding: 20, cursor: "pointer", transition: "border-color 0.2s" },
  // Table header cell
  th: { padding: "10px 12px", textAlign: "left", fontSize: 11, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: `1px solid ${T.border}`, whiteSpace: "nowrap" },
  // Table data cell
  td: { padding: "10px 12px", fontSize: 13, color: T.text, borderBottom: `1px solid ${T.border}08` },
  // Form input
  input: { width: "100%", padding: "10px 12px", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontSize: 13, fontFamily: "inherit", outline: "none" },
  // Form select
  select: { width: "100%", padding: "10px 12px", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontSize: 13, fontFamily: "inherit", outline: "none" },
  // Form textarea
  textarea: { width: "100%", padding: "10px 12px", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontSize: 13, fontFamily: "inherit", outline: "none", resize: "vertical" },
  // Form label
  label: { display: "block", color: T.muted, fontSize: 11, fontWeight: 700, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" },
  // Flex row with gap
  flexRow: { display: "flex", gap: 10, alignItems: "center" },
  flexRow6: { display: "flex", gap: 6, alignItems: "center" },
  flexRow8: { display: "flex", gap: 8, alignItems: "center" },
  flexRow12: { display: "flex", gap: 12, alignItems: "center" },
  flexBetween: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  flexCol: { display: "flex", flexDirection: "column" },
  // Grid layouts
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  grid2g14: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 },
  grid3: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 },
  // Badge/pill
  badge: (color, bg) => ({ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, color, background: bg }),
  // Icon button (no border)
  iconBtn: { background: "none", border: "none", cursor: "pointer", color: T.muted, padding: 4 },
  // Modal overlay
  overlay: { position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 },
  // Modal content box
  modalBox: { background: T.card, borderRadius: 16, padding: 28, width: "100%", maxWidth: MAX_MODAL_WIDTH, maxHeight: "90vh", overflow: "auto", border: `1px solid ${T.border}` },
  modalBoxWide: { background: T.card, borderRadius: 16, padding: 28, width: "100%", maxWidth: MAX_MODAL_WIDTH_WIDE, maxHeight: "90vh", overflow: "auto", border: `1px solid ${T.border}` },
  // Section heading in modals/forms
  sectionHeading: { color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 },
  // Muted small text
  muted: { color: T.muted, fontSize: 11 },
  mutedBold: { color: T.muted, fontSize: 11, fontWeight: 700 },
  // Stat value
  statValue: { fontSize: 22, fontWeight: 800, color: T.text, fontFamily: "Space Mono, monospace" },
  statLabel: { color: T.muted, fontSize: 11, fontWeight: 600, marginTop: 2 },
};

export { FontLoader, T, S, _savedTheme };
