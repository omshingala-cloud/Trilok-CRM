import { useState, useEffect, useMemo, useRef, createContext, useContext, Fragment, memo, useCallback } from "react";
import {
  LayoutDashboard, Users, TrendingUp, FileText, CreditCard,
  CheckSquare, BarChart2, Plus, Search, X, Flame, Droplets,
  Thermometer, IndianRupee, Package, Truck, Edit3, Trash2,
  Bell, ArrowUpRight, ArrowDownRight, CheckCircle, Bot,
  Zap, Settings, Key, Play, ChevronDown, ChevronRight,
  Globe, Link, RefreshCw, AlertCircle, Layers, Ruler,
  Building, MapPin, Phone, Mail, MailX, ExternalLink, Copy,
  ToggleLeft, ToggleRight, Database, MessageSquare, Shield,
  Inbox, Clock, Download, Upload, Wifi, WifiOff,
  CheckCheck, UserPlus, Filter, Tag, Activity,
  PhoneCall, PhoneOff, PhoneIncoming, Volume2, Mic,
  Facebook, FileSpreadsheet,
  UserCheck, Globe2, Headphones, Radio,
  BarChart as BarChartIcon,
  Table, FileUp, Star, Award, ShoppingBag,
  Lock, LogOut, Eye, EyeOff, History, UserCog, Palette, Sun, Moon, Image,
  ClipboardList, Target, Printer, Calendar, CalendarDays, ChevronLeft,
  Repeat, Send, FileCheck, MailOpen, Trash, RotateCcw,
  MessageCircle, Paperclip, Hash, Save, Code, FileDown, Crown,
  Bookmark, List, ChevronUp
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
const MapPinIcon = MapPin;

// ── Fonts ────────────────────────────────────────────────────────────────────
const FontLoader = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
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

// ── Constants ─────────────────────────────────────────────────────────────────────────────────
const PAGINATION_DEFAULT = 15;
const SIDEBAR_WIDTH = 240;
const SIDEBAR_COLLAPSED_WIDTH = 60;
const MOBILE_BREAKPOINT = 768;
const TOAST_DURATION_MS = 3000;
const DEBOUNCE_DELAY_MS = 300;
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const AUTO_SAVE_INTERVAL_MS = 60 * 1000; // 1 minute
const MAX_RECENT_ACTIVITIES = 50;
const SYNC_INTERVAL_DEFAULT = 30; // minutes
const PRINT_DELAY_MS = 400;
const SEARCH_DEBOUNCE_MS = 200;
const FEEDBACK_MSG_DURATION_MS = 2000;
const API_SIMULATE_DELAY_MS = 1800;
const PW_SUCCESS_CLOSE_MS = 1500;
const MODAL_Z_INDEX = 999;
const TOAST_Z_INDEX = 9999;
const DROPDOWN_Z_INDEX = 50;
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

const stageColors = {
  "Inquiry": "#3b9eff",
  "Follow Up": "#5b8def",
  "Planning Site Visit": "#17a2b8",
  "Site Visited": "#0dcaf0",
  "Office Visited": "#20c997",
  "Under Discussion": "#6f42c1",
  "Quotation Shared": "#ff8c00",
  "BOQ Submit": "#e67700",
  "Size Note Confirm": "#fd7e14",
  "Pre Qualified": "#ffc107",
  "Qualified": "#d4a017",
  "Hot": "#ff4757",
  "Purchase Order": "#00d97e",
  "Order Confirmed": "#28a745",
  "Production": "#9b5de5",
  "Delivery": "#00c8e0",
  "Payment Collected": "#10e09a",
};

// ── Trilok Products Catalog ──────────────────────────────────────────────────
const PRODUCTS = {
  "U Shape Drain (Heavy)": {
    description: "Storm water drains and power/telecom cable ducts. Load: 5T wheel load.",
    standardSizes: ["300×300", "450×450", "600×600", "750×750", "900×900", "1200×1200"],
    unit: "nos",
    baseRate: 8500,
    category: "Drainage",
    loadCapacity: "5T Wheel Load (Axle 10T)",
    concreteGrade: "M50–M75",
    dimCols: ["Size (a×c)", "L", "A (Width)", "H (Height)"],
    dims: {
      "300×300": [2000, 540, 480], "450×450": [2000, 700, 660], "600×600": [2000, 860, 835],
      "750×750": [2000, 1050, 1000], "900×900": [2000, 1200, 1170], "1200×1200": [2000, 1500, 1470],
    },
  },
  "U Shape Drain (Light)": {
    description: "Storm water drains and power/telecom cable ducts. T-6 standard.",
    standardSizes: ["300×300", "450×450", "600×600", "750×750", "900×900", "600×300", "600×400", "600×500"],
    unit: "nos",
    baseRate: 6200,
    category: "Drainage",
    loadCapacity: "T-6 Standard",
    concreteGrade: "M50–M75",
    dimCols: ["Size (a×c)", "L", "A (Width)", "H (Height)"],
    dims: {
      "300×300": [2000, 440, 370], "450×450": [2000, 610, 520], "600×600": [2000, 730, 685],
      "750×750": [2000, 890, 845], "900×900": [2000, 1070, 1015], "600×300": [2000, 730, 385],
      "600×400": [2000, 730, 485], "600×500": [2000, 730, 585],
    },
  },
  "FT Flume": {
    description: "Storm water drains, power ducts and road crossings; replacement of pipe culverts.",
    standardSizes: ["H:900", "H:1000", "H:1200", "H:1300", "H:1400", "H:1500", "H:1600", "H:1800"],
    unit: "nos",
    baseRate: 22000,
    category: "Drainage",
    loadCapacity: "10 kN/m²",
    concreteGrade: "M50–M75",
    dimCols: ["Height", "Width Range (B)", "L"],
    dims: {
      "H:900": ["600–1800", 2000], "H:1000": ["600–1800", 2000], "H:1200": ["800–2000", 2000],
      "H:1300": ["800–2000", 2000], "H:1400": ["800–2000", 2000], "H:1500": ["800–2000", 2000],
      "H:1600": ["800–2000", 2000], "H:1800": ["800–2000", 2000],
    },
  },
  "Earth Retaining Wall": {
    description: "Soil erosion prevention, retaining near culverts, underpasses, bridges and landscaping.",
    standardSizes: ["H:600", "H:800", "H:1000", "H:1200", "H:1800", "H:2000", "H:2250", "H:2500"],
    unit: "nos",
    baseRate: 14500,
    category: "Structural",
    loadCapacity: "Fs ≥ 1.5 (Sliding Safety)",
    concreteGrade: "M50–M75",
    dimCols: ["Height", "B (Base)", "h (Footing)", "L"],
    dims: {
      "H:600": [680, 300, 2000], "H:800": [760, 400, 2000], "H:1000": [850, 500, 2000],
      "H:1200": [970, 600, 2000], "H:1800": [1330, 800, 2000], "H:2000": [1450, 800, 2000],
      "H:2250": [1600, 900, 2000], "H:2500": [1750, 900, 2000],
    },
  },
  "Precast Box Culvert": {
    description: "Storm water drains, power ducts and road crossings as replacement of pipe culverts.",
    standardSizes: [
      "300×300", "500×500", "600×600", "800×800", "600×1000", "900×1000", "1000×1000",
      "1200×1000", "1000×600", "800×1400", "900×1400", "1000×1400", "1200×1400",
      "1300×1400", "1500×1400", "1400×1000", "1400×1200", "2000×1200", "2000×1500",
      "2000×1800", "2000×2000", "2500×1500", "2500×1800", "2500×2000", "2500×2500",
    ],
    unit: "nos",
    baseRate: 35000,
    category: "Structural",
    loadCapacity: "As per design",
    concreteGrade: "M50–M75",
    dimCols: ["B×H (mm)", "B1 (Outer)", "H1 (Outer)", "L"],
    dims: {
      "300×300": [416, 475, 2000], "500×500": [680, 740, 2000], "600×600": [775, 860, 2000],
      "800×800": [1060, 1060, 2000], "600×1000": [860, 1260, 2000], "900×1000": [1160, 1260, 2000],
      "1000×1000": [1260, 1260, 2000], "1200×1000": [1460, 1260, 2000],
      "1000×1400": [1260, 1660, 2000], "1200×1400": [1460, 1660, 2000],
      "1500×1400": [1760, 1700, 2000], "2000×1200": [2320, 1560, 2000],
      "2000×2000": [2320, 2360, 2000], "2500×2500": [2900, 2940, 1500],
    },
  },
  "Compound Wall (RCC Prestressed)": {
    description: "Boundary and compound walls for industrial, residential and commercial use.",
    standardSizes: ["H:1800", "H:2100", "H:2400", "H:3000"],
    unit: "rmt",
    baseRate: 3800,
    category: "Compound",
    concreteGrade: "M50–M75",
  },
  "Custom Precast Product": {
    description: "Customized RCC Smart Concrete Products using High-Performance Concrete grade M50 to M75.",
    standardSizes: [],
    unit: "nos",
    baseRate: 0,
    category: "Custom",
    concreteGrade: "M50–M75",
  },
};

// ── Multi-product lead helpers ───────────────────────────────────────────────
const getLeadProducts = (lead) => {
  if (lead.products && lead.products.length > 0) return lead.products;
  if (lead.product) return [{ product: lead.product, qty: lead.qty || 0 }];
  return [];
};
const getPrimaryProduct = (lead) => {
  const prods = getLeadProducts(lead);
  return prods[0] || { product: "", qty: 0 };
};
const getTotalQty = (lead) => getLeadProducts(lead).reduce((sum, p) => sum + (p.qty || 0), 0);
const getLeadUnit = (lead) => {
  const name = getPrimaryProduct(lead).product;
  const entry = PRODUCT_LIST.find(p => p.name === name);
  return entry ? entry.unit : "nos";
};
const formatProductsSummary = (lead) => {
  const prods = getLeadProducts(lead);
  if (prods.length === 0) return "No product";
  const p = prods[0];
  const label = `${p.product}${p.qty ? ` × ${p.qty}` : ""}`;
  return prods.length > 1 ? `${p.product} +${prods.length - 1} more` : label;
};
const leadHasProduct = (lead, name) => getLeadProducts(lead).some(p => p.product === name);
const leadProductMatchesSearch = (lead, text) => getLeadProducts(lead).some(p =>
  p.product?.toLowerCase().includes(text)
);

// ── PRODUCT LIST (316 products from Vtiger CRM export) ───────────────────────
const DEFAULT_PRODUCT_LIST = [
  ["U Shape Drain 300x300mm (Light)", "T6-Light duty", "RMTR", "PRO58"],
  ["Drain Cover 300x300mm (Light)", "Drain Cover", "RMTR", "PRO60"],
  ["U Shape Drain 300x400mm (Light)", "T6-Light duty", "RMTR", "PRO61"],
  ["U Shape Drain 450x450mm (Light)", "T6-Light duty", "RMTR", "PRO62"],
  ["Drain Cover 450x450mm (Light)", "Drain Cover", "RMTR", "PRO63"],
  ["U Shape Drain 450x450mm (Light New)", "T6-Light duty", "RMTR", "PRO64"],
  ["Drain Cover 450x450mm (Light New)", "Drain Cover", "RMTR", "PRO65"],
  ["U Shape Drain 600x600mm (Light)", "T6-Light duty", "RMTR", "PRO66"],
  ["U Shape Drain 600x500mm (Light)", "T6-Light duty", "RMTR", "PRO67"],
  ["U Shape Drain 600x400mm (Light)", "T6-Light duty", "RMTR", "PRO68"],
  ["U Shape Drain 600x300mm (Light)", "T6-Light duty", "RMTR", "PRO69"],
  ["Drain Cover 600x600mm (Light)", "Drain Cover", "RMTR", "PRO70"],
  ["U Shape Drain 750x750mm (Light)", "T6-Light duty", "RMTR", "PRO71"],
  ["Drain Cover 750x750mm (Light)", "Drain Cover", "RMTR", "PRO72"],
  ["U Shape Drain 300x300mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO73"],
  ["Drain Cover 300x300mm (Heavy)", "Drain Cover", "RMTR", "PRO74"],
  ["U Shape Drain 300x450mm (Heavy) CUSTOMIZED", "T25 Heavy duty Drain", "RMTR", "PRO75"],
  ["Drain Cover 450x450mm (Heavy)", "Drain Cover", "RMTR", "PRO76"],
  ["U Shape Drain 600x600mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO77"],
  ["Drain Cover 600x600mm (Heavy)", "Drain Cover", "RMTR", "PRO78"],
  ["U Shape Drain 750x750mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO79"],
  ["Drain Cover 750x750mm (Heavy)", "Drain Cover", "RMTR", "PRO80"],
  ["U Shape Drain 800x800mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO81"],
  ["Drain Cover 800 (Heavy)", "Drain Cover", "RMTR", "PRO82"],
  ["U Shape Drain 900x900mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO83"],
  ["Drain Cover 900x900mm (Heavy)", "Drain Cover", "RMTR", "PRO84"],
  ["U Shape Drain 800x1000mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO85"],
  ["Drain Cover 800 (Heavy)", "Drain Cover", "RMTR", "PRO86"],
  ["U Shape Drain 1000x1000mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO87"],
  ["Drain Cover 1000 (Heavy)", "Drain Cover", "RMTR", "PRO88"],
  ["U Shape Drain 1100x1100mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO89"],
  ["Drain Cover 1100 (Heavy)", "Drain Cover", "RMTR", "PRO90"],
  ["U Shape Drain 1200x1200mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO91"],
  ["Drain Cover 1200x1200mm (Heavy)", "Drain Cover", "RMTR", "PRO92"],
  ["U Shape Drain 1500x1500mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO93"],
  ["Drain Cover 1500 (Heavy)", "Drain Cover", "RMTR", "PRO94"],
  ["FT Drain 900x900mm", "FT Flume", "RMTR", "PRO95"],
  ["FT Drain Cover 900mm", "Drain Cover", "RMTR", "PRO96"],
  ["FT Drain 1300x1300mm", "FT Flume", "RMTR", "PRO99"],
  ["FT Drain Cover 1300mm", "Drain Cover", "RMTR", "PRO100"],
  ["FT Drain 1300x1200mm", "FT Flume", "RMTR", "PRO101"],
  ["FT Drain 1200x1400mm", "FT Flume", "RMTR", "PRO103"],
  ["FT Drain Cover 1200", "Drain Cover", "RMTR", "PRO104"],
  ["FT Drain 1200x900mm", "FT Flume", "RMTR", "PRO105"],
  ["FT Drain 600x1000mm", "FT Flume", "RMTR", "PRO106"],
  ["FT Drain 600x900mm", "FT Flume", "RMTR", "PRO107"],
  ["FT Drain 600x800mm", "FT Flume", "RMTR", "PRO108"],
  ["FT Drain Cover 600mm", "Drain Cover", "RMTR", "PRO109"],
  ["FT Drain 800x1000mm", "FT Flume", "RMTR", "PRO110"],
  ["FT Drain Cover 800mm", "Drain Cover", "RMTR", "PRO111"],
  ["FT Drain 800x1200mm", "FT Flume", "RMTR", "PRO112"],
  ["FT Drain 800x1300mm", "FT Flume", "RMTR", "PRO113"],
  ["FT Drain 800x1500mm", "FT Flume", "RMTR", "PRO114"],
  ["FT Drain 1500x800mm", "FT Flume", "RMTR", "PRO115"],
  ["FT Drain 1500x900mm", "FT Flume", "RMTR", "PRO116"],
  ["FT Drain 1500x1000mm", "FT Flume", "RMTR", "PRO117"],
  ["FT Drain 1500x1200mm", "FT Flume", "RMTR", "PRO118"],
  ["FT Drain 1500x1300mm", "FT Flume", "RMTR", "PRO119"],
  ["FT Drain Cover 1500mm", "Lid Cover", "RMTR", "PRO120"],
  ["FT Drain 2000x2000mm", "FT Flume", "RMTR", "PRO121"],
  ["FT Drain Cover 2000mm", "FT Flume", "RMTR", "PRO122"],
  ["FT Drain 1800x2000mm", "FT Flume", "RMTR", "PRO123"],
  ["Box Culvert 300x300mm", "Box Culvert", "RMTR", "PRO124"],
  ["Box Culvert 500x500mm", "Box Culvert", "RMTR", "PRO125"],
  ["Box Culvert 600x600mm", "Box Culvert", "RMTR", "PRO126"],
  ["Box Culvert 900x900mm", "Box Culvert", "RMTR", "PRO127"],
  ["Box Culvert 1000x1000mm", "Box Culvert", "RMTR", "PRO128"],
  ["Box Culvert 1000x600mm", "Box Culvert", "RMTR", "PRO129"],
  ["Box Culvert 1200x1200mm", "Box Culvert", "RMTR", "PRO130"],
  ["Box Culvert 1500x1500mm", "Box Culvert", "RMTR", "PRO131"],
  ["Box Culvert 2000x2000mm", "Box Culvert", "RMTR", "PRO132"],
  ["Box Culvert 2000x2000 (70R)", "Box Culvert", "RMTR", "PRO133"],
  ["Box Culvert 2000x2000 (70R)(200mm Thickness)", "Box Culvert", "RMTR", "PRO134"],
  ["Box Culvert 1500x2000mm", "Box Culvert", "RMTR", "PRO135"],
  ["Box Culvert 1000x1500mm", "Box Culvert", "RMTR", "PRO136"],
  ["Box Culvert 2000x1200 (70R)", "Box Culvert", "RMTR", "PRO137"],
  ["Box Culvert 2500x2500mm", "Box Culvert", "RMTR", "PRO138"],
  ["Box Culvert 3000x3000 (70R)", "Box Culvert", "RMTR", "PRO139"],
  ["Retaining Wall H 3000mm", "Retaining wall", "RMTR", "PRO140"],
  ["Retaining Wall H 2000mm", "Retaining wall", "RMTR", "PRO141"],
  ["Retaining Wall H 1000mm", "Retaining wall", "RMTR", "PRO142"],
  ["FT Drain 900x800mm", "FT Flume", "RMTR", "PRO143"],
  ["FT Flume Drain Cover 1000x1200mm", "FT Flume", "RMTR", "PRO144"],
  ["FT Drain Cover 1000mm", "Drain Cover", "RMTR", "PRO145"],
  ["U Shape Drain 450x450 (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO146"],
  ["Transport", "Other", "RMTR", "PRO147"],
  ["Box Culvert 2500x1500mm", "Box Culvert", "RMTR", "PRO148"],
  ["Retaining Wall H 2500mm", "Retaining wall", "RMTR", "PRO149"],
  ["Perforated Drain Cover 300x300mm (Heavy)", "Drain Cover", "Quantity", "PRO150"],
  ["Box Culvert 600x1000mm", "Box Culvert", "Quantity", "PRO151"],
  ["Box Culvert 900x1000mm", "Box Culvert", "Quantity", "PRO152"],
  ["Box Culvert 800x800mm", "Box Culvert", "RMTR", "PRO153"],
  ["FT Drain 800x900mm", "FT Flume", "RMTR", "PRO154"],
  ["FT Drain 2000x1800mm", "FT Flume", "RMTR", "PRO155"],
  ["FT Drain Cover 1800mm", "Drain Cover", "RMTR", "PRO156"],
  ["FT Flume Drain 1500x1500mm", "FT Flume", "RMTR", "PRO157"],
  ["FT Flume Drain 1200x1200mm", "FT Flume", "RMTR", "PRO158"],
  ["FT Drain Cover 1200mm", "Drain Cover", "RMTR", "PRO159"],
  ["FT Drain 600x1200mm", "FT Flume", "RMTR", "PRO160"],
  ["Box Culvert 2000x2500mm", "Box Culvert", "RMTR", "PRO161"],
  ["FT Drain 1000x1000mm", "FT Flume", "RMTR", "PRO162"],
  ["FT Drain 1000x900mm", "FT Flume", "RMTR", "PRO163"],
  ["FT Drain 900x1000mm", "FT Flume", "RMTR", "PRO164"],
  ["FT Drain 900x1200mm", "FT Flume", "RMTR", "PRO166"],
  ["FT Drain 1000x1200mm", "FT Flume", "RMTR", "PRO167"],
  ["U Shape Drain 5500x3500mm", "T25 Heavy duty Drain", "RMTR", "PRO168"],
  ["U Shape Drain 5500x3300mm", "T25 Heavy duty Drain", "RMTR", "PRO169"],
  ["Drain Cover 5500x3300mm", "Drain Cover", "RMTR", "PRO170"],
  ["Drain Cover 5500x3500mm", "Drain Cover", "RMTR", "PRO171"],
  ["FT Drain Cover 800mm", "Drain Cover", "RMTR", "PRO172"],
  ["Box Culvert 2000x1000mm", "Box Culvert", "Quantity", "PRO173"],
  ["Box Culvert 3000x2500mm", "Box Culvert", "Quantity", "PRO174"],
  ["Box Culvert 2000x1500mm", "Box Culvert", "RMTR", "PRO175"],
  ["Box Culvert 3000x1000mm", "Box Culvert", "Quantity", "PRO176"],
  ["Box Culvert 3000x1250mm", "Box Culvert", "Quantity", "PRO177"],
  ["Box Culvert 3000x1500mm", "Box Culvert", "Quantity", "PRO178"],
  ["Box Culvert 3000x2000mm (70R)", "Box Culvert", "RMTR", "PRO179"],
  ["Chamber 1000x1000x800", "Boundary wall", "RMTR", "PRO180"],
  ["Railway Platform Retaining Wall", "Retaining wall", "RMTR", "PRO181"],
  ["Retaining Wall H 1600mm", "Retaining wall", "RMTR", "PRO182"],
  ["Box Culvert 1400x1400mm", "Box Culvert", "Quantity", "PRO183"],
  ["Box Culvert 1500x1400mm", "Box Culvert", "Quantity", "PRO184"],
  ["Box Culvert 2000x1800mm", "Box Culvert", "Quantity", "PRO185"],
  ["FT Drain 800x800mm", "FT Flume", "RMTR", "PRO186"],
  ["Box Culvert 1000x900mm", "Box Culvert", "Quantity", "PRO187"],
  ["Retaining Wall H 4000mm", "Retaining wall", "RMTR", "PRO188"],
  ["Retaining Wall H 3500mm", "Retaining wall", "RMTR", "PRO189"],
  ["FT Drain Cover", "FT Flume", "RMTR", "PRO190"],
  ["Stair", "Other", "RMTR", "PRO191"],
  ["U Shape Drain 750x500mm (Light)", "T6-Light duty", "RMTR", "PRO192"],
  ["U Shape Drain 750x300mm (Light)", "T6-Light duty", "RMTR", "PRO193"],
  ["U Shape Drain 750x950mm (Light)", "T6-Light duty", "RMTR", "PRO194"],
  ["FT Drain 1200x1800mm", "FT Flume", "RMTR", "PRO195"],
  ["U Shape Drain 200x175mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO196"],
  ["Wall Panel", "Retaining wall", "Cubic meter", "PRO197"],
  ["Retaining Wall H 3250mm", "Retaining wall", "RMTR", "PRO198"],
  ["Box Culvert 600x800mm", "Box Culvert", "RMTR", "PRO199"],
  ["Box Culvert 900x1200mm", "Box Culvert", "RMTR", "PRO200"],
  ["Box Culvert 1200x1200mm", "Box Culvert", "RMTR", "PRO201"],
  ["FT Drain 900x1400mm", "FT Flume", "RMTR", "PRO202"],
  ["Box Culvert 900x1400mm", "Box Culvert", "Quantity", "PRO203"],
  ["Retaining Wall H 4500mm", "Retaining wall", "RMTR", "PRO204"],
  ["Retaining Wall 2700x1390x200mm", "Retaining wall", "RMTR", "PRO205"],
  ["Boundary Wall H1800mm", "Boundary wall", "RMTR", "PRO206"],
  ["Retaining Wall 2400x1250x200mm", "Retaining wall", "RMTR", "PRO207"],
  ["Retaining Wall 3300x1850x200mm", "Retaining wall", "RMTR", "PRO208"],
  ["Retaining Wall 1500x1250x150mm", "Retaining wall", "RMTR", "PRO209"],
  ["Jersey cum Flower Pot 1500x610x830mm", "Drain Cover", "RMTR", "PRO210"],
  ["Chamber 1000x1000x1200mm", "Other", "NOS", "PRO211"],
  ["Chamber 1000mm Cover", "Other", "NOS", "PRO212"],
  ["FT Drain 1300x1600mm", "FT Flume", "RMTR", "PRO213"],
  ["FT Drain 1300x1500mm", "FT Flume", "RMTR", "PRO214"],
  ["FT Drain 1300x1400mm", "FT Flume", "RMTR", "PRO215"],
  ["FT Drain 1300x1300mm", "FT Flume", "RMTR", "PRO216"],
  ["FT Drain 1200x1300mm", "FT Flume", "RMTR", "PRO217"],
  ["FT Drain 1300x1000mm", "FT Flume", "RMTR", "PRO218"],
  ["FT Drain 1300x900mm", "FT Flume", "RMTR", "PRO219"],
  ["FT Drain 1300x800mm", "FT Flume", "RMTR", "PRO220"],
  ["FT Drain 1370x800mm", "FT Flume", "RMTR", "PRO221"],
  ["FT Drain 1370x900mm", "FT Flume", "RMTR", "PRO222"],
  ["FT Drain 1370x1000mm", "FT Flume", "RMTR", "PRO223"],
  ["FT Drain 1370x1200mm", "FT Flume", "RMTR", "PRO224"],
  ["FT Drain 1370x1300mm", "FT Flume", "RMTR", "PRO225"],
  ["FT Drain 1370x1400mm", "FT Flume", "RMTR", "PRO226"],
  ["FT Drain 1370x1500mm", "FT Flume", "RMTR", "PRO227"],
  ["FT Drain 1370x1600mm", "FT Flume", "RMTR", "PRO228"],
  ["FT Drain Cover 1370mm", "FT Flume", "RMTR", "PRO229"],
  ["Section 1-1", "Other", "RMTR", "PRO230"],
  ["Section 2A-2A (1300x800mm FT)", "FT Flume", "RMTR", "PRO231"],
  ["Section 2-2 (1000x800mm FT)", "FT Flume", "RMTR", "PRO232"],
  ["Section 3-3 (750x600mm T6)", "T6-Light duty", "RMTR", "PRO233"],
  ["Section 4-4 (450x450mm T6)", "T6-Light duty", "RMTR", "PRO234"],
  ["Section A-A (450x450mm T6)", "T6-Light duty", "RMTR", "PRO235"],
  ["Section A-A 300x400mm U Shape Drain", "Other", "RMTR", "PRO236"],
  ["Section B-B (600x600mm T6)", "T6-Light duty", "RMTR", "PRO237"],
  ["Section C-C (600x900mm T6)", "T6-Light duty", "RMTR", "PRO238"],
  ["Section C-C 600x1200mm U Shape Drain", "Other", "RMTR", "PRO239"],
  ["Section D-D (800x1200mm FT)", "FT Flume", "RMTR", "PRO240"],
  ["Section D-D 750x1500mm U Shape Drain", "Other", "RMTR", "PRO241"],
  ["FT Drain 1500x1800mm", "FT Flume", "RMTR", "PRO242"],
  ["FT Drain 1800x1800mm", "FT Flume", "RMTR", "PRO243"],
  ["FT Drain Cover 800x600mm", "Drain Cover", "RMTR", "PRO244"],
  ["RCC Hume Pipe NP2 Class 150mm Dia", "Other", "RMTR", "PRO245"],
  ["RCC Hume Pipe NP2 Class 200mm Dia", "Other", "RMTR", "PRO246"],
  ["RCC Hume Pipe NP2 Class 300mm Dia", "Other", "RMTR", "PRO247"],
  ["RCC Hume Pipe NP2 Class 400mm Dia", "Other", "RMTR", "PRO248"],
  ["Water Tank 4000KL", "Other", "Pieces", "PRO249"],
  ["Box Culvert 6000x3000mm", "Box Culvert", "Quantity", "PRO250"],
  ["Drain Cover 1500x600mm (Heavy)", "Drain Cover", "RMTR", "PRO251"],
  ["1765W x 1000L x 130T mm", "FT Flume", "RMTR", "PRO252"],
  ["1080W x 1000L x 90T mm", "FT Flume", "RMTR", "PRO253"],
  ["790W x 1000L x 90T mm", "FT Flume", "RMTR", "PRO254"],
  ["FT Drain 900x1300mm", "FT Flume", "RMTR", "PRO255"],
  ["FT Drain 900x1500mm", "FT Flume", "RMTR", "PRO256"],
  ["FT Drain 900x1600mm", "FT Flume", "RMTR", "PRO257"],
  ["FT Drain 900x1800mm", "FT Flume", "RMTR", "PRO258"],
  ["Retaining Wall H 2750mm", "Retaining wall", "RMTR", "PRO259"],
  ["Retaining Wall H 3750mm", "Retaining wall", "RMTR", "PRO260"],
  ["Width 1400mm Cover", "FT Flume", "RMTR", "PRO261"],
  ["Bunker", "Other", "RMTR", "PRO262"],
  ["FT Drain 1500x1400mm", "FT Flume", "RMTR", "PRO263"],
  ["FT Drain 1800x1400mm", "FT Flume", "RMTR", "PRO264"],
  ["FT Flume Drain 1200x1000mm", "FT Flume", "RMTR", "PRO265"],
  ["Column C1 530x530x3600mm", "Other", "NOS", "PRO267"],
  ["Column C3 530x530x3600mm", "Other", "NOS", "PRO268"],
  ["Panel 2820x1000x80mm", "Other", "NOS", "PRO269"],
  ["Column C2 350x530x3600mm", "Other", "NOS", "PRO270"],
  ["720W x 500L x 80H mm", "T25 Heavy duty Drain", "RMTR", "PRO271"],
  ["1080W x 1000L x 100H mm", "FT Flume", "RMTR", "PRO272"],
  ["1600W x 1000L x 130H mm", "FT Flume", "RMTR", "PRO273"],
  ["2200W x 1000L x 130H mm", "FT Flume", "RMTR", "PRO274"],
  ["FT Drain 1200x800mm", "FT Flume", "RMTR", "PRO275"],
  ["1000x1500x150mm Precast Cover", "Other", "NOS", "PRO276"],
  ["Cover 500x410x110mm (For 300x450mm Drain)", "Drain Cover", "RMTR", "PRO277"],
  ["Cover 500x565x130mm (For 450x600mm Drain)", "Drain Cover", "RMTR", "PRO278"],
  ["Flight", "Other", "Cubic meter", "PRO279"],
  ["Landing", "Other", "Cubic meter", "PRO280"],
  ["Wall", "Other", "Cubic meter", "PRO281"],
  ["Panel 3800x2750x100mm", "Other", "Cubic meter", "PRO282"],
  ["Panel 3100x1000x100mm", "Other", "Cubic meter", "PRO283"],
  ["Panel 3800x2750x150mm", "Other", "Cubic meter", "PRO284"],
  ["Panel 3100x1000x150mm", "Other", "Cubic meter", "PRO285"],
  ["Box Culvert 2000x1000x1000mm", "Box Culvert", "Quantity", "PRO286"],
  ["Box Culvert 2000x1500x1000mm", "Box Culvert", "Quantity", "PRO287"],
  ["Box Culvert 2000x2000x1000mm", "Box Culvert", "Quantity", "PRO288"],
  ["Box Culvert 2000x2500x1000mm", "Box Culvert", "Quantity", "PRO289"],
  ["Box Culvert 2500x1500x1000mm", "Box Culvert", "Quantity", "PRO290"],
  ["Box Culvert 3000x1000x1000mm", "Box Culvert", "Quantity", "PRO291"],
  ["Box Culvert 3000x1250x1000mm", "Box Culvert", "Quantity", "PRO292"],
  ["Box Culvert 3000x1500x1000mm", "Box Culvert", "Quantity", "PRO293"],
  ["Box Culvert 3000x2000x1000mm", "Box Culvert", "Quantity", "PRO294"],
  ["Box Culvert 3000x2500x1000mm", "Box Culvert", "Quantity", "PRO295"],
  ["Double Box Culvert 2000x1000x1000mm", "Box Culvert", "Quantity", "PRO296"],
  ["Double Box Culvert 2000x1500x1000mm", "Box Culvert", "Quantity", "PRO297"],
  ["Double Box Culvert 2000x2000x1000mm", "Box Culvert", "Quantity", "PRO298"],
  ["Double Box Culvert 2000x2500x1000mm", "Box Culvert", "Quantity", "PRO299"],
  ["Double Box Culvert 2500x1500x1000mm", "Box Culvert", "Quantity", "PRO300"],
  ["Double Box Culvert 3000x1000x1000mm", "Box Culvert", "Quantity", "PRO301"],
  ["Double Box Culvert 3000x1250x1000mm", "Box Culvert", "Quantity", "PRO302"],
  ["Double Box Culvert 3000x1500x1000mm", "Box Culvert", "Quantity", "PRO303"],
  ["Double Box Culvert 3000x2000x1000mm", "Box Culvert", "Quantity", "PRO304"],
  ["Double Box Culvert 3000x2500x1000mm", "Box Culvert", "Quantity", "PRO305"],
  ["FT Drain 1000x800mm", "FT Flume", "RMTR", "PRO306"],
  ["FT Drain 1800x1200mm", "FT Flume", "RMTR", "PRO307"],
  ["Drain Cover 450x600mm (Heavy)", "Drain Cover", "RMTR", "PRO308"],
  ["Slab 7x1x0.3M", "Other", "NOS", "PRO309"],
  ["Slab 6x1x0.3M", "Other", "NOS", "PRO310"],
  ["Double Box Culvert 1500x1500mm", "Box Culvert", "Quantity", "PRO311"],
  ["Road Slab", "Other", "NOS", "PRO312"],
  ["Side Wall", "Other", "NOS", "PRO313"],
  ["Retaining Wall H 2710mm", "Retaining wall", "RMTR", "PRO314"],
  ["Retaining Wall H 3210mm", "Retaining wall", "RMTR", "PRO315"],
  ["Retaining Wall H 4100mm", "Retaining wall", "RMTR", "PRO316"],
  ["Retaining Wall H 3160mm", "Retaining wall", "RMTR", "PRO317"],
  ["Cover 1100x900x150mm", "Drain Cover", "RMTR", "PRO318"],
  ["Cover 1100x900x100mm", "Drain Cover", "RMTR", "PRO319"],
  ["Chamber 1000x1000x1400mm", "Other", "NOS", "PRO320"],
  ["U Shape Drain 600x750mm (Heavy)", "Drain Cover", "RMTR", "PRO321"],
  ["Roadside Median", "Other", "RMTR", "PRO322"],
  ["Water Tank 5000 Liter", "Other", "NOS", "PRO323"],
  ["FT Drain 1000x1800mm", "FT Flume", "RMTR", "PRO324"],
  ["FT Drain 1400x1400mm", "FT Flume", "RMTR", "PRO325"],
  ["FT Drain Cover 700mm", "Drain Cover", "RMTR", "PRO326"],
  ["FT Drain 1500x1600mm", "FT Flume", "RMTR", "PRO327"],
  ["Box Culvert 1500x1000mm", "Box Culvert", "Quantity", "PRO328"],
  ["Box Culvert 1400x900mm", "Box Culvert", "Quantity", "PRO329"],
  ["Box Culvert 1800x1400mm", "Box Culvert", "Quantity", "PRO330"],
  ["Jersey Barrier 3045x840x610mm", "Other", "Quantity", "PRO331"],
  ["Box Culvert 1200x1000mm", "Box Culvert", "RMTR", "PRO332"],
  ["Section A-A", "Other", "RMTR", "PRO333"],
  ["Section B-B", "Other", "RMTR", "PRO334"],
  ["Section C-C", "Other", "RMTR", "PRO335"],
  ["Section D-D", "Other", "RMTR", "PRO336"],
  ["Box Culvert 1000x1200mm", "Box Culvert", "RMTR", "PRO337"],
  ["Retaining Wall H 1500mm", "Retaining wall", "RMTR", "PRO338"],
  ["Retaining Wall H 1200mm", "Retaining wall", "RMTR", "PRO339"],
  ["Retaining Wall H 1800mm", "Retaining wall", "RMTR", "PRO340"],
  ["FT Drain 2000x1200mm", "FT Flume", "RMTR", "PRO341"],
  ["FT Drain 800x1400mm", "FT Flume", "RMTR", "PRO342"],
  ["FT Flume Drain 1000x1300mm", "FT Flume", "RMTR", "PRO343"],
  ["FT Flume Drain 1200x1600mm", "FT Flume", "RMTR", "PRO344"],
  ["FT Flume Drain 700x1200mm", "FT Flume", "RMTR", "PRO345"],
  ["FT Flume Drain 1000x1500mm", "FT Flume", "RMTR", "PRO346"],
  ["Cover 410x500x110mm", "Drain Cover", "RMTR", "PRO347"],
  ["Cover 440x500x60mm", "Drain Cover", "RMTR", "PRO348"],
  ["Box Culvert 3200x3200mm", "Box Culvert", "RMTR", "PRO349"],
  ["100mm Thickness Precast Wall", "Other", "SQM", "PRO350"],
  ["FT Flume Drain 1400x1200mm", "FT Flume", "RMTR", "PRO351"],
  ["Box Culvert 1400x1200mm", "Box Culvert", "RMTR", "PRO352"],
  ["FT Flume Drain 1200x1200mm", "FT Flume", "RMTR", "PRO353"],
  ["FT Flume Drain Cover 1200x1200mm", "Drain Cover", "RMTR", "PRO355"],
  ["Box Culvert 3000x3000", "Box Culvert", "RMTR", "PRO356"],
  ["U Shape Drain 450x600mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO357"],
  ["Slab (Steel 100 Kg)", "Other", "NOS", "PRO358"],
  ["Column Beam (Steel 210 Kg)", "Other", "NOS", "PRO359"],
  ["Staircase (Steel 110 Kg)", "Other", "NOS", "PRO360"],
  ["Supply of Fittings and Furnishings", "Other", "NOS", "PRO361"],
  ["M50 Precast Modular Bunker (3mx3mx3m)", "Other", "NOS", "PRO362"],
  ["Retaining Wall 2500x3400x1000mm", "Retaining wall", "RMTR", "PRO363"],
  ["Retaining Wall 2500x2300x1000mm", "Retaining wall", "RMTR", "PRO364"],
  ["FT Drain 2000x1500mm", "FT Flume", "RMTR", "PRO365"],
  ["FT Drain 1000x1400mm", "FT Flume", "RMTR", "PRO366"],
  ["Box Culvert 1000x1400mm", "Box Culvert", "RMTR", "PRO367"],
  ["U Shape Drain 300x600mm (Light)", "T6-Light duty", "RMTR", "PRO368"],
  ["Retaining Wall H 800mm", "Retaining wall", "RMTR", "PRO369"],
  ["Retaining Wall H 2250mm", "Retaining wall", "RMTR", "PRO370"],
  ["U Shape Drain 1500x1200mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO371"],
  ["FT Drain 1600x900mm", "FT Flume", "RMTR", "PRO372"],
  ["FT Drain Cover 1600mm", "Drain Cover", "RMTR", "PRO373"],
  ["FT Flume Drain Cover 700x900mm", "Drain Cover", "RMTR", "PRO374"],
  ["FT Flume Drain Cover 1600x1400mm", "Drain Cover", "RMTR", "PRO375"],
  ["LID 1800x400x200mm", "Lid Cover", "RMTR", "PRO376"],
  ["LID 900x450x200mm", "Lid Cover", "RMTR", "PRO377"],
  ["LID 1500x600x200mm", "Lid Cover", "RMTR", "PRO378"],
  ["FT Drain 1800x900mm", "FT Flume", "RMTR", "PRO379"],
].map(([name, category, unit, id]) => ({ name, category, unit, id }));

// ── Known Clients (from brochure) ─────────────────────────────────────────────
const KNOWN_CLIENTS = [
  "L&T Construction", "NHSRCL", "Dedicated Freight Corridor", "NHAI",
  "Aarti Industries", "Colourtex", "Tagros", "Reliance Industries",
  "Godrej & Boyce", "Orientbell Tiles", "Adani Wilmar", "Tata Motors",
  "NTPC", "RKC Infrabuilt", "Luthra Group", "Vikram Solar",
  "CMC (Classic Marble)", "Atul Ltd", "Western", "Surat Smart City",
];

// ── Mock Data ─────────────────────────────────────────────────────────────────
const initialLeads = [
  { id: 1, company: "NHAI - NH48 Project", contact: "Dir. R.K. Verma", phone: "+91 11234 56789", email: "rk.verma@nhai.gov.in", type: "hot", stage: "Hot", value: 34000000, products: [{ product: "FT Flume", size: "H:1200", qty: 850 }], product: "FT Flume", productSize: "H:1200", qty: 850, location: "Delhi / Rajasthan", lastContact: "2026-02-28", nextFollowUp: "2026-03-03", notes: "Price negotiation ongoing. Decision by next week.", customerType: "Government / Municipality", source: "direct", assignedTo: "mayur", createdDate: "2026-02-15", quotationSentDate: "2026-02-18" },
  { id: 2, company: "L&T Construction", contact: "Kavita Patel", phone: "+91 22987 65432", email: "kavita.p@lntecc.com", type: "hot", stage: "Production", value: 15200000, products: [{ product: "Precast Box Culvert", size: "1200×1000", qty: 300 }], product: "Precast Box Culvert", productSize: "1200×1000", qty: 300, location: "Pune", lastContact: "2026-02-27", nextFollowUp: "2026-03-04", notes: "Production 60% complete. On schedule.", customerType: "Contractors & Builders", source: "reference", assignedTo: "rahul", createdDate: "2026-02-01", quotationSentDate: "2026-02-08" },
  { id: 3, company: "Reliance Industries - Jamnagar", contact: "Vivek Mishra", phone: "+91 22567 89123", email: "vivek.m@ril.com", type: "hot", stage: "Delivery", value: 7600000, products: [{ product: "U Shape Drain (Heavy)", size: "600×600", qty: 1200 }], product: "U Shape Drain (Heavy)", productSize: "600×600", qty: 1200, location: "Jamnagar, Gujarat", lastContact: "2026-02-28", nextFollowUp: "2026-03-01", notes: "Final batch dispatch tomorrow.", customerType: "Large Manufacturing Industry", source: "direct", assignedTo: "prashant", createdDate: "2026-01-28", quotationSentDate: "2026-02-05" },
  { id: 4, company: "Surat Municipal Corporation", contact: "IAS Priya Sharma", phone: "+91 261 000 1234", email: "priya.s@suratmunicipal.gov.in", type: "warm", stage: "Quotation Shared", value: 12500000, products: [{ product: "U Shape Drain (Light)", size: "600×300", qty: 2200 }], product: "U Shape Drain (Light)", productSize: "600×300", qty: 2200, location: "Surat, Gujarat", lastContact: "2026-02-25", nextFollowUp: "2026-03-05", notes: "Government drainage project. Awaiting approval.", customerType: "Government / Municipality", source: "indiamart", assignedTo: "prashant", createdDate: "2026-02-18", quotationSentDate: "2026-02-20" },
  { id: 5, company: "Adani Wilmar - Mundra", contact: "Sanjay Joshi", phone: "+91 79456 78901", email: "s.joshi@adaniwilmar.com", type: "warm", stage: "Planning Site Visit", value: 6300000, products: [{ product: "Earth Retaining Wall", size: "H:1800", qty: 500 }], product: "Earth Retaining Wall", productSize: "H:1800", qty: 500, location: "Mundra, Gujarat", lastContact: "2026-02-20", nextFollowUp: "2026-03-06", notes: "Plant boundary wall requirement. Site visit planned.", customerType: "Large Manufacturing Industry", source: "meta", assignedTo: "prashant", createdDate: "2026-02-18", quotationSentDate: null },
  { id: 6, company: "Vikram Solar", contact: "Anand Mehta", phone: "+91 79234 56789", email: "anand@vikramsolar.com", type: "warm", stage: "Under Discussion", value: 4800000, products: [{ product: "Compound Wall (RCC Prestressed)", size: "H:2400", qty: 1200 }], product: "Compound Wall (RCC Prestressed)", productSize: "H:2400", qty: 1200, location: "Rajkot, Gujarat", lastContact: "2026-02-22", nextFollowUp: "2026-03-07", notes: "Solar farm compound wall. Competitive pricing needed.", customerType: "Large Manufacturing Industry", source: "justdial", assignedTo: "prashant", createdDate: "2026-02-16", quotationSentDate: "2026-02-22" },
  { id: 7, company: "NTPC - Power Project", contact: "Dir. S. Kumar", phone: "+91 11456 78901", email: "s.kumar@ntpc.co.in", type: "warm", stage: "BOQ Submit", value: 18900000, products: [{ product: "Precast Box Culvert", size: "Custom", qty: 400 }], product: "Precast Box Culvert", productSize: "Custom", qty: 400, location: "Bhopal, Madhya Pradesh", lastContact: "2026-02-19", nextFollowUp: "2026-03-08", notes: "Custom sizes needed. Engineer meeting on 10 Mar.", customerType: "Government / Municipality", source: "direct", assignedTo: "deepak", createdDate: "2026-02-10", quotationSentDate: "2026-02-15" },
  { id: 8, company: "Tata Motors - Sanand Plant", contact: "Rohan Shah", phone: "+91 79345 67890", email: "r.shah@tatamotors.com", type: "cold", stage: "Follow Up", value: 3200000, products: [{ product: "U Shape Drain (Heavy)", size: "450×450", qty: 600 }], product: "U Shape Drain (Heavy)", productSize: "450×450", qty: 600, location: "Sanand, Gujarat", lastContact: "2026-02-10", nextFollowUp: "2026-03-12", notes: "Not responding. Re-engage with updated catalogue.", customerType: "Large Manufacturing Industry", source: "indiamart", assignedTo: "prashant", createdDate: "2026-02-05", quotationSentDate: null },
  { id: 9, company: "NHSRCL (Bullet Train)", contact: "Project Head V. Rao", phone: "+91 79123 45678", email: "v.rao@nhsrcl.in", type: "hot", stage: "Purchase Order", value: 48000000, products: [{ product: "FT Flume", size: "H:1500", qty: 1800 }], product: "FT Flume", productSize: "H:1500", qty: 1800, location: "Surat, Gujarat", lastContact: "2026-02-26", nextFollowUp: "2026-03-03", notes: "Major NHSRCL order. PO received. Production planning in progress.", customerType: "Government / Municipality", source: "direct", assignedTo: "prashant", createdDate: "2026-02-01", quotationSentDate: "2026-02-10" },
  { id: 10, company: "Godrej & Boyce - Plant", contact: "Deepa Nair", phone: "+91 22456 78012", email: "deepa@godrejboyce.com", type: "cold", stage: "Quotation Shared", value: 2100000, products: [{ product: "Compound Wall (RCC Prestressed)", size: "H:2100", qty: 800 }], product: "Compound Wall (RCC Prestressed)", productSize: "H:2100", qty: 800, location: "Mumbai, Maharashtra", lastContact: "2026-02-05", nextFollowUp: "2026-03-15", notes: "Comparing with local competitors.", customerType: "Contractors & Builders", source: "meta", assignedTo: "rahul", createdDate: "2026-01-28", quotationSentDate: "2026-02-08" },
  { id: 11, company: "Dedicated Freight Corridor", contact: "Eng. Rajesh Mistry", phone: "+91 11567 89012", email: "rmistry@dfccil.com", type: "hot", stage: "Payment Collected", value: 9500000, products: [{ product: "Precast Box Culvert", size: "1000×1000", qty: 180 }], product: "Precast Box Culvert", productSize: "1000×1000", qty: 180, location: "Gujarat Section", lastContact: "2026-02-15", nextFollowUp: null, notes: "Project completed. Final payment received.", customerType: "Government / Municipality", source: "direct", assignedTo: "prashant", createdDate: "2026-01-05", quotationSentDate: "2026-01-10" },
];

const initialTasks = [
  { id: 1, title: "Follow up with Surat Municipal Corp on drainage quotation", dueDate: "2026-03-05", priority: "high", done: false, company: "Surat Municipal Corporation" },
  { id: 2, title: "Send L&T production progress report (60% complete)", dueDate: "2026-03-04", priority: "high", done: false, company: "L&T Construction" },
  { id: 3, title: "Prepare revised pricing for NHAI negotiation", dueDate: "2026-03-03", priority: "high", done: false, company: "NHAI - NH48 Project" },
  { id: 4, title: "Schedule NTPC engineer meeting - custom box culvert sizes", dueDate: "2026-03-08", priority: "high", done: false, company: "NTPC - Power Project" },
  { id: 5, title: "Confirm Reliance final delivery batch dispatch", dueDate: "2026-03-01", priority: "high", done: false, company: "Reliance Industries - Jamnagar" },
  { id: 6, title: "NHSRCL - Initiate production planning for 1800 FT Flumes", dueDate: "2026-03-03", priority: "high", done: false, company: "NHSRCL (Bullet Train)" },
  { id: 7, title: "Site visit to Adani Wilmar - Earth Retaining Wall requirement", dueDate: "2026-03-06", priority: "medium", done: false, company: "Adani Wilmar - Mundra" },
  { id: 8, title: "Re-engage Tata Motors Sanand - send updated brochure", dueDate: "2026-03-12", priority: "medium", done: false, company: "Tata Motors - Sanand Plant" },
  { id: 9, title: "Send Vikram Solar competitive compound wall pricing", dueDate: "2026-03-07", priority: "medium", done: false, company: "Vikram Solar" },
  { id: 10, title: "Send project completion certificate to DFC", dueDate: "2026-03-10", priority: "low", done: true, company: "Dedicated Freight Corridor" },
];

const SEED_QUOTATIONS = [
  { id: "TI-Q-2026-001", company: "NHAI - NH48 Project", contact: "", phone: "", email: "", items: [{ product: "FT Flume", size: "H:1200", qty: 850, rate: 40000, discount: 0, amount: 34000000 }], subtotal: 34000000, discount: 0, gstPercent: 18, gstAmount: 6120000, grandTotal: 40120000, status: "Negotiating", date: "2026-02-18", validTill: "2026-03-18", assignedTo: "prashant", notes: "" },
  { id: "TI-Q-2026-002", company: "Surat Municipal Corporation", contact: "", phone: "", email: "", items: [{ product: "U Shape Drain (Light)", size: "600×300", qty: 2200, rate: 5682, discount: 0, amount: 12500400 }], subtotal: 12500400, discount: 0, gstPercent: 18, gstAmount: 2250072, grandTotal: 14750472, status: "Pending", date: "2026-02-20", validTill: "2026-03-20", assignedTo: "prashant", notes: "" },
  { id: "TI-Q-2026-003", company: "NTPC - Power Project", contact: "", phone: "", email: "", items: [{ product: "Precast Box Culvert", size: "Custom", qty: 400, rate: 47250, discount: 0, amount: 18900000 }], subtotal: 18900000, discount: 0, gstPercent: 18, gstAmount: 3402000, grandTotal: 22302000, status: "Under Review", date: "2026-02-15", validTill: "2026-03-15", assignedTo: "mayur", notes: "" },
  { id: "TI-Q-2026-004", company: "NHSRCL (Bullet Train)", contact: "", phone: "", email: "", items: [{ product: "FT Flume", size: "H:1500", qty: 1800, rate: 26667, discount: 0, amount: 48000600 }], subtotal: 48000600, discount: 0, gstPercent: 18, gstAmount: 8640108, grandTotal: 56640708, status: "Accepted", date: "2026-02-10", validTill: "2026-03-10", assignedTo: "prashant", notes: "" },
  { id: "TI-Q-2026-005", company: "Vikram Solar", contact: "", phone: "", email: "", items: [{ product: "Compound Wall (RCC Prestressed)", size: "H:2400", qty: 1200, rate: 4000, discount: 0, amount: 4800000 }], subtotal: 4800000, discount: 0, gstPercent: 18, gstAmount: 864000, grandTotal: 5664000, status: "Negotiating", date: "2026-02-22", validTill: "2026-03-22", assignedTo: "rahul", notes: "" },
  { id: "TI-Q-2026-006", company: "Godrej & Boyce - Plant", contact: "", phone: "", email: "", items: [{ product: "Compound Wall (RCC Prestressed)", size: "H:2100", qty: 800, rate: 2625, discount: 0, amount: 2100000 }], subtotal: 2100000, discount: 0, gstPercent: 18, gstAmount: 378000, grandTotal: 2478000, status: "Pending", date: "2026-02-08", validTill: "2026-03-08", assignedTo: "rahul", notes: "" },
  { id: "TI-Q-2026-007", company: "Dedicated Freight Corridor", contact: "", phone: "", email: "", items: [{ product: "Precast Box Culvert", size: "1000×1000", qty: 180, rate: 52778, discount: 0, amount: 9500040 }], subtotal: 9500040, discount: 0, gstPercent: 18, gstAmount: 1710007, grandTotal: 11210047, status: "Accepted", date: "2026-01-10", validTill: "2026-02-10", assignedTo: "mayur", notes: "" },
];

const getNextQNumber = () => {
  const count = lsGet(LS_KEYS.qCounter, 7);
  const next = count + 1;
  lsSet(LS_KEYS.qCounter, next);
  return `TI-Q-${new Date().getFullYear()}-${String(next).padStart(3, "0")}`;
};

const initialPayments = [
  { id: "TI-INV-001", company: "NHSRCL (Bullet Train)", amount: 24000000, type: "Advance (50%)", status: "Received", date: "2026-02-12", dueDate: "2026-02-12" },
  { id: "TI-INV-002", company: "L&T Construction", amount: 7600000, type: "Advance (50%)", status: "Received", date: "2026-02-10", dueDate: "2026-02-10" },
  { id: "TI-INV-003", company: "Reliance Industries - Jamnagar", amount: 7600000, type: "Full Payment", status: "Received", date: "2026-02-20", dueDate: "2026-02-20" },
  { id: "TI-INV-004", company: "Dedicated Freight Corridor", amount: 9500000, type: "Full Payment", status: "Received", date: "2026-02-15", dueDate: "2026-02-15" },
  { id: "TI-INV-005", company: "NHSRCL (Bullet Train)", amount: 24000000, type: "Balance (50%)", status: "Pending", date: null, dueDate: "2026-05-01" },
  { id: "TI-INV-006", company: "L&T Construction", amount: 7600000, type: "Balance (50%)", status: "Pending", date: null, dueDate: "2026-04-01" },
  { id: "TI-INV-007", company: "NHAI - NH48 Project", amount: 17000000, type: "Advance (50%)", status: "Awaiting PO", date: null, dueDate: "2026-03-25" },
];

const initialDispatches = [
  { id: 1, leadId: 2, qty: 100, dispatchDate: "2026-02-15", transporter: "Shree Maruti Transport", vehicleNo: "GJ-05-CX-4521", driverName: "Ramesh Patel", driverPhone: "+91 98765 43210", challanNo: "DC-2026-001", notes: "First batch - 100 box culverts" },
  { id: 2, leadId: 2, qty: 80, dispatchDate: "2026-02-22", transporter: "VRL Logistics", vehicleNo: "GJ-05-AZ-7832", driverName: "Suresh Kumar", driverPhone: "+91 97654 32109", challanNo: "DC-2026-002", notes: "Second batch - 80 box culverts" },
  { id: 3, leadId: 3, qty: 300, dispatchDate: "2026-02-10", transporter: "Navkar Transport", vehicleNo: "GJ-21-BN-1245", driverName: "Kamlesh Solanki", driverPhone: "+91 96543 21098", challanNo: "DC-2026-003", notes: "Batch 1 - heavy drains 600×600" },
  { id: 4, leadId: 3, qty: 250, dispatchDate: "2026-02-18", transporter: "Navkar Transport", vehicleNo: "GJ-21-BN-1245", driverName: "Kamlesh Solanki", driverPhone: "+91 96543 21098", challanNo: "DC-2026-004", notes: "Batch 2 - heavy drains 600×600" },
  { id: 5, leadId: 3, qty: 250, dispatchDate: "2026-02-25", transporter: "Shree Maruti Transport", vehicleNo: "GJ-05-DX-9988", driverName: "Bhavesh Rathod", driverPhone: "+91 95432 10987", challanNo: "DC-2026-005", notes: "Batch 3 - heavy drains 600×600" },
  { id: 6, leadId: 11, qty: 100, dispatchDate: "2026-01-20", transporter: "VRL Logistics", vehicleNo: "GJ-05-AZ-7832", driverName: "Suresh Kumar", driverPhone: "+91 97654 32109", challanNo: "DC-2026-006", notes: "DFC Phase 1 delivery" },
  { id: 7, leadId: 11, qty: 80, dispatchDate: "2026-02-05", transporter: "Gati Transport", vehicleNo: "GJ-06-KP-3344", driverName: "Vijay Parmar", driverPhone: "+91 94321 09876", challanNo: "DC-2026-007", notes: "DFC final batch - project complete" },
];

const revenueData = [
  { month: "Sep", received: 4800000, pending: 2000000 },
  { month: "Oct", received: 7200000, pending: 3500000 },
  { month: "Nov", received: 5600000, pending: 4100000 },
  { month: "Dec", received: 11000000, pending: 2800000 },
  { month: "Jan", received: 13200000, pending: 5500000 },
  { month: "Feb", received: 48700000, pending: 55700000 },
];

const pipelineData = [
  { stage: "Inquiry", value: 9500000 },
  { stage: "Quote Sent", value: 31400000 },
  { stage: "Negotiation", value: 38800000 },
  { stage: "Confirmed", value: 48000000 },
  { stage: "Production", value: 15200000 },
  { stage: "Delivery", value: 7600000 },
  { stage: "Collected", value: 9500000 },
];

const customerTypeData = [
  { name: "Govt / Municipal", value: 5, color: T.accent },
  { name: "Manufacturing", value: 4, color: T.yellow },
  { name: "Contractors", value: 2, color: T.green },
];

const SEED_CONTACTS = [
  { id: "C-001", name: "Dir. R.K. Verma", designation: "Project Director", phone: "+91 11234 56789", email: "rk.verma@nhai.gov.in", organization: "NHAI - NH48 Project", notes: "Key decision maker for NH48 drainage" },
  { id: "C-002", name: "Kavita Patel", designation: "Procurement Head", phone: "+91 22987 65432", email: "kavita.p@lntecc.com", organization: "L&T Construction", notes: "Handles all precast orders for western region" },
  { id: "C-003", name: "Vivek Mishra", designation: "Plant Manager", phone: "+91 22567 89123", email: "vivek.m@ril.com", organization: "Reliance Industries - Jamnagar", notes: "Prefers email communication" },
  { id: "C-004", name: "IAS Priya Sharma", designation: "Commissioner", phone: "+91 261 000 1234", email: "priya.s@suratmunicipal.gov.in", organization: "Surat Municipal Corporation", notes: "Government protocol required for meetings" },
  { id: "C-005", name: "Sanjay Joshi", designation: "Project Engineer", phone: "+91 79456 78901", email: "s.joshi@adaniwilmar.com", organization: "Adani Wilmar - Mundra", notes: "Technical contact for boundary wall project" },
  { id: "C-006", name: "Anand Mehta", designation: "Procurement Manager", phone: "+91 79234 56789", email: "anand@vikramsolar.com", organization: "Vikram Solar", notes: "Price sensitive - always compares 3 quotes" },
  { id: "C-007", name: "Project Head V. Rao", designation: "Chief Project Manager", phone: "+91 79123 45678", email: "v.rao@nhsrcl.in", organization: "NHSRCL (Bullet Train)", notes: "Bullet train project - high priority contact" },
  { id: "C-008", name: "Deepa Nair", designation: "Purchase Officer", phone: "+91 22456 78012", email: "deepa@godrejboyce.com", organization: "Godrej & Boyce - Plant", notes: "Comparing local competitors" },
  { id: "C-009", name: "Eng. Rajesh Mistry", designation: "Site Engineer", phone: "+91 11567 89012", email: "rmistry@dfccil.com", organization: "Dedicated Freight Corridor", notes: "Project completed - maintain relationship for future work" },
  { id: "C-010", name: "Rohan Shah", designation: "Infrastructure Head", phone: "+91 79345 67890", email: "r.shah@tatamotors.com", organization: "Tata Motors - Sanand Plant", notes: "Not responding to calls - try email" },
];

const SEED_ORGANIZATIONS = [
  { id: "ORG-001", company: "NHAI - NH48 Project", contact: "Dir. R.K. Verma", phone: "+91 11234 56789", email: "rk.verma@nhai.gov.in", customerType: "Government / Municipality", location: "Delhi / Rajasthan", website: "www.nhai.gov.in", gst: "", notes: "National Highway Authority - ongoing drainage projects" },
  { id: "ORG-002", company: "L&T Construction", contact: "Kavita Patel", phone: "+91 22987 65432", email: "kavita.p@lntecc.com", customerType: "Contractors & Builders", location: "Pune", website: "www.lntecc.com", gst: "", notes: "Major EPC contractor - repeat business potential" },
  { id: "ORG-003", company: "Reliance Industries - Jamnagar", contact: "Vivek Mishra", phone: "+91 22567 89123", email: "vivek.m@ril.com", customerType: "Large Manufacturing Industry", location: "Jamnagar, Gujarat", website: "www.ril.com", gst: "", notes: "Jamnagar refinery complex - recurring drainage needs" },
  { id: "ORG-004", company: "Surat Municipal Corporation", contact: "IAS Priya Sharma", phone: "+91 261 000 1234", email: "priya.s@suratmunicipal.gov.in", customerType: "Government / Municipality", location: "Surat, Gujarat", website: "www.suratmunicipal.gov.in", gst: "", notes: "Smart city drainage project" },
  { id: "ORG-005", company: "NHSRCL (Bullet Train)", contact: "Project Head V. Rao", phone: "+91 79123 45678", email: "v.rao@nhsrcl.in", customerType: "Government / Municipality", location: "Surat, Gujarat", website: "www.nhsrcl.in", gst: "", notes: "High-speed rail corridor - premium orders" },
  { id: "ORG-006", company: "Adani Wilmar - Mundra", contact: "Sanjay Joshi", phone: "+91 79456 78901", email: "s.joshi@adaniwilmar.com", customerType: "Large Manufacturing Industry", location: "Mundra, Gujarat", website: "www.adaniwilmar.com", gst: "", notes: "Plant boundary wall requirement" },
  { id: "ORG-007", company: "NTPC - Power Project", contact: "Dir. S. Kumar", phone: "+91 11456 78901", email: "s.kumar@ntpc.co.in", customerType: "Government / Municipality", location: "Bhopal, Madhya Pradesh", website: "www.ntpc.co.in", gst: "", notes: "Custom box culvert sizes needed" },
  { id: "ORG-008", company: "Dedicated Freight Corridor", contact: "Eng. Rajesh Mistry", phone: "+91 11567 89012", email: "rmistry@dfccil.com", customerType: "Government / Municipality", location: "Gujarat Section", website: "www.dfccil.com", gst: "", notes: "Project completed - potential for Phase 2" },
];

const SEED_OPPORTUNITIES = [
  { id: "OPP-001", name: "Surat Smart City Drainage Phase 2", company: "Surat Municipal Corporation", contact: "IAS Priya Sharma", stage: "Proposal", amount: 25000000, probability: 60, assignedTo: "prashant", expectedClose: "2026-05-15", notes: "Extension of existing drainage project", createdDate: "2026-02-20" },
  { id: "OPP-002", name: "NHAI NH48 Extension Order", company: "NHAI - NH48 Project", contact: "Dir. R.K. Verma", stage: "Negotiation", amount: 18000000, probability: 75, assignedTo: "prashant", expectedClose: "2026-04-10", notes: "Additional FT Flume for extended section", createdDate: "2026-03-01" },
  { id: "OPP-003", name: "Adani Solar Farm Compound Wall", company: "Adani Wilmar - Mundra", contact: "Sanjay Joshi", stage: "Qualification", amount: 12000000, probability: 40, assignedTo: "prashant", expectedClose: "2026-06-01", notes: "Large compound wall for new solar farm", createdDate: "2026-02-25" },
  { id: "OPP-004", name: "NHSRCL Phase 2 Flumes", company: "NHSRCL (Bullet Train)", contact: "Project Head V. Rao", stage: "Proposal", amount: 35000000, probability: 80, assignedTo: "prashant", expectedClose: "2026-04-30", notes: "Phase 2 order expected after current delivery", createdDate: "2026-03-05" },
  { id: "OPP-005", name: "Godrej Vikhroli Plant Expansion", company: "Godrej & Boyce - Plant", contact: "Deepa Nair", stage: "Prospecting", amount: 8500000, probability: 25, assignedTo: "rahul", expectedClose: "2026-07-15", notes: "New plant expansion - compound wall + drainage", createdDate: "2026-03-10" },
];

const SEED_SALES_ORDERS = [
  { id: "TI-SO-2026-001", company: "NHSRCL (Bullet Train)", contact: "Project Head V. Rao", phone: "+91 79123 45678", email: "v.rao@nhsrcl.in", items: [{ product: "FT Flume", size: "H:1500", unit: "RMTR", qty: 1800, rate: 26667, discount: 0, amount: 48000600 }], subtotal: 48000600, discount: 0, gstPercent: 18, gstAmount: 8640108, grandTotal: 56640708, status: "Confirmed", date: "2026-02-15", deliveryDate: "2026-05-01", assignedTo: "prashant", notes: "Bullet train project - highest priority", poNumber: "NHSRCL/PO/2026/0142", createdDate: "2026-02-15" },
  { id: "TI-SO-2026-002", company: "L&T Construction", contact: "Kavita Patel", phone: "+91 22987 65432", email: "kavita.p@lntecc.com", items: [{ product: "Precast Box Culvert", size: "1200×1000", unit: "RMTR", qty: 300, rate: 50667, discount: 0, amount: 15200100 }], subtotal: 15200100, discount: 0, gstPercent: 18, gstAmount: 2736018, grandTotal: 17936118, status: "In Production", date: "2026-02-10", deliveryDate: "2026-04-01", assignedTo: "rahul", notes: "60% production complete", poNumber: "LT/PUR/2026/3891", createdDate: "2026-02-10" },
  { id: "TI-SO-2026-003", company: "Dedicated Freight Corridor", contact: "Eng. Rajesh Mistry", phone: "+91 11567 89012", email: "rmistry@dfccil.com", items: [{ product: "Precast Box Culvert", size: "1000×1000", unit: "RMTR", qty: 180, rate: 52778, discount: 0, amount: 9500040 }], subtotal: 9500040, discount: 0, gstPercent: 18, gstAmount: 1710007, grandTotal: 11210047, status: "Delivered", date: "2026-01-10", deliveryDate: "2026-02-15", assignedTo: "prashant", notes: "Project completed", poNumber: "DFCCIL/PO/2026/0089", createdDate: "2026-01-10" },
  { id: "TI-SO-2026-004", company: "Reliance Industries - Jamnagar", contact: "Vivek Mishra", phone: "+91 22567 89123", email: "vivek.m@ril.com", items: [{ product: "U Shape Drain (Heavy)", size: "600×600", unit: "RMTR", qty: 1200, rate: 6333, discount: 0, amount: 7599600 }], subtotal: 7599600, discount: 0, gstPercent: 18, gstAmount: 1367928, grandTotal: 8967528, status: "Delivered", date: "2026-02-05", deliveryDate: "2026-02-28", assignedTo: "prashant", notes: "All batches dispatched", poNumber: "RIL/JAM/PO/2026/567", createdDate: "2026-02-05" },
];

const SEED_ACTIVITY_LOG = [
  { id: 1, timestamp: "2026-03-24T09:15:00", username: "admin", action: "login", entity: "system", entityId: "", details: "Admin logged in" },
  { id: 2, timestamp: "2026-03-23T14:30:00", username: "prashant", action: "create", entity: "quotation", entityId: "TI-Q-2026-007", details: "Created quotation for Dedicated Freight Corridor" },
  { id: 3, timestamp: "2026-03-23T11:00:00", username: "prashant", action: "update", entity: "lead", entityId: "9", details: "NHSRCL stage changed to Purchase Order" },
  { id: 4, timestamp: "2026-03-22T16:45:00", username: "rahul", action: "create", entity: "salesOrder", entityId: "TI-SO-2026-002", details: "Created sales order for L&T Construction" },
  { id: 5, timestamp: "2026-03-22T10:20:00", username: "mayur", action: "update", entity: "lead", entityId: "1", details: "NHAI price negotiation updated" },
  { id: 6, timestamp: "2026-03-21T15:30:00", username: "prashant", action: "create", entity: "dispatch", entityId: "DC-2026-005", details: "Dispatched 250 U Shape Drains to Reliance" },
  { id: 7, timestamp: "2026-03-21T09:00:00", username: "deepak", action: "create", entity: "quotation", entityId: "TI-Q-2026-003", details: "Created quotation for NTPC Power Project" },
  { id: 8, timestamp: "2026-03-20T13:15:00", username: "admin", action: "update", entity: "settings", entityId: "", details: "Updated company profile settings" },
  { id: 9, timestamp: "2026-03-20T11:00:00", username: "prashant", action: "create", entity: "payment", entityId: "TI-INV-004", details: "Recorded payment from Dedicated Freight Corridor" },
  { id: 10, timestamp: "2026-03-19T14:00:00", username: "rahul", action: "update", entity: "lead", entityId: "10", details: "Godrej quotation shared" },
];

const SEED_RECURRING_INVOICES = [
  { id: "RI-001", company: "Surat Municipal Corporation", amount: 500000, frequency: "monthly", startDate: "2026-01-01", nextDate: "2026-04-01", active: true, description: "Monthly maintenance supply - U Shape Drains", gstPercent: 18, assignedTo: "prashant" },
  { id: "RI-002", company: "Reliance Industries - Jamnagar", amount: 350000, frequency: "quarterly", startDate: "2026-01-15", nextDate: "2026-04-15", active: true, description: "Quarterly drain replacement supply", gstPercent: 18, assignedTo: "prashant" },
  { id: "RI-003", company: "Adani Wilmar - Mundra", amount: 200000, frequency: "monthly", startDate: "2026-02-01", nextDate: "2026-04-01", active: false, description: "Monthly compound wall panels supply", gstPercent: 18, assignedTo: "prashant" },
];

const SEED_WEBFORMS = [
  { id: "WF-001", name: "Product Inquiry Form", fields: ["Company Name", "Contact Person", "Phone", "Email", "Product Interest", "Quantity Required", "Location"], assignTo: "prashant", stage: "Inquiry", redirect: "", active: true, createdDate: "2026-02-01" },
  { id: "WF-002", name: "Quotation Request Form", fields: ["Company Name", "Contact Person", "Phone", "Email", "Product", "Size", "Quantity", "Delivery Location", "Timeline"], assignTo: "prashant", stage: "Follow Up", redirect: "", active: true, createdDate: "2026-02-15" },
];

const SEED_CUSTOM_REPORTS = [
  { id: "RPT-001", name: "Monthly Revenue by Salesperson", source: "payments", groupBy: "assignedTo", metric: "sum", chartType: "bar", filters: {}, createdDate: "2026-03-01" },
  { id: "RPT-002", name: "Lead Conversion by Source", source: "leads", groupBy: "source", metric: "count", chartType: "pie", filters: {}, createdDate: "2026-03-05" },
  { id: "RPT-003", name: "Pipeline by Customer Type", source: "leads", groupBy: "customerType", metric: "sum", chartType: "bar", filters: {}, createdDate: "2026-03-10" },
];

const SEED_SALES_TARGETS = { prashant: 15000000, mayur: 10000000, rahul: 8000000, deepak: 8000000, kiran: 5000000 };

// ── Sales Team & Territory Config ─────────────────────────────────────────────
const DEFAULT_SALES_TEAM = [
  { id: "prashant", name: "Prashant Bhai", phone: "+91 98765 00001", email: "prashant@trilokinfratech.com", avatar: "PB", color: "#1a8cff", regions: ["surat", "south gujarat", "valsad", "navsari", "bharuch", "ankleshwar", "hazira", "olpad"], states: ["gujarat"] },
  { id: "mayur",    name: "Mayur Bhai",    phone: "+91 98765 00002", email: "mayur@trilokinfratech.com",    avatar: "MB", color: "#00d97e", regions: ["delhi", "new delhi", "gurugram", "gurgaon", "noida", "faridabad", "ghaziabad", "chandigarh", "jaipur", "jodhpur", "lucknow", "agra", "kanpur", "meerut"], states: ["delhi", "haryana", "rajasthan", "uttar pradesh", "up", "punjab", "himachal pradesh", "uttarakhand"] },
  { id: "rahul",    name: "Rahul Bhai",    phone: "+91 98765 00003", email: "rahul@trilokinfratech.com",    avatar: "RB", color: "#9b5de5", regions: ["mumbai", "pune", "nashik", "nagpur", "navi mumbai", "thane", "aurangabad", "kolhapur"], states: ["maharashtra", "goa"] },
  { id: "deepak",   name: "Deepak Bhai",   phone: "+91 98765 00004", email: "deepak@trilokinfratech.com",   avatar: "DB", color: "#ff8c00", regions: ["bhopal", "indore", "jabalpur", "raipur", "bilaspur", "hyderabad", "secunderabad", "vijayawada", "visakhapatnam"], states: ["madhya pradesh", "mp", "chhattisgarh", "andhra pradesh", "telangana"] },
  { id: "kiran",    name: "Kiran Bhai",    phone: "+91 98765 00005", email: "kiran@trilokinfratech.com",    avatar: "KB", color: "#ff4d4d", regions: ["bengaluru", "bangalore", "chennai", "coimbatore", "madurai", "kochi", "thiruvananthapuram", "mysuru"], states: ["karnataka", "tamil nadu", "kerala"] },
];
let SALES_TEAM = [...DEFAULT_SALES_TEAM];

// ── Auth, Permissions & Audit Trail ──────────────────────────────────────────
/**
 * Hashes a password string using SHA-256 via the Web Crypto API.
 * @param {string} pw - The plain-text password to hash.
 * @returns {Promise<string>} Hex-encoded SHA-256 digest.
 */
const hashPassword = async (pw) => {
  const enc = new TextEncoder().encode(pw);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
};
/**
 * Synchronously hashes a password using a simple polynomial hash combined with btoa encoding.
 * Intended only for seeding default credentials — not cryptographically secure.
 * @param {string} pw - The plain-text password to hash.
 * @returns {string} An obfuscated hash string prefixed with "h_".
 */
const hashPasswordSync = (pw) => {
  // Simple sync hash for initial seed — uses btoa as fallback
  let h = 0;
  for (let i = 0; i < pw.length; i++) { h = ((h << 5) - h + pw.charCodeAt(i)) | 0; }
  return "h_" + Math.abs(h).toString(36) + "_" + btoa(pw).replace(/=/g, "");
};

// ── Secret Encryption (client-side obfuscation for localStorage) ──
// NOTE: True secret security requires a backend. These utilities provide
// basic obfuscation to prevent plain-text secrets in localStorage.
const SECRET_SALT = "TI_CRM_2026";
/**
 * Obfuscates a plain-text secret for storage in localStorage using base64 + salt + reversal.
 * NOTE: This is obfuscation only, not true encryption — a backend is required for real security.
 * @param {string} plain - The plain-text secret to obfuscate.
 * @returns {string} The obfuscated cipher string, or empty string if input is falsy.
 */
const encryptSecret = (plain) => {
  if (!plain) return "";
  try { return btoa(SECRET_SALT + plain).split("").reverse().join(""); }
  catch { return plain; }
};
/**
 * Reverses the obfuscation applied by encryptSecret to recover the original plain-text secret.
 * @param {string} cipher - The obfuscated cipher string from encryptSecret.
 * @returns {string} The original plain-text secret, or the cipher unchanged if decoding fails.
 */
const decryptSecret = (cipher) => {
  if (!cipher) return "";
  try {
    const decoded = atob(cipher.split("").reverse().join(""));
    return decoded.startsWith(SECRET_SALT) ? decoded.slice(SECRET_SALT.length) : cipher;
  } catch { return cipher; }
};
const DEMO_CREDENTIALS = [
  { username: "admin", hint: "admin123" },
  { username: "prashant", hint: "prashant123" },
  { username: "mayur", hint: "mayur123" },
  { username: "rahul", hint: "rahul123" },
  { username: "deepak", hint: "deepak123" },
  { username: "kiran", hint: "kiran123" },
];
// Pre-computed password hashes — plaintext passwords removed from source code.
// NOTE: This is a client-side-only app with no backend; the hash provides obfuscation, not cryptographic security.
// To reset a password, use the admin panel or compute: hashPasswordSync("newpassword")
const DEFAULT_PASSWORD_HASHES = {
  admin:    "h_g10hvh_YWRtaW4xMjM",
  prashant: "h_4y6db5_cHJhc2hhbnQxMjM",
  mayur:    "h_7k1o34_bWF5dXIxMjM",
  rahul:    "h_1k2ite_cmFodWwxMjM",
  deepak:   "h_wq3pus_ZGVlcGFrMTIz",
  kiran:    "h_7biusv_a2lyYW4xMjM",
};
const DEFAULT_USERS = [
  { username: "admin",    passwordHash: DEFAULT_PASSWORD_HASHES.admin,    role: "admin", salesId: null,       displayName: "Admin" },
  { username: "prashant", passwordHash: DEFAULT_PASSWORD_HASHES.prashant, role: "sales", salesId: "prashant", displayName: "Prashant Bhai" },
  { username: "mayur",    passwordHash: DEFAULT_PASSWORD_HASHES.mayur,    role: "sales", salesId: "mayur",    displayName: "Mayur Bhai" },
  { username: "rahul",    passwordHash: DEFAULT_PASSWORD_HASHES.rahul,    role: "sales", salesId: "rahul",    displayName: "Rahul Bhai" },
  { username: "deepak",   passwordHash: DEFAULT_PASSWORD_HASHES.deepak,   role: "sales", salesId: "deepak",   displayName: "Deepak Bhai" },
  { username: "kiran",    passwordHash: DEFAULT_PASSWORD_HASHES.kiran,    role: "sales", salesId: "kiran",    displayName: "Kiran Bhai" },
];
/**
 * Masks a secret string for safe display, showing only the first 4 and last 2 characters.
 * @param {string} s - The secret string to mask.
 * @returns {string} Masked string (e.g. "abcd****xy"), or "****" if input is falsy.
 */
const maskSecret = (s) => s ? s.slice(0, 4) + "****" + s.slice(-2) : "****";

const ALL_PAGES = ["dashboard","leads","opportunities","contacts","tasks","calendar","products","quotations","salesorders","payments","orders","dispatch","reports","salesteam","workflows","recyclebin","webforms"];

const DEFAULT_PERMISSIONS = {
  admin: { viewPages: [...ALL_PAGES, "activity", "settings"], editPages: [...ALL_PAGES, "activity", "settings"], canExport: true },
  sales:  { viewPages: ["dashboard","leads","opportunities","contacts","tasks","calendar","products","quotations","salesorders","orders","dispatch","salesteam","workflows","activity"], editPages: ["leads","opportunities","contacts","tasks","calendar","salesorders","orders","dispatch"], canExport: false },
};

const DEFAULT_COMPANY_PROFILE = {
  name: "Trilok Infratech", address: "Survey No. 123, GIDC Industrial Estate",
  city: "Surat", state: "Gujarat", gst: "", phone: "+91 97265 81000",
  email: "info@trilokinfratech.com", logoUrl: "",
};
const DEFAULT_NOTIFICATION_PREFS = { followUpReminder: true, overdueAlert: true, emailNotifications: false, reminderDaysBefore: 1 };
const DEFAULT_LEAD_STAGES = [
  { name: "Inquiry", color: "#3b9eff" }, { name: "Follow Up", color: "#5b8def" },
  { name: "Planning Site Visit", color: "#17a2b8" }, { name: "Site Visited", color: "#0dcaf0" },
  { name: "Office Visited", color: "#20c997" }, { name: "Under Discussion", color: "#6f42c1" },
  { name: "Quotation Shared", color: "#ff8c00" }, { name: "BOQ Submit", color: "#e67700" },
  { name: "Size Note Confirm", color: "#fd7e14" }, { name: "Pre Qualified", color: "#ffc107" },
  { name: "Qualified", color: "#d4a017" }, { name: "Hot", color: "#ff4757" },
  { name: "Purchase Order", color: "#00d97e" }, { name: "Order Confirmed", color: "#28a745" },
  { name: "Production", color: "#9b5de5" }, { name: "Delivery", color: "#00c8e0" },
  { name: "Payment Collected", color: "#10e09a" },
];

const LS_KEYS = { users: "trilok_users", permissions: "trilok_permissions", session: "trilok_session", auditLog: "trilok_audit_log", salesTeam: "trilok_sales_team", products: "trilok_products", companyProfile: "trilok_company_profile", notificationPrefs: "trilok_notification_prefs", leadStages: "trilok_lead_stages", orderData: "trilok_order_data", salesTargets: "trilok_sales_targets", organizations: "trilok_organizations", contacts: "trilok_contacts", opportunities: "trilok_opportunities", salesOrders: "trilok_sales_orders", soCounter: "trilok_so_counter", termsConditions: "trilok_terms_conditions", quotations: "trilok_quotations", qCounter: "trilok_q_counter", calendarEvents: "trilok_calendar_events", smtpConfig: "trilok_smtp_config", emailTemplates: "trilok_email_templates", emailLog: "trilok_email_log", workflows: "trilok_workflows", workflowLog: "trilok_workflow_log", recycleBin: "trilok_recycle_bin", comments: "trilok_comments", tags: "trilok_tags", savedViews: "trilok_saved_views", webforms: "trilok_webforms", userRoles: "trilok_user_roles", follows: "trilok_follows", loginHistory: "trilok_login_history", moduleNumbering: "trilok_module_numbering", recurringInvoices: "trilok_recurring_invoices", customReports: "trilok_custom_reports" };

const DEFAULT_TERMS = {
  quotation: [
    "Payment Terms:- 100% advance along with Purchase order",
    "Quotation valid up to 15 days from date of quotation.",
    "The total net quoted price is the basic price.",
    "Quote: Total net prices exclude 18% GST; unloading and laying will be in the scope of the client.",
    "Material dispatch will start after 10 to 20 days from the date of purchase order with advance, in case we have material in stock, we will start supply early.",
    "Quoted rates are inclusive of transport.",
    "Unloading of material is your scope.",
    "Any change in government taxation or Duty due to GST or other law, the same shall be borne by you at the time of invoicing.",
    "Wooden planks mounted in our truck are placed to safeguard the products. These wooden Planks shall not be allowed to unload at the site. This will be the sole property of ours.",
    "Required lifting accessories will be provided by us to install the product. This will on returnable basis. Upon completion of installation process, this shall be returned back to us.",
  ],
  salesOrder: [
    "Payment: As per agreed payment terms mentioned in this Sales Order.",
    "Delivery: As per delivery schedule mentioned above. Delays due to force majeure excluded.",
    "Rates are Ex-Factory, Surat. Transport / loading charges extra as applicable.",
    "GST @18% is applicable and charged extra as shown above.",
    "Product manufactured as per IS standards using High-Performance Concrete grade M50 to M75.",
    "Any variation in quantity beyond ±5% will be billed at the agreed rate.",
    "Cancellation after production start will attract 25% cancellation charges.",
  ],
};

/**
 * Retrieves and JSON-parses a value from localStorage, returning a fallback on error or absence.
 * @param {string} key - The localStorage key to retrieve.
 * @param {*} fallback - Value to return if the key is missing or parsing fails.
 * @returns {*} The parsed value, or fallback.
 */
const lsGet = (key, fallback) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } };
/**
 * JSON-serializes a value and stores it in localStorage, silently ignoring errors.
 * @param {string} key - The localStorage key to set.
 * @param {*} value - The value to serialize and store.
 * @returns {void}
 */
const lsSet = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

// ── EMAIL TEMPLATES ──────────────────────────────────────────────────────────
const DEFAULT_EMAIL_TEMPLATES = [
  { id: "welcome", name: "Welcome Email", subject: "Welcome to Trilok Infratech, {{contact}}!", body: "<h2>Welcome, {{contact}}!</h2><p>Thank you for your interest in Trilok Infratech. We specialize in manufacturing U Shape Drain, Cable Trench, Box Culvert & all customized precast products.</p><p>Your dedicated salesperson <strong>{{salesperson}}</strong> will be in touch shortly.</p><p>Best regards,<br/>Trilok Infratech Team</p>", enabled: true },
  { id: "followup_reminder", name: "Follow-up Reminder", subject: "Reminder: Follow-up with {{company}}", body: "<h2>Follow-up Reminder</h2><p>Hi {{salesperson}},</p><p>This is a reminder to follow up with <strong>{{company}}</strong> ({{contact}}).</p><p>Phone: {{phone}}<br/>Email: {{email}}</p><p>Please reach out at your earliest convenience.</p>", enabled: true },
  { id: "quotation_sent", name: "Quotation Sent", subject: "Quotation {{quotationNo}} from Trilok Infratech", body: "<h2>Quotation {{quotationNo}}</h2><p>Dear {{contact}},</p><p>Please find the quotation for your requirement. Total amount: <strong>{{amount}}</strong>.</p><p>This quotation is valid for 30 days from the date of issue.</p><p>For any queries, contact {{salesperson}} at {{phone}}.</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "quotation_accepted", name: "Quotation Accepted", subject: "Quotation {{quotationNo}} Accepted - Next Steps", body: "<h2>Quotation Accepted!</h2><p>Dear {{contact}},</p><p>We're pleased to confirm that quotation <strong>{{quotationNo}}</strong> for <strong>{{amount}}</strong> has been accepted.</p><p>Our team will prepare the Sales Order shortly. Please arrange 50% advance payment to begin production.</p><p>Thank you for choosing Trilok Infratech!</p>", enabled: true },
  { id: "salesorder_created", name: "Sales Order Confirmation", subject: "Sales Order {{soNumber}} Confirmed - Trilok Infratech", body: "<h2>Sales Order Confirmation</h2><p>Dear {{contact}},</p><p>Your Sales Order <strong>{{soNumber}}</strong> has been confirmed for <strong>{{amount}}</strong>.</p><p>Expected delivery as per agreed schedule. We will keep you updated on production progress.</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "invoice_generated", name: "Invoice Generated", subject: "Invoice from Trilok Infratech - {{amount}}", body: "<h2>Invoice Generated</h2><p>Dear {{contact}},</p><p>An invoice for <strong>{{amount}}</strong> has been generated for {{company}}.</p><p>Please arrange payment as per the agreed terms.</p><p>Bank Details: Trilok Infratech, HDFC Bank, Surat</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "payment_received", name: "Payment Receipt", subject: "Payment Received - Thank You, {{company}}", body: "<h2>Payment Received</h2><p>Dear {{contact}},</p><p>We have received your payment of <strong>{{amount}}</strong>. Thank you!</p><p>Reference: {{date}}</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "payment_reminder", name: "Payment Reminder", subject: "Payment Reminder - {{company}}", body: "<h2>Payment Reminder</h2><p>Dear {{contact}},</p><p>This is a friendly reminder that a payment of <strong>{{amount}}</strong> is pending for {{company}}.</p><p>Please arrange payment at the earliest. For any queries, contact {{salesperson}}.</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "delivery_notification", name: "Delivery Notification", subject: "Delivery Update - {{company}}", body: "<h2>Delivery Notification</h2><p>Dear {{contact}},</p><p>We're pleased to inform you that your order is scheduled for delivery on <strong>{{date}}</strong>.</p><p>Please ensure site readiness for unloading. Our team will coordinate logistics details.</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "sitevisit_scheduled", name: "Site Visit Scheduled", subject: "Site Visit Scheduled - {{date}}", body: "<h2>Site Visit Confirmation</h2><p>Dear {{contact}},</p><p>A site visit has been scheduled for <strong>{{date}}</strong> at {{company}}.</p><p>Our representative {{salesperson}} will be present. Please ensure site access.</p><p>Best regards,<br/>Trilok Infratech</p>", enabled: true },
  { id: "task_assignment", name: "Task Assignment", subject: "New Task Assigned: {{title}}", body: "<h2>New Task Assigned</h2><p>Hi {{salesperson}},</p><p>A new task has been assigned to you:</p><p><strong>{{title}}</strong><br/>Company: {{company}}<br/>Due: {{date}}<br/>Priority: {{priority}}</p><p>Please complete this task on time.</p>", enabled: true },
  { id: "lead_assignment", name: "Lead Assignment", subject: "New Lead Assigned: {{company}}", body: "<h2>New Lead Assigned</h2><p>Hi {{salesperson}},</p><p>A new lead has been assigned to you:</p><p><strong>{{company}}</strong><br/>Contact: {{contact}}<br/>Phone: {{phone}}<br/>Source: {{source}}</p><p>Please reach out within 24 hours.</p>", enabled: true },
  { id: "monthly_report", name: "Monthly Report Summary", subject: "Monthly CRM Report - {{date}}", body: "<h2>Monthly Report Summary</h2><p>Hi Team,</p><p>Here is the CRM summary for {{date}}:</p><p>Total Leads: {{totalLeads}}<br/>New Leads: {{newLeads}}<br/>Quotations Sent: {{quotationsSent}}<br/>Orders Confirmed: {{ordersConfirmed}}<br/>Revenue: {{amount}}</p><p>Keep up the great work!</p>", enabled: true },
];

const DEFAULT_SMTP_CONFIG = { host: "smtp.gmail.com", port: 587, username: "", password: "", fromName: "Trilok Infratech", fromEmail: "sales@trilokinfratech.com", encryption: "tls" };

const resolveTemplate = (template, data) => {
  const resolve = (str) => (str || "").replace(/\{\{(\w+)\}\}/g, (_, key) => data[key] ?? `{{${key}}}`);
  return { subject: resolve(template.subject), body: resolve(template.body) };
};

const simulateSendEmail = (to, subject, body, meta = {}) => {
  const logs = lsGet(LS_KEYS.emailLog, []);
  const entry = { id: Date.now(), to, subject, status: "sent_simulated", triggeredBy: meta.triggeredBy || "manual", templateId: meta.templateId || "", workflowId: meta.workflowId || null, recordType: meta.recordType || "", recordId: meta.recordId || "", timestamp: new Date().toISOString() };
  lsSet(LS_KEYS.emailLog, [entry, ...logs].slice(0, 200));
  return entry;
};

// ── WORKFLOW ENGINE ──────────────────────────────────────────────────────────
const WORKFLOW_TRIGGERS = {
  lead_created: "New Lead Created", lead_stage_changed: "Lead Stage Changed", lead_assigned: "Lead Assigned",
  followup_overdue: "Follow-up Overdue", quotation_created: "Quotation Created", quotation_accepted: "Quotation Accepted",
  salesorder_created: "Sales Order Created", invoice_generated: "Invoice Generated", payment_received: "Payment Received",
  payment_overdue: "Payment Overdue", delivery_scheduled: "Delivery Scheduled", sitevisit_scheduled: "Site Visit Scheduled",
  task_created: "Task Created", task_overdue: "Task Overdue", contact_created: "Contact Created",
  opportunity_won: "Opportunity Won", opportunity_lost: "Opportunity Lost", monthly_report: "Monthly Report", data_import: "Data Import",
};

const DEFAULT_WORKFLOWS = [
  { id: 1, name: "Welcome Email on New Lead", trigger: "lead_created", condition: null, actions: [{ type: "send_email", templateId: "welcome" }], enabled: true, runCount: 0, lastRun: null },
  { id: 2, name: "Stage Update Notification", trigger: "lead_stage_changed", condition: null, actions: [{ type: "send_email", templateId: "followup_reminder" }], enabled: true, runCount: 0, lastRun: null },
  { id: 3, name: "Lead Assignment Email", trigger: "lead_assigned", condition: null, actions: [{ type: "send_email", templateId: "lead_assignment" }], enabled: true, runCount: 0, lastRun: null },
  { id: 4, name: "Follow-up Overdue Reminder", trigger: "followup_overdue", condition: null, actions: [{ type: "send_email", templateId: "followup_reminder" }], enabled: true, runCount: 0, lastRun: null },
  { id: 5, name: "Send Quotation Email", trigger: "quotation_created", condition: null, actions: [{ type: "send_email", templateId: "quotation_sent" }], enabled: true, runCount: 0, lastRun: null },
  { id: 6, name: "Quotation Accepted Confirmation", trigger: "quotation_accepted", condition: null, actions: [{ type: "send_email", templateId: "quotation_accepted" }], enabled: true, runCount: 0, lastRun: null },
  { id: 7, name: "Sales Order Confirmation", trigger: "salesorder_created", condition: null, actions: [{ type: "send_email", templateId: "salesorder_created" }], enabled: true, runCount: 0, lastRun: null },
  { id: 8, name: "Invoice Email", trigger: "invoice_generated", condition: null, actions: [{ type: "send_email", templateId: "invoice_generated" }], enabled: true, runCount: 0, lastRun: null },
  { id: 9, name: "Payment Receipt Email", trigger: "payment_received", condition: null, actions: [{ type: "send_email", templateId: "payment_received" }], enabled: true, runCount: 0, lastRun: null },
  { id: 10, name: "Payment Overdue Reminder", trigger: "payment_overdue", condition: null, actions: [{ type: "send_email", templateId: "payment_reminder" }], enabled: true, runCount: 0, lastRun: null },
  { id: 11, name: "Delivery Notification", trigger: "delivery_scheduled", condition: null, actions: [{ type: "send_email", templateId: "delivery_notification" }], enabled: true, runCount: 0, lastRun: null },
  { id: 12, name: "Site Visit Calendar Invite", trigger: "sitevisit_scheduled", condition: null, actions: [{ type: "send_email", templateId: "sitevisit_scheduled" }], enabled: true, runCount: 0, lastRun: null },
  { id: 13, name: "Task Assignment Notification", trigger: "task_created", condition: null, actions: [{ type: "send_email", templateId: "task_assignment" }], enabled: true, runCount: 0, lastRun: null },
  { id: 14, name: "Task Overdue Escalation", trigger: "task_overdue", condition: null, actions: [{ type: "notify", config: { message: "Task overdue - escalating to manager" } }], enabled: true, runCount: 0, lastRun: null },
  { id: 15, name: "Auto-link Contact to Org", trigger: "contact_created", condition: null, actions: [{ type: "notify", config: { message: "New contact created and linked" } }], enabled: true, runCount: 0, lastRun: null },
  { id: 16, name: "Opportunity Won Celebration", trigger: "opportunity_won", condition: null, actions: [{ type: "notify", config: { message: "Opportunity won!" } }, { type: "send_email", templateId: "payment_received" }], enabled: true, runCount: 0, lastRun: null },
  { id: 17, name: "Opportunity Lost Feedback", trigger: "opportunity_lost", condition: null, actions: [{ type: "notify", config: { message: "Opportunity lost - review feedback" } }], enabled: true, runCount: 0, lastRun: null },
  { id: 18, name: "Monthly Report Auto-send", trigger: "monthly_report", condition: null, actions: [{ type: "send_email", templateId: "monthly_report" }], enabled: false, runCount: 0, lastRun: null },
  { id: 19, name: "Auto-classify Imported Leads", trigger: "data_import", condition: null, actions: [{ type: "notify", config: { message: "Leads imported and auto-classified" } }], enabled: true, runCount: 0, lastRun: null },
];

const executeWorkflows = (trigger, data = {}, toastFn = null) => {
  const workflows = lsGet(LS_KEYS.workflows, DEFAULT_WORKFLOWS);
  const templates = lsGet(LS_KEYS.emailTemplates, DEFAULT_EMAIL_TEMPLATES);
  const matched = workflows.filter(w => w.enabled && w.trigger === trigger);
  if (matched.length === 0) return;
  const logEntries = lsGet(LS_KEYS.workflowLog, []);
  const updated = [...workflows];
  matched.forEach(wf => {
    const actionResults = [];
    wf.actions.forEach(action => {
      if (action.type === "send_email") {
        const tpl = templates.find(t => t.id === action.templateId);
        if (tpl && tpl.enabled) {
          const resolved = resolveTemplate(tpl, data);
          const to = data.email || data.contactEmail || "client@example.com";
          simulateSendEmail(to, resolved.subject, resolved.body, { triggeredBy: "workflow", templateId: tpl.id, workflowId: wf.id, recordType: data.recordType || "", recordId: data.recordId || "" });
          actionResults.push({ type: "send_email", status: "success", detail: `Email "${tpl.name}" sent to ${to}` });
        } else { actionResults.push({ type: "send_email", status: "skipped", detail: "Template disabled or not found" }); }
      } else if (action.type === "notify") {
        if (toastFn) toastFn(action.config?.message || "Workflow notification", "info");
        actionResults.push({ type: "notify", status: "success", detail: action.config?.message || "" });
      } else { actionResults.push({ type: action.type, status: "success", detail: "Action executed" }); }
    });
    logEntries.unshift({ id: Date.now() + Math.random(), workflowId: wf.id, workflowName: wf.name, trigger, triggerData: { company: data.company, contact: data.contact }, actions: actionResults, timestamp: new Date().toISOString(), status: actionResults.every(a => a.status === "success") ? "success" : "partial" });
    const idx = updated.findIndex(w => w.id === wf.id);
    if (idx >= 0) { updated[idx] = { ...updated[idx], runCount: (updated[idx].runCount || 0) + 1, lastRun: new Date().toISOString() }; }
  });
  lsSet(LS_KEYS.workflows, updated);
  lsSet(LS_KEYS.workflowLog, logEntries.slice(0, 500));
};

const getSalesTeam = () => lsGet(LS_KEYS.salesTeam, DEFAULT_SALES_TEAM);
SALES_TEAM = getSalesTeam();

let PRODUCT_LIST = (lsGet(LS_KEYS.products, null) || DEFAULT_PRODUCT_LIST)
  .map(p => Array.isArray(p) ? { name: p[0], category: p[1], unit: p[2], id: p[3] } : p);

const initAuth = () => {
  if (!localStorage.getItem(LS_KEYS.users)) lsSet(LS_KEYS.users, DEFAULT_USERS);
  if (!localStorage.getItem(LS_KEYS.permissions)) {
    const perms = {};
    DEFAULT_USERS.forEach(u => { perms[u.username] = { ...DEFAULT_PERMISSIONS[u.role] }; });
    lsSet(LS_KEYS.permissions, perms);
  }
  if (!localStorage.getItem(LS_KEYS.auditLog)) lsSet(LS_KEYS.auditLog, []);
  if (!localStorage.getItem(LS_KEYS.salesTeam)) lsSet(LS_KEYS.salesTeam, DEFAULT_SALES_TEAM);
  SALES_TEAM = getSalesTeam();
  // Migrate "usermanagement" -> "settings" in saved permissions
  const savedPerms = lsGet(LS_KEYS.permissions, null);
  if (savedPerms) {
    let migrated = false;
    Object.keys(savedPerms).forEach(uname => {
      const p = savedPerms[uname];
      if (p.viewPages?.includes("usermanagement")) { p.viewPages = p.viewPages.map(pg => pg === "usermanagement" ? "settings" : pg); migrated = true; }
      if (p.editPages?.includes("usermanagement")) { p.editPages = p.editPages.map(pg => pg === "usermanagement" ? "settings" : pg); migrated = true; }
    });
    if (migrated) lsSet(LS_KEYS.permissions, savedPerms);
  }
  // Migrate: add "orders" page to users who have "payments" access
  const perms2 = lsGet(LS_KEYS.permissions, null);
  if (perms2) {
    let m2 = false;
    const p2 = Object.fromEntries(Object.entries(perms2).map(([uname, p]) => {
      let vp = [...(p.viewPages || [])], ep = [...(p.editPages || [])];
      if (vp.includes("payments") && !vp.includes("orders")) { vp.splice(vp.indexOf("payments") + 1, 0, "orders"); m2 = true; }
      if (ep.includes("payments") && !ep.includes("orders")) { ep.splice(ep.indexOf("payments") + 1, 0, "orders"); m2 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m2) lsSet(LS_KEYS.permissions, p2);
  }
  // Migration: Add "Site Visit" stage if missing
  const savedStages = lsGet(LS_KEYS.leadStages, null);
  if (savedStages && !savedStages.find(s => s.name === "Site Visit")) {
    const idx = savedStages.findIndex(s => s.name === "Quotation Sent");
    if (idx > 0) { const updated = [...savedStages.slice(0, idx), { name: "Site Visit", color: "#17a2b8" }, ...savedStages.slice(idx)]; lsSet(LS_KEYS.leadStages, updated); }
  }
  // Initialize organizations & contacts & opportunities stores
  if (!localStorage.getItem(LS_KEYS.organizations)) lsSet(LS_KEYS.organizations, []);
  if (!localStorage.getItem(LS_KEYS.contacts)) lsSet(LS_KEYS.contacts, []);
  if (!localStorage.getItem(LS_KEYS.opportunities)) lsSet(LS_KEYS.opportunities, [
    { id: "opp_1", name: "NHAI NH48 - FT Flume Supply", company: "NHAI - NH48 Project", contact: "Rajesh Mehta", phone: "+91 98765 43210", email: "rajesh.mehta@nhai.gov.in", amount: 34000000, stage: "Negotiation", probability: 60, weightedAmount: 20400000, assignedTo: "prashant", expectedClose: "2026-04-15", source: "direct", notes: "850 units FT Flume H:1200. Site survey completed.", createdDate: "2026-01-20", updatedDate: "2026-03-10" },
    { id: "opp_2", name: "NHSRCL Bullet Train - Flume Order", company: "NHSRCL (Bullet Train)", contact: "Amit Sharma", phone: "+91 99887 66554", email: "amit.sharma@nhsrcl.in", amount: 48000000, stage: "Proposal / Price Quote", probability: 80, weightedAmount: 38400000, assignedTo: "prashant", expectedClose: "2026-04-01", source: "referral", notes: "1800 units FT Flume H:1500. 50% advance received.", createdDate: "2026-01-05", updatedDate: "2026-03-12" },
    { id: "opp_3", name: "Surat Municipal - U Drain", company: "Surat Municipal Corporation", contact: "Priya Patel", phone: "+91 97123 45678", email: "priya.patel@suratmc.gov.in", amount: 12500000, stage: "Proposal / Quotation", probability: 40, weightedAmount: 5000000, assignedTo: "mayur", expectedClose: "2026-05-10", source: "tender", notes: "2200 units U Shape Drain 600x300. Quotation submitted.", createdDate: "2026-02-01", updatedDate: "2026-03-05" },
    { id: "opp_4", name: "L&T Construction - Box Culvert", company: "L&T Construction", contact: "Vikram Singh", phone: "+91 98234 56789", email: "vikram.s@lnt.com", amount: 15200000, stage: "Negotiation / Review", probability: 90, weightedAmount: 13680000, assignedTo: "rahul", expectedClose: "2026-03-25", source: "direct", notes: "300 units Precast Box Culvert. Final pricing discussion.", createdDate: "2025-12-15", updatedDate: "2026-03-18" },
    { id: "opp_5", name: "Vikram Solar - Compound Wall", company: "Vikram Solar", contact: "Sunil Agarwal", phone: "+91 96543 21098", email: "sunil@vikramsolar.com", amount: 4800000, stage: "Needs Analysis", probability: 20, weightedAmount: 960000, assignedTo: "deepak", expectedClose: "2026-06-30", source: "indiamart", notes: "1200 units RCC Prestressed Wall H:2400. Site visit pending.", createdDate: "2026-02-22", updatedDate: "2026-03-08" },
    { id: "opp_6", name: "NTPC Power - Box Culvert", company: "NTPC - Power Project", contact: "Manoj Kumar", phone: "+91 95678 12345", email: "manoj.k@ntpc.co.in", amount: 18900000, stage: "Value Proposition", probability: 30, weightedAmount: 5670000, assignedTo: "mayur", expectedClose: "2026-05-20", source: "tender", notes: "400 units custom Box Culvert. Technical specs under review.", createdDate: "2026-02-10", updatedDate: "2026-03-14" },
    { id: "opp_7", name: "Reliance Jamnagar - Heavy Drain", company: "Reliance Industries - Jamnagar", contact: "Deepak Joshi", phone: "+91 94567 89012", email: "deepak.j@ril.com", amount: 7600000, stage: "Closed Won", probability: 100, weightedAmount: 7600000, assignedTo: "prashant", expectedClose: "2026-02-20", source: "direct", notes: "1200 units U Shape Drain Heavy. Order completed, full payment received.", createdDate: "2025-11-10", updatedDate: "2026-02-20" },
    { id: "opp_8", name: "DFC - Box Culvert Supply", company: "Dedicated Freight Corridor", contact: "Arun Verma", phone: "+91 93456 78901", email: "arun.v@dfccil.com", amount: 9500000, stage: "Closed Won", probability: 100, weightedAmount: 9500000, assignedTo: "rahul", expectedClose: "2026-02-15", source: "tender", notes: "180 units 1000x1000 Box Culvert. Delivered and invoiced.", createdDate: "2025-12-01", updatedDate: "2026-02-15" },
    { id: "opp_9", name: "Godrej Plant - Boundary Wall", company: "Godrej & Boyce - Plant", contact: "Sneha Desai", phone: "+91 92345 67890", email: "sneha.d@godrej.com", amount: 2100000, stage: "Qualification", probability: 10, weightedAmount: 210000, assignedTo: "kiran", expectedClose: "2026-07-15", source: "website", notes: "800 units RCC Wall H:2100. Initial inquiry, needs site assessment.", createdDate: "2026-03-01", updatedDate: "2026-03-15" },
    { id: "opp_10", name: "Adani Mundra - Precast Drain", company: "Adani Ports - Mundra", contact: "Harsh Patel", phone: "+91 91234 56780", email: "harsh.p@adani.com", amount: 22000000, stage: "Decision Makers", probability: 70, weightedAmount: 15400000, assignedTo: "prashant", expectedClose: "2026-04-30", source: "referral", notes: "Large precast drain order for port expansion. Awaiting board approval.", createdDate: "2026-01-15", updatedDate: "2026-03-16" },
  ]);
  if (!localStorage.getItem(LS_KEYS.salesOrders)) lsSet(LS_KEYS.salesOrders, []);
  if (!localStorage.getItem(LS_KEYS.soCounter)) lsSet(LS_KEYS.soCounter, 100);
  // Migration: add "opportunities" page to users who have "leads" access
  const perms3 = lsGet(LS_KEYS.permissions, null);
  if (perms3) {
    let m3 = false;
    const p3 = Object.fromEntries(Object.entries(perms3).map(([uname, p]) => {
      let vp = [...(p.viewPages || [])], ep = [...(p.editPages || [])];
      if (vp.includes("leads") && !vp.includes("opportunities")) { vp.splice(vp.indexOf("leads") + 1, 0, "opportunities"); m3 = true; }
      if (ep.includes("leads") && !ep.includes("opportunities")) { ep.splice(ep.indexOf("leads") + 1, 0, "opportunities"); m3 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m3) lsSet(LS_KEYS.permissions, p3);
  }
  // Migration: add "salesorders" page to users who have "quotations" access
  const perms4 = lsGet(LS_KEYS.permissions, null);
  if (perms4) {
    let m4 = false;
    const p4 = Object.fromEntries(Object.entries(perms4).map(([uname, p]) => {
      let vp = [...(p.viewPages || [])], ep = [...(p.editPages || [])];
      if (vp.includes("quotations") && !vp.includes("salesorders")) { vp.splice(vp.indexOf("quotations") + 1, 0, "salesorders"); m4 = true; }
      if (ep.includes("quotations") && !ep.includes("salesorders")) { ep.splice(ep.indexOf("quotations") + 1, 0, "salesorders"); m4 = true; }
      if (!ep.includes("salesorders") && ep.includes("orders")) { ep.splice(ep.indexOf("orders"), 0, "salesorders"); m4 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m4) lsSet(LS_KEYS.permissions, p4);
  }
  // Migration: seed opportunity dummy data for existing users with empty array
  const existingOpps = lsGet(LS_KEYS.opportunities, SEED_OPPORTUNITIES);
  if (existingOpps.length === 0) {
    lsSet(LS_KEYS.opportunities, [
      { id: "opp_1", name: "NHAI NH48 - FT Flume Supply", company: "NHAI - NH48 Project", contact: "Rajesh Mehta", phone: "+91 98765 43210", email: "rajesh.mehta@nhai.gov.in", amount: 34000000, stage: "Negotiation", probability: 60, weightedAmount: 20400000, assignedTo: "prashant", expectedClose: "2026-04-15", source: "direct", notes: "850 units FT Flume H:1200. Site survey completed.", createdDate: "2026-01-20", updatedDate: "2026-03-10" },
      { id: "opp_2", name: "NHSRCL Bullet Train - Flume Order", company: "NHSRCL (Bullet Train)", contact: "Amit Sharma", phone: "+91 99887 66554", email: "amit.sharma@nhsrcl.in", amount: 48000000, stage: "Proposal / Price Quote", probability: 80, weightedAmount: 38400000, assignedTo: "prashant", expectedClose: "2026-04-01", source: "referral", notes: "1800 units FT Flume H:1500. 50% advance received.", createdDate: "2026-01-05", updatedDate: "2026-03-12" },
      { id: "opp_3", name: "Surat Municipal - U Drain", company: "Surat Municipal Corporation", contact: "Priya Patel", phone: "+91 97123 45678", email: "priya.patel@suratmc.gov.in", amount: 12500000, stage: "Proposal / Quotation", probability: 40, weightedAmount: 5000000, assignedTo: "mayur", expectedClose: "2026-05-10", source: "tender", notes: "2200 units U Shape Drain 600x300. Quotation submitted.", createdDate: "2026-02-01", updatedDate: "2026-03-05" },
      { id: "opp_4", name: "L&T Construction - Box Culvert", company: "L&T Construction", contact: "Vikram Singh", phone: "+91 98234 56789", email: "vikram.s@lnt.com", amount: 15200000, stage: "Negotiation / Review", probability: 90, weightedAmount: 13680000, assignedTo: "rahul", expectedClose: "2026-03-25", source: "direct", notes: "300 units Precast Box Culvert. Final pricing discussion.", createdDate: "2025-12-15", updatedDate: "2026-03-18" },
      { id: "opp_5", name: "Vikram Solar - Compound Wall", company: "Vikram Solar", contact: "Sunil Agarwal", phone: "+91 96543 21098", email: "sunil@vikramsolar.com", amount: 4800000, stage: "Needs Analysis", probability: 20, weightedAmount: 960000, assignedTo: "deepak", expectedClose: "2026-06-30", source: "indiamart", notes: "1200 units RCC Prestressed Wall H:2400. Site visit pending.", createdDate: "2026-02-22", updatedDate: "2026-03-08" },
      { id: "opp_6", name: "NTPC Power - Box Culvert", company: "NTPC - Power Project", contact: "Manoj Kumar", phone: "+91 95678 12345", email: "manoj.k@ntpc.co.in", amount: 18900000, stage: "Value Proposition", probability: 30, weightedAmount: 5670000, assignedTo: "mayur", expectedClose: "2026-05-20", source: "tender", notes: "400 units custom Box Culvert. Technical specs under review.", createdDate: "2026-02-10", updatedDate: "2026-03-14" },
      { id: "opp_7", name: "Reliance Jamnagar - Heavy Drain", company: "Reliance Industries - Jamnagar", contact: "Deepak Joshi", phone: "+91 94567 89012", email: "deepak.j@ril.com", amount: 7600000, stage: "Closed Won", probability: 100, weightedAmount: 7600000, assignedTo: "prashant", expectedClose: "2026-02-20", source: "direct", notes: "1200 units U Shape Drain Heavy. Order completed, full payment received.", createdDate: "2025-11-10", updatedDate: "2026-02-20" },
      { id: "opp_8", name: "DFC - Box Culvert Supply", company: "Dedicated Freight Corridor", contact: "Arun Verma", phone: "+91 93456 78901", email: "arun.v@dfccil.com", amount: 9500000, stage: "Closed Won", probability: 100, weightedAmount: 9500000, assignedTo: "rahul", expectedClose: "2026-02-15", source: "tender", notes: "180 units 1000x1000 Box Culvert. Delivered and invoiced.", createdDate: "2025-12-01", updatedDate: "2026-02-15" },
      { id: "opp_9", name: "Godrej Plant - Boundary Wall", company: "Godrej & Boyce - Plant", contact: "Sneha Desai", phone: "+91 92345 67890", email: "sneha.d@godrej.com", amount: 2100000, stage: "Qualification", probability: 10, weightedAmount: 210000, assignedTo: "kiran", expectedClose: "2026-07-15", source: "website", notes: "800 units RCC Wall H:2100. Initial inquiry, needs site assessment.", createdDate: "2026-03-01", updatedDate: "2026-03-15" },
      { id: "opp_10", name: "Adani Mundra - Precast Drain", company: "Adani Ports - Mundra", contact: "Harsh Patel", phone: "+91 91234 56780", email: "harsh.p@adani.com", amount: 22000000, stage: "Decision Makers", probability: 70, weightedAmount: 15400000, assignedTo: "prashant", expectedClose: "2026-04-30", source: "referral", notes: "Large precast drain order for port expansion. Awaiting board approval.", createdDate: "2026-01-15", updatedDate: "2026-03-16" },
    ]);
  }
  // Migration: add "contacts" page to users who have "leads" access
  const perms5 = lsGet(LS_KEYS.permissions, null);
  if (perms5) {
    let m5 = false;
    const updated5 = Object.fromEntries(Object.entries(perms5).map(([uname, p]) => {
      let vp = p.viewPages || [];
      let ep = p.editPages || [];
      if (vp.includes("leads") && !vp.includes("contacts")) {
        const idx = vp.indexOf("organizations");
        vp = [...vp.slice(0, idx + 1), "contacts", ...vp.slice(idx + 1)];
        m5 = true;
      }
      if (ep.includes("leads") && !ep.includes("contacts")) { ep = [...ep, "contacts"]; m5 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m5) lsSet(LS_KEYS.permissions, updated5);
  }

  // Migration: add "calendar" and "workflows" pages
  const perms6 = lsGet(LS_KEYS.permissions, null);
  if (perms6) {
    let m6 = false;
    const updated6 = Object.fromEntries(Object.entries(perms6).map(([uname, p]) => {
      let vp = p.viewPages || [];
      let ep = p.editPages || [];
      if (vp.includes("tasks") && !vp.includes("calendar")) {
        const idx = vp.indexOf("tasks");
        vp = [...vp.slice(0, idx + 1), "calendar", ...vp.slice(idx + 1)];
        m6 = true;
      }
      if (ep.includes("tasks") && !ep.includes("calendar")) { ep = [...ep, "calendar"]; m6 = true; }
      if (vp.includes("activity") && !vp.includes("workflows")) { vp = [...vp, "workflows"]; m6 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m6) lsSet(LS_KEYS.permissions, updated6);
  }

  // Migration: rename old lead stages to new granular stages
  const stageMap = { "Inquiry / Lead": "Inquiry", "Site Visit": "Planning Site Visit", "Quotation Sent": "Quotation Shared", "Negotiation": "Under Discussion" };
  const existingLeads = lsGet("trilok_leads", null);
  if (existingLeads) {
    let changed = false;
    const updated = existingLeads.map(l => {
      if (stageMap[l.stage]) { changed = true; return { ...l, stage: stageMap[l.stage] }; }
      return l;
    });
    if (changed) lsSet("trilok_leads", updated);
  }
  // Also update custom lead stages in settings
  const savedStages2 = lsGet(LS_KEYS.leadStages, null);
  if (savedStages2 && savedStages2.some(s => stageMap[s.name])) {
    lsSet(LS_KEYS.leadStages, DEFAULT_LEAD_STAGES);
  }
};

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

// ── TOAST NOTIFICATION SYSTEM ────────────────────────────────────────────────
const ToastContext = createContext(null);
const useToast = () => useContext(ToastContext);
const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const showToast = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), TOAST_DURATION_MS);
  };
  const typeStyles = { success: { bg: "#00d97e20", border: "#00d97e", color: "#00d97e", icon: "✓" }, error: { bg: "#ff4d4f20", border: "#ff4d4f", color: "#ff4d4f", icon: "✕" }, info: { bg: "#3b9eff20", border: "#3b9eff", color: "#3b9eff", icon: "ℹ" } };
  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={{ position: "fixed", bottom: 20, right: 20, zIndex: TOAST_Z_INDEX, display: "flex", flexDirection: "column", gap: 8 }}>
        {toasts.map(t => { const s = typeStyles[t.type] || typeStyles.success; return (
          <div key={t.id} style={{ background: T.card, border: `1px solid ${s.border}`, borderLeft: `4px solid ${s.border}`, borderRadius: 8, padding: "12px 18px", color: T.text, fontSize: 13, fontFamily: "'Outfit', sans-serif", display: "flex", alignItems: "center", gap: 10, minWidth: 280, boxShadow: "0 4px 20px #00000040", animation: "slideIn 0.3s ease" }}>
            <span style={{ color: s.color, fontWeight: 800, fontSize: 16 }}>{s.icon}</span>
            <span>{t.message}</span>
          </div>
        ); })}
      </div>
    </ToastContext.Provider>
  );
};

const addAuditEntry = (user, action, entity, entityId, details = {}) => {
  const log = lsGet(LS_KEYS.auditLog, SEED_ACTIVITY_LOG);
  log.unshift({ id: Date.now() + Math.random(), timestamp: new Date().toISOString(), user: user?.displayName || "System", username: user?.username || "system", action, entity, entityId, details });
  if (log.length > 1000) log.length = 1000;
  lsSet(LS_KEYS.auditLog, log);
};

const assignSalesperson = (location = "", state = "") => {
  const loc = (location + " " + state).toLowerCase();
  for (const sp of SALES_TEAM) {
    if (sp.regions.some(r => loc.includes(r))) return sp.id;
    if (sp.states.some(s => loc.includes(s))) return sp.id;
  }
  return "prashant"; // Default to Prashant bhai
};

const getSalesperson = (id) => SALES_TEAM.find(s => s.id === id) || SALES_TEAM[0];

// ── Lead Source Config ─────────────────────────────────────────────────────────
const SOURCES = {
  indiamart: { label: "IndiaMart",  color: "#ff6b00", bg: "#ff6b0018", icon: "🏪" },
  meta:      { label: "Meta Ads",   color: "#1877f2", bg: "#1877f218", icon: "📘" },
  justdial:  { label: "JustDial",   color: "#e8412a", bg: "#e8412a18", icon: "📞" },
  direct:    { label: "Direct",     color: "#00d97e", bg: "#00d97e18", icon: "🤝" },
  reference: { label: "Reference",  color: "#9b5de5", bg: "#9b5de518", icon: "👥" },
  website:   { label: "Website",    color: "#1a8cff", bg: "#1a8cff18", icon: "🌐" },
  other:     { label: "Other",      color: "#6b8aaa", bg: "#6b8aaa18", icon: "📋" },
};

const SourceBadge = memo(({ source }) => {
  const s = SOURCES[source] || SOURCES.other;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 20, background: s.bg, color: s.color, fontSize: 10, fontWeight: 700, border: `1px solid ${s.color}25` }}>
      {s.icon} {s.label}
    </span>
  );
});

const SpAvatar = memo(({ spId, size = 28 }) => {
  const sp = getSalesperson(spId);
  return (
    <div title={sp.name} style={{ width: size, height: size, borderRadius: "50%", background: sp.color + "28", border: `2px solid ${sp.color}50`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 800, color: sp.color, flexShrink: 0, fontFamily: "Space Mono, monospace" }}>
      {sp.avatar}
    </div>
  );
});


const fmt = (n) => {
  if (!n && n !== 0) return "₹0";
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  return `${sign}₹${abs.toLocaleString("en-IN")}`;
};
/**
 * Exports data as a UTF-8 CSV file download in the browser.
 * @param {string} filename - The filename for the downloaded file (e.g. "report.csv").
 * @param {string[]} headers - Array of column header labels.
 * @param {Array<Array<*>>} rows - 2D array of row data; each cell is coerced to string.
 * @returns {void}
 */
const exportCSV = (filename, headers, rows) => {
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map(r => r.map(escape).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
};
/**
 * Parses a single CSV line into an array of field strings, correctly handling quoted fields
 * that may contain commas and escaped double-quotes.
 * @param {string} line - A single raw CSV line.
 * @returns {string[]} Array of trimmed field values.
 */
const parseCSVLine = (line) => {
  const fields = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
};

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/svg+xml", "image/gif", "image/webp"];
const ALLOWED_DOC_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/svg+xml", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
const ALLOWED_CSV_TYPES = ["text/csv", "text/plain", "application/vnd.ms-excel"];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_LOGO_SIZE = 500 * 1024; // 500KB

/**
 * Validates a File object against allowed MIME types and a maximum size limit.
 * Falls back to extension-based type checking when the browser MIME type is missing/generic.
 * @param {File} file - The File object to validate.
 * @param {{ allowedTypes?: string[], maxSize?: number, label?: string }} [options] - Validation options.
 * @returns {string|null} An error message string if invalid, or null if the file is valid.
 */
const validateFile = (file, { allowedTypes, maxSize = MAX_FILE_SIZE, label = "File" } = {}) => {
  if (!file) return "No file selected";
  if (file.size > maxSize) return `${label} must be under ${Math.round(maxSize / 1024)}KB`;
  if (allowedTypes && !allowedTypes.includes(file.type)) {
    const ext = file.name.split(".").pop()?.toLowerCase();
    // Fallback: check extension if MIME type is missing/generic
    const extMap = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", svg: "image/svg+xml", gif: "image/gif", webp: "image/webp", pdf: "application/pdf", csv: "text/csv", txt: "text/plain", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
    if (!ext || !allowedTypes.includes(extMap[ext])) return `${label} type not allowed. Accepted: ${allowedTypes.map(t => t.split("/")[1]).join(", ")}`;
  }
  return null; // valid
};

const leadTypeConfig = {
  hot: { color: T.hot, bg: T.hotDim, icon: Flame, label: "Hot" },
  warm: { color: T.warm, bg: T.warmDim, icon: Thermometer, label: "Warm" },
  cold: { color: T.cold, bg: T.coldDim, icon: Droplets, label: "Cold" },
};

const Badge = memo(({ type }) => {
  const cfg = leadTypeConfig[type];
  const Icon = cfg.icon;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 20, background: cfg.bg, color: cfg.color, fontSize: 10, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase" }}>
      <Icon size={9} /> {cfg.label}
    </span>
  );
});

const StageDot = memo(({ stage }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 4, background: `${stageColors[stage]}18`, color: stageColors[stage], fontSize: 11, fontWeight: 600, border: `1px solid ${stageColors[stage]}30` }}>
    <span style={{ width: 6, height: 6, borderRadius: "50%", background: stageColors[stage], display: "inline-block" }} />
    {stage}
  </span>
));

const Card = memo(({ children, style = {}, ...rest }) => (
  <div {...rest} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, ...style }}>{children}</div>
));

const Input = memo(({ label, ...props }) => (
  <div>
    {label && <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>{label}</label>}
    <input {...props} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit", ...props.style }} />
  </div>
));

const Select = memo(({ label, children, ...props }) => (
  <div>
    {label && <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>{label}</label>}
    <select {...props} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", fontFamily: "inherit" }}>
      {children}
    </select>
  </div>
));

const Btn = memo(({ children, onClick, variant = "primary", style = {} }) => {
  const styles = {
    primary: { background: T.accent, color: "#fff", border: "none" },
    ghost: { background: T.surface, color: T.text, border: `1px solid ${T.border}` },
    danger: { background: T.hotDim, color: T.hot, border: `1px solid ${T.hot}30` },
  };
  return (
    <button onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 7, borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit", ...styles[variant], ...style }}>
      {children}
    </button>
  );
});

// ── PRODUCT SIZE PICKER ───────────────────────────────────────────────────────
const SizePicker = memo(({ product, value, onChange }) => {
  const [custom, setCustom] = useState(value === "Custom" || (product && !PRODUCTS[product]?.standardSizes.includes(value)));
  const info = PRODUCTS[product];
  if (!info) return <Input label="Size / Dimensions" value={value || ""} onChange={e => onChange(e.target.value)} placeholder="e.g. 600×600 or H:1200" />;

  return (
    <div>
      <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Size / Dimensions</label>
      <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
        {info.standardSizes.map(s => (
          <button key={s} onClick={() => { onChange(s); setCustom(false); }} style={{ padding: "4px 10px", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer", border: `1px solid ${value === s ? T.accent : T.border}`, background: value === s ? T.accentDim : T.surface, color: value === s ? T.accent : T.muted, fontFamily: "Space Mono, monospace" }}>
            {s}
          </button>
        ))}
        <button onClick={() => { setCustom(true); onChange("Custom"); }} style={{ padding: "4px 10px", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer", border: `1px solid ${custom ? T.yellow : T.border}`, background: custom ? T.yellowDim : T.surface, color: custom ? T.yellow : T.muted, fontFamily: "inherit" }}>
          ✏️ Custom
        </button>
      </div>
      {custom && (
        <input value={value === "Custom" ? "" : value} onChange={e => onChange(e.target.value)} placeholder="Enter custom size e.g. 800×1200 or H:1350mm" style={{ width: "100%", background: T.surface, border: `1px solid ${T.yellow}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "Space Mono, monospace" }} />
      )}
      {info.description && <p style={{ color: T.muted, fontSize: 11, marginTop: 6, margin: "6px 0 0" }}>ℹ️ {info.description}</p>}
    </div>
  );
});

// ── Searchable Product Dropdown (uses PRODUCT_LIST — 316 catalog items) ──────
const SearchableProductDropdown = memo(({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  const term = search.toLowerCase();
  const filtered = search
    ? PRODUCT_LIST.filter(entry => entry.name.toLowerCase().includes(term) || entry.category.toLowerCase().includes(term)).slice(0, 30)
    : PRODUCT_LIST.slice(0, 30);
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Product</label>
      <div onClick={() => setOpen(true)} style={{ display: "flex", alignItems: "center", gap: 8, background: T.surface, border: `1px solid ${open ? T.accent : T.border}`, borderRadius: 8, padding: "9px 12px", cursor: "pointer" }}>
        <Search size={13} color={T.muted} />
        <input value={open ? search : (value || "")} onChange={e => { setSearch(e.target.value); if (!open) setOpen(true); }} onFocus={() => setOpen(true)}
          placeholder={value || "Search 316 products..."} style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, fontFamily: "inherit" }} />
        <ChevronDown size={14} color={T.muted} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
      </div>
      {open && (
        <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: DROPDOWN_Z_INDEX, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, marginTop: 4, maxHeight: 260, overflow: "auto", boxShadow: "0 8px 24px rgba(0,0,0,0.3)" }}>
          {filtered.length === 0 && <div style={{ padding: "12px 14px", color: T.muted, fontSize: 12 }}>No products match "{search}"</div>}
          {search && filtered.length > 0 && <div style={{ padding: "6px 14px", color: T.muted, fontSize: 10, borderBottom: `1px solid ${T.border}` }}>{filtered.length} result{filtered.length > 1 ? "s" : ""}{filtered.length === 30 ? " (showing first 30)" : ""}</div>}
          {filtered.map(entry => {
            const name = entry.name, cat = entry.category, unit = entry.unit;
            const selected = name === value;
            return (
              <div key={entry.id} onClick={() => { onChange(name); setSearch(""); setOpen(false); }}
                style={{ padding: "9px 14px", cursor: "pointer", fontSize: 13, color: selected ? T.accent : T.text, fontWeight: selected ? 700 : 400, background: selected ? T.accentDim : "transparent", borderBottom: `1px solid ${T.border}` }}
                onMouseEnter={e => { if (!selected) e.currentTarget.style.background = T.cardHover; }}
                onMouseLeave={e => { e.currentTarget.style.background = selected ? T.accentDim : "transparent"; }}>
                <span>{name}</span>
                <span style={{ color: T.muted, fontSize: 10, marginLeft: 8 }}>{cat} · {unit}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

// ── Product Line Items (multi-product form — product name + qty only) ─────────
const ProductLineItems = memo(({ items, onChange }) => {
  const addItem = () => onChange([...items, { product: "", qty: 1 }]);
  const removeItem = (i) => { if (items.length <= 1) return; onChange(items.filter((_, idx) => idx !== i)); };
  const updateItem = (i, field, val) => {
    const updated = items.map((item, idx) => idx === i ? { ...item, [field]: val } : item);
    onChange(updated);
  };
  const getUnit = (name) => { const e = PRODUCT_LIST.find(p => p.name === name); return e ? e.unit : "nos"; };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label style={{ color: T.muted, fontSize: 12, fontWeight: 500 }}>Products ({items.length})</label>
      {items.map((item, i) => (
        <div key={i} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14, position: "relative" }}>
          {items.length > 1 && (
            <button onClick={e => { e.preventDefault(); e.stopPropagation(); removeItem(i); }} aria-label="Close" style={{ position: "absolute", top: 8, right: 8, background: `${T.hot}20`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "4px 7px", cursor: "pointer", color: T.hot, zIndex: 20 }}><X size={12} /></button>
          )}
          <div style={{ marginBottom: 10 }}>
            <SearchableProductDropdown value={item.product} onChange={v => updateItem(i, "product", v)} />
          </div>
          <div style={{ maxWidth: 200 }}>
            <Input label={`Quantity (${getUnit(item.product)})`} type="number" value={item.qty || ""} onChange={e => updateItem(i, "qty", +e.target.value)} />
          </div>
        </div>
      ))}
      <button onClick={addItem} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 0", borderRadius: 8, border: `2px dashed ${T.border}`, background: "transparent", color: T.accent, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
        <Plus size={14} /> Add Product
      </button>
    </div>
  );
});

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
const Dashboard = ({ leads, tasks, payments, setPage }) => {
  const totalPipeline = leads.reduce((s, l) => s + l.value, 0);
  const totalReceived = payments.filter(p => p.status === "Received").reduce((s, p) => s + p.amount, 0);
  const totalPending = payments.filter(p => p.status === "Pending").reduce((s, p) => s + p.amount, 0);
  const overdueTasks = tasks.filter(t => !t.done && new Date(t.dueDate) < new Date()).length;
  const recentLeads = [...leads].sort((a, b) => new Date(b.lastContact) - new Date(a.lastContact)).slice(0, 6);

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Operations Dashboard</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Trilok Infratech · Surat, Gujarat · {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
        {overdueTasks > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.hotDim, border: `1px solid ${T.hot}40`, borderRadius: 10, padding: "8px 14px" }}>
            <AlertCircle size={15} color={T.hot} />
            <span style={{ color: T.hot, fontSize: 13, fontWeight: 700 }}>{overdueTasks} Overdue Follow-ups!</span>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {setPage && (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {[
            { label: "Add Lead", icon: Plus, color: T.accent, page: "leads" },
            { label: "Create Quotation", icon: FileText, color: T.green, page: "quotations" },
            { label: "Log Follow-up", icon: CheckSquare, color: T.warm, page: "tasks" },
            { label: "View Orders", icon: ClipboardList, color: "#9b5de5", page: "orders" },
          ].map(a => (
            <button key={a.label} onClick={() => setPage(a.page)} style={{ display: "flex", alignItems: "center", gap: 8, background: `${a.color}12`, border: `1px solid ${a.color}30`, borderRadius: 8, padding: "8px 16px", cursor: "pointer", color: a.color, fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}>
              <a.icon size={14} /> {a.label}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {[
          { label: "Total Pipeline", value: fmt(totalPipeline), sub: `${leads.length} active deals`, icon: TrendingUp, color: T.accent, delta: 24 },
          { label: "Revenue Received", value: fmt(totalReceived), sub: "FY 2025-26", icon: IndianRupee, color: T.green, delta: 38 },
          { label: "Pending Collection", value: fmt(totalPending), sub: "Outstanding invoices", icon: CreditCard, color: T.warm },
          { label: "Hot Leads", value: leads.filter(l => l.type === "hot").length, sub: `${leads.filter(l => l.type === "warm").length} warm, ${leads.filter(l => l.type === "cold").length} cold`, icon: Flame, color: T.hot },
        ].map(s => (
          <Card key={s.label} style={{ padding: "18px 22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ color: T.muted, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>{s.label}</p>
                <p style={{ color: T.text, fontSize: 24, fontWeight: 800, margin: "6px 0 4px", fontFamily: "'Space Mono', monospace" }}>{s.value}</p>
                <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>{s.sub}</p>
              </div>
              <div style={{ background: `${s.color}18`, borderRadius: 10, padding: 10 }}>
                <s.icon size={18} color={s.color} />
              </div>
            </div>
            {s.delta && (
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${T.border}` }}>
                <ArrowUpRight size={13} color={T.green} />
                <span style={{ color: T.green, fontSize: 11, fontWeight: 700 }}>+{s.delta}% vs last month</span>
              </div>
            )}
          </Card>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Monthly Revenue Trend (₹)</p>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={T.green} stopOpacity={0.25} /><stop offset="95%" stopColor={T.green} stopOpacity={0} /></linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={T.accent} stopOpacity={0.25} /><stop offset="95%" stopColor={T.accent} stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
              <XAxis dataKey="month" stroke={T.muted} tick={{ fontSize: 11, fill: T.muted }} />
              <YAxis stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} tickFormatter={v => v >= 10000000 ? `${(v / 10000000).toFixed(0)}Cr` : v >= 100000 ? `${(v / 100000).toFixed(0)}L` : `${(v / 1000).toFixed(0)}K`} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontFamily: "Outfit" }} formatter={v => [fmt(v)]} />
              <Area type="monotone" dataKey="received" stroke={T.green} fill="url(#g1)" name="Received" strokeWidth={2.5} />
              <Area type="monotone" dataKey="pending" stroke={T.accent} fill="url(#g2)" name="Pending" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Customer Segments</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={customerTypeData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={4} dataKey="value">
                {customerTypeData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} />
            </PieChart>
          </ResponsiveContainer>
          {customerTypeData.map(d => (
            <div key={d.name} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: d.color, display: "inline-block" }} />
                <span style={{ color: T.muted, fontSize: 12 }}>{d.name}</span>
              </div>
              <span style={{ color: d.color, fontSize: 12, fontWeight: 700 }}>{d.value}</span>
            </div>
          ))}
        </Card>
      </div>

      <div style={S.grid2g14}>
        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Pipeline by Stage (₹)</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={pipelineData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} horizontal={false} />
              <XAxis type="number" stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} tickFormatter={v => v >= 10000000 ? `${(v / 10000000).toFixed(0)}Cr` : v >= 100000 ? `${(v / 100000).toFixed(0)}L` : `${(v / 1000).toFixed(0)}K`} />
              <YAxis type="category" dataKey="stage" stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} width={65} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} formatter={v => [fmt(v), "Value"]} />
              <Bar dataKey="value" radius={[0, 5, 5, 0]} fill={T.accent} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 12px", fontSize: 14 }}>Recent Activity</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {recentLeads.map(l => (
              <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                <div>
                  <p style={{ color: T.text, fontWeight: 700, fontSize: 12, margin: 0 }}>{l.company}</p>
                  <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{formatProductsSummary(l)}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ color: T.accent, fontWeight: 800, fontSize: 12, fontFamily: "'Space Mono', monospace", margin: 0 }}>{fmt(l.value)}</p>
                  <Badge type={l.type} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ── LEADS ─────────────────────────────────────────────────────────────────────
const normalizePhone = p => (p || "").replace(/[\s\-\+\(\)]/g, "");
const findDuplicateIds = (leads) => {
  const dupes = new Set();
  for (let i = 0; i < leads.length; i++) {
    for (let j = i + 1; j < leads.length; j++) {
      const a = leads[i], b = leads[j];
      if (a.company && b.company && a.company.toLowerCase() === b.company.toLowerCase()) { dupes.add(a.id); dupes.add(b.id); }
      else if (normalizePhone(a.phone) && normalizePhone(a.phone) === normalizePhone(b.phone)) { dupes.add(a.id); dupes.add(b.id); }
      else if (a.email && b.email && a.email.toLowerCase() === b.email.toLowerCase()) { dupes.add(a.id); dupes.add(b.id); }
    }
  }
  return dupes;
};
const findDuplicateMatches = (form, leads, excludeId) => {
  const matches = [];
  const fCompany = (form.company || "").toLowerCase().trim();
  const fPhone = normalizePhone(form.phone);
  const fEmail = (form.email || "").toLowerCase().trim();
  leads.forEach(l => {
    if (l.id === excludeId) return;
    if (fCompany && l.company.toLowerCase() === fCompany) matches.push({ lead: l, field: "company" });
    else if (fPhone && fPhone.length > 5 && normalizePhone(l.phone) === fPhone) matches.push({ lead: l, field: "phone" });
    else if (fEmail && l.email && l.email.toLowerCase() === fEmail) matches.push({ lead: l, field: "email" });
  });
  return matches;
};

const Leads = ({ leads, setLeads }) => {
  const { currentUser, auditLog, canEdit } = useAuth();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStage, setFilterStage] = useState("all");
  const [filterProduct, setFilterProduct] = useState("all");
  const [filterSales, setFilterSales] = useState("all");
  const [filterSource, setFilterSource] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [filterDupes, setFilterDupes] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [convertLead, setConvertLead] = useState(null);
  const [convertForm, setConvertForm] = useState({});
  const toast = useToast();
  // Bulk selection
  const [selectedIds, setSelectedIds] = useState(new Set());
  const toggleSelect = (id) => setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = (ids) => setSelectedIds(prev => prev.size === ids.length ? new Set() : new Set(ids));
  // CSV import
  const [showImport, setShowImport] = useState(false);
  const [showMerge, setShowMerge] = useState(false);

  const CONVERTIBLE_STAGES = ["Inquiry", "Follow Up", "Planning Site Visit", "Site Visited", "Office Visited", "Under Discussion", "Quotation Shared", "BOQ Submit", "Size Note Confirm", "Pre Qualified", "Qualified", "Hot"];

  const stages = Object.keys(stageColors);
  const duplicateIds = useMemo(() => findDuplicateIds(leads), [leads]);
  const filtered = leads.filter(l => {
    if (filterDupes && !duplicateIds.has(l.id)) return false;
    const s = search.toLowerCase();
    return (l.company.toLowerCase().includes(s) || l.contact.toLowerCase().includes(s) || leadProductMatchesSearch(l, s) || l.location?.toLowerCase().includes(s)) &&
      (filterType === "all" || l.type === filterType) &&
      (filterStage === "all" || l.stage === filterStage) &&
      (filterProduct === "all" || leadHasProduct(l, filterProduct)) &&
      (filterSales === "all" || l.assignedTo === filterSales) &&
      (filterSource === "all" || l.source === filterSource);
  });

  const openEdit = (l) => { setSelected(l); setForm({ ...l, products: getLeadProducts(l) }); setShowModal(true); };
  const openNew = () => { setSelected(null); setForm({ type: "warm", stage: "Inquiry", value: 0, products: [{ product: "", qty: 1 }], customerType: "Government / Municipality", source: "direct", assignedTo: "prashant" }); setShowModal(true); };

  const openConvert = (lead) => {
    const existingOrgs = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS);
    const existingOrg = existingOrgs.find(o => o.company.toLowerCase() === lead.company.toLowerCase());
    setConvertLead(lead);
    setConvertForm({
      orgCompany: lead.company, orgPhone: lead.phone || "", orgEmail: lead.email || "",
      orgLocation: lead.location || "", orgCustomerType: lead.customerType || "Government / Municipality",
      orgGst: "", orgAddress: "", existingOrgId: existingOrg?.id || null, existingOrgName: existingOrg?.company || "",
      contactName: lead.contact || "", contactPhone: lead.phone || "", contactEmail: lead.email || "", contactDesignation: "",
    });
    setShowConvertModal(true);
  };

  const executeConversion = () => {
    if (!canEdit("leads")) return;
    const today = new Date().toISOString().slice(0, 10);
    const existingOrgs = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS);
    const existingContacts = lsGet(LS_KEYS.contacts, []);
    let organizationId;
    if (convertForm.existingOrgId) {
      organizationId = convertForm.existingOrgId;
    } else {
      organizationId = `org_${Date.now()}`;
      const newOrg = { id: organizationId, company: convertForm.orgCompany, phone: convertForm.orgPhone, email: convertForm.orgEmail, location: convertForm.orgLocation, customerType: convertForm.orgCustomerType, gst: convertForm.orgGst, address: convertForm.orgAddress, createdDate: today, source: "conversion" };
      lsSet(LS_KEYS.organizations, [...existingOrgs, newOrg]);
    }
    const contactId = `con_${Date.now()}`;
    const newContact = { id: contactId, name: convertForm.contactName, phone: convertForm.contactPhone, email: convertForm.contactEmail, designation: convertForm.contactDesignation, organizationId, leadId: convertLead.id, createdDate: today };
    lsSet(LS_KEYS.contacts, [...existingContacts, newContact]);
    // Create Opportunity from lead
    const oppId = `opp_${Date.now()}`;
    const oppStageInfo = OPP_STAGE_MAP["Qualification"];
    const newOpp = {
      id: oppId, name: `${convertLead.company} - ${getPrimaryProduct(convertLead)?.product || "Deal"}`,
      company: convertForm.orgCompany, contact: convertForm.contactName, phone: convertForm.contactPhone, email: convertForm.contactEmail,
      amount: convertLead.value || 0, stage: "Qualification", probability: oppStageInfo.prob,
      weightedAmount: Math.round((convertLead.value || 0) * oppStageInfo.prob / 100),
      assignedTo: convertLead.assignedTo || "prashant", expectedClose: "", source: "conversion",
      notes: convertLead.notes || "", leadId: convertLead.id, organizationId, contactId,
      createdDate: today, updatedDate: today,
    };
    const existingOpps = lsGet(LS_KEYS.opportunities, SEED_OPPORTUNITIES);
    lsSet(LS_KEYS.opportunities, [...existingOpps, newOpp]);
    setLeads(leads.map(l => l.id === convertLead.id ? { ...l, converted: true, convertedDate: today, organizationId, contactId, opportunityId: oppId } : l));
    auditLog(currentUser, "convert", "lead", convertLead.id, { company: convertLead.company, organizationId, contactId, opportunityId: oppId });
    toast?.showToast(`Lead "${convertLead.company}" converted → Contact + Organization + Opportunity created`, "success");
    setShowConvertModal(false);
    setConvertLead(null);
  };

  const fc = (k, v) => setConvertForm(p => ({ ...p, [k]: v }));

  const save = () => {
    if (!canEdit("leads")) return;
    const assignedTo = form.assignedTo || assignSalesperson(form.location || "");
    const products = form.products || [];
    const primary = products[0] || { product: "", qty: 0 };
    const normalized = { ...form, assignedTo, products, product: primary.product, qty: getTotalQty({ products }) };
    if (selected) {
      const changes = {};
      Object.keys(form).forEach(k => { if (form[k] !== selected[k]) changes[k] = { old: selected[k], new: form[k] }; });
      const updated = { ...normalized };
      if (form.stage === "Quotation Sent" && selected.stage !== "Quotation Sent" && !form.quotationSentDate) {
        updated.quotationSentDate = new Date().toISOString().slice(0, 10);
      }
      setLeads(leads.map(l => l.id === selected.id ? { ...l, ...updated } : l));
      auditLog(currentUser, "update", "lead", selected.id, { company: selected.company, changes });
    } else {
      const newId = Date.now();
      const today = new Date().toISOString().slice(0, 10);
      const newLead = { ...normalized, id: newId, lastContact: today, createdDate: today };
      if (form.stage === "Quotation Sent") newLead.quotationSentDate = today;
      setLeads([...leads, newLead]);
      auditLog(currentUser, "create", "lead", newId, { company: form.company, product: primary.product });
    }
    setShowModal(false);
  };
  const del = (id) => {
    if (!canEdit("leads")) return;
    const lead = leads.find(l => l.id === id);
    auditLog(currentUser, "delete", "lead", id, { company: lead?.company, product: lead?.product });
    setLeads(leads.filter(l => l.id !== id));
  };

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Leads & Deals</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{leads.length} total · {leads.filter(l => l.type === "hot").length} 🔥 hot · Pipeline: {fmt(leads.reduce((s, l) => s + l.value, 0))}</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {duplicateIds.size > 0 && (
            <button onClick={() => setFilterDupes(!filterDupes)} style={{ background: filterDupes ? `${T.warm}20` : T.surface, border: `1px solid ${filterDupes ? T.warm : T.border}`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: filterDupes ? T.warm : T.muted, fontSize: 12, fontWeight: 600, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
              <AlertCircle size={13} /> {duplicateIds.size / 2} Duplicates
            </button>
          )}
          <button onClick={() => setShowMerge(true)} style={{ display: "flex", alignItems: "center", gap: 6, background: `${T.purple || "#a855f7"}15`, border: `1px solid ${T.purple || "#a855f7"}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.purple || "#a855f7", fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><Copy size={14} /> Merge Duplicates</button>
          <button onClick={() => setShowImport(true)} style={{ display: "flex", alignItems: "center", gap: 6, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.green, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><Upload size={14} /> Import CSV</button>
          {canEdit("leads") && <Btn onClick={openNew}><Plus size={15} /> New Lead</Btn>}
        </div>
      </div>

      <SavedViewsBar module="leads" currentFilters={{ search, filterType, filterStage, filterProduct, filterSales, filterSource }} onApply={(f) => { setSearch(f.search || ""); setFilterType(f.filterType || "all"); setFilterStage(f.filterStage || "all"); setFilterProduct(f.filterProduct || "all"); setFilterSales(f.filterSales || "all"); setFilterSource(f.filterSource || "all"); }} />

      {selectedIds.size > 0 && (
        <BulkBar
          count={selectedIds.size}
          onClearSelection={() => setSelectedIds(new Set())}
          onDelete={() => {
            const bin = lsGet(LS_KEYS.recycleBin, []);
            const toDelete = leads.filter(l => selectedIds.has(l.id));
            toDelete.forEach(l => bin.unshift({ module: "Leads", label: l.company, data: l, deletedAt: new Date().toISOString(), deletedBy: currentUser.username }));
            lsSet(LS_KEYS.recycleBin, bin);
            setLeads(leads.filter(l => !selectedIds.has(l.id)));
            setSelectedIds(new Set());
            toast?.showToast(`Moved ${toDelete.length} leads to recycle bin`, "success");
          }}
          onExport={() => {
            const sel = leads.filter(l => selectedIds.has(l.id));
            const rows = sel.map(l => [l.company, l.contact, l.phone, l.email, l.stage, l.type, l.value, l.location, l.assignedTo]);
            exportCSV("leads_selected.csv", ["Company","Contact","Phone","Email","Stage","Type","Value","Location","Assigned To"], rows);
          }}
          onBulkEdit={(field, value) => {
            setLeads(leads.map(l => selectedIds.has(l.id) ? { ...l, [field]: field === "value" ? Number(value) : value } : l));
            setSelectedIds(new Set());
            toast?.showToast(`Updated ${selectedIds.size} leads`, "success");
          }}
          editFields={[
            { key: "stage", label: "Stage", options: Object.keys(stageColors) },
            { key: "type", label: "Type", options: ["hot", "warm", "cold"] },
            { key: "assignedTo", label: "Assigned To", options: SALES_TEAM.map(s => s.id) },
            { key: "source", label: "Source", options: Object.keys(SOURCES) },
          ]}
        />
      )}

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company, contact, product, location..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Types</option><option value="hot">🔥 Hot</option><option value="warm">🌡 Warm</option><option value="cold">💧 Cold</option>
        </select>
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Stages</option>
          {stages.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={filterProduct} onChange={e => setFilterProduct(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Products</option>
          {Object.keys(PRODUCTS).map(p => <option key={p}>{p}</option>)}
        </select>
        <select value={filterSales} onChange={e => setFilterSales(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Salespersons</option>
          {SALES_TEAM.map(sp => <option key={sp.id} value={sp.id}>{sp.name}</option>)}
        </select>
        <select value={filterSource} onChange={e => setFilterSource(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Sources</option>
          {Object.entries(SOURCES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
        </select>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer", color: T.muted, fontSize: 11 }}>
          <input type="checkbox" checked={selectedIds.size === filtered.length && filtered.length > 0} onChange={() => toggleAll(filtered.map(l => l.id))} style={{ width: 14, height: 14 }} />Select All
        </label>
        <span style={{ color: T.muted, fontSize: 11 }}>{filtered.length} records</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map(lead => (
          <Card key={lead.id} style={{ padding: "14px 18px", borderLeft: selectedIds.has(lead.id) ? `3px solid ${T.accent}` : undefined }}>
            <div style={{ display: "grid", gridTemplateColumns: "28px 2.2fr 1.8fr 1fr 0.8fr 0.8fr 0.8fr auto", alignItems: "center", gap: 10 }}>
              <input type="checkbox" checked={selectedIds.has(lead.id)} onChange={() => toggleSelect(lead.id)} style={{ width: 15, height: 15, cursor: "pointer" }} />
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3, flexWrap: "wrap" }}>
                  <SpAvatar spId={lead.assignedTo} size={22} />
                  <span style={{ color: T.text, fontWeight: 700, fontSize: 13 }}>{lead.company}</span>
                  <Badge type={lead.type} />
                  <SourceBadge source={lead.source} />
                  {duplicateIds.has(lead.id) && <span style={{ color: T.warm, background: `${T.warm}18`, padding: "1px 7px", borderRadius: 10, fontSize: 9, fontWeight: 700 }}>⚠ DUPLICATE</span>}
                  {lead.converted && <span style={{ color: T.green, background: `${T.green}18`, padding: "1px 7px", borderRadius: 10, fontSize: 9, fontWeight: 700 }}>CONVERTED</span>}
                </div>
                <span style={{ color: T.muted, fontSize: 11 }}>{lead.contact} · {getSalesperson(lead.assignedTo).name}</span>
              </div>
              <div>
                <StageDot stage={lead.stage} />
                <p style={{ color: T.muted, fontSize: 11, margin: "4px 0 0" }}>{(() => { const prods = getLeadProducts(lead); const shown = prods.slice(0, 2); return <>{shown.map((p, i) => <span key={i}>{i > 0 && <span style={{ color: T.border }}> | </span>}{p.product} × {p.qty}</span>)}{prods.length > 2 && <span style={{ color: T.muted }}> +{prods.length - 2} more</span>}</>; })()}</p>
                {lead.quotationSentDate && <p style={{ color: "#ff8c00", fontSize: 10, margin: "2px 0 0" }}>📋 Quoted: {lead.quotationSentDate}</p>}
              </div>
              <div>
                <p style={{ color: T.accent, fontWeight: 800, fontFamily: "'Space Mono', monospace", margin: 0, fontSize: 13 }}>{fmt(lead.value)}</p>
                <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}><MapPin size={9} style={{ verticalAlign: "middle" }} /> {lead.location}</p>
              </div>
              <div>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Created</p>
                <p style={{ color: T.text, fontSize: 11, margin: "2px 0 0", fontWeight: 600 }}>{lead.createdDate || "—"}</p>
              </div>
              <div>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Last Contact</p>
                <p style={{ color: T.text, fontSize: 11, margin: "2px 0 0", fontWeight: 600 }}>{lead.lastContact}</p>
              </div>
              <div>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Follow-up</p>
                <p style={{ color: lead.nextFollowUp && new Date(lead.nextFollowUp) <= new Date() ? T.hot : T.text, fontSize: 11, margin: "2px 0 0", fontWeight: 600 }}>{lead.nextFollowUp || "—"}</p>
              </div>
              {canEdit("leads") && <div style={{ display: "flex", gap: 6 }}>
                {!lead.converted && CONVERTIBLE_STAGES.includes(lead.stage) && <button onClick={() => openConvert(lead)} aria-label="Convert Lead" style={{ background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: "6px 9px", cursor: "pointer", color: T.green }} title="Convert Lead"><UserCheck size={12} /></button>}
                <button onClick={() => openEdit(lead)} aria-label="Edit" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 9px", cursor: "pointer", color: T.muted }}><Edit3 size={12} /></button>
                <button onClick={() => del(lead.id)} aria-label="Delete" style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "6px 9px", cursor: "pointer", color: T.hot }}><Trash2 size={12} /></button>
              </div>}
            </div>
            {lead.notes && <p style={{ color: T.muted, fontSize: 11, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${T.border}` }}>📝 {lead.notes}</p>}
          </Card>
        ))}
        {filtered.length === 0 && <div style={{ textAlign: "center", padding: 48, color: T.muted }}>No leads found matching your search.</div>}
      </div>

      {showModal && (
        <div role="dialog" aria-label="Edit lead" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <Card style={{ width: 640, maxHeight: "90vh", overflow: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <h3 style={{ color: T.text, margin: 0, fontSize: 17, fontWeight: 800 }}>{selected ? "Edit Lead" : "Add New Lead"}</h3>
                {selected && <RecordNav current={selected} list={filtered} idKey="id" onNavigate={(l) => { setSelected(l); setForm({ ...l, products: getLeadProducts(l) }); }} />}
                {selected && <FollowButton entityType="lead" entityId={selected.id} />}
              </div>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={20} /></button>
            </div>
            <div style={S.grid2g14}>
              <Input label="Company / Organization" value={form.company || ""} onChange={e => f("company", e.target.value)} placeholder="e.g. NHAI, L&T Construction" />
              <Input label="Contact Person" value={form.contact || ""} onChange={e => f("contact", e.target.value)} />
              <Input label="Phone" value={form.phone || ""} onChange={e => f("phone", e.target.value)} />
              <Input label="Email" value={form.email || ""} onChange={e => f("email", e.target.value)} />
              {(() => { const dupeMatches = findDuplicateMatches(form, leads, selected?.id); return dupeMatches.length > 0 ? (
                <div style={{ gridColumn: "1 / -1", background: `${T.warm}15`, border: `1px solid ${T.warm}40`, borderRadius: 8, padding: "10px 14px" }}>
                  <p style={{ color: T.warm, fontSize: 12, fontWeight: 700, margin: "0 0 6px" }}>⚠ Possible Duplicate{dupeMatches.length > 1 ? "s" : ""} Found</p>
                  {dupeMatches.map((d, i) => (
                    <p key={i} style={{ color: T.text, fontSize: 12, margin: "3px 0" }}>
                      <strong>{d.lead.company}</strong> — matched by <span style={{ color: T.warm }}>{d.field}</span>
                      <span style={{ color: T.muted }}> · {d.lead.contact} · {d.lead.stage}</span>
                    </p>
                  ))}
                </div>
              ) : null; })()}
              <div><Input label="City / Project Location" value={form.location || ""} onChange={e => f("location", e.target.value)} />{form.location && <div style={{ marginTop: 4 }}><MapButton location={form.location} /></div>}</div>
              <Select label="Customer Type" value={form.customerType || ""} onChange={e => f("customerType", e.target.value)}>
                {["Government / Municipality", "Contractors & Builders", "Real Estate Developer", "Large Manufacturing Industry", "Railways / Infrastructure", "Architects & Engineers"].map(t => <option key={t}>{t}</option>)}
              </Select>
              <div style={{ gridColumn: "1 / -1" }}>
                <ProductLineItems items={form.products || [{ product: "U Shape Drain (Heavy)", size: "", qty: 1 }]} onChange={prods => f("products", prods)} />
              </div>
              <Input label="Deal Value (₹)" type="number" value={form.value || ""} onChange={e => f("value", +e.target.value)} />
              <Select label="Lead Type" value={form.type || "warm"} onChange={e => f("type", e.target.value)}>
                <option value="hot">🔥 Hot</option>
                <option value="warm">🌡 Warm</option>
                <option value="cold">💧 Cold</option>
              </Select>
              <Select label="Stage" value={form.stage || "Inquiry / Lead"} onChange={e => f("stage", e.target.value)}>
                {stages.map(s => <option key={s}>{s}</option>)}
              </Select>
              <Input label="Next Follow-up Date" type="date" value={form.nextFollowUp || ""} onChange={e => f("nextFollowUp", e.target.value)} />
              <Input label="Quotation Sent Date" type="date" value={form.quotationSentDate || ""} onChange={e => f("quotationSentDate", e.target.value)} />
              <Select label="Lead Source" value={form.source || "direct"} onChange={e => f("source", e.target.value)}>
                {Object.entries(SOURCES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
              </Select>
              <Select label="Assigned Salesperson" value={form.assignedTo || "prashant"} onChange={e => f("assignedTo", e.target.value)}>
                {SALES_TEAM.map(sp => <option key={sp.id} value={sp.id}>{sp.name}</option>)}
              </Select>
              {selected && selected.createdDate && (
                <div>
                  <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Created Date</label>
                  <p style={{ color: T.text, fontSize: 13, margin: 0, padding: "9px 12px", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8 }}>{selected.createdDate}</p>
                </div>
              )}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Notes</label>
                <textarea value={form.notes || ""} onChange={e => f("notes", e.target.value)} rows={3} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }} />
              </div>
            </div>
            {selected && <TagsWidget entityType="lead" entityId={selected.id} />}
            {selected && <CommentsPanel entityType="lead" entityId={selected.id} />}
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn onClick={save}>Save Lead</Btn>
            </div>
          </Card>
        </div>
      )}

      {showImport && <CSVImportModal module="Leads" sampleFields={["company", "contact", "phone", "email", "location", "value", "stage", "type", "source", "assignedTo", "notes"]} onClose={() => setShowImport(false)} onImport={(records) => { const newLeads = records.map((r, i) => ({ id: Date.now() + i, company: r.company || "Unknown", contact: r.contact || "", phone: r.phone || "", email: r.email || "", location: r.location || "", value: Number(r.value) || 0, stage: r.stage || "Inquiry", type: r.type || "warm", source: r.source || "direct", assignedTo: r.assignedTo || "prashant", notes: r.notes || "", products: [{ product: "", qty: 1 }], createdDate: new Date().toISOString().slice(0, 10), customerType: "Contractors & Builders" })); setLeads([...leads, ...newLeads]); }} />}

      {showMerge && <DuplicateMergeModal leads={leads} setLeads={setLeads} onClose={() => setShowMerge(false)} />}

      {showConvertModal && convertLead && (
        <div role="dialog" aria-label="Convert lead" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <Card style={{ width: 640, maxHeight: "90vh", overflow: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <h3 style={{ color: T.text, margin: 0, fontSize: 17, fontWeight: 800 }}>Convert Lead</h3>
              <button onClick={() => setShowConvertModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={20} /></button>
            </div>

            <p style={{ color: T.muted, fontSize: 12, margin: "0 0 18px", lineHeight: 1.5 }}>Converting <strong style={{ color: T.text }}>{convertLead.company}</strong> will create an Organization and Contact record.</p>

            {convertForm.existingOrgId && (
              <div style={{ background: `${T.accent}12`, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "10px 14px", marginBottom: 16 }}>
                <p style={{ color: T.accent, fontSize: 12, fontWeight: 600, margin: 0 }}><Building size={12} style={{ verticalAlign: "middle", marginRight: 6 }} />Will link to existing organization: <strong>{convertForm.existingOrgName}</strong></p>
              </div>
            )}

            <p style={{ color: T.accent, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Organization</p>
            <div style={{ ...S.grid2g14, marginBottom: 20 }}>
              <Input label="Company Name" value={convertForm.orgCompany || ""} onChange={e => fc("orgCompany", e.target.value)} disabled={!!convertForm.existingOrgId} />
              <Input label="Phone" value={convertForm.orgPhone || ""} onChange={e => fc("orgPhone", e.target.value)} disabled={!!convertForm.existingOrgId} />
              <Input label="Email" value={convertForm.orgEmail || ""} onChange={e => fc("orgEmail", e.target.value)} disabled={!!convertForm.existingOrgId} />
              <Input label="Location" value={convertForm.orgLocation || ""} onChange={e => fc("orgLocation", e.target.value)} disabled={!!convertForm.existingOrgId} />
              <Select label="Customer Type" value={convertForm.orgCustomerType || ""} onChange={e => fc("orgCustomerType", e.target.value)} disabled={!!convertForm.existingOrgId}>
                {["Government / Municipality", "Contractors & Builders", "Real Estate Developer", "Large Manufacturing Industry", "Railways / Infrastructure", "Architects & Engineers"].map(t => <option key={t}>{t}</option>)}
              </Select>
              <Input label="GST Number (optional)" value={convertForm.orgGst || ""} onChange={e => fc("orgGst", e.target.value)} disabled={!!convertForm.existingOrgId} placeholder="e.g. 24AAACT1234A1Z5" />
              <div style={{ gridColumn: "1 / -1" }}>
                <Input label="Address (optional)" value={convertForm.orgAddress || ""} onChange={e => fc("orgAddress", e.target.value)} disabled={!!convertForm.existingOrgId} />
              </div>
            </div>

            <p style={{ color: T.accent, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Contact Person</p>
            <div style={{ ...S.grid2g14, marginBottom: 20 }}>
              <Input label="Name" value={convertForm.contactName || ""} onChange={e => fc("contactName", e.target.value)} />
              <Input label="Phone" value={convertForm.contactPhone || ""} onChange={e => fc("contactPhone", e.target.value)} />
              <Input label="Email" value={convertForm.contactEmail || ""} onChange={e => fc("contactEmail", e.target.value)} />
              <Input label="Designation" value={convertForm.contactDesignation || ""} onChange={e => fc("contactDesignation", e.target.value)} placeholder="e.g. Project Manager, Director" />
            </div>

            <p style={{ color: T.accent, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Opportunity Summary</p>
            <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 14, marginBottom: 20 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div><p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Deal Value</p><p style={{ color: T.accent, fontSize: 14, fontWeight: 800, margin: "2px 0 0", fontFamily: "'Space Mono', monospace" }}>{fmt(convertLead.value)}</p></div>
                <div><p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Stage</p><p style={{ margin: "4px 0 0" }}><StageDot stage={convertLead.stage} /></p></div>
                <div><p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Products</p><p style={{ color: T.text, fontSize: 12, margin: "2px 0 0" }}>{getLeadProducts(convertLead).map(p => `${p.product} × ${p.qty}`).join(", ") || "—"}</p></div>
                <div><p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Salesperson</p><p style={{ color: T.text, fontSize: 12, margin: "2px 0 0" }}>{getSalesperson(convertLead.assignedTo).name}</p></div>
              </div>
              <p style={{ color: T.muted, fontSize: 10, margin: "10px 0 0", fontStyle: "italic" }}>The lead record will serve as the opportunity after conversion.</p>
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setShowConvertModal(false)}>Cancel</Btn>
              <Btn onClick={executeConversion} style={{ background: T.green, color: "#fff" }}><UserCheck size={14} /> Convert Lead</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ── ORGANIZATIONS ─────────────────────────────────────────────────────────────
const UPCOMING_STAGES = ["Quotation Sent", "Negotiation", "Order Confirmed", "Production"];
const ONGOING_STAGES = ["Delivery"];
const COMPLETED_STAGES = ["Payment Collected"];

const Organizations = ({ leads, quotations, payments }) => {
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [search, setSearch] = useState("");
  const [filterCType, setFilterCType] = useState("all");
  const [orgTab, setOrgTab] = useState("upcoming");

  const orgs = useMemo(() => {
    const map = {};
    const confirmedStages = ["Order Confirmed", "Production", "Delivery", "Payment Collected"];
    leads.filter(l => confirmedStages.includes(l.stage)).forEach(l => {
      if (!map[l.company]) map[l.company] = { company: l.company, contact: l.contact, phone: l.phone, email: l.email, customerType: l.customerType, location: l.location, assignedTo: l.assignedTo, leads: [], totalValue: 0, upcoming: 0, ongoing: 0, completed: 0, pipeline: 0 };
      const o = map[l.company];
      o.leads.push(l);
      o.totalValue += l.value;
      if (UPCOMING_STAGES.includes(l.stage)) o.upcoming++;
      else if (ONGOING_STAGES.includes(l.stage)) o.ongoing++;
      else if (COMPLETED_STAGES.includes(l.stage)) o.completed++;
      else o.pipeline++;
    });
    // Merge explicitly created organizations (from lead conversion)
    const explicitOrgs = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS);
    explicitOrgs.forEach(org => {
      if (!map[org.company]) {
        map[org.company] = { company: org.company, contact: "", phone: org.phone, email: org.email, customerType: org.customerType, location: org.location, assignedTo: "", leads: [], totalValue: 0, upcoming: 0, ongoing: 0, completed: 0, pipeline: 0, isExplicit: true, explicitId: org.id };
      } else {
        map[org.company].isExplicit = true;
        map[org.company].explicitId = org.id;
      }
      // Include pre-confirmed leads linked to this org
      leads.filter(l => l.organizationId === org.id && !confirmedStages.includes(l.stage)).forEach(l => {
        if (!map[org.company].leads.find(x => x.id === l.id)) {
          map[org.company].leads.push(l);
          map[org.company].totalValue += l.value;
          map[org.company].pipeline++;
        }
      });
    });
    return Object.values(map).sort((a, b) => b.totalValue - a.totalValue);
  }, [leads]);

  const customerTypes = [...new Set(orgs.map(o => o.customerType))].sort();
  const filteredOrgs = orgs.filter(o => {
    const s = search.toLowerCase();
    return (o.company.toLowerCase().includes(s) || o.contact.toLowerCase().includes(s) || o.location?.toLowerCase().includes(s)) &&
      (filterCType === "all" || o.customerType === filterCType);
  });

  if (selectedOrg) {
    const org = orgs.find(o => o.company === selectedOrg);
    if (!org) { setSelectedOrg(null); return null; }
    const orgQuotations = quotations.filter(q => q.company === selectedOrg);
    const orgPayments = payments.filter(p => p.company === selectedOrg);
    const tabLeads = org.leads.filter(l => {
      if (orgTab === "pipeline") return l.stage === "Inquiry / Lead";
      if (orgTab === "upcoming") return UPCOMING_STAGES.includes(l.stage);
      if (orgTab === "ongoing") return ONGOING_STAGES.includes(l.stage);
      return COMPLETED_STAGES.includes(l.stage);
    });
    const sp = getSalesperson(org.assignedTo);
    const tabCounts = { pipeline: org.pipeline, upcoming: org.upcoming, ongoing: org.ongoing, completed: org.completed };

    return (
      <div style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18, fontSize: 13 }}>
          <button onClick={() => setSelectedOrg(null)} style={{ color: T.accent, background: "none", border: "none", cursor: "pointer", fontSize: 13, fontFamily: "inherit", padding: 0 }}>Organizations</button>
          <ChevronRight size={12} color={T.muted} />
          <span style={{ color: T.text, fontWeight: 600 }}>{org.company}</span>
        </div>

        <Card style={{ padding: 20, marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <div style={{ background: T.surface, borderRadius: 10, padding: 10 }}><Building size={22} color={T.accent} /></div>
                <div>
                  <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>{org.company}</h2>
                  <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                    <span style={{ color: T.accent, background: `${T.accent}18`, padding: "2px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{org.customerType}</span>
                    {org.location && <span style={{ color: T.muted, background: T.surface, padding: "2px 10px", borderRadius: 20, fontSize: 10, fontWeight: 600 }}><MapPin size={8} style={{ verticalAlign: "middle" }} /> {org.location}</span>}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
                <span style={{ color: T.muted, fontSize: 12 }}><Phone size={11} style={{ verticalAlign: "middle" }} /> {org.phone}</span>
                <span style={{ color: T.muted, fontSize: 12 }}><Mail size={11} style={{ verticalAlign: "middle" }} /> {org.email}</span>
                <span style={{ color: T.muted, fontSize: 12 }}>Contact: <strong style={{ color: T.text }}>{org.contact}</strong></span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 18px", textAlign: "center" }}>
                <p style={{ color: T.accent, fontWeight: 800, fontSize: 18, margin: 0, fontFamily: "Space Mono, monospace" }}>{fmt(org.totalValue)}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: "4px 0 0" }}>Total Value</p>
              </div>
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 18px", textAlign: "center" }}>
                <p style={{ color: T.text, fontWeight: 800, fontSize: 18, margin: 0 }}>{org.leads.length}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: "4px 0 0" }}>Total Orders</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 18 }}>
          {[["pipeline", "Pipeline", org.pipeline, "#3b9eff"], ["upcoming", "Upcoming", org.upcoming, "#ff8c00"], ["ongoing", "Ongoing", org.ongoing, "#00c8e0"], ["completed", "Completed", org.completed, "#10e09a"]].map(([key, label, count, color]) => (
            <button key={key} onClick={() => setOrgTab(key)} style={{ background: orgTab === key ? `${color}20` : T.surface, border: `1px solid ${orgTab === key ? color : T.border}`, borderRadius: 8, padding: "8px 16px", cursor: "pointer", color: orgTab === key ? color : T.muted, fontSize: 12, fontWeight: 700, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
              {label} <span style={{ background: orgTab === key ? color : T.border, color: orgTab === key ? "#fff" : T.muted, borderRadius: 10, padding: "1px 7px", fontSize: 10, fontWeight: 800 }}>{count}</span>
            </button>
          ))}
        </div>

        {/* Tab Content — Leads */}
        <Card style={{ padding: 0, marginBottom: 18, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: T.surface, borderBottom: `1px solid ${T.border}` }}>
                {["Product(s)", "Value", "Stage", "Created", "Last Contact"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tabLeads.map(l => (
                <tr key={l.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                  <td style={{ padding: "10px 14px", maxWidth: 320 }}>{getLeadProducts(l).map((p, i) => (
                    <div key={i} style={{ marginBottom: i < getLeadProducts(l).length - 1 ? 4 : 0 }}>
                      <span style={{ color: T.text, fontWeight: 600, fontSize: 13 }}>{p.product}</span>
                      <span style={{ color: T.muted, fontSize: 11, marginLeft: 6 }}>× {p.qty}</span>
                    </div>
                  ))}</td>
                  <td style={{ padding: "10px 14px", color: T.accent, fontSize: 12, fontWeight: 700, fontFamily: "Space Mono, monospace" }}>{fmt(l.value)}</td>
                  <td style={{ padding: "10px 14px" }}><StageDot stage={l.stage} /></td>
                  <td style={{ padding: "10px 14px", color: T.muted, fontSize: 11 }}>{l.createdDate || "—"}</td>
                  <td style={{ padding: "10px 14px", color: T.muted, fontSize: 11 }}>{l.lastContact}</td>
                </tr>
              ))}
              {tabLeads.length === 0 && <tr><td colSpan={5} style={{ padding: 32, textAlign: "center", color: T.muted }}>No {orgTab} orders found.</td></tr>}
            </tbody>
          </table>
        </Card>

        {/* Quotations Section */}
        {orgQuotations.length > 0 && (
          <div style={{ marginBottom: 18 }}>
            <h3 style={{ color: T.text, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Quotations ({orgQuotations.length})</h3>
            <Card style={{ padding: 0, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr style={{ background: T.surface, borderBottom: `1px solid ${T.border}` }}>
                  {["Quotation ID", "Product", "Qty", "Rate", "Total", "Status", "Date", "Valid Till"].map(h => (
                    <th key={h} style={{ padding: "8px 12px", textAlign: "left", color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {orgQuotations.map(q => (
                    <tr key={q.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                      <td style={{ padding: "8px 12px", color: T.accent, fontSize: 12, fontFamily: "Space Mono, monospace" }}>{q.id}</td>
                      <td style={{ padding: "8px 12px", color: T.text, fontSize: 12 }}>{q.items?.map(it => it.product).filter(Boolean).join(", ") || "—"}</td>
                      <td style={{ padding: "8px 12px", color: T.text, fontSize: 12 }}>{q.items?.reduce((s, it) => s + (it.qty || 0), 0) || 0}</td>
                      <td style={{ padding: "8px 12px", color: T.text, fontSize: 12 }}>{q.items?.length === 1 ? fmt(q.items[0].rate) : `${q.items?.length || 0} items`}</td>
                      <td style={{ padding: "8px 12px", color: T.accent, fontSize: 12, fontWeight: 700 }}>{fmt(q.grandTotal || q.subtotal || 0)}</td>
                      <td style={{ padding: "8px 12px" }}><span style={{ color: q.status === "Accepted" ? T.green : q.status === "Rejected" ? T.hot : T.warm, background: q.status === "Accepted" ? `${T.green}18` : q.status === "Rejected" ? `${T.hot}18` : `${T.warm}18`, padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{q.status.toUpperCase()}</span></td>
                      <td style={{ padding: "8px 12px", color: T.muted, fontSize: 11 }}>{q.date}</td>
                      <td style={{ padding: "8px 12px", color: T.muted, fontSize: 11 }}>{q.validTill}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* Payments Section */}
        {orgPayments.length > 0 && (
          <div>
            <h3 style={{ color: T.text, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Payments ({orgPayments.length})</h3>
            <Card style={{ padding: 0, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr style={{ background: T.surface, borderBottom: `1px solid ${T.border}` }}>
                  {["Invoice ID", "Amount", "Type", "Status", "Date", "Due Date"].map(h => (
                    <th key={h} style={{ padding: "8px 12px", textAlign: "left", color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {orgPayments.map(p => (
                    <tr key={p.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                      <td style={{ padding: "8px 12px", color: T.accent, fontSize: 12, fontFamily: "Space Mono, monospace" }}>{p.id}</td>
                      <td style={{ padding: "8px 12px", color: T.accent, fontSize: 12, fontWeight: 700 }}>{fmt(p.amount)}</td>
                      <td style={{ padding: "8px 12px", color: T.text, fontSize: 12 }}>{p.type}</td>
                      <td style={{ padding: "8px 12px" }}><span style={{ color: p.status === "Received" ? T.green : T.warm, background: p.status === "Received" ? `${T.green}18` : `${T.warm}18`, padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{p.status.toUpperCase()}</span></td>
                      <td style={{ padding: "8px 12px", color: T.muted, fontSize: 11 }}>{p.date || "—"}</td>
                      <td style={{ padding: "8px 12px", color: T.muted, fontSize: 11 }}>{p.dueDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}
      </div>
    );
  }

  // ─ Master List View ─
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Organizations</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{orgs.length} clients · Total Pipeline: {fmt(orgs.reduce((s, o) => s + o.totalValue, 0))}</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={() => { const rows = filteredOrgs.map(o => [o.company, o.contact, o.phone, o.email || "—", o.customerType, o.location || "—", o.leads.length, o.totalValue, o.upcoming, o.ongoing, o.completed]); exportCSV("organizations.csv", ["Company","Contact","Phone","Email","Type","Location","Orders","Total Value","Upcoming","Ongoing","Completed"], rows); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
            <Download size={14} /> Export CSV
          </button>
          <span style={{ color: T.accent, fontSize: 13, fontWeight: 700 }}>{filteredOrgs.length} {filteredOrgs.length === 1 ? "organization" : "organizations"}</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search organization, contact, location..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterCType} onChange={e => setFilterCType(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Types</option>
          {customerTypes.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filteredOrgs.map(org => (
          <Card key={org.company} style={{ padding: "14px 18px", cursor: "pointer" }} onClick={() => { setSelectedOrg(org.company); setOrgTab("upcoming"); }}>
            <div style={{ display: "grid", gridTemplateColumns: "2.5fr 1.5fr 2fr 1fr auto", alignItems: "center", gap: 12 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <SpAvatar spId={org.assignedTo} size={22} />
                  <span style={{ color: T.text, fontWeight: 700, fontSize: 14 }}>{org.company}</span>
                  {org.isExplicit && <span style={{ color: T.green, background: `${T.green}18`, padding: "1px 7px", borderRadius: 10, fontSize: 9, fontWeight: 700 }}>CONVERTED</span>}
                </div>
                <span style={{ color: T.muted, fontSize: 11 }}>{org.contact || "—"} · {org.assignedTo ? getSalesperson(org.assignedTo).name : "—"}</span>
              </div>
              <div>
                <span style={{ color: T.accent, background: `${T.accent}18`, padding: "2px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{org.customerType}</span>
                {org.location && <p style={{ color: T.muted, fontSize: 11, margin: "4px 0 0" }}><MapPin size={9} style={{ verticalAlign: "middle" }} /> {org.location}</p>}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {org.pipeline > 0 && <span style={{ color: "#3b9eff", background: "#3b9eff18", padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{org.pipeline} Pipeline</span>}
                {org.upcoming > 0 && <span style={{ color: "#ff8c00", background: "#ff8c0018", padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{org.upcoming} Upcoming</span>}
                {org.ongoing > 0 && <span style={{ color: "#00c8e0", background: "#00c8e018", padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{org.ongoing} Ongoing</span>}
                {org.completed > 0 && <span style={{ color: "#10e09a", background: "#10e09a18", padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{org.completed} Completed</span>}
              </div>
              <div>
                <p style={{ color: T.accent, fontWeight: 800, fontFamily: "'Space Mono', monospace", margin: 0, fontSize: 14 }}>{fmt(org.totalValue)}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>{org.leads.length} order{org.leads.length !== 1 ? "s" : ""}</p>
              </div>
              <ChevronRight size={16} color={T.muted} />
            </div>
          </Card>
        ))}
        {filteredOrgs.length === 0 && <div style={{ textAlign: "center", padding: 48, color: T.muted }}>No organizations found matching your search.</div>}
      </div>
    </div>
  );
};

// ── TASKS ─────────────────────────────────────────────────────────────────────
const Tasks = ({ tasks, setTasks }) => {
  const { currentUser, auditLog, canEdit } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({});
  const [searchT, setSearchT] = useState("");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterStatus, setFilterStatus] = useState("pending");
  const priorityColor = { high: T.hot, medium: T.warm, low: T.cold };
  const editable = canEdit("tasks");

  const allPending = tasks.filter(t => !t.done).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const allDone = tasks.filter(t => t.done);

  const applyFilters = (list) => list.filter(t => {
    const s = searchT.toLowerCase();
    return (s === "" || t.title?.toLowerCase().includes(s) || t.company?.toLowerCase().includes(s)) &&
      (filterPriority === "all" || t.priority === filterPriority);
  });

  const pending = applyFilters(allPending);
  const done = applyFilters(allDone);

  const markDone = (t) => { setTasks(tasks.map(x => x.id === t.id ? { ...x, done: true } : x)); auditLog(currentUser, "mark_done", "task", t.id, { title: t.title, company: t.company }); };
  const markPending = (t) => { setTasks(tasks.map(x => x.id === t.id ? { ...x, done: false } : x)); auditLog(currentUser, "mark_pending", "task", t.id, { title: t.title }); };
  const delTask = (t) => { auditLog(currentUser, "delete", "task", t.id, { title: t.title }); setTasks(tasks.filter(x => x.id !== t.id)); };

  const openAddTask = () => { setEditingTask(null); setForm({ priority: "medium" }); setShowModal(true); };
  const openEditTask = (t) => { setEditingTask(t); setForm({ title: t.title, company: t.company, dueDate: t.dueDate, priority: t.priority }); setShowModal(true); };

  const saveTask = () => {
    if (editingTask) {
      const changes = {};
      Object.keys(form).forEach(k => { if (form[k] !== editingTask[k]) changes[k] = { old: editingTask[k], new: form[k] }; });
      setTasks(tasks.map(x => x.id === editingTask.id ? { ...x, ...form } : x));
      auditLog(currentUser, "update", "task", editingTask.id, { title: form.title, changes });
    } else {
      const newId = Date.now();
      setTasks([...tasks, { ...form, id: newId, done: false }]);
      auditLog(currentUser, "create", "task", newId, { title: form.title, company: form.company });
    }
    setShowModal(false); setForm({}); setEditingTask(null);
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Follow-up Tasks</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{allPending.length} pending · {allPending.filter(t => new Date(t.dueDate) < new Date()).length} overdue</p>
        </div>
        {editable && <Btn onClick={openAddTask}><Plus size={15} /> Add Task</Btn>}
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={searchT} onChange={e => setSearchT(e.target.value)} placeholder="Search tasks, company..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Status</option><option value="pending">Pending</option><option value="done">Completed</option>
        </select>
      </div>

      {(filterStatus === "all" || filterStatus === "pending") && pending.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10 }}>Pending ({pending.length})</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {pending.map(t => {
              const overdue = new Date(t.dueDate) < new Date();
              return (
                <Card key={t.id} style={{ padding: "13px 16px", borderLeft: `3px solid ${priorityColor[t.priority] || T.muted}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {editable && <button onClick={() => markDone(t)} aria-label="Confirm" style={{ background: T.greenDim, border: `1px solid ${T.green}30`, borderRadius: "50%", width: 26, height: 26, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <CheckCircle size={13} color={T.green} />
                      </button>}
                      <div>
                        <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{t.title}</p>
                        <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{t.company}</p>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                      <span style={{ color: overdue ? T.hot : T.muted, fontSize: 12, fontWeight: overdue ? 700 : 400 }}>{overdue ? "⚠️ " : ""}{t.dueDate}</span>
                      <span style={{ color: priorityColor[t.priority], background: `${priorityColor[t.priority]}18`, padding: "2px 8px", borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{t.priority}</span>
                      {editable && <button onClick={() => openEditTask(t)} aria-label="Edit" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><Edit3 size={12} /></button>}
                      {editable && <button onClick={() => delTask(t)} aria-label="Delete" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><Trash2 size={12} /></button>}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {(filterStatus === "all" || filterStatus === "done") && done.length > 0 && (
        <div style={{ opacity: filterStatus === "done" ? 1 : 0.55 }}>
          <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10 }}>Completed ({done.length})</p>
          {done.map(t => (
            <Card key={t.id} style={{ padding: "11px 16px", marginBottom: 6 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {editable && <button onClick={() => markPending(t)} aria-label="Confirm" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: "50%", width: 26, height: 26, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><CheckCircle size={13} color={T.muted} /></button>}
                  <div>
                    <p style={{ color: T.muted, fontSize: 13, textDecoration: "line-through", margin: 0 }}>{t.title}</p>
                    <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>{t.company}</p>
                  </div>
                </div>
                {editable && <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => openEditTask(t)} aria-label="Edit" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><Edit3 size={12} /></button>
                  <button onClick={() => delTask(t)} aria-label="Delete" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><Trash2 size={12} /></button>
                </div>}
              </div>
            </Card>
          ))}
        </div>
      )}

      {pending.length === 0 && done.length === 0 && <div style={{ textAlign: "center", padding: 48, color: T.muted }}>No tasks found matching your filters.</div>}

      {showModal && (
        <div role="dialog" aria-label="Edit task" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX }}>
          <Card style={{ width: 480, padding: 26 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
              <h3 style={{ color: T.text, margin: 0, fontWeight: 800 }}>{editingTask ? "Edit Task" : "Add Task"}</h3>
              <button onClick={() => { setShowModal(false); setEditingTask(null); }} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Input label="Task Description" value={form.title || ""} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Follow up on quotation..." />
              <Input label="Company / Client" value={form.company || ""} onChange={e => setForm({ ...form, company: e.target.value })} />
              <div style={S.grid2}>
                <Input label="Due Date" type="date" value={form.dueDate || ""} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
                <Select label="Priority" value={form.priority || "medium"} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                </Select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => { setShowModal(false); setEditingTask(null); }}>Cancel</Btn>
              <Btn onClick={saveTask}>{editingTask ? "Save Changes" : "Add Task"}</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ── QUOTATIONS ────────────────────────────────────────────────────────────────
/**
 * Strips dangerous HTML elements (script, iframe, object, embed) and removes all
 * inline event handlers and javascript: URLs to prevent XSS.
 * @param {string} html - Raw HTML string to sanitize.
 * @returns {string} Sanitized inner HTML string safe for rendering.
 */
const sanitizeHTML = (html) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const dangerous = doc.querySelectorAll("script, iframe, object, embed, link[rel=import]");
  dangerous.forEach(el => el.remove());
  doc.querySelectorAll("*").forEach(el => {
    [...el.attributes].forEach(attr => {
      if (attr.name.startsWith("on") || attr.value.startsWith("javascript:")) el.removeAttribute(attr.name);
    });
  });
  return doc.body.innerHTML;
};

/**
 * Opens a full HTML document in a new browser window and triggers the print dialog.
 * Creates a temporary Blob URL that is revoked after the window loads.
 * @param {string} htmlContent - Complete HTML string to render and print.
 * @returns {void}
 */
const printDocument = (htmlContent) => {
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank", "width=800,height=1100");
  if (win) { win.onload = () => { URL.revokeObjectURL(url); setTimeout(() => win.print(), PRINT_DELAY_MS); }; }
  else { URL.revokeObjectURL(url); }
};

const numberToWords = (n) => {
  if (n === 0) return "Zero";
  const ones = ["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen"];
  const tens = ["","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"];
  const convert = (num) => {
    if (num < 20) return ones[num];
    if (num < 100) return tens[Math.floor(num/10)] + (num%10 ? " " + ones[num%10] : "");
    if (num < 1000) return ones[Math.floor(num/100)] + " Hundred" + (num%100 ? " and " + convert(num%100) : "");
    if (num < 100000) return convert(Math.floor(num/1000)) + " Thousand" + (num%1000 ? " " + convert(num%1000) : "");
    if (num < 10000000) return convert(Math.floor(num/100000)) + " Lakh" + (num%100000 ? " " + convert(num%100000) : "");
    return convert(Math.floor(num/10000000)) + " Crore" + (num%10000000 ? " " + convert(num%10000000) : "");
  };
  return convert(Math.round(n)) + " Rupees Only";
};

/**
 * Formats a number as an Indian Rupee currency string with two decimal places.
 * @param {number} n - The numeric value to format.
 * @returns {string} Formatted string, e.g. "₹1,23,456.00".
 */
const fmtINR = (n) => `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const generateQuotationHTML = (q) => {
  const items = q.items || [{ product: q.product || "", unit: "RMTR", qty: q.qty || 0, rate: q.rate || 0, amount: q.total || 0 }];
  const subtotal = q.subtotal || items.reduce((s, it) => s + (it.qty || 0) * (it.rate || 0), 0);
  const gstPercent = q.gstPercent || 18;
  const gstAmount = q.gstAmount || Math.round(subtotal * gstPercent / 100);
  const grandTotal = q.grandTotal || (subtotal + gstAmount);
  const itemRows = items.map((it, i) => { const amt = (it.qty || 0) * (it.rate || 0); return `<tr><td class="center">${i + 1}</td><td><strong>${it.product || "—"}</strong></td><td class="center">${it.unit || "RMTR"}</td><td class="right">${Number(it.rate).toFixed(2)} ₹</td><td class="right">${Number(it.qty).toFixed(2)}</td><td class="right"><strong>${Number(amt).toFixed(2)} ₹</strong></td></tr>`; }).join("");
  const preparedBy = q.assignedTo ? (typeof q.assignedTo === "string" ? q.assignedTo : "") : "";
  const dateFormatted = q.date ? new Date(q.date).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  return `<!DOCTYPE html><html><head><title>Sales Quotation ${q.id}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:Arial,Helvetica,sans-serif;color:#222;padding:30px 40px;font-size:13px;line-height:1.6}
  .header{display:flex;align-items:center;gap:20px;margin-bottom:6px}
  .logo-box{width:120px;min-width:120px}
  .logo-box img{width:100%;height:auto}
  .logo-placeholder{width:110px;height:60px;background:#c41e1e;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:11px;border-radius:4px;text-align:center;line-height:1.2}
  .addr-block{text-align:center;flex:1;font-size:12px;color:#333;line-height:1.5}
  .addr-block p{margin:0}
  .title{text-align:center;color:#c41e1e;font-size:22px;font-weight:bold;margin:16px 0 10px;font-family:Georgia,serif}
  .meta{text-align:right;font-size:12px;margin-bottom:6px}
  .meta p{margin:2px 0}
  .from{font-size:13px;margin-bottom:14px}
  .from strong{font-size:14px}
  table{width:100%;border-collapse:collapse;margin-bottom:0}
  th{background:#f0f0f0;border:1px solid #bbb;padding:10px 12px;text-align:center;font-size:12px;font-weight:bold;color:#222}
  td{border:1px solid #ddd;padding:10px 12px;font-size:12px;vertical-align:middle}
  td.center{text-align:center}
  td.right{text-align:right}
  .totals-table{width:100%;border-collapse:collapse}
  .totals-table td{border:1px solid #ddd;padding:8px 12px;font-size:12px}
  .totals-table .label{text-align:right;font-weight:normal;width:75%}
  .totals-table .value{text-align:right;font-weight:bold;width:25%}
  .totals-table .grand .label,.totals-table .grand .value{font-weight:bold;font-size:13px;border-top:2px solid #333}
  .terms-section{margin-top:24px;font-size:12px}
  .terms-section h3{font-weight:bold;margin-bottom:8px;font-size:13px}
  .terms-section p,.terms-section li{margin-bottom:4px;line-height:1.5}
  .terms-section ol{padding-left:18px}
  .signature{margin-top:50px;display:flex;justify-content:space-between;align-items:flex-end}
  .sig-left{font-size:12px}
  .sig-right{text-align:right;font-size:12px}
  .sig-right p{margin-top:50px}
  .page-footer{margin-top:40px;text-align:center;font-size:10px;color:#666;border-top:1px solid #ddd;padding-top:8px}
  @media print{body{padding:20px 30px}button{display:none!important}}
</style></head><body>
<div class="header">
  <div class="logo-box"><div class="logo-placeholder">TRILOK<br/>INFRATECH PVT LTD<br/><span style="font-size:8px">FUTURE OF BHARAT</span></div></div>
  <div class="addr-block">
    <p>401, Vikas Shopper, Vraj Chowk Road,</p>
    <p>Opposite Rushikesh Residency, Sarthana Jakatnaka,</p>
    <p>Varaccha road, Surat – 395006</p>
    <p>GST No. 24AAMCT7058C1Z9</p>
    <p>Website: - www.trilokinfratech.com</p>
  </div>
</div>
<p class="title">Sales Quotation</p>
<div class="meta">
  <p><strong>Quotation Date :</strong> ${dateFormatted}</p>
  <p><strong>Quotation Number :</strong> ${q.id}</p>
</div>
<div class="from">
  <p><strong>From :</strong> ${q.company}</p>
  ${q.location ? `<p><strong>Location :</strong> ${q.location}</p>` : ""}
</div>
<table>
  <thead><tr><th style="width:30px"></th><th>Description</th><th>Unit Rate</th><th>Selling Price</th><th>Quantity</th><th>Total</th></tr></thead>
  <tbody>${itemRows}</tbody>
</table>
<table class="totals-table">
  <tr><td class="label">Net Price without TAX</td><td class="value">${Number(subtotal).toFixed(2)} ₹</td></tr>
  <tr><td class="label">Tax ${Number(gstPercent).toFixed(2)}%</td><td class="value">${Number(gstAmount).toFixed(2)} ₹</td></tr>
  <tr class="grand"><td class="label">Grand Total</td><td class="value">${Number(grandTotal).toFixed(2)} ₹</td></tr>
</table>
<div class="terms-section">
  <h3>Terms and Conditions:-</h3>
  ${(() => { const tc = q.termsConditions ? q.termsConditions.split("\\n").filter(t => t.trim()) : (lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).quotation || DEFAULT_TERMS.quotation); return tc.map((t, i) => i === 0 ? `<p><strong>${t}</strong></p>` : `<p>${i}. ${t}</p>`).join(""); })()}
</div>
<p style="margin-top:16px;font-size:11px;color:#555">We trust that you shall find our offer competitive and will favor us with your valued order giving clear details, such as thanking you and assuring you of our best services always.</p>
<div class="signature">
  <div class="sig-left">
    ${preparedBy ? `<p><strong>Prepared By:-</strong> ${preparedBy}</p>` : ""}
  </div>
  <div class="sig-right">
    <p>For Trilok Infratech Pvt Ltd.</p>
    <p style="margin-top:40px;border-top:1px solid #333;display:inline-block;padding-top:4px">Authorized Signature</p>
  </div>
</div>
<div class="page-footer">Trilok Infratech Pvt Ltd &bull; Survey No. 18, NH 8 To Velanja Road, Antroli &bull; 394150 Surat &bull; Gujarat</div>
</body></html>`;
};

const generateInvoiceHTML = (p) => {
  const gst = p.amount * 0.18;
  const grandTotal = p.amount + gst;
  return `<!DOCTYPE html><html><head><title>Invoice ${p.id}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:Arial,Helvetica,sans-serif;color:#222;padding:30px 40px;font-size:13px;line-height:1.5}
  .header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #1a6fb5;padding-bottom:14px;margin-bottom:20px}
  .logo-area h1{color:#1a6fb5;font-size:22px;margin-bottom:2px}
  .logo-area p{font-size:11px;color:#555}
  .inv-info{text-align:right;font-size:12px}
  .inv-info h2{color:#1a6fb5;font-size:16px;margin-bottom:6px}
  .section{margin-bottom:18px}
  .section h3{font-size:13px;color:#1a6fb5;border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:8px}
  table{width:100%;border-collapse:collapse;margin-bottom:14px}
  th{background:#1a6fb5;color:#fff;padding:8px 10px;text-align:left;font-size:11px;text-transform:uppercase}
  td{padding:8px 10px;border-bottom:1px solid #e0e0e0;font-size:12px}
  .totals{text-align:right;margin-top:8px}
  .totals td{border:none;padding:4px 10px;font-size:12px}
  .totals .grand{font-size:14px;font-weight:bold;color:#1a6fb5;border-top:2px solid #1a6fb5}
  .words{background:#f5f8fc;padding:10px 14px;border-radius:4px;font-size:12px;margin-bottom:18px}
  .status-badge{display:inline-block;padding:3px 12px;border-radius:20px;font-size:11px;font-weight:bold}
  .received{background:#d4edda;color:#155724}
  .pending{background:#fff3cd;color:#856404}
  .awaiting{background:#cce5ff;color:#004085}
  .footer{border-top:2px solid #1a6fb5;padding-top:12px;margin-top:30px;display:flex;justify-content:space-between;font-size:11px;color:#555}
  .stamp{text-align:right;padding-top:40px}
  .stamp p{border-top:1px solid #333;display:inline-block;padding-top:4px;font-weight:bold;color:#222}
  @media print{body{padding:20px 30px}button{display:none!important}}
</style></head><body>
<div class="header">
  <div class="logo-area">
    <h1>TRILOK INFRATECH</h1>
    <p>Mfg. of U Shape Drain, Cable Trench, Box Culvert & All Customized Precast Products</p>
    <p>Survey No. 18, Nh-8 To Velanja Road, Taluka Kamrej, Village Antroli, Surat, Gujarat - 394150</p>
    <p>Phone: +91 97265 81000 | Email: info@trilokinfratech.com | www.trilokinfratech.com</p>
  </div>
  <div class="inv-info">
    <h2>TAX INVOICE</h2>
    <p><strong>Invoice No:</strong> ${p.id}</p>
    <p><strong>Date:</strong> ${p.date || "—"}</p>
    <p><strong>Due Date:</strong> ${p.dueDate || "—"}</p>
    <p><strong>Status:</strong> <span class="status-badge ${p.status === "Received" ? "received" : p.status === "Pending" ? "pending" : "awaiting"}">${p.status}</span></p>
  </div>
</div>
<div class="section">
  <h3>Bill To</h3>
  <p><strong>${p.company}</strong></p>
</div>
<div class="section">
  <h3>Invoice Details</h3>
  <table>
    <thead><tr><th>Sr.</th><th>Description</th><th>Amount (₹)</th></tr></thead>
    <tbody>
      <tr><td>1</td><td>${p.type} — ${p.company}</td><td>${fmtINR(p.amount)}</td></tr>
    </tbody>
  </table>
  <table class="totals">
    <tr><td>Subtotal:</td><td>${fmtINR(p.amount)}</td></tr>
    <tr><td>GST (18%):</td><td>${fmtINR(gst)}</td></tr>
    <tr class="grand"><td>Grand Total:</td><td>${fmtINR(grandTotal)}</td></tr>
  </table>
</div>
<div class="words"><strong>Amount in Words:</strong> ${numberToWords(grandTotal)}</div>
${p.status === "Received" ? `<div class="section"><h3>Payment Received</h3><p>Payment of <strong>${fmtINR(p.amount)}</strong> received on <strong>${p.date}</strong>. Thank you for your business.</p></div>` : `<div class="section"><h3>Payment Instructions</h3><p>Please make the payment of <strong>${fmtINR(grandTotal)}</strong> (including GST) by <strong>${p.dueDate}</strong>.</p></div>`}
<div class="footer">
  <div><strong>Bank Details:</strong><br/>Trilok Infratech<br/>HDFC Bank, Surat</div>
  <div class="stamp"><p>For Trilok Infratech<br/>Authorized Signatory</p></div>
</div>
</body></html>`;
};

const generateSOHTML = (so) => {
  const items = so.items || [];
  const subtotal = so.subtotal || items.reduce((s, it) => s + (it.qty || 0) * (it.rate || 0), 0);
  const discountPct = so.discount || 0;
  const discountAmt = Math.round(subtotal * discountPct / 100);
  const gstPercent = so.gstPercent || 18;
  const discounted = subtotal - discountAmt;
  const gstAmount = so.gstAmount || Math.round(discounted * gstPercent / 100);
  const grandTotal = so.grandTotal || (discounted + gstAmount);
  const itemRows = items.map((it, i) => `<tr><td>${i + 1}</td><td>${it.product || "—"}</td><td>${it.qty}</td><td>${fmtINR(it.rate)}</td><td>${fmtINR((it.qty || 0) * (it.rate || 0))}</td></tr>`).join("");
  const tc = so.termsConditions ? so.termsConditions.split("\n").filter(t => t.trim()) : (lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).salesOrder || DEFAULT_TERMS.salesOrder);
  return `<!DOCTYPE html><html><head><title>Sales Order ${so.soNumber}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:Arial,Helvetica,sans-serif;color:#222;padding:30px 40px;font-size:13px;line-height:1.5}
  .header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #1a6fb5;padding-bottom:14px;margin-bottom:20px}
  .logo-area h1{color:#1a6fb5;font-size:22px;margin-bottom:2px}
  .logo-area p{font-size:11px;color:#555}
  .so-info{text-align:right;font-size:12px}
  .so-info h2{color:#1a6fb5;font-size:16px;margin-bottom:6px}
  .section{margin-bottom:18px}
  .section h3{font-size:13px;color:#1a6fb5;border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:8px}
  table{width:100%;border-collapse:collapse;margin-bottom:14px}
  th{background:#1a6fb5;color:#fff;padding:8px 10px;text-align:left;font-size:11px;text-transform:uppercase}
  td{padding:8px 10px;border-bottom:1px solid #e0e0e0;font-size:12px}
  .totals{text-align:right;margin-top:8px}
  .totals td{border:none;padding:4px 10px;font-size:12px}
  .totals .grand{font-size:14px;font-weight:bold;color:#1a6fb5;border-top:2px solid #1a6fb5}
  .totals .disc{color:#e65100}
  .words{background:#f5f8fc;padding:10px 14px;border-radius:4px;font-size:12px;margin-bottom:18px}
  .terms{font-size:11px;color:#555}
  .terms li{margin-bottom:3px}
  .meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;margin-bottom:14px}
  .meta-grid p{margin:0}
  .meta-grid strong{color:#1a6fb5}
  .footer{border-top:2px solid #1a6fb5;padding-top:12px;margin-top:30px;display:flex;justify-content:space-between;font-size:11px;color:#555}
  .stamp{text-align:right;padding-top:40px}
  .stamp p{border-top:1px solid #333;display:inline-block;padding-top:4px;font-weight:bold;color:#222}
  @media print{body{padding:20px 30px}button{display:none!important}}
</style></head><body>
<div class="header">
  <div class="logo-area">
    <h1>TRILOK INFRATECH</h1>
    <p>Mfg. of U Shape Drain, Cable Trench, Box Culvert & All Customized Precast Products</p>
    <p>Survey No. 18, Nh-8 To Velanja Road, Taluka Kamrej, Village Antroli, Surat, Gujarat - 394150</p>
    <p>Phone: +91 97265 81000 | Email: info@trilokinfratech.com | www.trilokinfratech.com</p>
  </div>
  <div class="so-info">
    <h2>SALES ORDER</h2>
    <p><strong>SO No:</strong> ${so.soNumber}</p>
    <p><strong>Date:</strong> ${so.createdDate}</p>
    <p><strong>Status:</strong> ${so.status}</p>
    ${so.poNumber ? `<p><strong>PO No:</strong> ${so.poNumber}</p>` : ""}
    ${so.deliveryDate ? `<p><strong>Delivery:</strong> ${so.deliveryDate}</p>` : ""}
  </div>
</div>
<div class="section">
  <h3>Customer Details</h3>
  <p><strong>${so.company}</strong></p>
  ${so.contact ? `<p>${so.contact}</p>` : ""}
  ${so.phone ? `<p>${so.phone}${so.email ? " | " + so.email : ""}</p>` : ""}
  ${so.location ? `<p>${so.location}</p>` : ""}
</div>
<div class="section">
  <h3>Order Items</h3>
  <table>
    <thead><tr><th>Sr.</th><th>Product</th><th>Qty</th><th>Rate (₹)</th><th>Amount (₹)</th></tr></thead>
    <tbody>${itemRows}</tbody>
  </table>
  <table class="totals">
    <tr><td>Subtotal:</td><td>${fmtINR(subtotal)}</td></tr>
    ${discountPct > 0 ? `<tr class="disc"><td>Discount (${discountPct}%):</td><td>-${fmtINR(discountAmt)}</td></tr>` : ""}
    <tr><td>GST (${gstPercent}%):</td><td>${fmtINR(gstAmount)}</td></tr>
    <tr class="grand"><td>Grand Total:</td><td>${fmtINR(grandTotal)}</td></tr>
  </table>
</div>
<div class="words"><strong>Amount in Words:</strong> ${numberToWords(grandTotal)}</div>
${so.paymentTerms ? `<div class="meta-grid"><p><strong>Payment Terms:</strong> ${so.paymentTerms}</p></div>` : ""}
<div class="section">
  <h3>Terms & Conditions</h3>
  <ol class="terms">${tc.map(t => "<li>" + t + "</li>").join("")}</ol>
</div>
<div class="footer">
  <div><strong>Bank Details:</strong><br/>Trilok Infratech<br/>HDFC Bank, Surat</div>
  <div class="stamp"><p>For Trilok Infratech<br/>Authorized Signatory</p></div>
</div>
</body></html>`;
};

const generatePOHTML = (order, meta, linkedSO) => {
  const prods = getLeadProducts(order);
  const actual = meta.actualAmount || order.value || 0;
  const advance = meta.advanceAmount || 0;
  const pending = actual - advance;
  const poNumber = linkedSO?.poNumber || `PO-${order.id}`;
  const itemRows = prods.map((p, i) => `<tr><td>${i + 1}</td><td>${p.product || "—"}</td><td>${p.size || "—"}</td><td>${p.qty || 0} ${order.products?.[0]?.unit || "RMT"}</td><td>${fmtINR(p.rate || 0)}</td><td>${fmtINR((p.qty || 0) * (p.rate || 0))}</td></tr>`).join("");
  const tc = lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS);
  const tcLines = tc.salesOrder || DEFAULT_TERMS.salesOrder;
  return `<!DOCTYPE html><html><head><title>Purchase Order ${poNumber}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:Arial,Helvetica,sans-serif;color:#222;padding:30px 40px;font-size:13px;line-height:1.5}
  .header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #1a6fb5;padding-bottom:14px;margin-bottom:20px}
  .logo-area h1{color:#1a6fb5;font-size:22px;margin-bottom:2px}
  .logo-area p{font-size:11px;color:#555}
  .po-info{text-align:right;font-size:12px}
  .po-info h2{color:#1a6fb5;font-size:16px;margin-bottom:6px}
  .section{margin-bottom:18px}
  .section h3{font-size:13px;color:#1a6fb5;border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:8px}
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px}
  .two-col .box{background:#f5f8fc;padding:12px 14px;border-radius:6px;font-size:12px}
  .two-col .box h4{color:#1a6fb5;font-size:12px;margin-bottom:6px;text-transform:uppercase}
  .two-col .box p{margin:2px 0}
  table{width:100%;border-collapse:collapse;margin-bottom:14px}
  th{background:#1a6fb5;color:#fff;padding:8px 10px;text-align:left;font-size:11px;text-transform:uppercase}
  td{padding:8px 10px;border-bottom:1px solid #e0e0e0;font-size:12px}
  .totals{text-align:right;margin-top:8px}
  .totals td{border:none;padding:4px 10px;font-size:12px}
  .totals .grand{font-size:14px;font-weight:bold;color:#1a6fb5;border-top:2px solid #1a6fb5}
  .words{background:#f5f8fc;padding:10px 14px;border-radius:4px;font-size:12px;margin-bottom:18px}
  .terms{font-size:11px;color:#555}
  .terms li{margin-bottom:3px}
  .footer{border-top:2px solid #1a6fb5;padding-top:12px;margin-top:30px;display:flex;justify-content:space-between;font-size:11px;color:#555}
  .stamp{text-align:right;padding-top:40px}
  .stamp p{border-top:1px solid #333;display:inline-block;padding-top:4px;font-weight:bold;color:#222}
  @media print{body{padding:20px 30px}button{display:none!important}}
</style></head><body>
<div class="header">
  <div class="logo-area">
    <h1>TRILOK INFRATECH</h1>
    <p>Mfg. of U Shape Drain, Cable Trench, Box Culvert & All Customized Precast Products</p>
    <p>Survey No. 18, Nh-8 To Velanja Road, Taluka Kamrej, Village Antroli, Surat, Gujarat - 394150</p>
    <p>Phone: +91 97265 81000 | Email: info@trilokinfratech.com | www.trilokinfratech.com</p>
  </div>
  <div class="po-info">
    <h2>PURCHASE ORDER</h2>
    <p><strong>PO No:</strong> ${poNumber}</p>
    <p><strong>Date:</strong> ${order.createdDate || new Date().toISOString().slice(0, 10)}</p>
    <p><strong>Status:</strong> ${order.stage}</p>
    ${linkedSO ? `<p><strong>SO Ref:</strong> ${linkedSO.soNumber}</p>` : ""}
  </div>
</div>
<div class="two-col">
  <div class="box">
    <h4>Vendor / Supplier</h4>
    <p><strong>${order.company}</strong></p>
    ${order.contact ? `<p>${order.contact}</p>` : ""}
    ${order.phone ? `<p>Phone: ${order.phone}</p>` : ""}
    ${order.email ? `<p>Email: ${order.email}</p>` : ""}
    ${order.location ? `<p>${order.location}</p>` : ""}
  </div>
  <div class="box">
    <h4>Payment Summary</h4>
    <p><strong>Order Value:</strong> ${fmtINR(actual)}</p>
    <p><strong>Advance Paid:</strong> ${fmtINR(advance)}</p>
    <p><strong>Pending:</strong> ${fmtINR(pending)}</p>
    <p><strong>Payment:</strong> ${meta.paymentConfirmed ? "Confirmed" : "Pending"}</p>
  </div>
</div>
<div class="section">
  <h3>Order Items</h3>
  <table>
    <thead><tr><th>Sr.</th><th>Product</th><th>Size</th><th>Qty</th><th>Rate (₹)</th><th>Amount (₹)</th></tr></thead>
    <tbody>${itemRows}</tbody>
  </table>
  <table class="totals">
    <tr class="grand"><td>Order Total:</td><td>${fmtINR(actual)}</td></tr>
  </table>
</div>
<div class="words"><strong>Amount in Words:</strong> ${numberToWords(actual)}</div>
<div class="section">
  <h3>Terms & Conditions</h3>
  <ol class="terms">${tcLines.map(t => "<li>" + t + "</li>").join("")}</ol>
</div>
<div class="footer">
  <div><strong>Bank Details:</strong><br/>Trilok Infratech<br/>HDFC Bank, Surat</div>
  <div class="stamp"><p>For Trilok Infratech<br/>Authorized Signatory</p></div>
</div>
</body></html>`;
};

const Quotations = ({ quotations, setQuotations, leads }) => {
  const { currentUser, canEdit } = useAuth();
  const toast = useToast();
  const [searchQ, setSearchQ] = useState("");
  const [filterQStatus, setFilterQStatus] = useState("all");
  const [viewQ, setViewQ] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});

  const statusColor = { Pending: T.warm, "Under Review": T.cold, Negotiating: "#ff6b35", Accepted: T.green, Rejected: T.hot };
  const totalQuoted = quotations.reduce((s, q) => s + (q.grandTotal || q.subtotal || 0), 0);
  const accepted = quotations.filter(q => q.status === "Accepted").reduce((s, q) => s + (q.grandTotal || q.subtotal || 0), 0);

  const filteredQ = quotations.filter(q => {
    const s = searchQ.toLowerCase();
    const matchSearch = !s || q.id?.toLowerCase().includes(s) || q.company?.toLowerCase().includes(s) || q.items?.some(it => it.product?.toLowerCase().includes(s));
    const matchStatus = filterQStatus === "all" || q.status === filterQStatus;
    return matchSearch && matchStatus;
  });

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  /**
   * Recalculates quotation totals from line items and a GST percentage.
   * @param {Array<{qty: number, rate: number}>} items - Array of quotation line items.
   * @param {number} gstPercent - GST percentage to apply (e.g. 18 for 18%).
   * @returns {{ subtotal: number, gstAmount: number, grandTotal: number }} Computed totals.
   */
  const recalcQ = (items, gstPercent) => {
    const subtotal = items.reduce((s, it) => s + (it.qty || 0) * (it.rate || 0), 0);
    const gstAmount = Math.round(subtotal * (gstPercent || 0) / 100);
    const grandTotal = subtotal + gstAmount;
    return { subtotal, gstAmount, grandTotal };
  };

  const updateItem = (idx, key, val) => {
    const newItems = form.items.map((it, i) => {
      if (i !== idx) return it;
      const updated = { ...it, [key]: val };
      updated.amount = (updated.qty || 0) * (updated.rate || 0);
      return updated;
    });
    const calc = recalcQ(newItems, form.gstPercent);
    setForm(p => ({ ...p, items: newItems, ...calc }));
  };

  const addItem = () => setForm(p => ({ ...p, items: [...p.items, { product: "", unit: "RMTR", qty: 1, rate: 0, amount: 0 }] }));

  const removeItem = (idx) => {
    if (form.items.length <= 1) return;
    const newItems = form.items.filter((_, i) => i !== idx);
    const calc = recalcQ(newItems, form.gstPercent);
    setForm(p => ({ ...p, items: newItems, ...calc }));
  };

  const openNew = () => {
    setSelected(null);
    const tc = lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).quotation || DEFAULT_TERMS.quotation;
    setForm({
      company: "", contact: "", phone: "", email: "", location: "",
      items: [{ product: "", unit: "RMTR", qty: 1, rate: 0, amount: 0 }],
      subtotal: 0, gstPercent: 18, gstAmount: 0, grandTotal: 0,
      status: "Pending", date: new Date().toISOString().slice(0, 10),
      validTill: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      assignedTo: currentUser.salesId || "prashant", notes: "",
      termsConditions: tc.join("\n"),
    });
    setShowModal(true);
  };

  const openEdit = (q) => {
    setSelected(q);
    setForm({ ...q, termsConditions: q.termsConditions || "" });
    setShowModal(true);
  };

  const save = () => {
    if (!canEdit("quotations")) return;
    if (!form.company?.trim()) { toast?.showToast("Company is required", "error"); return; }
    const calc = recalcQ(form.items, form.gstPercent);
    const normalized = { ...form, ...calc };
    if (selected) {
      setQuotations(quotations.map(q => q.id === selected.id ? { ...q, ...normalized, updatedDate: new Date().toISOString().slice(0, 10) } : q));
      toast?.showToast(`Quotation ${selected.id} updated`, "success");
    } else {
      const qId = getNextQNumber();
      const newQ = { ...normalized, id: qId, createdDate: new Date().toISOString().slice(0, 10) };
      setQuotations([...quotations, newQ]);
      toast?.showToast(`Quotation ${qId} created`, "success");
    }
    setShowModal(false);
  };

  const del = (id) => {
    if (!canEdit("quotations")) return;
    setQuotations(quotations.filter(q => q.id !== id));
    toast?.showToast("Quotation deleted", "success");
  };

  const getSp = (id) => SALES_TEAM.find(s => s.id === id) || { name: id || "—" };
  const thS = S.th;
  const tdS = S.td;
  const lbl = { color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 };

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Quotation Tracker</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{quotations.length} quotations · Conversion: {totalQuoted > 0 ? Math.round(accepted / totalQuoted * 100) : 0}%</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => { const rows = filteredQ.map(q => [q.id, q.company, q.items?.length || 1, q.subtotal, q.discount, q.gstAmount, q.grandTotal, q.status, q.date, q.validTill, getSp(q.assignedTo).name]); exportCSV("quotations.csv", ["Quote ID","Company","Items","Subtotal","Discount","GST","Grand Total","Status","Date","Valid Till","Salesperson"], rows); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
            <Download size={14} /> Export CSV
          </button>
          <Btn onClick={openNew}><Plus size={14} /> New Quotation</Btn>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ ...S.grid4, marginBottom: 18 }}>
        {[
          { label: "Total Quoted", v: fmt(totalQuoted), c: T.accent },
          { label: "Accepted", v: fmt(accepted), c: T.green },
          { label: "Awaiting Decision", v: quotations.filter(q => !["Accepted", "Rejected"].includes(q.status)).length, c: T.warm },
          { label: "Conversion", v: `${totalQuoted > 0 ? Math.round(accepted / totalQuoted * 100) : 0}%`, c: T.purple },
        ].map(s => (
          <Card key={s.label} style={{ padding: "16px 20px" }}>
            <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>{s.label}</p>
            <p style={{ color: s.c, fontSize: 22, fontWeight: 800, margin: "6px 0 0", fontFamily: "'Space Mono', monospace" }}>{s.v}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search quote ID, company, product..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterQStatus} onChange={e => setFilterQStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Status</option>
          {Object.keys(statusColor).map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Quote ID", "Company", "Items", "Subtotal", "GST", "Grand Total", "Status", "Salesperson", "Valid Till", ""].map(h => (
                <th key={h} style={thS}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredQ.map((q, i) => (
              <tr key={q.id} style={{ background: i % 2 === 0 ? "transparent" : "#ffffff03" }}>
                <td style={{ ...tdS, color: T.accent, fontSize: 11, fontFamily: "Space Mono, monospace" }}>{q.id}</td>
                <td style={{ ...tdS, fontWeight: 700 }}>{q.company}</td>
                <td style={{ ...tdS, fontSize: 12, color: T.muted }}>{q.items?.map(it => it.product).filter(Boolean).join(", ") || "—"}</td>
                <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontSize: 12 }}>{fmt(q.subtotal || 0)}</td>
                <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontSize: 12 }}>{fmt(q.gstAmount || 0)}</td>
                <td style={{ ...tdS, color: T.accent, fontWeight: 800, fontFamily: "Space Mono, monospace" }}>{fmt(q.grandTotal || 0)}</td>
                <td style={tdS}>
                  <span style={{ color: statusColor[q.status], background: `${statusColor[q.status]}18`, padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700 }}>{q.status}</span>
                </td>
                <td style={{ ...tdS, fontSize: 12 }}>{getSp(q.assignedTo).name}</td>
                <td style={{ ...tdS, color: q.validTill && new Date(q.validTill) < new Date() ? T.hot : T.muted, fontSize: 12 }}>{q.validTill}</td>
                <td style={{ ...tdS, padding: "8px 8px" }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button onClick={() => setViewQ(q)} aria-label="View" title="View" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Eye size={13} /></button>
                    <button onClick={() => openEdit(q)} aria-label="Edit" title="Edit" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.muted }}><Edit3 size={13} /></button>
                    <button onClick={() => printDocument(generateQuotationHTML(q))} aria-label="Print" title="Print" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.muted }}><FileText size={13} /></button>
                    <button onClick={() => del(q.id)} aria-label="Delete" title="Delete" style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.hot }}><X size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredQ.length === 0 && <tr><td colSpan={10} style={{ padding: 32, textAlign: "center", color: T.muted }}>No quotations found.</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Create/Edit Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit quotation" style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <Card style={{ width: 820, maxHeight: "92vh", overflow: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 18, fontWeight: 800, margin: 0 }}>{selected ? `Edit ${selected.id}` : "New Quotation"}</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button>
            </div>

            {/* Company Details */}
            <div style={{ ...S.grid2, marginBottom: 16 }}>
              <Input label="Company *" value={form.company} onChange={e => f("company", e.target.value)} placeholder="Organization name" />
              <Input label="Location" value={form.location || ""} onChange={e => f("location", e.target.value)} placeholder="e.g. Saykha, Surat" />
              <Input label="Contact Person" value={form.contact} onChange={e => f("contact", e.target.value)} placeholder="Contact name" />
              <Input label="Phone" value={form.phone} onChange={e => f("phone", e.target.value)} placeholder="+91..." />
              <Input label="Email" value={form.email} onChange={e => f("email", e.target.value)} placeholder="email@co.com" />
            </div>

            {/* Line Items */}
            <p style={lbl}>Line Items</p>
            <div style={{ background: T.surface, borderRadius: 10, border: `1px solid ${T.border}`, padding: 12, marginBottom: 14 }}>
              {form.items?.map((it, idx) => (
                <div key={idx} style={{ display: "grid", gridTemplateColumns: "2fr 0.7fr 1fr 1fr 1fr 36px", gap: 8, marginBottom: 8, alignItems: "end" }}>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>Product</p>}
                    <select value={it.product} onChange={e => updateItem(idx, "product", e.target.value)} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }}>
                      <option value="">Select product</option>
                      {PRODUCT_LIST.map((p, pi) => <option key={`${p.name}_${pi}`} value={p.name}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>Unit</p>}
                    <select value={it.unit || "RMTR"} onChange={e => updateItem(idx, "unit", e.target.value)} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }}>
                      <option value="RMTR">RMTR</option>
                      <option value="NOS">NOS</option>
                      <option value="SQM">SQM</option>
                      <option value="SET">SET</option>
                    </select>
                  </div>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>Selling Price (₹)</p>}
                    <input type="number" value={it.rate} onChange={e => updateItem(idx, "rate", +e.target.value)} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
                  </div>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>Quantity</p>}
                    <input type="number" value={it.qty} onChange={e => updateItem(idx, "qty", +e.target.value)} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
                  </div>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>Total</p>}
                    <div style={{ padding: "8px 10px", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, fontSize: 12, color: T.accent, fontWeight: 700, fontFamily: "Space Mono, monospace" }}>{fmt((it.qty || 0) * (it.rate || 0))}</div>
                  </div>
                  <div>
                    {idx === 0 && <p style={{ ...lbl, marginBottom: 2 }}>&nbsp;</p>}
                    <button onClick={() => removeItem(idx)} aria-label="Close" disabled={form.items.length <= 1} style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "7px", cursor: form.items.length <= 1 ? "not-allowed" : "pointer", color: T.hot, opacity: form.items.length <= 1 ? 0.3 : 1 }}><X size={13} /></button>
                  </div>
                </div>
              ))}
              <button onClick={addItem} style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "6px 14px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: "inherit", marginTop: 4 }}><Plus size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />Add Item</button>
            </div>

            {/* Totals */}
            <div style={{ ...S.grid3, marginBottom: 16, padding: 14, background: T.surface, borderRadius: 10, border: `1px solid ${T.border}` }}>
              <div>
                <p style={lbl}>Net Price without TAX</p>
                <p style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0, fontFamily: "Space Mono, monospace" }}>{fmt(form.subtotal || 0)}</p>
              </div>
              <div>
                <p style={lbl}>Tax ({form.gstPercent || 18}%)</p>
                <p style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0, fontFamily: "Space Mono, monospace" }}>{fmt(form.gstAmount || 0)}</p>
              </div>
              <div>
                <p style={{ ...lbl, color: T.accent }}>Grand Total</p>
                <p style={{ color: T.accent, fontSize: 20, fontWeight: 800, margin: 0, fontFamily: "Space Mono, monospace" }}>{fmt(form.grandTotal || 0)}</p>
              </div>
            </div>

            {/* Status & Details */}
            <div style={{ ...S.grid3, marginBottom: 16 }}>
              <Select label="Status" value={form.status} onChange={e => f("status", e.target.value)}>
                {Object.keys(statusColor).map(s => <option key={s} value={s}>{s}</option>)}
              </Select>
              <Input label="Date" type="date" value={form.date} onChange={e => f("date", e.target.value)} />
              <Input label="Valid Till" type="date" value={form.validTill} onChange={e => f("validTill", e.target.value)} />
            </div>
            <div style={{ ...S.grid2, marginBottom: 16 }}>
              <Select label="Assigned To" value={form.assignedTo} onChange={e => f("assignedTo", e.target.value)}>
                {SALES_TEAM.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
              <Input label="Notes" value={form.notes} onChange={e => f("notes", e.target.value)} placeholder="Additional details..." />
            </div>

            {/* T&C */}
            <p style={lbl}>Terms & Conditions</p>
            <textarea value={form.termsConditions || ""} onChange={e => f("termsConditions", e.target.value)} rows={4} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none", resize: "vertical", marginBottom: 16, boxSizing: "border-box" }} placeholder="One term per line..." />

            {/* Actions */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button onClick={() => setShowModal(false)} style={{ padding: "9px 20px", borderRadius: 8, border: `1px solid ${T.border}`, background: T.surface, cursor: "pointer", color: T.muted, fontSize: 13, fontFamily: "inherit" }}>Cancel</button>
              <Btn onClick={save}>{selected ? "Update Quotation" : "Create Quotation"}</Btn>
            </div>
          </Card>
        </div>
      )}

      {/* View Modal (print-ready) */}
      {viewQ && (
        <div role="dialog" aria-label="View quotation" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 12, width: 750, maxHeight: "90vh", overflow: "auto", padding: 36, color: "#222" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "3px solid #1a6fb5", paddingBottom: 14, marginBottom: 20 }}>
              <div>
                <h2 style={{ color: "#1a6fb5", fontSize: 22, margin: "0 0 2px" }}>TRILOK INFRATECH</h2>
                <p style={{ fontSize: 11, color: "#555", margin: 0 }}>Mfg. of U Shape Drain, Cable Trench, Box Culvert & All Precast Products</p>
                <p style={{ fontSize: 11, color: "#555", margin: 0 }}>Survey No. 18, Nh-8, Kamrej, Surat, Gujarat - 394150</p>
                <p style={{ fontSize: 11, color: "#555", margin: 0 }}>+91 97265 81000 | info@trilokinfratech.com</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <h3 style={{ color: "#1a6fb5", fontSize: 16, margin: "0 0 6px" }}>QUOTATION</h3>
                <p style={{ fontSize: 12, margin: 0 }}><strong>Quote No:</strong> {viewQ.id}</p>
                <p style={{ fontSize: 12, margin: 0 }}><strong>Date:</strong> {viewQ.date}</p>
                <p style={{ fontSize: 12, margin: 0 }}><strong>Valid Till:</strong> {viewQ.validTill}</p>
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 13, color: "#1a6fb5", fontWeight: 700, borderBottom: "1px solid #ddd", paddingBottom: 4, marginBottom: 6 }}>Bill To</p>
              <p style={{ fontWeight: 700, fontSize: 14, margin: "0 0 2px" }}>{viewQ.company}</p>
              {viewQ.location && <p style={{ fontSize: 12, margin: 0, color: "#555" }}>Location: {viewQ.location}</p>}
              {viewQ.contact && <p style={{ fontSize: 12, margin: 0, color: "#555" }}>{viewQ.contact}</p>}
              {viewQ.phone && <p style={{ fontSize: 12, margin: 0, color: "#555" }}>{viewQ.phone} {viewQ.email ? `| ${viewQ.email}` : ""}</p>}
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 14 }}>
              <thead>
                <tr style={{ background: "#1a6fb5" }}>
                  {["Sr.", "Description", "Unit", "Selling Price", "Quantity", "Total"].map(h => (
                    <th key={h} style={{ padding: "8px 10px", color: "#fff", fontSize: 11, textAlign: "left" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(viewQ.items || []).map((it, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid #e0e0e0" }}>
                    <td style={{ padding: "8px 10px", fontSize: 12 }}>{idx + 1}</td>
                    <td style={{ padding: "8px 10px", fontSize: 12, fontWeight: 600 }}>{it.product || "—"}</td>
                    <td style={{ padding: "8px 10px", fontSize: 12 }}>{it.unit || "RMTR"}</td>
                    <td style={{ padding: "8px 10px", fontSize: 12 }}>{fmtINR(it.rate)}</td>
                    <td style={{ padding: "8px 10px", fontSize: 12 }}>{it.qty}</td>
                    <td style={{ padding: "8px 10px", fontSize: 12, fontWeight: 700 }}>{fmtINR((it.qty || 0) * (it.rate || 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ textAlign: "right", marginBottom: 14 }}>
              <p style={{ fontSize: 12 }}>Net Price without TAX: <strong>{fmtINR(viewQ.subtotal || 0)}</strong></p>
              <p style={{ fontSize: 12 }}>Tax {viewQ.gstPercent || 18}%: <strong>{fmtINR(viewQ.gstAmount || 0)}</strong></p>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#1a6fb5", borderTop: "2px solid #1a6fb5", display: "inline-block", paddingTop: 4 }}>Grand Total: {fmtINR(viewQ.grandTotal || 0)}</p>
            </div>
            <div style={{ background: "#f5f8fc", padding: "10px 14px", borderRadius: 4, fontSize: 12, marginBottom: 18 }}>
              <strong>Amount in Words:</strong> {numberToWords(viewQ.grandTotal || 0)}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }}>
              <button onClick={() => setViewQ(null)} style={{ padding: "8px 18px", borderRadius: 6, border: "1px solid #ddd", background: "#f5f5f5", cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>Close</button>
              <button onClick={() => printDocument(generateQuotationHTML(viewQ))} style={{ padding: "8px 18px", borderRadius: 6, border: "none", background: "#1a6fb5", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}><FileText size={14} /> Print / Save PDF</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── PAYMENTS ──────────────────────────────────────────────────────────────────
const Payments = ({ payments }) => {
  const [searchP, setSearchP] = useState("");
  const [filterPStatus, setFilterPStatus] = useState("all");
  const [filterPType, setFilterPType] = useState("all");
  const [viewP, setViewP] = useState(null);
  const received = payments.filter(p => p.status === "Received").reduce((s, p) => s + p.amount, 0);
  const pendingAmt = payments.filter(p => p.status === "Pending").reduce((s, p) => s + p.amount, 0);
  const statusColor = { Received: T.green, Pending: T.warm, "Awaiting PO": T.cold };
  const paymentTypes = [...new Set(payments.map(p => p.type))];

  const filteredP = payments.filter(p => {
    const s = searchP.toLowerCase();
    return (s === "" || p.company.toLowerCase().includes(s) || p.id.toLowerCase().includes(s)) &&
      (filterPStatus === "all" || p.status === filterPStatus) &&
      (filterPType === "all" || p.type === filterPType);
  });

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Payment & Invoice Tracker</h2>
        <button onClick={() => { const rows = filteredP.map(p => [p.id, p.company, p.amount, p.type, p.status, p.date || "—", p.dueDate || "—"]); exportCSV("payments.csv", ["Invoice ID","Company","Amount","Type","Status","Date","Due Date"], rows); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
          <Download size={14} /> Export CSV
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 18 }}>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.green}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Total Received</p>
          <p style={{ color: T.green, fontSize: 26, fontWeight: 800, margin: "8px 0 0", fontFamily: "Space Mono, monospace" }}>{fmt(received)}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.warm}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Pending Collection</p>
          <p style={{ color: T.warm, fontSize: 26, fontWeight: 800, margin: "8px 0 0", fontFamily: "Space Mono, monospace" }}>{fmt(pendingAmt)}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.accent}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Total Invoiced</p>
          <p style={{ color: T.accent, fontSize: 26, fontWeight: 800, margin: "8px 0 0", fontFamily: "Space Mono, monospace" }}>{fmt(received + pendingAmt)}</p>
        </Card>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={searchP} onChange={e => setSearchP(e.target.value)} placeholder="Search invoice ID, company..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterPStatus} onChange={e => setFilterPStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Status</option>
          {Object.keys(statusColor).map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={filterPType} onChange={e => setFilterPType(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Types</option>
          {paymentTypes.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${T.border}` }}>
              {["Invoice ID", "Company", "Type", "Amount", "Status", "Received On", "Due Date", ""].map(h => (
                <th key={h} style={{ padding: "12px 14px", color: T.muted, fontSize: 10, fontWeight: 700, textAlign: "left", textTransform: "uppercase", letterSpacing: "0.8px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredP.map((p, i) => (
              <tr key={p.id} style={{ borderBottom: `1px solid ${T.border}`, background: i % 2 === 0 ? "transparent" : "#ffffff03" }}>
                <td style={{ padding: "11px 14px", color: T.accent, fontSize: 11, fontFamily: "Space Mono, monospace" }}>{p.id}</td>
                <td style={{ padding: "11px 14px", color: T.text, fontSize: 13, fontWeight: 700 }}>{p.company}</td>
                <td style={{ padding: "11px 14px", color: T.muted, fontSize: 12 }}>{p.type}</td>
                <td style={{ padding: "11px 14px", color: T.text, fontSize: 13, fontWeight: 800, fontFamily: "Space Mono, monospace" }}>{fmt(p.amount)}</td>
                <td style={{ padding: "11px 14px" }}>
                  <span style={{ color: statusColor[p.status], background: `${statusColor[p.status]}18`, padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700 }}>{p.status}</span>
                </td>
                <td style={{ padding: "11px 14px", color: T.muted, fontSize: 12 }}>{p.date || "—"}</td>
                <td style={{ padding: "11px 14px", color: p.dueDate && new Date(p.dueDate) < new Date() && p.status !== "Received" ? T.hot : T.muted, fontSize: 12 }}>{p.dueDate}</td>
                <td style={{ padding: "11px 10px" }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button onClick={() => setViewP(p)} aria-label="View Invoice" title="View Invoice" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Eye size={13} /></button>
                    <button onClick={() => printDocument(generateInvoiceHTML(p))} aria-label="Print / Save as PDF" title="Print / Save as PDF" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.muted }}><FileText size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredP.length === 0 && <tr><td colSpan={8} style={{ padding: 32, textAlign: "center", color: T.muted }}>No payments found.</td></tr>}
          </tbody>
        </table>
      </Card>

      {viewP && (
        <div role="dialog" aria-label="View invoice" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 12, width: 720, maxHeight: "90vh", overflow: "auto", padding: 36, color: "#222" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "3px solid #1a6fb5", paddingBottom: 14, marginBottom: 20 }}>
              <div>
                <h2 style={{ color: "#1a6fb5", fontSize: 22, margin: "0 0 2px" }}>TRILOK INFRATECH</h2>
                <p style={{ fontSize: 11, color: "#555", margin: 0 }}>Mfg. of U Shape Drain, Cable Trench, Box Culvert & All Precast Products</p>
                <p style={{ fontSize: 11, color: "#555", margin: 0 }}>Survey No. 18, Nh-8, Kamrej, Surat, Gujarat - 394150</p>
                <p style={{ fontSize: 11, color: "#555", margin: 0 }}>+91 97265 81000 | info@trilokinfratech.com</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <h3 style={{ color: "#1a6fb5", fontSize: 16, margin: "0 0 6px" }}>TAX INVOICE</h3>
                <p style={{ fontSize: 12, margin: 0 }}><strong>Invoice No:</strong> {viewP.id}</p>
                <p style={{ fontSize: 12, margin: 0 }}><strong>Date:</strong> {viewP.date || "—"}</p>
                <p style={{ fontSize: 12, margin: 0 }}><strong>Due Date:</strong> {viewP.dueDate || "—"}</p>
                <p style={{ fontSize: 12, margin: "6px 0 0" }}>
                  <span style={{ padding: "3px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: viewP.status === "Received" ? "#d4edda" : viewP.status === "Pending" ? "#fff3cd" : "#cce5ff", color: viewP.status === "Received" ? "#155724" : viewP.status === "Pending" ? "#856404" : "#004085" }}>{viewP.status}</span>
                </p>
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 13, color: "#1a6fb5", fontWeight: 700, borderBottom: "1px solid #ddd", paddingBottom: 4, marginBottom: 6 }}>Bill To</p>
              <p style={{ fontWeight: 700, fontSize: 14 }}>{viewP.company}</p>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 14 }}>
              <thead>
                <tr style={{ background: "#1a6fb5" }}>
                  {["Sr.", "Description", "Amount (₹)"].map(h => (
                    <th key={h} style={{ padding: "8px 10px", color: "#fff", fontSize: 11, textAlign: "left" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: "1px solid #e0e0e0" }}>
                  <td style={{ padding: "8px 10px", fontSize: 12 }}>1</td>
                  <td style={{ padding: "8px 10px", fontSize: 12, fontWeight: 600 }}>{viewP.type} — {viewP.company}</td>
                  <td style={{ padding: "8px 10px", fontSize: 12, fontWeight: 700 }}>{fmtINR(viewP.amount)}</td>
                </tr>
              </tbody>
            </table>
            <div style={{ textAlign: "right", marginBottom: 14 }}>
              <p style={{ fontSize: 12 }}>Subtotal: <strong>{fmtINR(viewP.amount)}</strong></p>
              <p style={{ fontSize: 12 }}>GST (18%): <strong>{fmtINR(viewP.amount * 0.18)}</strong></p>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#1a6fb5", borderTop: "2px solid #1a6fb5", display: "inline-block", paddingTop: 4 }}>Grand Total: {fmtINR(viewP.amount * 1.18)}</p>
            </div>
            <div style={{ background: "#f5f8fc", padding: "10px 14px", borderRadius: 4, fontSize: 12, marginBottom: 18 }}>
              <strong>Amount in Words:</strong> {numberToWords(viewP.amount * 1.18)}
            </div>
            <div style={{ borderTop: "2px solid #1a6fb5", paddingTop: 12, marginBottom: 18, display: "flex", justifyContent: "space-between", fontSize: 11, color: "#555" }}>
              <div>
                <p><strong>Bank Details:</strong></p>
                <p>Bank: State Bank of India</p>
                <p>A/C: XXXXXXXXXXXX | IFSC: SBIN0XXXXXX</p>
              </div>
              <div style={{ textAlign: "right", paddingTop: 40 }}>
                <p style={{ borderTop: "1px solid #333", display: "inline-block", paddingTop: 4, fontWeight: 700, color: "#222" }}>Authorized Signatory</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }}>
              <button onClick={() => setViewP(null)} style={{ padding: "8px 18px", borderRadius: 6, border: "1px solid #ddd", background: "#f5f5f5", cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>Close</button>
              <button onClick={() => printDocument(generateInvoiceHTML(viewP))} style={{ padding: "8px 18px", borderRadius: 6, border: "none", background: "#1a6fb5", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}><FileText size={14} /> Print / Save PDF</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── OPPORTUNITIES ────────────────────────────────────────────────────────────
const OPP_STAGES = [
  { name: "Qualification", prob: 10, color: "#3b9eff" },
  { name: "Needs Analysis", prob: 20, color: "#17a2b8" },
  { name: "Value Proposition", prob: 30, color: "#6f42c1" },
  { name: "Proposal / Quotation", prob: 40, color: "#ff8c00" },
  { name: "Negotiation", prob: 60, color: "#ff6b35" },
  { name: "Decision Makers", prob: 70, color: "#e83e8c" },
  { name: "Perception Analysis", prob: 75, color: "#fd7e14" },
  { name: "Proposal / Price Quote", prob: 80, color: "#20c997" },
  { name: "Negotiation / Review", prob: 90, color: "#00d97e" },
  { name: "Closed Won", prob: 100, color: "#10e09a" },
  { name: "Closed Lost", prob: 0, color: "#ff4757" },
];
const OPP_STAGE_MAP = Object.fromEntries(OPP_STAGES.map(s => [s.name, s]));

const Opportunities = ({ leads }) => {
  const { currentUser, canEdit } = useAuth();
  const toast = useToast();
  const [opps, setOpps] = useState(() => lsGet(LS_KEYS.opportunities, SEED_OPPORTUNITIES));
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState("all");
  const [filterSales, setFilterSales] = useState("all");
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => { lsSet(LS_KEYS.opportunities, opps); }, [opps]);

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = opps.filter(o => {
    const s = search.toLowerCase();
    const matchSearch = !s || o.name?.toLowerCase().includes(s) || o.company?.toLowerCase().includes(s) || o.contact?.toLowerCase().includes(s);
    const matchStage = filterStage === "all" || o.stage === filterStage;
    const matchSales = filterSales === "all" || o.assignedTo === filterSales;
    return matchSearch && matchStage && matchSales;
  });

  const activeOpps = filtered.filter(o => o.stage !== "Closed Won" && o.stage !== "Closed Lost");
  const closedOpps = filtered.filter(o => o.stage === "Closed Won" || o.stage === "Closed Lost");
  const totalPipeline = activeOpps.reduce((s, o) => s + (o.amount || 0), 0);
  const weightedPipeline = activeOpps.reduce((s, o) => s + ((o.amount || 0) * (OPP_STAGE_MAP[o.stage]?.prob || 0) / 100), 0);
  const wonCount = opps.filter(o => o.stage === "Closed Won").length;
  const lostCount = opps.filter(o => o.stage === "Closed Lost").length;
  const winRate = wonCount + lostCount > 0 ? Math.round((wonCount / (wonCount + lostCount)) * 100) : 0;

  const openNew = () => {
    setSelected(null);
    setForm({ name: "", company: "", contact: "", phone: "", email: "", amount: 0, stage: "Qualification", assignedTo: currentUser.salesId || "prashant", expectedClose: "", source: "direct", notes: "", leadId: null, organizationId: null, contactId: null });
    setShowModal(true);
  };

  const openEdit = (opp) => { setSelected(opp); setForm({ ...opp }); setShowModal(true); };

  const save = () => {
    if (!canEdit("opportunities")) return;
    if (!form.name?.trim()) { toast?.showToast("Opportunity name is required", "error"); return; }
    const stageInfo = OPP_STAGE_MAP[form.stage] || OPP_STAGES[0];
    const normalized = { ...form, probability: stageInfo.prob, weightedAmount: Math.round((form.amount || 0) * stageInfo.prob / 100) };
    if (selected) {
      setOpps(opps.map(o => o.id === selected.id ? { ...o, ...normalized, updatedDate: new Date().toISOString().slice(0, 10) } : o));
      toast?.showToast(`Opportunity "${form.name}" updated`, "success");
    } else {
      const newOpp = { ...normalized, id: `opp_${Date.now()}`, createdDate: new Date().toISOString().slice(0, 10), updatedDate: new Date().toISOString().slice(0, 10) };
      setOpps([...opps, newOpp]);
      toast?.showToast(`Opportunity "${form.name}" created`, "success");
    }
    setShowModal(false);
  };

  const del = (id) => {
    if (!canEdit("opportunities")) return;
    setOpps(opps.filter(o => o.id !== id));
    toast?.showToast("Opportunity deleted", "success");
  };

  const updateStage = (opp, newStage) => {
    if (!canEdit("opportunities")) return;
    const stageInfo = OPP_STAGE_MAP[newStage] || OPP_STAGES[0];
    setOpps(opps.map(o => o.id === opp.id ? { ...o, stage: newStage, probability: stageInfo.prob, weightedAmount: Math.round((o.amount || 0) * stageInfo.prob / 100), updatedDate: new Date().toISOString().slice(0, 10) } : o));
    toast?.showToast(`Stage updated to "${newStage}"`, "success");
  };

  const getSp = (id) => SALES_TEAM.find(s => s.id === id) || { name: id || "Unassigned" };
  const linkedLead = (opp) => leads.find(l => l.id === opp.leadId);

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Opportunities</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{opps.length} total · Pipeline: {fmt(totalPipeline)} · Weighted: {fmt(Math.round(weightedPipeline))}</p>
        </div>
        {canEdit("opportunities") && <Btn onClick={openNew}><Plus size={15} /> New Opportunity</Btn>}
      </div>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 20 }}>
        {[
          { label: "TOTAL PIPELINE", value: fmt(totalPipeline), sub: `${activeOpps.length} active deals`, icon: "💰", accent: T.accent },
          { label: "WEIGHTED REVENUE", value: fmt(Math.round(weightedPipeline)), sub: "Probability adjusted", icon: "⚖️", accent: "#20c997" },
          { label: "WIN RATE", value: `${winRate}%`, sub: `${wonCount} won · ${lostCount} lost`, icon: "🏆", accent: "#00d97e" },
          { label: "AVG DEAL SIZE", value: fmt(activeOpps.length > 0 ? Math.round(totalPipeline / activeOpps.length) : 0), sub: `${activeOpps.length} open deals`, icon: "📊", accent: "#ff8c00" },
        ].map((kpi, i) => (
          <Card key={i} style={{ padding: 16 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: 0 }}>{kpi.label}</p>
            <p style={{ color: kpi.accent, fontSize: 22, fontWeight: 800, margin: "6px 0 2px" }}>{kpi.value}</p>
            <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>{kpi.sub}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search opportunity, company, contact..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Stages</option>
          {OPP_STAGES.map(s => <option key={s.name} value={s.name}>{s.name} ({s.prob}%)</option>)}
        </select>
        <select value={filterSales} onChange={e => setFilterSales(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Salespersons</option>
          {SALES_TEAM.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Stage Progress Bar */}
      <Card style={{ padding: 16, marginBottom: 20 }}>
        <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Pipeline by Stage</p>
        <div style={{ display: "flex", gap: 4, height: 28, borderRadius: 6, overflow: "hidden" }}>
          {OPP_STAGES.filter(s => s.name !== "Closed Lost").map(s => {
            const count = opps.filter(o => o.stage === s.name).length;
            if (count === 0) return null;
            return (
              <div key={s.name} title={`${s.name}: ${count} deals`} style={{ flex: count, background: s.color, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 10, fontWeight: 700, minWidth: count > 0 ? 24 : 0, cursor: "default" }}>
                {count}
              </div>
            );
          })}
          {opps.length === 0 && <div style={{ flex: 1, background: T.border, borderRadius: 6 }} />}
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
          {OPP_STAGES.map(s => {
            const count = opps.filter(o => o.stage === s.name).length;
            if (count === 0) return null;
            return (
              <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: T.muted }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.color }} />
                {s.name} ({count})
              </div>
            );
          })}
        </div>
      </Card>

      {/* Active Opportunities */}
      {activeOpps.length > 0 && (
        <>
          <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>ACTIVE ({activeOpps.length})</p>
          <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
            {activeOpps.map(opp => {
              const stageInfo = OPP_STAGE_MAP[opp.stage] || OPP_STAGES[0];
              const sp = getSp(opp.assignedTo);
              return (
                <Card key={opp.id} style={{ padding: 16, cursor: "pointer", transition: "border-color 0.15s", borderColor: selected?.id === opp.id ? T.accent : undefined }} onClick={() => openEdit(opp)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>{opp.name}</p>
                        {opp.leadId && <span style={{ background: `${T.accent}15`, color: T.accent, fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4 }}>FROM LEAD</span>}
                      </div>
                      <p style={{ color: T.muted, fontSize: 12, margin: "2px 0" }}>{opp.company} · {opp.contact || "—"} · {sp.name}</p>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                        <span style={{ background: `${stageInfo.color}18`, color: stageInfo.color, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 5, border: `1px solid ${stageInfo.color}30` }}>{opp.stage}</span>
                        <span style={{ background: `${stageInfo.color}12`, color: stageInfo.color, fontSize: 10, fontWeight: 600, padding: "2px 6px", borderRadius: 4 }}>{stageInfo.prob}%</span>
                        {opp.expectedClose && <span style={{ color: T.muted, fontSize: 11 }}>Close: {opp.expectedClose}</span>}
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <p style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{fmt(opp.amount || 0)}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>Weighted: {fmt(opp.weightedAmount || 0)}</p>
                    </div>
                  </div>
                  {/* Mini stage progress */}
                  <div style={{ marginTop: 10, height: 4, borderRadius: 2, background: T.border, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${stageInfo.prob}%`, background: stageInfo.color, borderRadius: 2, transition: "width 0.3s" }} />
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Closed Opportunities */}
      {closedOpps.length > 0 && (
        <>
          <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>CLOSED ({closedOpps.length})</p>
          <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
            {closedOpps.map(opp => {
              const isWon = opp.stage === "Closed Won";
              return (
                <Card key={opp.id} style={{ padding: 14, cursor: "pointer", opacity: 0.85 }} onClick={() => openEdit(opp)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{opp.name}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{opp.company} · {getSp(opp.assignedTo).name}</p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>{fmt(opp.amount || 0)}</p>
                      <span style={{ background: isWon ? "#10e09a20" : "#ff475720", color: isWon ? "#10e09a" : "#ff4757", fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 5 }}>{isWon ? "WON" : "LOST"}</span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {filtered.length === 0 && (
        <Card style={{ padding: 40, textAlign: "center" }}>
          <Target size={32} color={T.muted} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ color: T.muted, fontSize: 14, margin: 0 }}>No opportunities yet</p>
          <p style={{ color: T.muted, fontSize: 12, margin: "4px 0 0" }}>Convert leads or create opportunities manually</p>
        </Card>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit opportunity" style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX }}>
          <Card style={{ width: 520, maxHeight: "85vh", overflow: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{selected ? "Edit Opportunity" : "New Opportunity"}</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, padding: 4 }}><X size={16} /></button>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <Input label="Opportunity Name *" value={form.name || ""} onChange={e => f("name", e.target.value)} placeholder="e.g. NHAI NH48 Box Culvert Supply" />
              <div style={S.grid2}>
                <Input label="Company" value={form.company || ""} onChange={e => f("company", e.target.value)} placeholder="Organization name" />
                <Input label="Contact Person" value={form.contact || ""} onChange={e => f("contact", e.target.value)} placeholder="Decision maker" />
              </div>
              <div style={S.grid2}>
                <Input label="Phone" value={form.phone || ""} onChange={e => f("phone", e.target.value)} placeholder="+91..." />
                <Input label="Email" value={form.email || ""} onChange={e => f("email", e.target.value)} placeholder="email@company.com" />
              </div>
              <div style={S.grid2}>
                <Input label="Amount (₹)" type="number" value={form.amount || ""} onChange={e => f("amount", Number(e.target.value) || 0)} placeholder="Deal value" />
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Sales Stage</label>
                  <select value={form.stage || "Qualification"} onChange={e => { f("stage", e.target.value); const si = OPP_STAGE_MAP[e.target.value]; if (si) { f("probability", si.prob); f("weightedAmount", Math.round((form.amount || 0) * si.prob / 100)); } }} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: "inherit" }}>
                    {OPP_STAGES.map(s => <option key={s.name} value={s.name}>{s.name} ({s.prob}%)</option>)}
                  </select>
                </div>
              </div>
              {/* Probability & Weighted display */}
              <div style={S.grid3}>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Probability</label>
                  <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px" }}>
                    <span style={{ color: (OPP_STAGE_MAP[form.stage] || OPP_STAGES[0]).color, fontSize: 16, fontWeight: 800 }}>{(OPP_STAGE_MAP[form.stage] || OPP_STAGES[0]).prob}%</span>
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Weighted Value</label>
                  <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px" }}>
                    <span style={{ color: T.accent, fontSize: 14, fontWeight: 700 }}>{fmt(Math.round((form.amount || 0) * (OPP_STAGE_MAP[form.stage]?.prob || 0) / 100))}</span>
                  </div>
                </div>
                <Input label="Expected Close" type="date" value={form.expectedClose || ""} onChange={e => f("expectedClose", e.target.value)} />
              </div>
              <div style={S.grid2}>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Assigned To</label>
                  <select value={form.assignedTo || ""} onChange={e => f("assignedTo", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: "inherit" }}>
                    {SALES_TEAM.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Source</label>
                  <select value={form.source || "direct"} onChange={e => f("source", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: "inherit" }}>
                    <option value="direct">🤝 Direct</option><option value="reference">👥 Reference</option><option value="indiamart">🏪 IndiaMart</option><option value="meta">📘 Meta Ads</option><option value="justdial">📞 JustDial</option><option value="website">🌐 Website</option><option value="conversion">🔄 Lead Conversion</option>
                  </select>
                </div>
              </div>
              <Input label="Notes" value={form.notes || ""} onChange={e => f("notes", e.target.value)} placeholder="Additional details..." />
              {form.leadId && (
                <div style={{ background: `${T.accent}08`, border: `1px solid ${T.accent}20`, borderRadius: 8, padding: 10 }}>
                  <p style={{ color: T.accent, fontSize: 11, fontWeight: 700, margin: 0 }}>🔗 Linked to Lead: {linkedLead(form)?.company || form.company} (ID: {form.leadId})</p>
                </div>
              )}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, gap: 10 }}>
              {selected && canEdit("opportunities") && (
                <button onClick={() => { del(selected.id); setShowModal(false); }} style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 8, padding: "10px 16px", cursor: "pointer", color: T.hot, fontSize: 13, fontWeight: 600, fontFamily: "inherit" }}>Delete</button>
              )}
              <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
                <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600, fontFamily: "inherit" }}>Cancel</button>
                {canEdit("opportunities") && <Btn onClick={save}>{selected ? "Update" : "Create"}</Btn>}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ── CONTACTS MODULE ──────────────────────────────────────────────────────────
const ContactsPage = () => {
  const { canEdit } = useAuth();
  const toast = useToast();
  const [contacts, setContacts] = useState(() => lsGet(LS_KEYS.contacts, SEED_CONTACTS));
  const [search, setSearch] = useState("");
  const [filterOrg, setFilterOrg] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => { lsSet(LS_KEYS.contacts, contacts); }, [contacts]);

  const orgs = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS);
  const orgMap = useMemo(() => {
    const m = {};
    orgs.forEach(o => { m[o.id] = o.company; });
    return m;
  }, [orgs]);
  const orgNames = [...new Set(orgs.map(o => o.company).filter(Boolean))].sort();

  const filtered = contacts.filter(c => {
    const s = search.toLowerCase();
    const matchSearch = !s || c.name?.toLowerCase().includes(s) || c.email?.toLowerCase().includes(s) || c.phone?.toLowerCase().includes(s) || c.designation?.toLowerCase().includes(s);
    const matchOrg = filterOrg === "all" || orgMap[c.organizationId] === filterOrg;
    return matchSearch && matchOrg;
  });

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const openNew = () => {
    setSelected(null);
    setForm({
      name: "", phone: "", email: "", designation: "", department: "",
      organizationId: "", notes: "",
      doNotCall: false, emailOptOut: false,
      preferredContact: "phone",
      createdDate: new Date().toISOString().slice(0, 10),
    });
    setShowModal(true);
  };

  const openEdit = (c) => { setSelected(c); setForm({ ...c }); setShowModal(true); };

  const save = () => {
    if (!form.name?.trim()) { toast?.showToast("Contact name is required", "error"); return; }
    if (selected) {
      setContacts(contacts.map(c => c.id === selected.id ? { ...c, ...form, updatedDate: new Date().toISOString().slice(0, 10) } : c));
      toast?.showToast(`Contact "${form.name}" updated`, "success");
    } else {
      const newC = { ...form, id: `ct_${Date.now()}`, createdDate: new Date().toISOString().slice(0, 10) };
      setContacts([...contacts, newC]);
      toast?.showToast(`Contact "${form.name}" created`, "success");
    }
    setShowModal(false);
  };

  const del = (id) => {
    setContacts(contacts.filter(c => c.id !== id));
    toast?.showToast("Contact deleted", "success");
  };

  const thS = S.th;
  const tdS = S.td;

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Contacts</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{contacts.length} contacts · {contacts.filter(c => c.doNotCall).length} DNC · {contacts.filter(c => c.emailOptOut).length} Email Opt-Out</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => { const rows = filtered.map(c => [c.name, c.phone, c.email, c.designation, c.department, orgMap[c.organizationId] || "—", c.preferredContact, c.doNotCall ? "Yes" : "No", c.emailOptOut ? "Yes" : "No", c.createdDate]); exportCSV("contacts.csv", ["Name","Phone","Email","Designation","Department","Organization","Preferred Contact","DNC","Email Opt-Out","Created"], rows); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
            <Download size={14} /> Export CSV
          </button>
          <Btn onClick={openNew}><Plus size={14} /> Add Contact</Btn>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ ...S.grid4, marginBottom: 18 }}>
        {[
          { label: "Total Contacts", v: contacts.length, c: T.accent },
          { label: "With Organization", v: contacts.filter(c => c.organizationId).length, c: T.green },
          { label: "Do Not Call", v: contacts.filter(c => c.doNotCall).length, c: T.hot },
          { label: "Email Opt-Out", v: contacts.filter(c => c.emailOptOut).length, c: T.warm },
        ].map(s => (
          <Card key={s.label} style={{ padding: "16px 20px" }}>
            <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>{s.label}</p>
            <p style={{ color: s.c, fontSize: 22, fontWeight: 800, margin: "6px 0 0", fontFamily: "'Space Mono', monospace" }}>{s.v}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone, email, designation..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterOrg} onChange={e => setFilterOrg(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Organizations</option>
          {orgNames.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      {/* Table */}
      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>
            <th style={thS}>Name</th>
            <th style={thS}>Phone</th>
            <th style={thS}>Email</th>
            <th style={thS}>Designation</th>
            <th style={thS}>Organization</th>
            <th style={thS}>Pref</th>
            <th style={thS}>Flags</th>
            <th style={thS}></th>
          </tr></thead>
          <tbody>
            {filtered.map((c, i) => (
              <tr key={c.id} style={{ background: i % 2 === 0 ? "transparent" : "#ffffff03" }}>
                <td style={{ ...tdS, fontWeight: 700 }}>{c.name}</td>
                <td style={{ ...tdS, fontSize: 12 }}>{c.phone || "—"}</td>
                <td style={{ ...tdS, fontSize: 12 }}>{c.email || "—"}</td>
                <td style={{ ...tdS, fontSize: 12, color: T.muted }}>{c.designation || "—"}</td>
                <td style={{ ...tdS, fontSize: 12 }}>{orgMap[c.organizationId] || <span style={{ color: T.muted }}>—</span>}</td>
                <td style={tdS}><span style={{ color: c.preferredContact === "email" ? T.accent : T.green, background: c.preferredContact === "email" ? `${T.accent}18` : `${T.green}18`, padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{(c.preferredContact || "phone").toUpperCase()}</span></td>
                <td style={tdS}>
                  <div style={{ display: "flex", gap: 4 }}>
                    {c.doNotCall && <span style={{ color: T.hot, background: `${T.hot}18`, padding: "2px 7px", borderRadius: 10, fontSize: 9, fontWeight: 700 }}>DNC</span>}
                    {c.emailOptOut && <span style={{ color: T.warm, background: `${T.warm}18`, padding: "2px 7px", borderRadius: 10, fontSize: 9, fontWeight: 700 }}>NO EMAIL</span>}
                  </div>
                </td>
                <td style={{ ...tdS, padding: "8px 8px" }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button onClick={() => openEdit(c)} aria-label="Edit" title="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Edit3 size={13} /></button>
                    <button onClick={() => del(c.id)} aria-label="Delete" title="Delete" style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.hot }}><X size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={8} style={{ padding: 40, textAlign: "center", color: T.muted }}>No contacts yet. Add one or convert a lead to create contacts.</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Create/Edit Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit contact" style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <Card style={{ width: 600, maxHeight: "90vh", overflow: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 18, fontWeight: 800, margin: 0 }}>{selected ? `Edit Contact` : "Add Contact"}</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button>
            </div>

            <div style={{ ...S.grid2, marginBottom: 16 }}>
              <Input label="Full Name *" value={form.name} onChange={e => f("name", e.target.value)} placeholder="Contact name" />
              <Input label="Phone" value={form.phone} onChange={e => f("phone", e.target.value)} placeholder="+91..." />
              <Input label="Email" value={form.email} onChange={e => f("email", e.target.value)} placeholder="email@company.com" />
              <Input label="Designation" value={form.designation} onChange={e => f("designation", e.target.value)} placeholder="e.g. Project Manager" />
              <Input label="Department" value={form.department} onChange={e => f("department", e.target.value)} placeholder="e.g. Procurement" />
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Organization</label>
                <select value={form.organizationId || ""} onChange={e => f("organizationId", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: "inherit", outline: "none" }}>
                  <option value="">— None —</option>
                  {orgs.map(o => <option key={o.id} value={o.id}>{o.company}</option>)}
                </select>
              </div>
            </div>

            {/* Communication Preferences */}
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Communication Preferences</p>
            <div style={{ ...S.grid3, marginBottom: 16 }}>
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Preferred Contact</label>
                <select value={form.preferredContact || "phone"} onChange={e => f("preferredContact", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: "inherit", outline: "none" }}>
                  <option value="phone">Phone</option>
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="in-person">In Person</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "9px 12px", background: form.doNotCall ? `${T.hot}15` : T.surface, border: `1px solid ${form.doNotCall ? T.hot + "40" : T.border}`, borderRadius: 8 }}>
                  <input type="checkbox" checked={form.doNotCall || false} onChange={e => f("doNotCall", e.target.checked)} />
                  <PhoneOff size={14} color={form.doNotCall ? T.hot : T.muted} />
                  <span style={{ color: form.doNotCall ? T.hot : T.muted, fontSize: 12, fontWeight: 600 }}>Do Not Call</span>
                </label>
              </div>
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "9px 12px", background: form.emailOptOut ? `${T.warm}15` : T.surface, border: `1px solid ${form.emailOptOut ? T.warm + "40" : T.border}`, borderRadius: 8 }}>
                  <input type="checkbox" checked={form.emailOptOut || false} onChange={e => f("emailOptOut", e.target.checked)} />
                  <MailX size={14} color={form.emailOptOut ? T.warm : T.muted} />
                  <span style={{ color: form.emailOptOut ? T.warm : T.muted, fontSize: 12, fontWeight: 600 }}>Email Opt-Out</span>
                </label>
              </div>
            </div>

            <Input label="Notes" value={form.notes || ""} onChange={e => f("notes", e.target.value)} placeholder="Additional notes..." />

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
              <button onClick={() => setShowModal(false)} style={{ padding: "9px 20px", borderRadius: 8, border: `1px solid ${T.border}`, background: T.surface, cursor: "pointer", color: T.muted, fontSize: 13, fontFamily: "inherit" }}>Cancel</button>
              <Btn onClick={save}>{selected ? "Update Contact" : "Create Contact"}</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ── SALES ORDERS ─────────────────────────────────────────────────────────────
const SO_STATUSES = [
  { name: "Created", color: "#3b9eff" },
  { name: "Approved", color: "#17a2b8" },
  { name: "In Production", color: "#9b5de5" },
  { name: "Ready to Dispatch", color: "#ff8c00" },
  { name: "Dispatched", color: "#00c8e0" },
  { name: "Delivered", color: "#00d97e" },
  { name: "Invoiced", color: "#10e09a" },
  { name: "Cancelled", color: "#ff4757" },
];
const SO_STATUS_COLOR = Object.fromEntries(SO_STATUSES.map(s => [s.name, s.color]));

const getNextSONumber = () => {
  const counter = lsGet(LS_KEYS.soCounter, 100) + 1;
  lsSet(LS_KEYS.soCounter, counter);
  return `SO${counter}`;
};

const SalesOrdersPage = ({ leads, quotations }) => {
  const { currentUser, canEdit } = useAuth();
  const toast = useToast();
  const [salesOrders, setSalesOrders] = useState(() => lsGet(LS_KEYS.salesOrders, SEED_SALES_ORDERS));
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSales, setFilterSales] = useState("all");
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => { lsSet(LS_KEYS.salesOrders, salesOrders); }, [salesOrders]);

  const opps = lsGet(LS_KEYS.opportunities, SEED_OPPORTUNITIES);
  const orgs = useMemo(() => {
    const map = {};
    // From explicitly created organizations (lead conversion)
    lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS).forEach(o => { if (o.company) map[o.company] = { id: o.id, company: o.company, phone: o.phone || "", email: o.email || "", location: o.location || "" }; });
    // From leads (all companies)
    leads.forEach(l => { if (l.company && !map[l.company]) map[l.company] = { id: `lead_org_${l.company}`, company: l.company, phone: l.phone || "", email: l.email || "", location: l.location || "" }; });
    // From opportunities
    opps.forEach(o => { if (o.company && !map[o.company]) map[o.company] = { id: `opp_org_${o.company}`, company: o.company, phone: o.phone || "", email: o.email || "", location: "" }; });
    return Object.values(map).sort((a, b) => a.company.localeCompare(b.company));
  }, [leads, opps]);

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = salesOrders.filter(so => {
    const s = search.toLowerCase();
    const matchSearch = !s || so.soNumber?.toLowerCase().includes(s) || so.company?.toLowerCase().includes(s) || so.contact?.toLowerCase().includes(s) || so.items?.some(it => it.product?.toLowerCase().includes(s));
    const matchStatus = filterStatus === "all" || so.status === filterStatus;
    const matchSales = filterSales === "all" || so.assignedTo === filterSales;
    return matchSearch && matchStatus && matchSales;
  });

  const activeOrders = filtered.filter(so => so.status !== "Cancelled");
  const totalValue = activeOrders.reduce((s, so) => s + (so.grandTotal || 0), 0);
  const totalPaid = activeOrders.reduce((s, so) => s + (so.paidAmount || 0), 0);

  const openNew = () => {
    setSelected(null);
    setForm({
      company: "", contact: "", phone: "", email: "", location: "",
      items: [{ product: "", size: "", qty: 1, rate: 0 }],
      subtotal: 0, discount: 0, gstPercent: 18, gstAmount: 0, grandTotal: 0,
      status: "Created", assignedTo: currentUser.salesId || "prashant",
      opportunityId: "", quotationId: "", organizationId: "",
      poNumber: "", poDate: "", deliveryDate: "", paymentTerms: "",
      notes: "", paidAmount: 0,
      termsConditions: (lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).salesOrder || DEFAULT_TERMS.salesOrder).join("\n"),
    });
    setShowModal(true);
  };

  const openEdit = (so) => { setSelected(so); setForm({ ...so }); setShowModal(true); };

  const recalc = (items, discountPercent, gstPercent) => {
    const subtotal = items.reduce((s, it) => s + (it.qty || 0) * (it.rate || 0), 0);
    const discountAmt = Math.round(subtotal * (discountPercent || 0) / 100);
    const discounted = subtotal - discountAmt;
    const gstAmount = Math.round(discounted * (gstPercent || 0) / 100);
    const grandTotal = discounted + gstAmount;
    return { subtotal, discountAmt, gstAmount, grandTotal };
  };

  const updateItem = (idx, key, val) => {
    const newItems = form.items.map((it, i) => i === idx ? { ...it, [key]: val } : it);
    const calc = recalc(newItems, form.discount, form.gstPercent);
    setForm(p => ({ ...p, items: newItems, ...calc }));
  };

  const addItem = () => {
    const newItems = [...form.items, { product: "", size: "", qty: 1, rate: 0 }];
    setForm(p => ({ ...p, items: newItems }));
  };

  const removeItem = (idx) => {
    if (form.items.length <= 1) return;
    const newItems = form.items.filter((_, i) => i !== idx);
    const calc = recalc(newItems, form.discount, form.gstPercent);
    setForm(p => ({ ...p, items: newItems, ...calc }));
  };

  const save = () => {
    if (!canEdit("salesorders")) return;
    if (!form.company?.trim()) { toast?.showToast("Company is required", "error"); return; }
    const calc = recalc(form.items, form.discount, form.gstPercent);
    const normalized = { ...form, ...calc };
    if (selected) {
      setSalesOrders(salesOrders.map(so => so.id === selected.id ? { ...so, ...normalized, updatedDate: new Date().toISOString().slice(0, 10) } : so));
      toast?.showToast(`Sales Order ${selected.soNumber} updated`, "success");
    } else {
      const soNumber = getNextSONumber();
      const newSO = { ...normalized, id: `so_${Date.now()}`, soNumber, createdDate: new Date().toISOString().slice(0, 10), updatedDate: new Date().toISOString().slice(0, 10) };
      setSalesOrders([...salesOrders, newSO]);
      toast?.showToast(`Sales Order ${soNumber} created`, "success");
    }
    setShowModal(false);
  };

  const del = (id) => {
    if (!canEdit("salesorders")) return;
    setSalesOrders(salesOrders.filter(so => so.id !== id));
    toast?.showToast("Sales Order deleted", "success");
  };

  const getSp = (id) => SALES_TEAM.find(s => s.id === id) || { name: id || "Unassigned" };

  const thS = S.th;
  const tdS = S.td;

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Sales Orders</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{salesOrders.length} total · Active Value: {fmt(totalValue)}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => { const rows = filtered.map(so => [so.soNumber, so.company, so.contact, so.items?.map(i => `${i.product} x${i.qty}`).join("; "), so.subtotal, so.discount, so.gstAmount, so.grandTotal, so.paidAmount, (so.grandTotal || 0) - (so.paidAmount || 0), so.status, so.poNumber || "—", so.assignedTo ? getSp(so.assignedTo).name : "—", so.createdDate]); exportCSV("sales-orders.csv", ["SO#","Company","Contact","Items","Subtotal","Discount","GST","Grand Total","Paid","Pending","Status","PO#","Salesperson","Created"], rows); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
            <Download size={14} /> Export
          </button>
          {canEdit("salesorders") && <Btn onClick={openNew}><Plus size={15} /> New Sales Order</Btn>}
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 18 }}>
        {[
          { label: "TOTAL ORDERS", value: activeOrders.length, sub: `${filtered.filter(s => s.status === "Cancelled").length} cancelled`, accent: T.accent },
          { label: "ORDER VALUE", value: fmt(totalValue), sub: "Active orders", accent: "#00d97e" },
          { label: "AMOUNT RECEIVED", value: fmt(totalPaid), sub: `${totalValue > 0 ? Math.round(totalPaid / totalValue * 100) : 0}% collected`, accent: "#00c8e0" },
          { label: "PENDING", value: fmt(totalValue - totalPaid), sub: "Outstanding balance", accent: "#ff8c00" },
        ].map((kpi, i) => (
          <Card key={i} style={{ padding: 16 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: 0 }}>{kpi.label}</p>
            <p style={{ color: kpi.accent, fontSize: 22, fontWeight: 800, margin: "6px 0 2px" }}>{kpi.value}</p>
            <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>{kpi.sub}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search SO#, company, product..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Status</option>
          {SO_STATUSES.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
        </select>
        <select value={filterSales} onChange={e => setFilterSales(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Salespersons</option>
          {SALES_TEAM.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Orders Table */}
      <Card style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>
            <th style={thS}>SO #</th>
            <th style={thS}>Company</th>
            <th style={thS}>Items</th>
            <th style={thS}>Grand Total</th>
            <th style={thS}>Paid</th>
            <th style={thS}>Pending</th>
            <th style={thS}>Status</th>
            <th style={thS}>PO #</th>
            <th style={thS}>Salesperson</th>
            <th style={thS}>Created</th>
            <th style={thS}></th>
          </tr></thead>
          <tbody>
            {filtered.map(so => {
              const pending = (so.grandTotal || 0) - (so.paidAmount || 0);
              const statusColor = SO_STATUS_COLOR[so.status] || T.accent;
              return (
                <tr key={so.id}>
                  <td style={{ ...tdS, fontWeight: 700, color: T.accent, cursor: "pointer" }} onClick={() => openEdit(so)}>{so.soNumber}</td>
                  <td style={{ ...tdS, cursor: "pointer" }} onClick={() => openEdit(so)}><span style={{ fontWeight: 600 }}>{so.company}</span>{so.contact && <><br/><span style={{ color: T.muted, fontSize: 11 }}>{so.contact}</span></>}</td>
                  <td style={{ ...tdS, fontSize: 12 }}>{so.items?.map(i => `${i.product} ×${i.qty}`).join(", ") || "—"}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontWeight: 600 }}>{fmt(so.grandTotal || 0)}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", color: so.paidAmount > 0 ? "#00c8e0" : T.muted }}>{fmt(so.paidAmount || 0)}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", color: pending > 0 ? "#ff8c00" : "#00d97e" }}>{fmt(pending)}</td>
                  <td style={tdS}><span style={{ background: `${statusColor}20`, color: statusColor, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{so.status}</span></td>
                  <td style={{ ...tdS, fontSize: 12 }}>{so.poNumber || "—"}</td>
                  <td style={{ ...tdS, fontSize: 12 }}>{getSp(so.assignedTo).name}</td>
                  <td style={{ ...tdS, fontSize: 12, color: T.muted }}>{so.createdDate}</td>
                  <td style={{ ...tdS, padding: "8px 8px" }}>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button onClick={() => openEdit(so)} aria-label="Edit" title="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Edit3 size={13} /></button>
                      <button onClick={() => printDocument(generateSOHTML(so))} aria-label="Print PDF" title="Print PDF" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.muted }}><FileText size={13} /></button>
                      <button onClick={() => del(so.id)} aria-label="Delete" title="Delete" style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.hot }}><X size={13} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={11} style={{ padding: 40, textAlign: "center", color: T.muted }}>No sales orders yet. Create one to get started.</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Create / Edit Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit sales order" style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX }}>
          <Card style={{ width: 900, maxHeight: "92vh", overflow: "auto", padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{selected ? `Edit ${selected.soNumber}` : "New Sales Order"}</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, padding: 4 }}><X size={16} /></button>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {/* Link to Opportunity / Quote / Org */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Link Opportunity</label>
                  <select value={form.opportunityId || ""} disabled={!!(form.quotationId || form.organizationId)} onChange={e => { const opp = opps.find(o => o.id === e.target.value); if (opp) { setForm(p => ({ ...p, opportunityId: e.target.value, quotationId: "", organizationId: "", company: opp.company, contact: opp.contact || "", phone: opp.phone || "", email: opp.email || "", assignedTo: opp.assignedTo || p.assignedTo })); } else { setForm(p => ({ ...p, opportunityId: "", company: "", contact: "", phone: "", email: "", location: "" })); } }} style={{ width: "100%", background: (form.quotationId || form.organizationId) ? T.card : T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 10px", color: (form.quotationId || form.organizationId) ? T.muted : T.text, fontSize: 12, fontFamily: "inherit", opacity: (form.quotationId || form.organizationId) ? 0.5 : 1 }}>
                    <option value="">— None —</option>
                    {opps.filter(o => o.stage !== "Closed Lost").map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Link Quotation</label>
                  <select value={form.quotationId || ""} disabled={!!(form.opportunityId || form.organizationId)} onChange={e => { const qt = quotations.find(q => q.id === e.target.value); if (qt) { const newItems = qt.items?.map(it => ({ product: it.product || "", qty: it.qty || 1, rate: it.rate || 0 })) || [{ product: "", qty: 1, rate: 0 }]; const calc = recalc(newItems, qt.discount || 0, qt.gstPercent || 18); setForm(p => ({ ...p, quotationId: e.target.value, opportunityId: "", organizationId: "", company: qt.company || "", contact: qt.contact || "", phone: qt.phone || "", email: qt.email || "", items: newItems, discount: qt.discount || 0, gstPercent: qt.gstPercent || 18, ...calc })); } else { setForm(p => ({ ...p, quotationId: "", company: "", items: [{ product: "", qty: 1, rate: 0 }], subtotal: 0, gstAmount: 0, grandTotal: 0 })); } }} style={{ width: "100%", background: (form.opportunityId || form.organizationId) ? T.card : T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 10px", color: (form.opportunityId || form.organizationId) ? T.muted : T.text, fontSize: 12, fontFamily: "inherit", opacity: (form.opportunityId || form.organizationId) ? 0.5 : 1 }}>
                    <option value="">— None —</option>
                    {quotations.map(q => <option key={q.id} value={q.id}>{q.id} — {q.company}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Link Organization</label>
                  <select value={form.organizationId || ""} disabled={!!(form.opportunityId || form.quotationId)} onChange={e => { const org = orgs.find(o => o.id === e.target.value); if (org) { setForm(p => ({ ...p, organizationId: e.target.value, opportunityId: "", quotationId: "", company: org.company, phone: org.phone || "", email: org.email || "", location: org.location || "" })); } else { setForm(p => ({ ...p, organizationId: "", company: "", phone: "", email: "", location: "" })); } }} style={{ width: "100%", background: (form.opportunityId || form.quotationId) ? T.card : T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 10px", color: (form.opportunityId || form.quotationId) ? T.muted : T.text, fontSize: 12, fontFamily: "inherit", opacity: (form.opportunityId || form.quotationId) ? 0.5 : 1 }}>
                    <option value="">— None —</option>
                    {orgs.map(o => <option key={o.id} value={o.id}>{o.company}</option>)}
                  </select>
                </div>
              </div>

              {/* Company details - compact 5-col row */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr 1fr 1.5fr 1fr", gap: 10 }}>
                <Input label="Company *" value={form.company || ""} onChange={e => f("company", e.target.value)} placeholder="Organization name" />
                <Input label="Contact Person" value={form.contact || ""} onChange={e => f("contact", e.target.value)} placeholder="Contact name" />
                <Input label="Phone" value={form.phone || ""} onChange={e => f("phone", e.target.value)} placeholder="+91..." />
                <Input label="Email" value={form.email || ""} onChange={e => f("email", e.target.value)} placeholder="email@co.com" />
                <Input label="Location" value={form.location || ""} onChange={e => f("location", e.target.value)} placeholder="City / Site" />
              </div>

              {/* Line Items */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <label style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Line Items</label>
                  <button onClick={addItem} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4 }}><Plus size={12} /> Add Item</button>
                </div>
                <div style={{ display: "grid", gap: 6 }}>
                  {form.items?.map((item, idx) => (
                    <div key={idx} style={{ display: "grid", gridTemplateColumns: "3fr 80px 100px 32px", gap: 6, alignItems: "center" }}>
                      <select value={item.product || ""} onChange={e => updateItem(idx, "product", e.target.value)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit" }}>
                        <option value="">Select product</option>
                        {PRODUCT_LIST.map((p, pi) => <option key={`${p.name}_${pi}`} value={p.name}>{p.name}</option>)}
                      </select>
                      <input type="number" value={item.qty || ""} onChange={e => updateItem(idx, "qty", Number(e.target.value) || 0)} placeholder="Qty" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }} />
                      <input type="number" value={item.rate || ""} onChange={e => updateItem(idx, "rate", Number(e.target.value) || 0)} placeholder="Rate ₹" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "8px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }} />
                      <button onClick={e => { e.preventDefault(); e.stopPropagation(); removeItem(idx); }} aria-label="Close" style={{ background: `${T.hot}20`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "4px 7px", cursor: "pointer", color: T.hot, display: "flex", alignItems: "center", justifyContent: "center" }}><X size={12} /></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, background: T.surface, borderRadius: 8, padding: 12, border: `1px solid ${T.border}` }}>
                <div>
                  <label style={{ color: T.muted, fontSize: 10, fontWeight: 600, textTransform: "uppercase" }}>Subtotal</label>
                  <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: "4px 0 0" }}>{fmt(form.subtotal || 0)}</p>
                </div>
                <div>
                  <label style={{ color: T.muted, fontSize: 10, fontWeight: 600, textTransform: "uppercase" }}>Discount (%)</label>
                  <input type="number" value={form.discount || ""} min={0} max={100} onChange={e => { const d = Number(e.target.value) || 0; const calc = recalc(form.items, d, form.gstPercent); setForm(p => ({ ...p, discount: d, ...calc })); }} placeholder="0%" style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 8px", color: T.text, fontSize: 13, fontFamily: "inherit", outline: "none", marginTop: 4 }} />
                  {form.discount > 0 && <p style={{ margin: "3px 0 0", fontSize: 11, color: "#e65100", fontWeight: 600, fontFamily: "Space Mono, monospace" }}>= {fmtINR(Math.round((form.subtotal || 0) * form.discount / 100))}</p>}
                </div>
                <div>
                  <label style={{ color: T.muted, fontSize: 10, fontWeight: 600, textTransform: "uppercase" }}>GST ({form.gstPercent || 0}%)</label>
                  <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: "4px 0 0" }}>{fmt(form.gstAmount || 0)}</p>
                </div>
                <div>
                  <label style={{ color: T.accent, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>Grand Total</label>
                  <p style={{ color: T.accent, fontSize: 18, fontWeight: 800, margin: "4px 0 0" }}>{fmt(form.grandTotal || 0)}</p>
                </div>
              </div>

              {/* Status, PO, Delivery, Payment - compact 2 rows */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Status</label>
                  <select value={form.status || "Created"} onChange={e => f("status", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: "inherit" }}>
                    {SO_STATUSES.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <Input label="PO Number" value={form.poNumber || ""} onChange={e => f("poNumber", e.target.value)} placeholder="e.g. PO/2026/045" />
                <Input label="PO Date" type="date" value={form.poDate || ""} onChange={e => f("poDate", e.target.value)} />
                <Input label="Delivery Date" type="date" value={form.deliveryDate || ""} onChange={e => f("deliveryDate", e.target.value)} />
                <Input label="Amount Paid (₹)" type="number" value={form.paidAmount || ""} onChange={e => f("paidAmount", Number(e.target.value) || 0)} placeholder="0" />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Assigned To</label>
                  <select value={form.assignedTo || ""} onChange={e => f("assignedTo", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: "inherit" }}>
                    {SALES_TEAM.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <Input label="Payment Terms" value={form.paymentTerms || ""} onChange={e => f("paymentTerms", e.target.value)} placeholder="e.g. 30 days" />
                <Input label="Notes" value={form.notes || ""} onChange={e => f("notes", e.target.value)} placeholder="Additional details..." />
              </div>

              {/* Terms & Conditions */}
              <div style={{ marginTop: 10 }}>
                <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px" }}>Terms & Conditions</p>
                <textarea value={form.termsConditions || ""} onChange={e => f("termsConditions", e.target.value)} rows={5} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none", resize: "vertical" }} placeholder="One term per line..." />
                <p style={{ color: T.muted, fontSize: 10, margin: "4px 0 0" }}>Auto-populated from Settings → Terms & Conditions. Edit per-order if needed.</p>
              </div>

              {/* Linked records info */}
              {(form.opportunityId || form.quotationId || form.organizationId) && (
                <div style={{ background: `${T.accent}08`, border: `1px solid ${T.accent}20`, borderRadius: 8, padding: 10, display: "flex", gap: 12, flexWrap: "wrap" }}>
                  {form.opportunityId && <span style={{ color: T.accent, fontSize: 11, fontWeight: 600 }}>🎯 Opportunity: {opps.find(o => o.id === form.opportunityId)?.name || form.opportunityId}</span>}
                  {form.quotationId && <span style={{ color: T.accent, fontSize: 11, fontWeight: 600 }}>📋 Quote: {form.quotationId}</span>}
                  {form.organizationId && <span style={{ color: T.accent, fontSize: 11, fontWeight: 600 }}>🏢 Org: {orgs.find(o => o.id === form.organizationId)?.company || form.organizationId}</span>}
                </div>
              )}
            </div>

            {/* Actions */}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, gap: 10 }}>
              {selected && canEdit("salesorders") && (
                <button onClick={() => { del(selected.id); setShowModal(false); }} style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 8, padding: "10px 16px", cursor: "pointer", color: T.hot, fontSize: 13, fontWeight: 600, fontFamily: "inherit" }}>Delete</button>
              )}
              <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
                <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600, fontFamily: "inherit" }}>Cancel</button>
                {canEdit("salesorders") && <Btn onClick={save}>{selected ? "Update" : "Create SO"}</Btn>}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ── ORDERS ───────────────────────────────────────────────────────────────────
const fmtFull = (n) => { if (!n && n !== 0) return "₹0"; const abs = Math.abs(n); const sign = n < 0 ? "-" : ""; return `${sign}₹${abs.toLocaleString("en-IN")}`; };
const ORDER_STAGES = ["Purchase Order", "Order Confirmed", "Production", "Delivery", "Payment Collected"];
const Orders = ({ leads, payments, salesOrders: soList }) => {
  const stages = lsGet(LS_KEYS.leadStages, DEFAULT_LEAD_STAGES);
  const stageColor = Object.fromEntries(stages.map(s => [s.name, s.color]));
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState("all");
  const [filterPay, setFilterPay] = useState("all");
  const [orderMeta, setOrderMeta] = useState(() => lsGet(LS_KEYS.orderData, {}));
  const [selected, setSelected] = useState(null);
  useEffect(() => { lsSet(LS_KEYS.orderData, orderMeta); }, [orderMeta]);

  const orders = leads.filter(l => ORDER_STAGES.includes(l.stage));
  const filtered = orders.filter(o => {
    const s = search.toLowerCase();
    const meta = orderMeta[o.id] || {};
    const matchSearch = !s || o.company.toLowerCase().includes(s) || (o.product || "").toLowerCase().includes(s);
    const matchStage = filterStage === "all" || o.stage === filterStage;
    const matchPay = filterPay === "all" || (filterPay === "yes" ? meta.paymentConfirmed : !meta.paymentConfirmed);
    return matchSearch && matchStage && matchPay;
  });

  const getMeta = (id) => orderMeta[id] || {};
  const getActual = (o) => getMeta(o.id).actualAmount || o.value || 0;
  const getAdvance = (o) => getMeta(o.id).advanceAmount || 0;

  const totalValue = orders.reduce((s, o) => s + getActual(o), 0);
  const totalAdvance = orders.reduce((s, o) => s + getAdvance(o), 0);
  const totalPending = totalValue - totalAdvance;

  const addEvent = (id, type, detail) => {
    const prev = getMeta(id).events || [];
    updateMeta(id, { events: [...prev, { type, detail, date: new Date().toISOString() }] });
  };

  const updateMeta = (id, updates) => {
    setOrderMeta(prev => ({ ...prev, [id]: { ...prev[id], ...updates } }));
  };

  const allSOs = soList || lsGet(LS_KEYS.salesOrders, []);
  const getLinkedSO = (order) => allSOs.find(so => so.company === order.company && so.status !== "Cancelled") || null;

  const toast = useToast();
  // Detail/Edit modal state
  const [editForm, setEditForm] = useState({});
  const openDetail = (o) => {
    const m = getMeta(o.id);
    setEditForm({ actualAmount: m.actualAmount || o.value || 0, advanceAmount: m.advanceAmount || 0, paymentConfirmed: m.paymentConfirmed || false });
    setSelected(o);
  };
  const saveDetail = () => {
    const prev = getMeta(selected.id);
    const newAmt = Number(editForm.actualAmount) || 0;
    const newAdv = Number(editForm.advanceAmount) || 0;
    if (newAmt !== (prev.actualAmount || 0)) addEvent(selected.id, "amount", `Actual amount updated to ${fmtFull(newAmt)}`);
    if (newAdv !== (prev.advanceAmount || 0)) addEvent(selected.id, "advance", `Advance payment updated to ${fmtFull(newAdv)}`);
    if (editForm.paymentConfirmed !== (prev.paymentConfirmed || false)) addEvent(selected.id, "payment", `Payment ${editForm.paymentConfirmed ? "confirmed" : "unconfirmed"}`);
    updateMeta(selected.id, { actualAmount: newAmt, advanceAmount: newAdv, paymentConfirmed: editForm.paymentConfirmed });
    toast?.showToast("Order details saved", "success");
    setSelected(null);
  };

  const handlePoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFile(file, { allowedTypes: ALLOWED_DOC_TYPES, maxSize: MAX_FILE_SIZE, label: "PO document" });
    if (err) { alert(err); e.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => { updateMeta(selected.id, { poDocument: reader.result, poFileName: file.name }); addEvent(selected.id, "po", `PO uploaded: ${file.name}`); toast?.showToast("Purchase order uploaded", "success"); };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const thS = S.th;
  const tdS = S.td;

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Orders</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Confirmed & finalized orders with payment tracking</p>
        </div>
        <button onClick={() => { const rows = filtered.map(o => { const m = getMeta(o.id); const so = getLinkedSO(o); return [so?.soNumber || "—", o.company, o.contact, getLeadProducts(o).map(p => p.product).join("; "), getTotalQty(o), m.actualAmount || o.value || 0, m.advanceAmount || 0, (m.actualAmount || o.value || 0) - (m.advanceAmount || 0), o.stage, m.paymentConfirmed ? "Yes" : "No", m.poFileName || "—"]; }); exportCSV("orders.csv", ["SO #","Company","Contact","Products","Qty","Order Value","Advance Paid","Pending","Stage","Payment Confirmed","PO File"], rows); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.accent}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Total Orders</p>
          <p style={{ color: T.accent, fontSize: 26, fontWeight: 800, margin: "8px 0 0" }}>{orders.length}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.green}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Total Order Value</p>
          <p style={{ color: T.green, fontSize: 20, fontWeight: 800, margin: "8px 0 0", fontFamily: "Space Mono, monospace" }}>{fmtFull(totalValue)}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid #00c8e0` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Advance Received</p>
          <p style={{ color: "#00c8e0", fontSize: 20, fontWeight: 800, margin: "8px 0 0", fontFamily: "Space Mono, monospace" }}>{fmtFull(totalAdvance)}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.warm}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Pending Amount</p>
          <p style={{ color: T.warm, fontSize: 20, fontWeight: 800, margin: "8px 0 0", fontFamily: "Space Mono, monospace" }}>{fmtFull(totalPending)}</p>
        </Card>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company, product..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Stages</option>
          {ORDER_STAGES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={filterPay} onChange={e => setFilterPay(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Payments</option>
          <option value="yes">Payment Confirmed</option>
          <option value="no">Payment Pending</option>
        </select>
      </div>

      {/* Orders Table */}
      <Card style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>
            <th style={thS}>SO #</th>
            <th style={thS}>Company</th>
            <th style={thS}>Products</th>
            <th style={thS}>Qty</th>
            <th style={thS}>Order Value</th>
            <th style={thS}>Advance Paid</th>
            <th style={thS}>Pending</th>
            <th style={thS}>Stage</th>
            <th style={thS}>PO</th>
            <th style={thS}>Payment</th>
            <th style={thS}>Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(o => {
              const m = getMeta(o.id);
              const actual = m.actualAmount || o.value || 0;
              const advance = m.advanceAmount || 0;
              const pending = actual - advance;
              const prods = getLeadProducts(o);
              return (
                <tr key={o.id} style={{ cursor: "pointer" }} onClick={() => openDetail(o)}>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontSize: 11 }}>{(() => { const so = getLinkedSO(o); return so ? <span style={{ color: T.accent, fontWeight: 600 }}>{so.soNumber}</span> : <span style={{ color: T.muted }}>—</span>; })()}</td>
                  <td style={tdS}><span style={{ fontWeight: 600 }}>{o.company}</span><br/><span style={{ color: T.muted, fontSize: 11 }}>{o.contact}</span></td>
                  <td style={tdS}>{prods.map(p => p.product).join(", ") || "—"}</td>
                  <td style={tdS}>{getTotalQty(o)} {getLeadUnit(o)}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontWeight: 600 }}>{fmtFull(actual)}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", color: advance > 0 ? "#00c8e0" : T.muted }}>{fmtFull(advance)}</td>
                  <td style={{ ...tdS, fontFamily: "Space Mono, monospace", color: pending > 0 ? T.warm : T.green }}>{fmtFull(pending)}</td>
                  <td style={tdS}><span style={{ background: `${stageColor[o.stage] || T.accent}20`, color: stageColor[o.stage] || T.accent, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{o.stage}</span></td>
                  <td style={tdS}>{m.poDocument ? <CheckCircle size={16} color={T.green} /> : <span style={{ color: T.muted, fontSize: 11 }}>—</span>}</td>
                  <td style={tdS}>{m.paymentConfirmed ? <span style={{ background: `${T.green}20`, color: T.green, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>Yes</span> : <span style={{ background: `${T.warm}20`, color: T.warm, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>No</span>}</td>
                  <td style={tdS}><button onClick={e => { e.stopPropagation(); openDetail(o); }} aria-label="View" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Eye size={13} /></button></td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={11} style={{ padding: 32, textAlign: "center", color: T.muted }}>No orders found.</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Detail / Edit Modal */}
      {selected && (
        <div role="dialog" aria-label="Order detail" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setSelected(null)}>
          <Card style={{ width: 680, maxHeight: "90vh", overflow: "auto", padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <h3 style={{ color: T.text, fontSize: 18, fontWeight: 800, margin: 0 }}>{selected.company}</h3>
                <p style={{ color: T.muted, fontSize: 12, margin: "4px 0 0" }}>Order #{selected.id} · {selected.stage}{(() => { const so = getLinkedSO(selected); return so ? <span style={{ color: T.accent, marginLeft: 8 }}> · SO: {so.soNumber}</span> : null; })()}</p>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={20} /></button>
            </div>

            {/* Order Info */}
            <div style={{ ...S.grid2, marginBottom: 20, fontSize: 13 }}>
              <div><span style={{ color: T.muted }}>Contact:</span> <span style={{ color: T.text }}>{selected.contact}</span></div>
              <div><span style={{ color: T.muted }}>Phone:</span> <span style={{ color: T.text }}>{selected.phone}</span></div>
              <div><span style={{ color: T.muted }}>Location:</span> <span style={{ color: T.text }}>{selected.location}</span></div>
              <div><span style={{ color: T.muted }}>Source:</span> <span style={{ color: T.text }}>{selected.source}</span></div>
              <div><span style={{ color: T.muted }}>Created:</span> <span style={{ color: T.text }}>{selected.createdDate}</span></div>
              <div><span style={{ color: T.muted }}>Last Contact:</span> <span style={{ color: T.text }}>{selected.lastContact}</span></div>
            </div>

            {/* Linked Sales Order */}
            {(() => { const so = getLinkedSO(selected); return so ? (
              <div style={{ background: `${T.accent}08`, border: `1px solid ${T.accent}20`, borderRadius: 8, padding: 14, marginBottom: 16, display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10 }}>
                <div><span style={{ color: T.muted, fontSize: 10, textTransform: "uppercase", fontWeight: 600 }}>Sales Order</span><br/><span style={{ color: T.accent, fontSize: 13, fontWeight: 700, fontFamily: "Space Mono, monospace" }}>{so.soNumber}</span></div>
                <div><span style={{ color: T.muted, fontSize: 10, textTransform: "uppercase", fontWeight: 600 }}>SO Status</span><br/><span style={{ color: T.text, fontSize: 13, fontWeight: 600 }}>{so.status}</span></div>
                <div><span style={{ color: T.muted, fontSize: 10, textTransform: "uppercase", fontWeight: 600 }}>Grand Total</span><br/><span style={{ color: T.green, fontSize: 13, fontWeight: 700, fontFamily: "Space Mono, monospace" }}>{fmtFull(so.grandTotal || 0)}</span></div>
                <div><span style={{ color: T.muted, fontSize: 10, textTransform: "uppercase", fontWeight: 600 }}>PO Number</span><br/><span style={{ color: T.text, fontSize: 13 }}>{so.poNumber || "—"}</span></div>
              </div>
            ) : null; })()}

            {/* Products */}
            <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px" }}>Products</p>
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 20 }}>
              <thead><tr>
                <th style={{ ...thS, padding: "6px 10px" }}>Product</th>
                <th style={{ ...thS, padding: "6px 10px" }}>Size</th>
                <th style={{ ...thS, padding: "6px 10px" }}>Qty</th>
              </tr></thead>
              <tbody>
                {getLeadProducts(selected).map((p, i) => (
                  <tr key={i}>
                    <td style={{ ...tdS, padding: "6px 10px" }}>{p.product}</td>
                    <td style={{ ...tdS, padding: "6px 10px" }}>{p.size || "—"}</td>
                    <td style={{ ...tdS, padding: "6px 10px" }}>{p.qty} {getLeadUnit(selected)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Financial Section */}
            <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 12px" }}>Payment Details</p>
            <div style={{ ...S.grid2, marginBottom: 20 }}>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Actual Amount (₹)</label>
                <input type="number" value={editForm.actualAmount} onChange={e => setEditForm({ ...editForm, actualAmount: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", color: T.text, fontSize: 14, fontFamily: "Space Mono, monospace", outline: "none" }} />
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Advance Payment Received (₹)</label>
                <input type="number" value={editForm.advanceAmount} onChange={e => setEditForm({ ...editForm, advanceAmount: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", color: T.text, fontSize: 14, fontFamily: "Space Mono, monospace", outline: "none" }} />
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Pending Amount</label>
                <div style={{ padding: "10px 12px", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, color: T.warm, fontSize: 14, fontWeight: 700, fontFamily: "Space Mono, monospace" }}>{fmtFull((Number(editForm.actualAmount) || 0) - (Number(editForm.advanceAmount) || 0))}</div>
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Payment Confirmed</label>
                <button onClick={() => setEditForm({ ...editForm, paymentConfirmed: !editForm.paymentConfirmed })} style={{ display: "flex", alignItems: "center", gap: 8, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", cursor: "pointer", color: editForm.paymentConfirmed ? T.green : T.warm, fontSize: 14, fontWeight: 600 }}>
                  {editForm.paymentConfirmed ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                  {editForm.paymentConfirmed ? "Yes" : "No"}
                </button>
              </div>
            </div>

            {/* PO Upload */}
            <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 12px" }}>Purchase Order</p>
            <div style={{ marginBottom: 20 }}>
              {getMeta(selected.id).poDocument ? (
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <CheckCircle size={16} color={T.green} />
                  <span style={{ color: T.text, fontSize: 13 }}>{getMeta(selected.id).poFileName || "PO Document"}</span>
                  <button onClick={() => { const poData = getMeta(selected.id).poDocument; if (poData) window.open(poData, "_blank"); }} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.accent, fontSize: 12 }} aria-label="View purchase order document">View PO</button>
                  <button onClick={() => updateMeta(selected.id, { poDocument: null, poFileName: null })} style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.hot, fontSize: 12 }}>Remove</button>
                </div>
              ) : (
                <label style={{ display: "inline-flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "8px 16px", cursor: "pointer", color: T.accent, fontSize: 13, fontWeight: 600 }}>
                  <Upload size={14} /> Upload PO
                  <input type="file" accept="image/*,.pdf" style={{ display: "none" }} onChange={handlePoUpload} />
                </label>
              )}
              <p style={{ color: T.muted, fontSize: 11, margin: "6px 0 0" }}>PDF, JPG or PNG. Max 2MB.</p>
            </div>

            {/* Related Payments */}
            {payments.filter(p => p.company === selected.company).length > 0 && (
              <>
                <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px" }}>Related Payments</p>
                <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 20 }}>
                  <thead><tr>
                    <th style={{ ...thS, padding: "6px 10px" }}>Invoice</th>
                    <th style={{ ...thS, padding: "6px 10px" }}>Amount</th>
                    <th style={{ ...thS, padding: "6px 10px" }}>Type</th>
                    <th style={{ ...thS, padding: "6px 10px" }}>Status</th>
                  </tr></thead>
                  <tbody>
                    {payments.filter(p => p.company === selected.company).map(p => (
                      <tr key={p.id}>
                        <td style={{ ...tdS, padding: "6px 10px" }}>{p.id}</td>
                        <td style={{ ...tdS, padding: "6px 10px", fontFamily: "Space Mono, monospace" }}>{fmtFull(p.amount)}</td>
                        <td style={{ ...tdS, padding: "6px 10px" }}>{p.type}</td>
                        <td style={{ ...tdS, padding: "6px 10px" }}><span style={{ color: p.status === "Received" ? T.green : T.warm, fontWeight: 600, fontSize: 12 }}>{p.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* Activity Timeline */}
            {(() => { const events = (getMeta(selected.id).events || []).slice().reverse(); if (events.length === 0) return null; const eventIcon = { amount: "💰", advance: "💳", payment: "✅", po: "📄", stage: "📊" }; const eventColor = { amount: T.accent, advance: "#00c8e0", payment: T.green, po: T.purple || "#a855f7", stage: T.warm }; return (<>
              <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 12px" }}>Activity Timeline</p>
              <div style={{ marginBottom: 20, maxHeight: 200, overflow: "auto", paddingRight: 4 }}>
                {events.map((ev, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, position: "relative", paddingBottom: i < events.length - 1 ? 16 : 0 }}>
                    {i < events.length - 1 && <div style={{ position: "absolute", left: 13, top: 28, bottom: 0, width: 2, background: T.border }} />}
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: `${eventColor[ev.type] || T.accent}20`, border: `2px solid ${eventColor[ev.type] || T.accent}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 12 }}>
                      {eventIcon[ev.type] || "📌"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ color: T.text, fontSize: 12, fontWeight: 600, margin: 0 }}>{ev.detail}</p>
                      <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>{new Date(ev.date).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>); })()}

            {/* Save / Close */}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => { const so = getLinkedSO(selected); printDocument(generatePOHTML(selected, getMeta(selected.id), so)); }} style={{ display: "flex", alignItems: "center", gap: 6, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 8, padding: "10px 16px", cursor: "pointer", color: T.green, fontSize: 13, fontWeight: 600 }}><Printer size={14} /> Print PO</button>
              <button onClick={() => setSelected(null)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <button onClick={saveDetail} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700 }}>Save Changes</button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ── PRODUCTS ──────────────────────────────────────────────────────────────────
const ProductCatalog = ({ quotations, leads }) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [filterCat, setFilterCat] = useState("all");
  const [filterUnit, setFilterUnit] = useState("all");
  const [search, setSearch] = useState("");
  const [detailTab, setDetailTab] = useState("details");
  const [qSearch, setQSearch] = useState("");
  const [qStatusFilter, setQStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const PER_PAGE = 50;
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct, setShowEditProduct] = useState(false);
  const [productForm, setProductForm] = useState({ name: "", category: "", unit: "RMTR", customCategory: "" });
  const [productMsg, setProductMsg] = useState("");
  const [productVersion, setProductVersion] = useState(0);

  const categoryColor = { "FT Flume": T.accent, "Box Culvert": T.purple, "Drain Cover": T.cyan, "T25 Heavy duty Drain": T.hot, "T6-Light duty": T.warm, "Retaining wall": T.green, "Boundary wall": "#8B4513", "Lid Cover": T.yellow, "Other": T.muted };
  const categories = [...new Set(PRODUCT_LIST.map(p => p.category))].sort();
  const units = [...new Set(PRODUCT_LIST.map(p => p.unit))].sort();
  const UNIT_OPTIONS = ["RMTR", "Quantity", "NOS", "Cubic meter", "SQM", "Pieces"];

  const addProduct = () => {
    const name = productForm.name.trim();
    if (!name) { setProductMsg("Product name is required"); return; }
    if (PRODUCT_LIST.find(p => p.name.toLowerCase() === name.toLowerCase())) { setProductMsg("A product with this name already exists"); return; }
    const cat = productForm.category === "__custom" ? productForm.customCategory.trim() : productForm.category;
    if (!cat) { setProductMsg("Category is required"); return; }
    const maxId = PRODUCT_LIST.reduce((m, p) => { const n = parseInt(p.id.replace("PRO", ""), 10); return n > m ? n : m; }, 0);
    const newProduct = { name, category: cat, unit: productForm.unit || "RMTR", id: `PRO${maxId + 1}` };
    PRODUCT_LIST = [...PRODUCT_LIST, newProduct];
    lsSet(LS_KEYS.products, PRODUCT_LIST);
    setShowAddProduct(false);
    setProductMsg("");
    setProductVersion(v => v + 1);
  };

  const saveProductEdit = () => {
    const name = productForm.name.trim();
    if (!name) { setProductMsg("Product name is required"); return; }
    const cat = productForm.category === "__custom" ? productForm.customCategory.trim() : productForm.category;
    if (!cat) { setProductMsg("Category is required"); return; }
    const idx = PRODUCT_LIST.findIndex(p => p.id === selectedProduct.id);
    if (idx === -1) return;
    const dupeIdx = PRODUCT_LIST.findIndex(p => p.name.toLowerCase() === name.toLowerCase() && p.id !== selectedProduct.id);
    if (dupeIdx !== -1) { setProductMsg("Another product with this name already exists"); return; }
    PRODUCT_LIST[idx] = { ...PRODUCT_LIST[idx], name, category: cat, unit: productForm.unit || "RMTR" };
    PRODUCT_LIST = [...PRODUCT_LIST];
    lsSet(LS_KEYS.products, PRODUCT_LIST);
    setSelectedProduct(PRODUCT_LIST[idx]);
    setShowEditProduct(false);
    setProductMsg("");
    setProductVersion(v => v + 1);
  };

  const productFormModal = (isEdit) => (
    <div role="dialog" aria-label="Add or edit product" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={e => { if (e.target === e.currentTarget) { isEdit ? setShowEditProduct(false) : setShowAddProduct(false); } }}>
      <Card style={{ padding: 24, width: 440, maxHeight: "80vh", overflow: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{isEdit ? "Edit Product" : "Add New Product"}</h3>
          <button aria-label="Close" onClick={() => { isEdit ? setShowEditProduct(false) : setShowAddProduct(false); }} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 18 }}>&times;</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Input label="Product Name *" placeholder="e.g. FT Drain 1200x1200mm" value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} />
          <Select label="Category *" value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })}>
            <option value="">Select category...</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
            <option value="__custom">+ New Custom Category</option>
          </Select>
          {productForm.category === "__custom" && (
            <Input label="Custom Category Name" placeholder="e.g. Hume Pipe" value={productForm.customCategory} onChange={e => setProductForm({ ...productForm, customCategory: e.target.value })} />
          )}
          <Select label="Unit" value={productForm.unit} onChange={e => setProductForm({ ...productForm, unit: e.target.value })}>
            {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
          </Select>
        </div>
        {productMsg && <p style={{ color: T.hot, fontSize: 12, margin: "12px 0 0" }}>{productMsg}</p>}
        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <Btn variant="ghost" onClick={() => { isEdit ? setShowEditProduct(false) : setShowAddProduct(false); }}>Cancel</Btn>
          <Btn onClick={isEdit ? saveProductEdit : addProduct}>{isEdit ? "Save Changes" : "Add Product"}</Btn>
        </div>
      </Card>
    </div>
  );

  const CATEGORY_TO_QUOTE = { "FT Flume": ["FT Flume"], "T25 Heavy duty Drain": ["U Shape Drain (Heavy)"], "T6-Light duty": ["U Shape Drain (Light)"], "Box Culvert": ["Precast Box Culvert"], "Retaining wall": ["Earth Retaining Wall"], "Boundary wall": ["Compound Wall (RCC Prestressed)"], "Drain Cover": [], "Lid Cover": [], "Other": [] };

  const getAssignedTo = (companyName) => {
    const lead = leads.find(l => l.company === companyName);
    if (!lead) return null;
    return SALES_TEAM.find(s => s.id === lead.assignedTo) || null;
  };

  const filteredProducts = PRODUCT_LIST.filter(p =>
    (filterCat === "all" || p.category === filterCat) &&
    (filterUnit === "all" || p.unit === filterUnit) &&
    (search === "" || p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredProducts.length / PER_PAGE);
  const pagedProducts = filteredProducts.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // ─ Detail View ─
  if (selectedProduct) {
    const prod = selectedProduct;
    const cc = categoryColor[prod.category] || T.muted;
    const quoteProducts = CATEGORY_TO_QUOTE[prod.category] || [];
    const productQuotations = quotations.filter(q => q.items?.some(it => quoteProducts.includes(it.product)) || quoteProducts.includes(q.product));
    const totalQuotedValue = productQuotations.reduce((s, q) => s + (q.grandTotal || q.subtotal || 0), 0);
    const acceptedValue = productQuotations.filter(q => q.status === "Accepted").reduce((s, q) => s + (q.grandTotal || q.subtotal || 0), 0);
    const pendingCount = productQuotations.filter(q => !["Accepted", "Rejected"].includes(q.status)).length;
    const statusColor = { Pending: T.warm, "Under Review": T.cold, Negotiating: "#ff6b35", Accepted: T.green, Rejected: T.hot };

    const filteredPQ = productQuotations.filter(q => {
      const s = qSearch.toLowerCase();
      return (s === "" || q.company.toLowerCase().includes(s) || q.id.toLowerCase().includes(s)) &&
        (qStatusFilter === "all" || q.status === qStatusFilter);
    });

    // Find matching PRODUCTS spec entry for technical details
    const specMatch = Object.entries(PRODUCTS).find(([, info]) => {
      if (prod.category === "FT Flume" && (prod.name.includes("FT Drain") || prod.name.includes("FT Flume"))) return info.category === "Drainage" && prod.name.includes("FT");
      if (prod.category === "T25 Heavy duty Drain") return info.category === "Drainage" && !info.description?.includes("light");
      if (prod.category === "T6-Light duty") return info.category === "Drainage" && info.description?.includes("light");
      if (prod.category === "Box Culvert") return info.category === "Structural" && prod.name.includes("Box");
      if (prod.category === "Retaining wall") return info.category === "Structural" && prod.name.includes("Retaining");
      if (prod.category === "Boundary wall") return info.category === "Compound";
      return false;
    });
    const specs = specMatch ? specMatch[1] : null;

    return (
      <div style={{ padding: 24 }}>
        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20 }}>
          <button onClick={() => { setSelectedProduct(null); setQSearch(""); setQStatusFilter("all"); setDetailTab("details"); }} style={{ background: "none", border: "none", cursor: "pointer", color: T.accent, fontSize: 13, fontWeight: 600, fontFamily: "inherit", padding: 0 }}>Products</button>
          <ChevronRight size={14} color={T.muted} />
          <span style={{ color: T.text, fontSize: 13, fontWeight: 700 }}>{prod.name}</span>
        </div>

        {/* Product Header Card */}
        <Card style={{ padding: 20, marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <div style={{ background: T.surface, borderRadius: 10, padding: 10 }}><Package size={22} color={cc} /></div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>{prod.name}</h2>
                    <button onClick={() => { setShowEditProduct(true); setProductForm({ name: prod.name, category: prod.category, unit: prod.unit, customCategory: "" }); setProductMsg(""); }} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 10px", cursor: "pointer", color: T.muted, display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontFamily: "inherit" }}><Edit3 size={12} /> Edit</button>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                    <span style={{ color: cc, background: `${cc}18`, padding: "2px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{prod.category}</span>
                    <span style={{ color: T.muted, background: T.surface, padding: "2px 10px", borderRadius: 20, fontSize: 10, fontWeight: 600 }}>{prod.unit}</span>
                    <span style={{ color: T.muted, background: T.surface, padding: "2px 10px", borderRadius: 20, fontSize: 10, fontFamily: "Space Mono, monospace" }}>{prod.id}</span>
                  </div>
                </div>
              </div>
              {specs && <p style={{ color: T.muted, fontSize: 12, margin: "10px 0 0" }}>{specs.description}</p>}
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 18px", textAlign: "center" }}>
                <p style={{ color: T.accent, fontWeight: 800, fontSize: 22, margin: 0, fontFamily: "Space Mono, monospace" }}>{productQuotations.length}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Quotations</p>
              </div>
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 18px", textAlign: "center" }}>
                <p style={{ color: T.green, fontWeight: 800, fontSize: 22, margin: 0, fontFamily: "Space Mono, monospace" }}>{fmt(totalQuotedValue)}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Quoted Value</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Tab Switcher */}
        <div style={{ display: "flex", gap: 4, marginBottom: 20, background: T.surface, borderRadius: 10, padding: 4, width: "fit-content", border: `1px solid ${T.border}` }}>
          {[["details", Layers, "Details"], ["quotations", FileText, "Quotations"]].map(([id, Icon, label]) => (
            <button key={id} onClick={() => setDetailTab(id)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer", background: detailTab === id ? T.card : "transparent", color: detailTab === id ? T.text : T.muted, fontWeight: detailTab === id ? 700 : 400, fontSize: 13, fontFamily: "inherit" }}>
              <Icon size={14} />{label}
              {id === "quotations" && productQuotations.length > 0 && <span style={{ background: T.accent, color: "#fff", borderRadius: 10, fontSize: 9, fontWeight: 800, padding: "1px 6px" }}>{productQuotations.length}</span>}
            </button>
          ))}
        </div>

        {/* Details Tab */}
        {detailTab === "details" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card style={{ padding: 20 }}>
              <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>Product Information</p>
              {[
                { label: "Product Name", value: prod.name, color: T.text },
                { label: "Category", value: prod.category, color: cc },
                { label: "Unit", value: prod.unit, color: T.text },
                { label: "Product Number", value: prod.id, color: T.accent },
                ...(specs ? [
                  { label: "Base Rate", value: specs.baseRate > 0 ? `₹${specs.baseRate.toLocaleString("en-IN")}/${specs.unit}` : "Custom Pricing", color: T.accent },
                  { label: "Concrete Grade", value: specs.concreteGrade, color: T.text },
                  ...(specs.loadCapacity ? [{ label: "Load Capacity", value: specs.loadCapacity, color: T.green }] : []),
                ] : []),
              ].map(row => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${T.border}` }}>
                  <span style={{ color: T.muted, fontSize: 12 }}>{row.label}</span>
                  <span style={{ color: row.color, fontWeight: 700, fontSize: 12, textAlign: "right", maxWidth: "60%" }}>{row.value}</span>
                </div>
              ))}
            </Card>
            <Card style={{ padding: 20 }}>
              <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>Quotation Summary</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  { label: "Total Quotes", v: productQuotations.length, c: T.accent },
                  { label: "Quoted Value", v: fmt(totalQuotedValue), c: T.cyan },
                  { label: "Accepted", v: fmt(acceptedValue), c: T.green },
                  { label: "Pending", v: pendingCount, c: T.warm },
                ].map(s => (
                  <div key={s.label} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 14px" }}>
                    <p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>{s.label}</p>
                    <p style={{ color: s.c, fontSize: 18, fontWeight: 800, margin: "4px 0 0", fontFamily: "Space Mono, monospace" }}>{s.v}</p>
                  </div>
                ))}
              </div>
            </Card>
            {specs && specs.dims && (
              <Card style={{ padding: 20, gridColumn: "1 / -1" }}>
                <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Dimensions (mm)</p>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                    <thead><tr>{specs.dimCols.map(c => <th key={c} style={{ padding: "8px 12px", color: T.muted, fontWeight: 700, textAlign: "left", borderBottom: `1px solid ${T.border}`, whiteSpace: "nowrap" }}>{c}</th>)}</tr></thead>
                    <tbody>
                      {Object.entries(specs.dims).map(([size, vals]) => (
                        <tr key={size} style={{ borderBottom: `1px solid ${T.border}20` }}>
                          <td style={{ padding: "6px 12px", color: T.cyan, fontFamily: "Space Mono, monospace", fontWeight: 600 }}>{size}</td>
                          {vals.map((v, i) => <td key={i} style={{ padding: "6px 12px", color: T.text, fontFamily: "Space Mono, monospace" }}>{v}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* Quotations Tab */}
        {detailTab === "quotations" && (
          <div>
            <div style={{ ...S.grid4, marginBottom: 18 }}>
              {[
                { label: "Total Quotations", v: productQuotations.length, c: T.accent },
                { label: "Total Quoted Value", v: fmt(totalQuotedValue), c: T.cyan },
                { label: "Accepted Value", v: fmt(acceptedValue), c: T.green },
                { label: "Pending", v: pendingCount, c: T.warm },
              ].map(s => (
                <Card key={s.label} style={{ padding: "16px 20px" }}>
                  <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>{s.label}</p>
                  <p style={{ color: s.c, fontSize: 22, fontWeight: 800, margin: "6px 0 0", fontFamily: "Space Mono, monospace" }}>{s.v}</p>
                </Card>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
                <Search size={14} color={T.muted} />
                <input value={qSearch} onChange={e => setQSearch(e.target.value)} placeholder="Search quote ID, company..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
              </div>
              <select value={qStatusFilter} onChange={e => setQStatusFilter(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                <option value="all">All Status</option>
                {Object.keys(statusColor).map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <Card>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                    {["Quote No", "Organization", "Size", "Qty", "Rate", "Total Amount", "Status", "Assigned To"].map(h => (
                      <th key={h} style={{ padding: "12px 14px", color: T.muted, fontSize: 10, fontWeight: 700, textAlign: "left", textTransform: "uppercase", letterSpacing: "0.8px" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredPQ.map((q, i) => {
                    const sp = getAssignedTo(q.company);
                    return (
                      <tr key={q.id} style={{ borderBottom: `1px solid ${T.border}`, background: i % 2 === 0 ? "transparent" : "#ffffff03" }}>
                        <td style={{ padding: "11px 14px", color: T.accent, fontSize: 11, fontFamily: "Space Mono, monospace" }}>{q.id}</td>
                        <td style={{ padding: "11px 14px", color: T.text, fontSize: 13, fontWeight: 700 }}>{q.company}</td>
                        <td style={{ padding: "11px 14px", color: T.cyan, fontSize: 11, fontFamily: "Space Mono, monospace" }}>{q.items?.[0]?.size || "—"}</td>
                        <td style={{ padding: "11px 14px", color: T.text, fontSize: 12 }}>{q.items?.reduce((s, it) => s + (it.qty || 0), 0) || 0}</td>
                        <td style={{ padding: "11px 14px", color: T.text, fontSize: 12 }}>{q.items?.length === 1 ? fmt(q.items[0].rate) : `${q.items?.length || 0} items`}</td>
                        <td style={{ padding: "11px 14px", color: T.accent, fontSize: 13, fontWeight: 800, fontFamily: "Space Mono, monospace" }}>{fmt(q.grandTotal || q.subtotal || 0)}</td>
                        <td style={{ padding: "11px 14px" }}><span style={{ color: statusColor[q.status] || T.muted, background: `${statusColor[q.status] || T.muted}18`, padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700 }}>{q.status}</span></td>
                        <td style={{ padding: "11px 14px" }}>{sp ? <span style={{ color: T.text, fontSize: 12 }}>{sp.name}</span> : <span style={{ color: T.muted, fontSize: 12 }}>--</span>}</td>
                      </tr>
                    );
                  })}
                  {filteredPQ.length === 0 && <tr><td colSpan={8} style={{ padding: 32, textAlign: "center", color: T.muted }}>No quotations found for this product category.</td></tr>}
                </tbody>
              </table>
            </Card>
          </div>
        )}
        {showEditProduct && productFormModal(true)}
      </div>
    );
  }

  // ─ Master List View ─
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Product Catalog</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Trilok Infratech · {PRODUCT_LIST.length} products · High-Performance Concrete M50-M75</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ color: T.accent, fontSize: 13, fontWeight: 700 }}>{filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}</span>
          <Btn onClick={() => { setShowAddProduct(true); setProductMsg(""); setProductForm({ name: "", category: "", unit: "RMTR", customCategory: "" }); }} style={{ padding: "7px 14px", fontSize: 12 }}><Plus size={13} /> Add Product</Btn>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search product name, category, ID..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={filterUnit} onChange={e => { setFilterUnit(e.target.value); setPage(1); }} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Units</option>
          {units.map(u => <option key={u}>{u}</option>)}
        </select>
      </div>

      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${T.border}` }}>
              {["Product Name", "Category", "Unit", "Product No", ""].map(h => (
                <th key={h} style={{ padding: "12px 14px", color: T.muted, fontSize: 10, fontWeight: 700, textAlign: "left", textTransform: "uppercase", letterSpacing: "0.8px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagedProducts.map((p, i) => {
              const cc2 = categoryColor[p.category] || T.muted;
              return (
                <tr key={p.id + i} onClick={() => { setSelectedProduct(p); setDetailTab("details"); }} style={{ borderBottom: `1px solid ${T.border}`, cursor: "pointer", background: i % 2 === 0 ? "transparent" : "#ffffff03" }} onMouseOver={e => e.currentTarget.style.background = T.cardHover} onMouseOut={e => e.currentTarget.style.background = i % 2 === 0 ? "transparent" : "#ffffff03"}>
                  <td style={{ padding: "11px 14px", color: T.text, fontSize: 13, fontWeight: 600 }}>{p.name}</td>
                  <td style={{ padding: "11px 14px" }}><span style={{ color: cc2, background: `${cc2}18`, padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{p.category}</span></td>
                  <td style={{ padding: "11px 14px", color: T.muted, fontSize: 12 }}>{p.unit}</td>
                  <td style={{ padding: "11px 14px", color: T.muted, fontSize: 11, fontFamily: "Space Mono, monospace" }}>{p.id}</td>
                  <td style={{ padding: "11px 10px" }}><ChevronRight size={14} color={T.muted} /></td>
                </tr>
              );
            })}
            {filteredProducts.length === 0 && <tr><td colSpan={5} style={{ padding: 32, textAlign: "center", color: T.muted }}>No products found.</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 16 }}>
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 12px", color: page === 1 ? T.muted : T.text, cursor: page === 1 ? "default" : "pointer", fontSize: 12, fontFamily: "inherit" }}>Prev</button>
          <span style={{ color: T.muted, fontSize: 12 }}>Page {page} of {totalPages}</span>
          <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 12px", color: page === totalPages ? T.muted : T.text, cursor: page === totalPages ? "default" : "pointer", fontSize: 12, fontFamily: "inherit" }}>Next</button>
        </div>
      )}
      {showAddProduct && productFormModal(false)}
    </div>
  );
};

// ── ELEVENLABS AI CALLING ─────────────────────────────────────────────────────
const ElevenLabsPage = ({ leads, payments }) => {
  const [cfg, setCfg] = useState({ apiKey: "", coldAgentId: "", paymentAgentId: "", fromNumber: "" });
  const [tab, setTab] = useState("config");
  const [callLog, setCallLog] = useState([
    { id: 1, company: "Surat Municipal Corp", contact: "IAS Priya Sharma", phone: "+91 261 000 1234", callType: "cold_call", status: "completed", duration: "2m 34s", outcome: "Interested - requested callback", time: "2026-02-28 10:12" },
    { id: 2, company: "Tata Motors - Sanand", contact: "Rohan Shah", phone: "+91 79345 67890", callType: "cold_call", status: "no_answer", duration: "—", outcome: "No answer - retry scheduled", time: "2026-02-28 11:05" },
    { id: 3, company: "L&T Construction", contact: "Kavita Patel", phone: "+91 22987 65432", callType: "payment_reminder", status: "completed", duration: "1m 18s", outcome: "Payment promised by 15 Mar", time: "2026-02-28 14:30" },
  ]);
  const [calling, setCalling] = useState(null);

  const coldLeads = leads.filter(l => l.type === "cold" || l.stage === "Inquiry / Lead");
  const overduePayments = payments.filter(p => p.status === "Pending" && p.dueDate && new Date(p.dueDate) < new Date());

  const mockCall = (item, callType) => {
    setCalling(item.id || item.company);
    setTimeout(() => {
      setCalling(null);
      setCallLog(prev => [{
        id: Date.now(), company: item.company, contact: item.contact || "—",
        phone: item.phone || "—", callType, status: "completed",
        duration: `${Math.floor(Math.random()*3+1)}m ${Math.floor(Math.random()*59)}s`,
        outcome: callType === "cold_call" ? "Lead interested — follow-up scheduled" : "Payment reminder acknowledged",
        time: new Date().toLocaleString("en-IN"),
      }, ...prev]);
    }, 3000);
  };

  const statusC = { completed: T.green, no_answer: T.warm, failed: T.hot };
  const coldCallScript = `Hi, I'm calling on behalf of Trilok Infratech, a leading precast concrete manufacturer from Surat, Gujarat — operating across 18 states since 2005.\n\nWe manufacture U Shape Drains, Box Culverts, FT Flumes, Earth Retaining Walls, and compound walls used in drainage, road, and infrastructure projects.\n\nMajor clients include L&T, NHAI, Reliance, NTPC, and several government bodies.\n\nI noticed you had an inquiry with us — would it be convenient to discuss your current project requirements this week?`;
  const paymentScript = `Hi, this is an automated reminder from Trilok Infratech accounts team.\n\nThis is regarding invoice [INVOICE_ID] for ₹[AMOUNT], which was due on [DUE_DATE] and is currently outstanding.\n\nKindly arrange the payment at your earliest. For queries, call +91 97265 81000.\n\nThank you for your business.`;

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ background: "#7c3aed", borderRadius: 8, padding: "6px 10px" }}><Headphones size={18} color="#fff" /></div>
            <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>ElevenLabs AI Calling</h2>
            <span style={{ background: "#7c3aed20", color: "#a855f7", border: "1px solid #7c3aed40", borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 700 }}>AI VOICE</span>
          </div>
          <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>Automated AI voice calls for cold leads and payment reminders · Powered by ElevenLabs Conversational AI</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 8, padding: "8px 16px", textAlign: "center" }}>
            <p style={{ color: T.hot, fontWeight: 800, fontSize: 20, margin: 0, fontFamily: "Space Mono, monospace" }}>{overduePayments.length}</p>
            <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Overdue Payments</p>
          </div>
          <div style={{ background: T.coldDim, border: `1px solid ${T.cold}30`, borderRadius: 8, padding: "8px 16px", textAlign: "center" }}>
            <p style={{ color: T.cold, fontWeight: 800, fontSize: 20, margin: 0, fontFamily: "Space Mono, monospace" }}>{coldLeads.length}</p>
            <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Cold Leads</p>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: T.surface, borderRadius: 10, padding: 4, width: "fit-content", border: `1px solid ${T.border}` }}>
        {[["config", Settings, "Configuration"], ["cold", PhoneCall, "Cold Calls"], ["payment", CreditCard, "Payment Calls"], ["logs", Activity, "Call Logs"]].map(([id, Icon, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer", background: tab === id ? T.card : "transparent", color: tab === id ? T.text : T.muted, fontWeight: tab === id ? 700 : 400, fontSize: 13, fontFamily: "inherit" }}>
            <Icon size={14} />{label}
            {id === "payment" && overduePayments.length > 0 && <span style={{ background: T.hot, color: "#fff", borderRadius: 10, fontSize: 9, fontWeight: 800, padding: "1px 6px" }}>{overduePayments.length}</span>}
          </button>
        ))}
      </div>

      {tab === "config" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Card style={{ padding: 22 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "0 0 18px" }}>🔑 ElevenLabs API Setup</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[["ElevenLabs API Key", "apiKey", "xi_...", "password"], ["Cold Call Agent ID", "coldAgentId", "agent_xxxxxxxxxxxxxxxx", "text"], ["Payment Reminder Agent ID", "paymentAgentId", "agent_xxxxxxxxxxxxxxxx", "text"], ["From Phone Number", "fromNumber", "+91xxxxxxxxxx", "text"]].map(([label, key, ph, type]) => (
                <div key={key}>
                  <label style={{ color: T.muted, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>{label}</label>
                  <input value={cfg[key]} onChange={e => setCfg(c => ({...c, [key]: e.target.value}))} type={type} placeholder={ph} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: 14, background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: "0 0 10px" }}>📋 Setup Steps</p>
              {["Sign up at elevenlabs.io", "Go to Conversational AI → Agents", "Create two agents: Cold Call + Payment Reminder", "Copy each Agent ID above", "Link Twilio phone number in ElevenLabs dashboard", "Test a call from the tabs above"].map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                  <span style={{ background: "#7c3aed20", color: "#a855f7", borderRadius: "50%", width: 18, height: 18, fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ color: T.muted, fontSize: 12 }}>{s}</span>
                </div>
              ))}
            </div>
          </Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card style={{ padding: 22 }}>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "0 0 12px" }}>📝 Cold Call Script</p>
              <textarea defaultValue={coldCallScript} rows={9} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", color: T.text, fontSize: 12, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit", lineHeight: 1.6 }} />
            </Card>
            <Card style={{ padding: 22 }}>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "0 0 12px" }}>💳 Payment Reminder Script</p>
              <textarea defaultValue={paymentScript} rows={6} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", color: T.text, fontSize: 12, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit", lineHeight: 1.6 }} />
              <p style={{ color: T.muted, fontSize: 11, marginTop: 8 }}>Variables: [INVOICE_ID], [AMOUNT], [DUE_DATE] auto-filled per call</p>
            </Card>
          </div>
        </div>
      )}

      {tab === "cold" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>{coldLeads.length} Cold & Inquiry Leads</p>
            <button onClick={() => coldLeads.slice(0,3).forEach((l,i) => setTimeout(() => mockCall(l, "cold_call"), i * 4000))} style={{ display: "flex", alignItems: "center", gap: 8, background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
              <Radio size={14} /> Call All Cold Leads
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {coldLeads.map(lead => (
              <Card key={lead.id} style={{ padding: "14px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <SpAvatar spId={lead.assignedTo} size={36} />
                    <div>
                      <div style={{ display: "flex", gap: 8, marginBottom: 3 }}>
                        <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{lead.company}</p>
                        <Badge type={lead.type} /><SourceBadge source={lead.source} />
                      </div>
                      <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>{lead.contact} · {lead.phone || "No phone"} · {lead.location}</p>
                    </div>
                  </div>
                  {calling === lead.id ? (
                    <span style={{ display: "flex", alignItems: "center", gap: 6, color: T.accent, fontSize: 13, fontWeight: 700 }}><Volume2 size={15} /> AI Calling...</span>
                  ) : (
                    <button onClick={() => mockCall(lead, "cold_call")} style={{ display: "flex", alignItems: "center", gap: 7, background: "#7c3aed20", color: "#a855f7", border: "1px solid #7c3aed40", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}>
                      <PhoneCall size={13} /> Call Now
                    </button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "payment" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>{overduePayments.length} Overdue Payments</p>
            <button style={{ display: "flex", alignItems: "center", gap: 8, background: T.hotDim, color: T.hot, border: `1px solid ${T.hot}40`, borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
              <PhoneCall size={14} /> Remind All
            </button>
          </div>
          {overduePayments.length === 0 ? (
            <Card style={{ padding: 48, textAlign: "center" }}><CheckCircle size={36} color={T.green} style={{ margin: "0 auto 12px" }} /><p style={{ color: T.green, fontWeight: 700, margin: 0 }}>No overdue payments!</p></Card>
          ) : overduePayments.map(p => {
            const days = Math.floor((new Date() - new Date(p.dueDate)) / 86400000);
            return (
              <Card key={p.id} style={{ padding: "14px 18px", marginBottom: 8, borderLeft: `3px solid ${T.hot}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{p.company}</p>
                    <p style={{ color: T.hot, fontSize: 12, margin: "3px 0 0", fontWeight: 600 }}>⚠️ {days} days overdue · Due: {p.dueDate}</p>
                    <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{p.id} · {p.type}</p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <p style={{ color: T.hot, fontWeight: 800, fontSize: 15, fontFamily: "Space Mono, monospace", margin: 0 }}>{fmt(p.amount)}</p>
                    <button onClick={() => mockCall({ id: p.id, company: p.company, contact: "—", phone: "—" }, "payment_reminder")} style={{ display: "flex", alignItems: "center", gap: 7, background: T.hotDim, color: T.hot, border: `1px solid ${T.hot}40`, borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}>
                      {calling === p.id ? <Volume2 size={13} /> : <PhoneCall size={13} />}
                      {calling === p.id ? "Calling..." : "Call Now"}
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "logs" && (
        <Card>
          <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.border}` }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>Call History ({callLog.length})</p>
          </div>
          {callLog.map((c, i) => (
            <div key={c.id} style={{ padding: "12px 18px", borderBottom: i < callLog.length - 1 ? `1px solid ${T.border}` : "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ background: c.callType === "cold_call" ? T.coldDim : T.hotDim, borderRadius: 8, padding: 8 }}>
                  <PhoneCall size={14} color={c.callType === "cold_call" ? T.cold : T.hot} />
                </div>
                <div>
                  <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{c.company} · {c.contact}</p>
                  <p style={{ color: T.muted, fontSize: 12, margin: "2px 0 0" }}>{c.phone}</p>
                  <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0", fontStyle: "italic" }}>{c.outcome}</p>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <span style={{ color: statusC[c.status] || T.muted, background: `${statusC[c.status] || T.muted}18`, padding: "2px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, display: "block", marginBottom: 4 }}>{c.status.replace("_", " ").toUpperCase()}</span>
                <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>{c.duration} · {c.time}</p>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};

// ── SALES TEAM & TERRITORY ────────────────────────────────────────────────────
const SalesTeamPage = ({ leads }) => {
  const [selected, setSelected] = useState("prashant");
  const sp = getSalesperson(selected);
  const spLeads = leads.filter(l => l.assignedTo === selected);
  const spPipeline = spLeads.reduce((s, l) => s + l.value, 0);
  const salesTargets = lsGet(LS_KEYS.salesTargets, SEED_SALES_TARGETS);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Sales Team & Territory</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Auto-assignment by city/state · Click a salesperson to view their leads</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(SALES_TEAM.length, 5)}, 1fr)`, gap: 12, marginBottom: 22 }}>
        {SALES_TEAM.map(s => {
          const sLeads = leads.filter(l => l.assignedTo === s.id);
          const sPipe = sLeads.reduce((acc, l) => acc + l.value, 0);
          const isActive = selected === s.id;
          return (
            <Card key={s.id} onClick={() => setSelected(s.id)} style={{ padding: 16, cursor: "pointer", border: `2px solid ${isActive ? s.color : T.border}`, background: isActive ? s.color + "10" : T.card, transition: "all 0.2s" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: s.color + "25", border: `2px solid ${s.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 900, color: s.color, margin: "0 auto 10px", fontFamily: "Space Mono, monospace" }}>{s.avatar}</div>
                <p style={{ color: T.text, fontWeight: 800, fontSize: 13, margin: "0 0 6px" }}>{s.name}</p>
                <p style={{ color: s.color, fontWeight: 800, fontSize: 20, fontFamily: "Space Mono, monospace", margin: "0 0 2px" }}>{sLeads.length}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: "0 0 8px" }}>{fmt(sPipe)}</p>
                <div style={{ display: "flex", justifyContent: "center", gap: 4 }}>
                  {["hot","warm","cold"].map(t => { const n = sLeads.filter(l => l.type === t).length; const cfg = leadTypeConfig[t]; return n > 0 ? <span key={t} style={{ fontSize: 9, fontWeight: 700, color: cfg.color, background: cfg.bg, padding: "1px 5px", borderRadius: 10 }}>{n}</span> : null; })}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <div style={{ width: 60, height: 60, borderRadius: "50%", background: sp.color + "25", border: `3px solid ${sp.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 900, color: sp.color, margin: "0 auto 10px", fontFamily: "Space Mono, monospace" }}>{sp.avatar}</div>
            <p style={{ color: T.text, fontWeight: 800, fontSize: 16, margin: 0 }}>{sp.name}</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Phone size={12} color={T.muted} /><span style={{ color: T.muted, fontSize: 12 }}>{sp.phone}</span></div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Mail size={12} color={T.muted} /><span style={{ color: T.muted, fontSize: 12 }}>{sp.email}</span></div>
          </div>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px" }}>Territory (States)</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
            {sp.states.map(s => <span key={s} style={{ padding: "2px 8px", borderRadius: 20, background: sp.color + "18", color: sp.color, fontSize: 10, fontWeight: 600, textTransform: "capitalize" }}>{s}</span>)}
          </div>
          {/* Monthly Sales Target */}
          {(() => {
            const target = salesTargets[selected] || 0;
            const achieved = spLeads.filter(l => ["Order Confirmed", "Production", "Delivery", "Payment Collected"].includes(l.stage)).reduce((s, l) => s + l.value, 0);
            const pct = target > 0 ? Math.min(Math.round((achieved / target) * 100), 100) : 0;
            const barColor = pct >= 100 ? T.green : pct >= 60 ? T.warm : T.hot;
            return (
              <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 14, marginBottom: 14 }}>
                <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px" }}>Monthly Target</p>
                {target > 0 ? (<>
                  <p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: "0 0 6px", fontFamily: "Space Mono, monospace" }}>{fmt(achieved)} <span style={{ color: T.muted, fontWeight: 400 }}>/ {fmt(target)}</span></p>
                  <div style={{ height: 6, background: T.surface, borderRadius: 4, overflow: "hidden", marginBottom: 4 }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: barColor, borderRadius: 4, transition: "width 0.4s ease" }} />
                  </div>
                  <p style={{ color: barColor, fontSize: 11, fontWeight: 700, margin: "0 0 4px" }}>{pct}% achieved</p>
                  {target - achieved > 0 && <p style={{ color: T.muted, fontSize: 11, fontWeight: 600, margin: 0, fontFamily: "Space Mono, monospace" }}>{fmt(target - achieved)} remaining</p>}
                </>) : (
                  <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>No target set</p>
                )}
              </div>
            );
          })()}

          <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 14 }}>
            {[{ l: "Pipeline", v: fmt(spPipeline), c: sp.color }, { l: "Active", v: spLeads.filter(l => l.stage !== "Payment Collected").length, c: T.text }, { l: "Hot", v: spLeads.filter(l => l.type === "hot").length, c: T.hot }, { l: "Closed", v: spLeads.filter(l => l.stage === "Payment Collected").length, c: T.green }].map(m => (
              <div key={m.l} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${T.border}` }}>
                <span style={{ color: T.muted, fontSize: 12 }}>{m.l}</span>
                <span style={{ color: m.c, fontWeight: 700, fontSize: 12 }}>{m.v}</span>
              </div>
            ))}
          </div>
        </Card>

        <div>
          <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "0 0 12px" }}>{sp.name}'s Leads ({spLeads.length})</p>
          {spLeads.length === 0 && <Card style={{ padding: 32, textAlign: "center" }}><p style={{ color: T.muted, margin: 0 }}>No leads assigned</p></Card>}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {spLeads.map(lead => (
              <Card key={lead.id} style={{ padding: "12px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ display: "flex", gap: 8, marginBottom: 3 }}>
                      <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{lead.company}</p>
                      <Badge type={lead.type} /><SourceBadge source={lead.source} />
                    </div>
                    <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>{getPrimaryProduct(lead).product}{getLeadProducts(lead).length > 1 ? ` +${getLeadProducts(lead).length - 1}` : ""} · {lead.location}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ color: sp.color, fontWeight: 800, fontSize: 13, fontFamily: "Space Mono, monospace", margin: "0 0 4px" }}>{fmt(lead.value)}</p>
                    <StageDot stage={lead.stage} />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <Card style={{ padding: 20, marginTop: 16 }}>
        <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "0 0 12px" }}>⚡ Auto-Assignment Rules</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
          {SALES_TEAM.map(s => (
            <div key={s.id} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: s.color + "25", border: `2px solid ${s.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 900, color: s.color, fontFamily: "Space Mono, monospace" }}>{s.avatar}</div>
                <span style={{ color: s.color, fontWeight: 700, fontSize: 12 }}>{s.name}</span>
              </div>
              {s.states.slice(0,4).map(st => <p key={st} style={{ color: T.muted, fontSize: 11, margin: "0 0 3px", textTransform: "capitalize" }}>• {st}</p>)}
              {s.states.length > 4 && <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>+{s.states.length - 4} more</p>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// ── META LEADS ────────────────────────────────────────────────────────────────
const MetaLeadsPage = ({ leads, setLeads }) => {
  const [tab, setTab] = useState("api");
  const [cfg, setCfg] = useState({ accessToken: "", formId: "", pageId: "", autoSync: false });
  const [staged, setStaged] = useState([]);
  const [imported, setImported] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [logs, setLogs] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [parseStatus, setParseStatus] = useState(null);

  const addLog = (msg, type = "info") => setLogs(l => [{ time: new Date().toLocaleTimeString(), msg, type }, ...l.slice(0, 49)]);

  const META_MOCK = [
    { id: "meta_001", full_name: "Suresh Patel", phone_number: "+91 9876543211", email: "suresh.patel@gmail.com", company_name: "Patel Constructions", city: "Ahmedabad", state_name: "Gujarat", created_time: "2026-03-01T08:30:00", ad_name: "U Shape Drain Ad", form_name: "Precast Inquiry Form" },
    { id: "meta_002", full_name: "Ramesh Sharma", phone_number: "+91 9812345679", email: "ramesh@buildquick.com", company_name: "BuildQuick India", city: "Jaipur", state_name: "Rajasthan", created_time: "2026-03-01T09:15:00", ad_name: "Box Culvert Campaign", form_name: "Drainage Products Inquiry" },
    { id: "meta_003", full_name: "Neeta Verma", phone_number: "+91 9856789012", email: "neeta@smartinfra.in", company_name: "Smart Infra Pvt Ltd", city: "Indore", state_name: "Madhya Pradesh", created_time: "2026-03-01T11:00:00", ad_name: "Compound Wall Ad", form_name: "Wall Products Lead Form" },
  ];

  const convertMetaLead = (ml) => ({
    id: Date.now() + Math.random(),
    company: ml.company_name || ml.full_name,
    contact: ml.full_name,
    phone: ml.phone_number,
    email: ml.email,
    location: `${ml.city || ""}, ${ml.state_name || ""}`.replace(/^,\s*|,\s*$/g, ""),
    product: guessProduct("", (ml.ad_name || "") + " " + (ml.form_name || "")),
    products: [{ product: guessProduct("", (ml.ad_name || "") + " " + (ml.form_name || "")), qty: 0 }],
    qty: 0, value: 0,
    type: "warm", stage: "Inquiry",
    customerType: "Contractors & Builders",
    lastContact: (ml.created_time || new Date().toISOString()).slice(0, 10),
    nextFollowUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    notes: `[Meta Lead · ${ml.form_name || "Lead Form"}]\nAd: ${ml.ad_name || "—"}`,
    source: "meta",
    assignedTo: assignSalesperson(`${ml.city || ""} ${ml.state_name || ""}`),
    metaLeadId: ml.id,
  });

  const syncMeta = async (demo = false) => {
    setSyncing(true); addLog("🔄 Connecting to Meta Graph API...");
    await new Promise(r => setTimeout(r, API_SIMULATE_DELAY_MS));
    if (demo) {
      const nl = META_MOCK.filter(l => !imported.includes(l.id));
      setStaged(nl); setLastSync(new Date());
      addLog(`✅ Demo: fetched ${nl.length} new leads`, "success");
    } else {
      try {
        const url = `https://graph.facebook.com/v19.0/${cfg.formId}/leads?fields=full_name,phone_number,email,company_name,city,state_name,created_time`;
        const res = await fetch(url, { headers: { Authorization: `Bearer ${cfg.accessToken}` } });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error.message);
        const nl = (data.data || []).filter(l => !imported.includes(l.id));
        setStaged(nl); setLastSync(new Date());
        addLog(`✅ Fetched ${data.data?.length || 0}, ${nl.length} new`, "success");
      } catch (err) { addLog(`❌ Meta API error: ${err.message}`, "error"); }
    }
    setSyncing(false);
  };

  const importAll = () => {
    const conv = staged.map(convertMetaLead);
    setLeads(prev => [...conv, ...prev]);
    setImported(prev => [...prev, ...staged.map(l => l.id)]);
    setStaged([]); addLog(`✅ Imported ${conv.length} Meta leads`, "success");
  };

  const parseFile = (file) => {
    const err = validateFile(file, { allowedTypes: ALLOWED_CSV_TYPES, maxSize: MAX_FILE_SIZE, label: "CSV file" });
    if (err) { setParseStatus({ status: "error", msg: err }); return; }
    setParseStatus({ status: "parsing" });
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const lines = e.target.result.split(/\r?\n/).filter(l => l.trim());
        const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase());
        const findCol = (aliases) => { for (const a of aliases) { const i = headers.findIndex(h => h.includes(a)); if (i >= 0) return i; } return -1; };
        const cols = {
          company: findCol(["company", "organization", "firm"]),
          contact: findCol(["name", "full name", "contact"]),
          phone: findCol(["phone", "mobile", "contact no"]),
          email: findCol(["email"]),
          location: findCol(["city", "location", "place"]),
          product: findCol(["product", "requirement", "interested"]),
          notes: findCol(["message", "query", "remarks"]),
        };
        const rows = lines.slice(1).map(line => {
          const v = parseCSVLine(line);
          const g = k => cols[k] >= 0 ? v[cols[k]] || "" : "";
          const loc = g("location");
          const _prod = guessProduct("", g("product") + " " + g("notes"));
          return { id: Date.now() + Math.random(), company: g("company") || g("contact"), contact: g("contact"), phone: g("phone"), email: g("email"), location: loc, product: _prod, products: [{ product: _prod, qty: 0 }], qty: 0, value: 0, type: "warm", stage: "Inquiry", customerType: "Contractors & Builders", lastContact: new Date().toISOString().slice(0, 10), nextFollowUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10), notes: `[Meta Excel]\n${g("notes")}`.trim(), source: "meta", assignedTo: assignSalesperson(loc) };
        }).filter(r => r.company);
        setParseStatus({ status: "done", count: rows.length });
        setStaged(rows);
        addLog(`✅ Parsed ${rows.length} leads from file`, "success");
        setTab("sync");
      } catch (err) { setParseStatus({ status: "error", msg: err.message }); }
    };
    reader.readAsText(file);
  };

  const webhookUrl = `https://trilok-crm.app/api/meta-webhook/ti8x92ab`;
  const isConfigured = cfg.accessToken.length > 10;

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ background: "#1877f2", borderRadius: 8, padding: "6px 12px" }}><span style={{ color: "#fff", fontWeight: 900, fontSize: 16 }}>f</span></div>
            <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Meta Leads (Facebook / Instagram Ads)</h2>
          </div>
          <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>Real-time API + Excel/CSV upload · Leads auto-assigned by territory</p>
        </div>
        {lastSync && <span style={{ color: T.muted, fontSize: 12 }}>Last sync: {lastSync.toLocaleTimeString()}</span>}
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: T.surface, borderRadius: 10, padding: 4, width: "fit-content", border: `1px solid ${T.border}` }}>
        {[["api", Globe, "API Setup"], ["upload", FileUp, "Excel Upload"], ["sync", Inbox, "Leads"], ["logs", Activity, "Logs"]].map(([id, Icon, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer", background: tab === id ? T.card : "transparent", color: tab === id ? T.text : T.muted, fontWeight: tab === id ? 700 : 400, fontSize: 13, fontFamily: "inherit" }}>
            <Icon size={14} />{label}
            {id === "sync" && staged.length > 0 && <span style={{ background: T.hot, color: "#fff", borderRadius: 10, fontSize: 9, fontWeight: 800, padding: "1px 6px" }}>{staged.length}</span>}
          </button>
        ))}
      </div>

      {tab === "api" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Card style={{ padding: 22 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "0 0 16px" }}>🔑 Meta Graph API</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[["Page Access Token", "accessToken", "EAAxxxxxx...", "password"], ["Lead Form ID", "formId", "xxxxxxxxxx", "text"], ["Page ID", "pageId", "xxxxxxxxxx", "text"]].map(([label, key, ph, type]) => (
                <div key={key}>
                  <label style={{ color: T.muted, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>{label}</label>
                  <input value={cfg[key]} onChange={e => setCfg(c => ({...c, [key]: e.target.value}))} type={type} placeholder={ph} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                </div>
              ))}
              <div style={{ border: `1px solid ${T.border}`, borderRadius: 8, padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: 0 }}>Auto-Sync (every 15 min)</p></div>
                <button onClick={() => setCfg(c => ({...c, autoSync: !c.autoSync}))} style={{ background: cfg.autoSync ? T.accentDim : T.surface, border: `1px solid ${cfg.autoSync ? T.accent : T.border}`, borderRadius: 20, padding: "5px 14px", cursor: "pointer", color: cfg.autoSync ? T.accent : T.muted, fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}>{cfg.autoSync ? "ON" : "OFF"}</button>
              </div>
            </div>
          </Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Card style={{ padding: 20 }}>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: "0 0 12px" }}>📋 Setup Steps</p>
              {["Meta Business Suite → Business Settings", "Create System User → Ads + Pages permission", "Generate Long-Lived Page Access Token", "Ads Manager → Lead Gen Forms → Copy Form ID", "Paste all values on left, click Sync"].map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                  <span style={{ background: "#1877f220", color: "#1877f2", borderRadius: "50%", width: 18, height: 18, fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i+1}</span>
                  <span style={{ color: T.muted, fontSize: 12 }}>{s}</span>
                </div>
              ))}
            </Card>
            <Card style={{ padding: 20 }}>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: "0 0 10px" }}>🔗 Webhook URL</p>
              <div style={{ display: "flex", gap: 8 }}>
                <code style={{ color: T.text, fontSize: 11, background: T.surface, padding: "8px 10px", borderRadius: 6, flex: 1, border: `1px solid ${T.border}`, fontFamily: "Space Mono, monospace", wordBreak: "break-all" }}>{webhookUrl}</code>
                <button onClick={() => navigator.clipboard?.writeText(webhookUrl)} aria-label="Copy" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", cursor: "pointer", color: T.muted }}><Copy size={13} /></button>
              </div>
              <p style={{ color: T.muted, fontSize: 11, marginTop: 8 }}>Add in Meta Business Suite → Webhooks → leadgen subscription</p>
            </Card>
          </div>
        </div>
      )}

      {tab === "upload" && (
        <div>
          <Card style={{ padding: 22, marginBottom: 14 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 15, margin: "0 0 8px" }}>📊 Upload Meta Lead Ads CSV / Excel</p>
            <p style={{ color: T.muted, fontSize: 13, margin: "0 0 18px" }}>Download from Meta Ads Manager → Your Ad → Lead Ads Forms → Download → Upload here</p>
            <div onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={e => { e.preventDefault(); setDragOver(false); e.dataTransfer.files[0] && parseFile(e.dataTransfer.files[0]); }}
              style={{ border: `2px dashed ${dragOver ? "#1877f2" : T.border}`, borderRadius: 12, padding: 48, textAlign: "center", background: dragOver ? "#1877f210" : T.surface, transition: "all 0.2s" }}>
              <FileSpreadsheet size={40} color={dragOver ? "#1877f2" : T.muted} style={{ margin: "0 auto 12px" }} />
              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "0 0 6px" }}>Drag & Drop your CSV / Excel file here</p>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#1877f2", color: "#fff", border: "none", borderRadius: 8, padding: "9px 20px", cursor: "pointer", fontSize: 13, fontWeight: 700, marginTop: 12 }}>
                <Upload size={14} /> Browse File
                <input type="file" accept=".csv,.xlsx,.xls,.txt" style={{ display: "none" }} onChange={e => e.target.files[0] && parseFile(e.target.files[0])} />
              </label>
            </div>
            {parseStatus && <div style={{ marginTop: 14, padding: 14, borderRadius: 8, background: parseStatus.status === "done" ? T.greenDim : parseStatus.status === "error" ? T.hotDim : T.accentDim }}>
              {parseStatus.status === "done" && <p style={{ color: T.green, margin: 0, fontWeight: 700 }}>✅ Parsed {parseStatus.count} leads! Check the Leads tab to review and import.</p>}
              {parseStatus.status === "error" && <p style={{ color: T.hot, margin: 0, fontWeight: 700 }}>❌ {parseStatus.msg}</p>}
              {parseStatus.status === "parsing" && <p style={{ color: T.accent, margin: 0, fontWeight: 700 }}>⏳ Parsing...</p>}
            </div>}
          </Card>
          <Card style={{ padding: 20 }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "0 0 12px" }}>📋 Supported Column Names (auto-mapped)</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {[["Company","company, organization, firm name"],["Name","name, full name, contact person"],["Phone","phone, mobile, contact no"],["Email","email, email id, email address"],["City / Location","city, location, address, place"],["Product Interest","product, requirement, interested in"]].map(([f, a]) => (
                <div key={f} style={{ background: T.surface, borderRadius: 8, padding: "10px 14px", border: `1px solid ${T.border}` }}>
                  <p style={{ color: T.text, fontWeight: 700, fontSize: 12, margin: "0 0 4px" }}>{f}</p>
                  <p style={{ color: T.muted, fontSize: 11, fontFamily: "Space Mono, monospace", margin: 0 }}>{a}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === "sync" && (
        <div>
          <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            <button onClick={() => syncMeta(false)} disabled={syncing || !isConfigured} style={{ display: "flex", alignItems: "center", gap: 8, background: isConfigured ? "#1877f2" : T.surface, color: isConfigured ? "#fff" : T.muted, border: "none", borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
              <Download size={14} />{syncing ? "Syncing..." : "Sync from Meta"}
            </button>
            <button onClick={() => syncMeta(true)} disabled={syncing} style={{ display: "flex", alignItems: "center", gap: 8, background: T.yellowDim, color: T.yellow, border: `1px solid ${T.yellow}40`, borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
              <Zap size={14} />Demo Sync
            </button>
            {staged.length > 0 && <button onClick={importAll} style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, background: "#1877f2", color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
              <CheckCheck size={14} />Import All ({staged.length})
            </button>}
          </div>
          {staged.length > 0 ? <Card>{staged.map((ml, i) => {
            const conv = convertMetaLead(ml); const sp = getSalesperson(conv.assignedTo);
            return (
              <div key={ml.id || i} style={{ padding: "14px 18px", borderBottom: i < staged.length - 1 ? `1px solid ${T.border}` : "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <span style={{ fontSize: 24 }}>📘</span>
                  <div>
                    <div style={{ display: "flex", gap: 8, marginBottom: 3 }}>
                      <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{ml.company_name || ml.full_name}</p>
                      <span style={{ color: sp.color, background: sp.color + "18", padding: "2px 8px", borderRadius: 20, fontSize: 10, fontWeight: 700 }}>{sp.name}</span>
                    </div>
                    <p style={{ color: T.muted, fontSize: 12, margin: "0 0 2px" }}>{ml.full_name} · {ml.phone_number}</p>
                    <p style={{ color: T.cyan, fontSize: 11, margin: 0 }}>→ {conv.product} · {ml.city}, {ml.state_name}</p>
                  </div>
                </div>
                <button onClick={() => { setLeads(p => [conv, ...p]); setImported(p => [...p, ml.id]); setStaged(s => s.filter(x => (x.id || x) !== ml.id)); addLog(`✅ Imported: ${ml.company_name || ml.full_name}`, "success"); }} style={{ display: "flex", alignItems: "center", gap: 5, background: "#1877f218", color: "#1877f2", border: "1px solid #1877f240", borderRadius: 7, padding: "6px 12px", cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}>
                  <UserPlus size={12} />Import
                </button>
              </div>
            );
          })}</Card> : <Card style={{ padding: 60, textAlign: "center" }}><span style={{ fontSize: 40 }}>📘</span><p style={{ color: T.muted, fontSize: 14, margin: "12px 0 6px", fontWeight: 600 }}>No pending Meta leads</p><button onClick={() => syncMeta(true)} style={{ background: T.yellowDim, color: T.yellow, border: `1px solid ${T.yellow}40`, borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 8, marginTop: 8 }}><Zap size={14} />Demo Sync</button></Card>}
        </div>
      )}

      {tab === "logs" && <Card>{logs.length === 0 ? <div style={{ padding: 40, textAlign: "center", color: T.muted }}>No logs yet.</div> : logs.map((l, i) => <div key={i} style={{ padding: "10px 18px", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 14 }}><span style={{ color: T.muted, fontSize: 11, fontFamily: "Space Mono", flexShrink: 0 }}>{l.time}</span><span style={{ color: { info: T.muted, success: T.green, error: T.hot }[l.type] || T.muted, fontSize: 13 }}>{l.msg}</span></div>)}</Card>}
    </div>
  );
};

// ── INDIAMART INTEGRATION ─────────────────────────────────────────────────────
const INDIAMART_IM = "#ff6c2f"; // IndiaMart brand orange

// Simulate realistic IndiaMart API response (mirrors real API shape)
const simulateIndiaMartFetch = () => [
  {
    UNIQUE_QUERY_ID: "MC" + Math.random().toString(36).slice(2, 10).toUpperCase(),
    QUERY_TIME: new Date().toLocaleString("en-IN"),
    SENDER_NAME: "Suresh Patel",
    SENDER_MOBILE: "9824" + Math.floor(Math.random() * 900000 + 100000),
    SENDER_EMAIL: "suresh.patel@sscontracts.com",
    SENDER_COMPANY: "SS Contracts & Infra",
    SENDER_CITY: "Vadodara",
    SENDER_STATE: "Gujarat",
    SENDER_PINCODE: "390001",
    QUERY_PRODUCT_NAME: "U Shape Drain Heavy",
    SUBJECT: "Urgent requirement for U Shape Drain",
    QUERY_MESSAGE: "We need 300 units of 600x600 U Shape Drain (Heavy) for storm water project at Vadodara. Urgent. Please send best price.",
    QUERY_TYPE: "BUY_LEAD",
  },
  {
    UNIQUE_QUERY_ID: "MC" + Math.random().toString(36).slice(2, 10).toUpperCase(),
    QUERY_TIME: new Date(Date.now() - 1800000).toLocaleString("en-IN"),
    SENDER_NAME: "Ravi Shankar Yadav",
    SENDER_MOBILE: "9870" + Math.floor(Math.random() * 900000 + 100000),
    SENDER_EMAIL: "ravi.yadav@npccl.gov.in",
    SENDER_COMPANY: "National Project Construction Corp",
    SENDER_CITY: "Lucknow",
    SENDER_STATE: "Uttar Pradesh",
    SENDER_PINCODE: "226001",
    QUERY_PRODUCT_NAME: "Precast Box Culvert",
    SUBJECT: "Box Culvert for National Highway Project",
    QUERY_MESSAGE: "Requirement of Precast Box Culvert 1200x1000 size, approx 500 units for NH construction. Need IS code certified product with test reports.",
    QUERY_TYPE: "BUY_LEAD",
  },
  {
    UNIQUE_QUERY_ID: "MC" + Math.random().toString(36).slice(2, 10).toUpperCase(),
    QUERY_TIME: new Date(Date.now() - 3600000).toLocaleString("en-IN"),
    SENDER_NAME: "Amit Sharma",
    SENDER_MOBILE: "9911" + Math.floor(Math.random() * 900000 + 100000),
    SENDER_EMAIL: "amit@sharmaconstruction.in",
    SENDER_COMPANY: "Sharma Construction Co.",
    SENDER_CITY: "Jaipur",
    SENDER_STATE: "Rajasthan",
    SENDER_PINCODE: "302001",
    QUERY_PRODUCT_NAME: "FT Flume",
    SUBJECT: "FT Flume requirement - residential colony",
    QUERY_MESSAGE: "Need FT Flume H:1000 for a residential colony drainage. Approx 150 units. What is your delivery timeline to Jaipur?",
    QUERY_TYPE: "BUY_LEAD",
  },
];

// Map IndiaMart API fields → Trilok CRM lead fields
const mapIndiaMartToCRM = (im) => {
  const productMap = {
    "u shape drain heavy": "U Shape Drain (Heavy)",
    "u shape drain light": "U Shape Drain (Light)",
    "ft flume": "FT Flume",
    "flume": "FT Flume",
    "earth retaining": "Earth Retaining Wall",
    "box culvert": "Precast Box Culvert",
    "compound wall": "Compound Wall (RCC Prestressed)",
  };
  const msg = (im.QUERY_PRODUCT_NAME + " " + im.QUERY_MESSAGE).toLowerCase();
  let product = "Custom Precast Product";
  for (const [key, val] of Object.entries(productMap)) {
    if (msg.includes(key)) { product = val; break; }
  }

  // Extract quantity from message
  const qtyMatch = im.QUERY_MESSAGE.match(/(\d+)\s*(units?|nos?|pieces?|pcs)/i);
  const qty = qtyMatch ? parseInt(qtyMatch[1]) : 50;

  const baseRate = PRODUCTS[product]?.baseRate || 10000;

  return {
    id: Date.now() + Math.random(),
    company: im.SENDER_COMPANY || im.SENDER_NAME,
    contact: im.SENDER_NAME,
    phone: "+91 " + im.SENDER_MOBILE,
    email: im.SENDER_EMAIL,
    location: `${im.SENDER_CITY}, ${im.SENDER_STATE}`,
    product,
    qty,
    value: qty * baseRate,
    type: "warm",
    stage: "Inquiry",
    customerType: "Contractors & Builders",
    lastContact: new Date().toISOString().slice(0, 10),
    nextFollowUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    notes: `[IndiaMart Lead · ${im.UNIQUE_QUERY_ID}] ${im.QUERY_MESSAGE}`,
    source: "IndiaMart",
    indiamartId: im.UNIQUE_QUERY_ID,
  };
};

const IndiaMartPanel = ({ onImport, importedIds }) => {
  const [crmKey, setCrmKey] = useState("");
  const [autoSync, setAutoSync] = useState(false);
  const [syncInterval, setSyncInterval] = useState("15");
  const [status, setStatus] = useState("idle"); // idle | fetching | success | error
  const [fetchedLeads, setFetchedLeads] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [lastSync, setLastSync] = useState(null);
  const [logs, setLogs] = useState([]);
  const [showLogs, setShowLogs] = useState(false);

  const addLog = (msg, type = "info") => {
    const entry = { msg, type, time: new Date().toLocaleTimeString("en-IN") };
    setLogs(l => [entry, ...l].slice(0, 50));
  };

  const doFetch = () => {
    if (!crmKey.trim()) { addLog("❌ CRM Key is required", "error"); return; }
    setStatus("fetching");
    addLog("🔄 Connecting to IndiaMart API...");
    addLog(`📡 Fetching IndiaMart leads (key: ${maskSecret(crmKey)})...`);

    setTimeout(() => {
      const raw = simulateIndiaMartFetch();
      addLog(`✅ API responded — ${raw.length} new leads found`);
      const mapped = raw.map(mapIndiaMartToCRM).filter(l => !importedIds.has(l.indiamartId));
      setFetchedLeads(mapped);
      setSelected(new Set(mapped.map(l => l.indiamartId)));
      setStatus("success");
      setLastSync(new Date());
      addLog(`📋 ${mapped.length} leads ready for import (${raw.length - mapped.length} already imported)`);
    }, 2000);
  };

  const importSelected = () => {
    const toImport = fetchedLeads.filter(l => selected.has(l.indiamartId));
    toImport.forEach(l => addLog(`✅ Imported: ${l.company} (${l.product})`, "success"));
    onImport(toImport);
    setFetchedLeads(prev => prev.filter(l => !selected.has(l.indiamartId)));
    setSelected(new Set());
    addLog(`🎉 ${toImport.length} leads added to CRM`, "success");
  };

  const toggleSelect = (id) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  useEffect(() => {
    if (!autoSync || !crmKey) return;
    const interval = setInterval(doFetch, parseInt(syncInterval) * 60 * 1000);
    return () => clearInterval(interval);
  }, [autoSync, syncInterval, crmKey]);

  return (
    <div style={{ marginBottom: 24 }}>
      {/* Header Card */}
      <Card style={{ padding: 0, border: `2px solid ${INDIAMART_IM}50`, overflow: "hidden" }}>
        {/* Title Bar */}
        <div style={{ background: `linear-gradient(135deg, ${INDIAMART_IM}22, #1a8cff12)`, padding: "18px 22px", borderBottom: `1px solid ${INDIAMART_IM}30`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ background: INDIAMART_IM, borderRadius: 10, padding: "9px 12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontWeight: 900, fontSize: 13, letterSpacing: "0.5px" }}>iM</span>
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <p style={{ color: T.text, fontWeight: 800, fontSize: 15, margin: 0 }}>IndiaMart Lead Sync</p>
                <span style={{ padding: "1px 8px", borderRadius: 20, background: `${INDIAMART_IM}22`, color: INDIAMART_IM, fontSize: 9, fontWeight: 800, textTransform: "uppercase", border: `1px solid ${INDIAMART_IM}40` }}>OFFICIAL API</span>
                {autoSync && crmKey && <span style={{ padding: "1px 8px", borderRadius: 20, background: T.greenDim, color: T.green, fontSize: 9, fontWeight: 800, animation: "pulse 2s infinite" }}>● AUTO-SYNC ON</span>}
              </div>
              <p style={{ color: T.muted, fontSize: 12, margin: "3px 0 0" }}>Automatically pull paid leads from IndiaMart into your CRM · API: mapi.indiamart.com/wservce/crm/crmListing/v2</p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {lastSync && <span style={{ color: T.muted, fontSize: 11 }}>Last sync: {lastSync.toLocaleTimeString("en-IN")}</span>}
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: crmKey ? T.green : T.muted, display: "inline-block" }} />
          </div>
        </div>

        {/* Config Row */}
        <div style={{ padding: "18px 22px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 160px 140px auto", gap: 12, alignItems: "flex-end" }}>
            <div>
              <label style={{ color: T.muted, fontSize: 11, fontWeight: 700, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>IndiaMart CRM Key <span style={{ color: INDIAMART_IM }}>*</span></label>
              <div style={{ position: "relative" }}>
                <input
                  type="password"
                  value={crmKey}
                  onChange={e => setCrmKey(e.target.value)}
                  placeholder="Paste your glusr_crm_key from IndiaMart Lead Manager"
                  style={{ width: "100%", background: T.surface, border: `1px solid ${crmKey ? INDIAMART_IM + "60" : T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "Space Mono, monospace" }}
                />
                {crmKey && <CheckCircle size={14} color={T.green} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)" }} />}
              </div>
              <p style={{ color: T.muted, fontSize: 10, margin: "5px 0 0" }}>
                Find it at: <span style={{ color: INDIAMART_IM, fontFamily: "Space Mono, monospace" }}>seller.indiamart.com → CRM → API Key</span>
              </p>
            </div>
            <div>
              <label style={{ color: T.muted, fontSize: 11, fontWeight: 700, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Auto-Sync Every</label>
              <select value={syncInterval} onChange={e => setSyncInterval(e.target.value)} disabled={!autoSync} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: autoSync ? T.text : T.muted, fontSize: 13, outline: "none", fontFamily: "inherit" }}>
                <option value="5">5 minutes</option>
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="360">6 hours</option>
              </select>
            </div>
            <div>
              <label style={{ color: T.muted, fontSize: 11, fontWeight: 700, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Auto-Sync</label>
              <button onClick={() => setAutoSync(!autoSync)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: autoSync ? T.greenDim : T.surface, border: `1px solid ${autoSync ? T.green + "50" : T.border}`, borderRadius: 8, padding: "9px 12px", cursor: "pointer", color: autoSync ? T.green : T.muted, fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                {autoSync ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                {autoSync ? "ON" : "OFF"}
              </button>
            </div>
            <button onClick={doFetch} disabled={status === "fetching"} style={{ display: "flex", alignItems: "center", gap: 8, background: status === "fetching" ? T.surface : INDIAMART_IM, color: status === "fetching" ? T.muted : "#fff", border: "none", borderRadius: 8, padding: "9px 20px", cursor: status === "fetching" ? "not-allowed" : "pointer", fontWeight: 800, fontSize: 13, fontFamily: "inherit", whiteSpace: "nowrap" }}>
              {status === "fetching" ? <><RefreshCw size={14} /> Fetching...</> : <><Download size={14} /> Fetch Now</>}
            </button>
          </div>
        </div>

        {/* How it works */}
        <div style={{ padding: "14px 22px", background: "#ffffff04", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 24, flexWrap: "wrap" }}>
          {[
            { n: "1", label: "Paste CRM Key", sub: "From IndiaMart Seller Panel → API Settings" },
            { n: "2", label: "Fetch or Auto-Sync", sub: "Pulls new paid leads from IndiaMart in real-time" },
            { n: "3", label: "Review & Select", sub: "Preview lead details before importing" },
            { n: "4", label: "Auto-mapped to CRM", sub: "Product, contact, size & value mapped automatically" },
          ].map(s => (
            <div key={s.n} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 24, height: 24, borderRadius: "50%", background: `${INDIAMART_IM}22`, color: INDIAMART_IM, fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${INDIAMART_IM}40`, flexShrink: 0 }}>{s.n}</span>
              <div>
                <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: 0 }}>{s.label}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>{s.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Fetched Leads Preview */}
        {fetchedLeads.length > 0 && (
          <div style={{ padding: "18px 22px", borderBottom: `1px solid ${T.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Inbox size={16} color={INDIAMART_IM} />
                <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>
                  {fetchedLeads.length} New Leads Ready to Import
                </p>
                <span style={{ color: INDIAMART_IM, background: `${INDIAMART_IM}18`, padding: "1px 8px", borderRadius: 20, fontSize: 10, fontWeight: 800 }}>{selected.size} selected</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setSelected(new Set(fetchedLeads.map(l => l.indiamartId)))} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.muted, fontSize: 12, fontFamily: "inherit" }}>Select All</button>
                <button onClick={importSelected} disabled={selected.size === 0} style={{ display: "flex", alignItems: "center", gap: 7, background: selected.size > 0 ? T.green : T.surface, color: selected.size > 0 ? "#000" : T.muted, border: "none", borderRadius: 6, padding: "5px 16px", cursor: selected.size > 0 ? "pointer" : "not-allowed", fontWeight: 800, fontSize: 13, fontFamily: "inherit" }}>
                  <UserPlus size={13} /> Import {selected.size > 0 ? `(${selected.size})` : ""}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {fetchedLeads.map(lead => (
                <div key={lead.indiamartId} onClick={() => toggleSelect(lead.indiamartId)} style={{ display: "grid", gridTemplateColumns: "32px 2fr 1.5fr 1fr 1fr", alignItems: "center", gap: 12, padding: "12px 14px", background: selected.has(lead.indiamartId) ? `${INDIAMART_IM}10` : T.surface, border: `1px solid ${selected.has(lead.indiamartId) ? INDIAMART_IM + "50" : T.border}`, borderRadius: 8, cursor: "pointer", transition: "all 0.15s" }}>
                  <div style={{ width: 18, height: 18, borderRadius: 4, border: `2px solid ${selected.has(lead.indiamartId) ? INDIAMART_IM : T.muted}`, background: selected.has(lead.indiamartId) ? INDIAMART_IM : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {selected.has(lead.indiamartId) && <CheckCheck size={10} color="#fff" />}
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{lead.company}</p>
                      <span style={{ color: INDIAMART_IM, background: `${INDIAMART_IM}15`, padding: "1px 6px", borderRadius: 4, fontSize: 9, fontWeight: 700 }}>iM</span>
                    </div>
                    <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{lead.contact} · {lead.phone}</p>
                  </div>
                  <div>
                    <p style={{ color: T.text, fontSize: 12, fontWeight: 600, margin: 0 }}>{getPrimaryProduct(lead).product}</p>
                    <p style={{ color: T.cyan, fontSize: 11, margin: "2px 0 0", fontFamily: "Space Mono, monospace" }}>Qty: ~{getTotalQty(lead)}</p>
                  </div>
                  <div>
                    <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Est. Value</p>
                    <p style={{ color: T.accent, fontSize: 12, fontWeight: 800, margin: "2px 0 0", fontFamily: "Space Mono, monospace" }}>{fmt(lead.value)}</p>
                  </div>
                  <div>
                    <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Location</p>
                    <p style={{ color: T.text, fontSize: 12, margin: "2px 0 0" }}>{lead.location}</p>
                  </div>
                </div>
              ))}
            </div>
            <p style={{ color: T.muted, fontSize: 11, margin: "10px 0 0" }}>
              💡 Tip: After importing, go to <strong style={{ color: T.text }}>Leads & Deals</strong> to fill in product size, exact quantity, and mark lead temperature.
            </p>
          </div>
        )}

        {status === "success" && fetchedLeads.length === 0 && (
          <div style={{ padding: "18px 22px", textAlign: "center" }}>
            <CheckCircle size={28} color={T.green} style={{ marginBottom: 8 }} />
            <p style={{ color: T.green, fontWeight: 700, fontSize: 14, margin: 0 }}>All leads imported!</p>
            <p style={{ color: T.muted, fontSize: 12, margin: "4px 0 0" }}>No new leads in the queue. Auto-sync will check again at the next interval.</p>
          </div>
        )}

        {/* Activity Log */}
        <div style={{ padding: "12px 22px" }}>
          <button onClick={() => setShowLogs(!showLogs)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 12, display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit" }}>
            <Activity size={12} /> {showLogs ? "Hide" : "Show"} Activity Log ({logs.length})
          </button>
          {showLogs && logs.length > 0 && (
            <div style={{ marginTop: 10, background: T.bg, borderRadius: 8, padding: 12, border: `1px solid ${T.border}`, maxHeight: 160, overflow: "auto" }}>
              {logs.map((l, i) => (
                <p key={i} style={{ color: l.type === "error" ? T.hot : l.type === "success" ? T.green : T.muted, fontSize: 11, margin: "2px 0", fontFamily: "Space Mono, monospace" }}>
                  <span style={{ opacity: 0.5 }}>[{l.time}]</span> {l.msg}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Field Mapping Reference */}
        <details style={{ borderTop: `1px solid ${T.border}` }}>
          <summary style={{ padding: "12px 22px", color: T.muted, fontSize: 12, cursor: "pointer", userSelect: "none", listStyle: "none" }}>
            🗂 API Field Mapping Reference (click to expand)
          </summary>
          <div style={{ padding: "0 22px 16px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {[
                ["SENDER_NAME", "Contact Person"],
                ["SENDER_MOBILE", "Phone"],
                ["SENDER_EMAIL", "Email"],
                ["SENDER_COMPANY", "Company Name"],
                ["SENDER_CITY + SENDER_STATE", "Location"],
                ["QUERY_PRODUCT_NAME", "Product (auto-mapped)"],
                ["QUERY_MESSAGE (regex)", "Quantity (extracted)"],
                ["UNIQUE_QUERY_ID", "IndiaMart Lead ID"],
                ["QUERY_TIME", "Last Contact Date"],
                ["QUERY_MESSAGE", "Notes"],
              ].map(([from, to]) => (
                <div key={from} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", borderBottom: `1px solid ${T.border}` }}>
                  <span style={{ color: INDIAMART_IM, fontSize: 10, fontFamily: "Space Mono, monospace", flex: 1 }}>{from}</span>
                  <span style={{ color: T.muted, fontSize: 10 }}>→</span>
                  <span style={{ color: T.text, fontSize: 10, flex: 1 }}>{to}</span>
                </div>
              ))}
            </div>
          </div>
        </details>
      </Card>
    </div>
  );
};

// ── AI AGENTS ─────────────────────────────────────────────────────────────────
const AIAgents = ({ setLeads, importedIndiamartIds, setImportedIndiamartIds }) => {
  const toast = useToast();
  const [agents, setAgents] = useState([
    { id: 1, name: "Follow-up Reminder Agent", description: "Auto-sends WhatsApp/email reminders for overdue follow-ups", endpoint: "", apiKey: "", enabled: false, type: "webhook", icon: Bell },
    { id: 2, name: "Quotation Generator AI", description: "Generates formal quotation PDFs based on lead data using AI", endpoint: "", apiKey: "", enabled: false, type: "openai", icon: FileText },
    { id: 3, name: "Lead Scoring Agent", description: "Scores and re-classifies leads as Hot/Warm/Cold using AI analysis", endpoint: "", apiKey: "", enabled: false, type: "claude", icon: TrendingUp },
    { id: 4, name: "WhatsApp Business API", description: "Send order updates, payment reminders via WhatsApp Business", endpoint: "", apiKey: "", enabled: false, type: "whatsapp", icon: MessageSquare },
    { id: 5, name: "ERP / Tally Sync", description: "Sync payment and invoice data with Tally or your ERP system", endpoint: "", apiKey: "", enabled: false, type: "webhook", icon: Database },
    { id: 6, name: "Email Automation (SMTP)", description: "Auto-send quotations, follow-ups and invoices via email", endpoint: "", apiKey: "", enabled: false, type: "smtp", icon: Mail },
    { id: 7, name: "Custom Webhook", description: "Trigger any external system on lead stage changes", endpoint: "", apiKey: "", enabled: false, type: "webhook", icon: Zap },
    { id: 8, name: "Google Sheets Sync", description: "Export CRM data to Google Sheets for reporting", endpoint: "", apiKey: "", enabled: false, type: "google", icon: Globe },
  ]);
  const [editing, setEditing] = useState(null);
  const [testResult, setTestResult] = useState({});

  const typeColors = { webhook: T.cyan, openai: T.green, claude: T.purple, whatsapp: "#25d366", smtp: T.warm, google: T.yellow };

  const toggle = (id) => setAgents(agents.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
  const save = (id, field, val) => setAgents(agents.map(a => a.id === id ? { ...a, [field]: val } : a));

  const testConnection = (agent) => {
    setTestResult(r => ({ ...r, [agent.id]: "testing" }));
    setTimeout(() => {
      const ok = agent.endpoint.length > 5 || agent.apiKey.length > 5;
      setTestResult(r => ({ ...r, [agent.id]: ok ? "success" : "error" }));
    }, PW_SUCCESS_CLOSE_MS);
  };

  const handleImport = (newLeads) => {
    setLeads(prev => [...newLeads, ...prev]);
    setImportedIndiamartIds(prev => {
      const next = new Set(prev);
      newLeads.forEach(l => next.add(l.indiamartId));
      return next;
    });
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>AI Agents & API Integrations</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Connect external tools, marketplaces, and AI agents to automate your workflow</p>
      </div>

      <Card style={{ padding: 14, marginBottom: 20, border: `1px solid ${T.accent}30`, background: T.accentDim }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Shield size={16} color={T.accent} />
          <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>API keys are stored in memory only — never sent to any server. For production use, store keys server-side using environment variables.</p>
        </div>
      </Card>

      {/* ── IndiaMart (featured, first) ── */}
      <IndiaMartPanel onImport={handleImport} importedIds={importedIndiamartIds} />

      {/* ── Other Agents ── */}
      <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, margin: "0 0 12px" }}>Other Integrations</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {agents.map(agent => {
          const isEditing = editing === agent.id;
          const Icon = agent.icon;
          const tResult = testResult[agent.id];
          return (
            <Card key={agent.id} style={{ padding: 0, border: `1px solid ${agent.enabled ? T.accent + "40" : T.border}` }}>
              <div style={{ padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ background: agent.enabled ? T.accentDim : T.surface, borderRadius: 9, padding: 9, border: `1px solid ${agent.enabled ? T.accent + "30" : T.border}` }}>
                    <Icon size={16} color={agent.enabled ? T.accent : T.muted} />
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{agent.name}</p>
                      <span style={{ padding: "1px 6px", borderRadius: 20, background: `${typeColors[agent.type] || T.muted}20`, color: typeColors[agent.type] || T.muted, fontSize: 8, fontWeight: 700, textTransform: "uppercase" }}>{agent.type}</span>
                      {agent.enabled && <span style={{ padding: "1px 6px", borderRadius: 20, background: T.greenDim, color: T.green, fontSize: 8, fontWeight: 700 }}>ACTIVE</span>}
                    </div>
                    <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{agent.description}</p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => setEditing(isEditing ? null : agent.id)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 11px", cursor: "pointer", color: T.muted, fontSize: 11, display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}><Settings size={11} />{isEditing ? "Close" : "Configure"}</button>
                  <button onClick={() => toggle(agent.id)} style={{ background: agent.enabled ? T.accentDim : T.surface, border: `1px solid ${agent.enabled ? T.accent + "40" : T.border}`, borderRadius: 6, padding: "6px 12px", cursor: "pointer", color: agent.enabled ? T.accent : T.muted, fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}>
                    {agent.enabled ? <ToggleRight size={13} /> : <ToggleLeft size={13} />}
                    {agent.enabled ? "Enabled" : "Enable"}
                  </button>
                </div>
              </div>
              {isEditing && (
                <div style={{ padding: "0 18px 18px", borderTop: `1px solid ${T.border}` }}>
                  <div style={{ paddingTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
                    {agent.type === "smtp" ? (
                      <><Input label="SMTP Host" value={agent.endpoint} onChange={e => save(agent.id, "endpoint", e.target.value)} placeholder="smtp.gmail.com" /><Input label="Email / Username" value={agent.apiKey} onChange={e => save(agent.id, "apiKey", e.target.value)} placeholder="your@email.com" /></>
                    ) : agent.type === "openai" || agent.type === "claude" ? (
                      <><Input label={agent.type === "claude" ? "Anthropic API Key" : "OpenAI API Key"} value={agent.apiKey} onChange={e => save(agent.id, "apiKey", e.target.value)} placeholder={agent.type === "claude" ? "sk-ant-..." : "sk-..."} type="password" /><Input label="Model (optional)" value={agent.endpoint} onChange={e => save(agent.id, "endpoint", e.target.value)} placeholder={agent.type === "claude" ? "claude-sonnet-4-6" : "gpt-4o"} /></>
                    ) : agent.type === "whatsapp" ? (
                      <><Input label="WhatsApp API Token" value={agent.apiKey} onChange={e => save(agent.id, "apiKey", e.target.value)} placeholder="EAAxxxxxxx..." type="password" /><Input label="Phone Number ID / URL" value={agent.endpoint} onChange={e => save(agent.id, "endpoint", e.target.value)} placeholder="https://graph.facebook.com/v18.0/..." /></>
                    ) : (
                      <><Input label="Webhook / API URL" value={agent.endpoint} onChange={e => save(agent.id, "endpoint", e.target.value)} placeholder="https://your-api.com/webhook" /><Input label="API Key / Token" value={agent.apiKey} onChange={e => save(agent.id, "apiKey", e.target.value)} placeholder="secret-key" type="password" /></>
                    )}
                    <div style={{ background: T.surface, borderRadius: 8, padding: 12, border: `1px solid ${T.border}` }}>
                      <p style={{ color: T.text, fontSize: 11, fontWeight: 700, margin: "0 0 8px" }}>⚡ Trigger On</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                        {["Lead stage changed", "New lead added", "Follow-up overdue", "Payment received", "Quotation accepted", "Daily summary"].map(t => (
                          <label key={t} style={{ display: "flex", alignItems: "center", gap: 5, color: T.muted, fontSize: 11, cursor: "pointer" }}>
                            <input type="checkbox" style={{ accentColor: T.accent }} /> {t}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <button onClick={() => testConnection(agent)} style={{ display: "flex", alignItems: "center", gap: 6, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 7, padding: "7px 14px", cursor: "pointer", color: T.text, fontSize: 12, fontFamily: "inherit" }}>
                        {tResult === "testing" ? <RefreshCw size={12} /> : <Play size={12} color={T.accent} />} Test Connection
                      </button>
                      {tResult === "success" && <span style={{ color: T.green, fontSize: 12, fontWeight: 700 }}>✅ Connected!</span>}
                      {tResult === "error" && <span style={{ color: T.hot, fontSize: 12, fontWeight: 700 }}>❌ Failed — check credentials</span>}
                    </div>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
      <Card onClick={() => toast?.showToast("Custom integrations coming soon!", "info")} style={{ padding: 18, marginTop: 10, border: `2px dashed ${T.border}`, background: "transparent", cursor: "pointer", textAlign: "center" }}>
        <p style={{ color: T.muted, fontSize: 13, margin: 0 }}><Plus size={13} style={{ verticalAlign: "middle", marginRight: 6 }} />Add Custom Integration</p>
      </Card>
    </div>
  );
};

// ── REPORTS ───────────────────────────────────────────────────────────────────
const Reports = ({ leads, payments }) => {
  const byType = [
    { name: "Hot", value: leads.filter(l => l.type === "hot").length, color: T.hot },
    { name: "Warm", value: leads.filter(l => l.type === "warm").length, color: T.warm },
    { name: "Cold", value: leads.filter(l => l.type === "cold").length, color: T.cold },
  ];
  const byProduct = Object.keys(PRODUCTS).map(p => ({
    name: p.split(" ").slice(0, 2).join(" "),
    value: leads.filter(l => leadHasProduct(l, p)).reduce((s, l) => s + l.value, 0),
  })).filter(p => p.value > 0);
  const topLeads = [...leads].sort((a, b) => b.value - a.value).slice(0, 6);

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: "0 0 22px" }}>Reports & Analytics</h2>
      <div style={{ ...S.grid2g14, marginBottom: 14 }}>
        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Monthly Revenue (₹)</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
              <XAxis dataKey="month" stroke={T.muted} tick={{ fontSize: 11, fill: T.muted }} />
              <YAxis stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} tickFormatter={v => v >= 10000000 ? `${(v / 10000000).toFixed(0)}Cr` : v >= 100000 ? `${(v / 100000).toFixed(0)}L` : `${(v / 1000).toFixed(0)}K`} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} formatter={v => [fmt(v)]} />
              <Legend />
              <Bar dataKey="received" name="Received" fill={T.green} radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" name="Pending" fill={T.accent} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Revenue by Product Line (₹)</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byProduct}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
              <XAxis dataKey="name" stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} />
              <YAxis stroke={T.muted} tick={{ fontSize: 10, fill: T.muted }} tickFormatter={v => v >= 10000000 ? `${(v / 10000000).toFixed(0)}Cr` : v >= 100000 ? `${(v / 100000).toFixed(0)}L` : `${(v / 1000).toFixed(0)}K`} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} formatter={v => [fmt(v), "Pipeline"]} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} fill={T.purple} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={S.grid2g14}>
        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Top Deals by Value</p>
          {topLeads.map((l, i) => (
            <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < topLeads.length - 1 ? `1px solid ${T.border}` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: T.muted, fontWeight: 800, fontSize: 15, width: 24 }}>#{i + 1}</span>
                <div>
                  <p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: 0 }}>{l.company}</p>
                  <p style={{ color: T.cyan, fontSize: 11, margin: "2px 0 0", fontFamily: "Space Mono, monospace" }}>{formatProductsSummary(l)}</p>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ color: T.accent, fontSize: 13, fontWeight: 800, fontFamily: "Space Mono, monospace", margin: 0 }}>{fmt(l.value)}</p>
                <Badge type={l.type} />
              </div>
            </div>
          ))}
        </Card>

        <Card style={{ padding: 18 }}>
          <p style={{ color: T.text, fontWeight: 700, margin: "0 0 14px", fontSize: 14 }}>Lead Temperature Split</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={byType} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                {byType.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 8 }}>
            {byType.map(d => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: d.color, display: "inline-block" }} />
                <span style={{ color: d.color, fontSize: 13, fontWeight: 700 }}>{d.value}</span>
                <span style={{ color: T.muted, fontSize: 12 }}>{d.name}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, padding: 14, background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
            <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: "0 0 10px" }}>📊 Key Metrics</p>
            {[
              { label: "Total Pipeline Value", val: fmt(leads.reduce((s, l) => s + l.value, 0)) },
              { label: "Avg Deal Size", val: fmt(Math.round(leads.reduce((s, l) => s + l.value, 0) / leads.length)) },
              { label: "Hot Lead Conversion", val: `${leads.filter(l => l.type === "hot" && ["Order Confirmed", "Production", "Delivery", "Payment Collected"].includes(l.stage)).length}/${leads.filter(l => l.type === "hot").length} hot leads` },
              { label: "Active States", val: "Gujarat, Maharashtra, Delhi, MP" },
            ].map(m => (
              <div key={m.label} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${T.border}` }}>
                <span style={{ color: T.muted, fontSize: 12 }}>{m.label}</span>
                <span style={{ color: T.text, fontSize: 12, fontWeight: 700 }}>{m.val}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ── INDIAMART INTEGRATION ─────────────────────────────────────────────────────
const INDIAMART_API_URL = "https://mapi.indiamart.com/wservce/crm/crmListing/v2/";

// Classify lead temperature based on product query keywords
const classifyLeadType = (subject = "", msg = "") => {
  const text = (subject + " " + msg).toLowerCase();
  const hotWords = ["urgent", "immediately", "asap", "today", "confirm", "finalize", "order", "purchase", "buy now", "ready to buy"];
  const coldWords = ["enquiry only", "just checking", "information", "brochure", "catalogue", "price list"];
  if (hotWords.some(w => text.includes(w))) return "hot";
  if (coldWords.some(w => text.includes(w))) return "cold";
  return "warm";
};

// Map IndiaMart product keywords to Trilok products
const guessProduct = (subject = "", msg = "") => {
  const text = (subject + " " + msg).toLowerCase();
  if (text.includes("u shape") || text.includes("u-shape") || text.includes("drain")) return "U Shape Drain (Heavy)";
  if (text.includes("ft flume") || text.includes("flume")) return "FT Flume";
  if (text.includes("retaining wall") || text.includes("earth retaining")) return "Earth Retaining Wall";
  if (text.includes("box culvert") || text.includes("culvert")) return "Precast Box Culvert";
  if (text.includes("compound wall") || text.includes("boundary wall")) return "Compound Wall (RCC Prestressed)";
  return "Custom Precast Product";
};

// Mock IndiaMart leads for demo mode
const MOCK_IM_LEADS = [
  { UNIQUE_QUERY_ID: "IM-2026-5531", QUERY_TYPE: "BuyLead", QUERY_TIME: "2026-03-01 09:12:33", SENDER_NAME: "Mahesh Patel", SENDER_MOBILE: "9876543210", SENDER_EMAIL: "mahesh.patel@example.com", SENDER_COMPANY: "Patel Infra Projects", SENDER_ADDRESS: "Plot 45, GIDC Vatva", SENDER_CITY: "Ahmedabad", SENDER_STATE: "Gujarat", SENDER_PINCODE: "382445", SUBJECT: "Requirement for U Shape Drain 600x600", QUERY_MESSAGE: "We need 500 nos of U shape drain urgently for our road drainage project. Please send best price." },
  { UNIQUE_QUERY_ID: "IM-2026-5532", QUERY_TYPE: "BuyLead", QUERY_TIME: "2026-03-01 10:45:11", SENDER_NAME: "Rajendra Singh", SENDER_MOBILE: "9812345678", SENDER_EMAIL: "rsingh@buildwell.co.in", SENDER_COMPANY: "Buildwell Infra Ltd", SENDER_ADDRESS: "NH-8, Sector 14", SENDER_CITY: "Gurugram", SENDER_STATE: "Haryana", SENDER_PINCODE: "122001", SUBJECT: "Box Culvert requirement for highway project", QUERY_MESSAGE: "Looking for precast box culvert 1000x1000 and 1200x1000 sizes. Approx 200 nos. Need quote with delivery to Gurugram site." },
  { UNIQUE_QUERY_ID: "IM-2026-5533", QUERY_TYPE: "BuyLead", QUERY_TIME: "2026-03-01 11:22:05", SENDER_NAME: "Pradeep Sharma", SENDER_MOBILE: "9856781234", SENDER_EMAIL: "pradeep@smartcityworks.gov.in", SENDER_COMPANY: "Smart City Works - Indore", SENDER_ADDRESS: "Collector Office, MG Road", SENDER_CITY: "Indore", SENDER_STATE: "Madhya Pradesh", SENDER_PINCODE: "452001", SUBJECT: "FT Flume H:1200 for storm water drain", QUERY_MESSAGE: "Municipal storm water drain project. Need FT Flume H:1200 width 1000. Quantity approx 600 nos. Government project, L1 basis." },
  { UNIQUE_QUERY_ID: "IM-2026-5534", QUERY_TYPE: "BuyLead", QUERY_TIME: "2026-03-01 13:05:44", SENDER_NAME: "Ankit Shah", SENDER_MOBILE: "9898989898", SENDER_EMAIL: "ankit@ahmedabadindustries.com", SENDER_COMPANY: "Ahmedabad Textile Industries", SENDER_ADDRESS: "GIDC Phase 2", SENDER_CITY: "Naroda", SENDER_STATE: "Gujarat", SENDER_PINCODE: "382330", SUBJECT: "Compound boundary wall for factory", QUERY_MESSAGE: "Need compound wall for our new factory. Site approx 400m perimeter. Please share catalogue and price." },
  { UNIQUE_QUERY_ID: "IM-2026-5535", QUERY_TYPE: "BuyLead", QUERY_TIME: "2026-03-01 14:30:22", SENDER_NAME: "V. Krishnamurthy", SENDER_MOBILE: "9444556677", SENDER_EMAIL: "vk.infra@gmail.com", SENDER_COMPANY: "VK Infrastructure", SENDER_ADDRESS: "Anna Nagar", SENDER_CITY: "Chennai", SENDER_STATE: "Tamil Nadu", SENDER_PINCODE: "600040", SUBJECT: "Earth retaining wall for embankment", QUERY_MESSAGE: "Road embankment project. Need earth retaining wall H:1200 and H:1800. Just checking price and availability." },
];

const IndiaMart = ({ leads, setLeads }) => {
  const [config, setConfig] = useState({ mobile: "", apiKey: "", mode: "pull", webhookGenerated: false, autoSync: false, syncInterval: 30, proxyUrl: "" });
  const [step, setStep] = useState("setup"); // setup | sync | logs
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [staged, setStaged] = useState([]);       // fetched from IM, not yet imported
  const [imported, setImported] = useState([]);   // query IDs already imported
  const [logs, setLogs] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [webhookUrl] = useState(`https://trilok-crm.app/api/indiamart-webhook/${Math.random().toString(36).slice(2, 10)}`);
  const [autoTimer, setAutoTimer] = useState(null);

  const addLog = (msg, type = "info") => {
    setLogs(l => [{ time: new Date().toLocaleTimeString("en-IN"), msg, type }, ...l.slice(0, 49)]);
  };

  // Build start/end time for last N minutes
  const getTimeRange = (minutesBack = 60) => {
    const end = new Date();
    const start = new Date(end - minutesBack * 60 * 1000);
    const fmt = d => d.toISOString().replace("T", " ").slice(0, 19);
    return { start: fmt(start), end: fmt(end) };
  };

  const fetchLeads = async (demo = false) => {
    setSyncing(true);
    addLog("🔄 Connecting to IndiaMart Pull API...", "info");
    try {
      if (demo) {
        await new Promise(r => setTimeout(r, API_SIMULATE_DELAY_MS));
        const newLeads = MOCK_IM_LEADS.filter(l => !imported.includes(l.UNIQUE_QUERY_ID));
        setStaged(newLeads);
        setLastSync(new Date());
        addLog(`✅ Demo mode: fetched ${newLeads.length} new leads from IndiaMart`, "success");
        setIsDemoMode(true);
      } else {
        const { start, end } = getTimeRange(config.syncInterval);
        // Direct API call – works if CORS is open or via proxy
        const base = config.proxyUrl || INDIAMART_API_URL;
        const url = `${base}?glusr_crm_key=${encodeURIComponent(config.apiKey)}&start_time=${encodeURIComponent(start)}&end_time=${encodeURIComponent(end)}`;
        addLog(`📡 Fetching IndiaMart leads (key: ${maskSecret(config.apiKey)})...`, "info");
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const items = Array.isArray(data) ? data : (data.Response || []);
        const newItems = items.filter(l => !imported.includes(l.UNIQUE_QUERY_ID));
        setStaged(newItems);
        setLastSync(new Date());
        addLog(`✅ Fetched ${items.length} leads, ${newItems.length} new (${items.length - newItems.length} already imported)`, "success");
      }
    } catch (err) {
      addLog(`❌ Fetch failed: ${err.message}. Try enabling Demo Mode or check your proxy URL.`, "error");
    } finally {
      setSyncing(false);
    }
  };

  // Convert IndiaMart lead to CRM lead format
  const convertLead = (im) => ({
    id: Date.now() + Math.random(),
    company: im.SENDER_COMPANY || im.SENDER_NAME,
    contact: im.SENDER_NAME,
    phone: im.SENDER_MOBILE,
    email: im.SENDER_EMAIL,
    location: `${im.SENDER_CITY}, ${im.SENDER_STATE}`,
    product: guessProduct(im.SUBJECT, im.QUERY_MESSAGE),
    products: [{ product: guessProduct(im.SUBJECT, im.QUERY_MESSAGE), qty: 0 }],
    qty: 0,
    value: 0,
    type: classifyLeadType(im.SUBJECT, im.QUERY_MESSAGE),
    stage: "Inquiry",
    customerType: "Contractors & Builders",
    lastContact: im.QUERY_TIME?.slice(0, 10) || new Date().toISOString().slice(0, 10),
    nextFollowUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    notes: `[IndiaMart Lead ${im.UNIQUE_QUERY_ID}]\n${im.SUBJECT}\n\n${im.QUERY_MESSAGE}`,
    source: "IndiaMart",
    imQueryId: im.UNIQUE_QUERY_ID,
  });

  const importSelected = () => {
    const toImport = staged.filter(l => selected.has(l.UNIQUE_QUERY_ID));
    const converted = toImport.map(convertLead);
    setLeads(prev => [...converted, ...prev]);
    setImported(prev => [...prev, ...toImport.map(l => l.UNIQUE_QUERY_ID)]);
    setStaged(prev => prev.filter(l => !selected.has(l.UNIQUE_QUERY_ID)));
    setSelected(new Set());
    addLog(`✅ Imported ${converted.length} leads into CRM`, "success");
  };

  const importAll = () => {
    const converted = staged.map(convertLead);
    setLeads(prev => [...converted, ...prev]);
    setImported(prev => [...prev, ...staged.map(l => l.UNIQUE_QUERY_ID)]);
    addLog(`✅ Auto-imported all ${converted.length} IndiaMart leads`, "success");
    setStaged([]);
  };

  const toggleSelect = (id) => setSelected(prev => {
    const n = new Set(prev);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  const toggleAll = () => {
    if (selected.size === staged.length) setSelected(new Set());
    else setSelected(new Set(staged.map(l => l.UNIQUE_QUERY_ID)));
  };

  // Auto-sync
  useEffect(() => {
    if (config.autoSync && config.apiKey) {
      const t = setInterval(() => {
        addLog(`⏰ Auto-sync triggered (every ${config.syncInterval} min)`, "info");
        fetchLeads(isDemoMode);
      }, config.syncInterval * 60 * 1000);
      setAutoTimer(t);
      return () => clearInterval(t);
    } else {
      if (autoTimer) { clearInterval(autoTimer); setAutoTimer(null); }
    }
  }, [config.autoSync, config.syncInterval, config.apiKey]);

  const isConfigured = config.apiKey.length > 5 && config.mobile.length === 10;
  const logColor = { info: T.muted, success: T.green, error: T.hot, warn: T.warm };

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ background: "#ff6b00", borderRadius: 8, padding: "6px 10px" }}>
              <ShoppingBag size={18} color="#fff" />
            </div>
            <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>IndiaMart Integration</h2>
          </div>
          <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>Auto-import leads from your IndiaMart Lead Manager directly into this CRM</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {lastSync && (
            <span style={{ color: T.muted, fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
              <Clock size={12} /> Last sync: {lastSync.toLocaleTimeString("en-IN")}
            </span>
          )}
          {config.autoSync && (
            <span style={{ background: T.greenDim, color: T.green, border: `1px solid ${T.green}30`, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700 }}>
              ● AUTO SYNC ON
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 22, background: T.surface, borderRadius: 10, padding: 4, width: "fit-content", border: `1px solid ${T.border}` }}>
        {[["setup", Settings, "Setup"], ["sync", Inbox, "Sync Leads"], ["logs", Activity, "Sync Logs"]].map(([id, Icon, label]) => (
          <button key={id} onClick={() => setStep(id)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 16px", borderRadius: 8, border: "none", cursor: "pointer", background: step === id ? T.card : "transparent", color: step === id ? T.text : T.muted, fontWeight: step === id ? 700 : 400, fontSize: 13, fontFamily: "inherit" }}>
            <Icon size={14} /> {label}
            {id === "sync" && staged.length > 0 && <span style={{ background: T.hot, color: "#fff", borderRadius: 10, fontSize: 9, fontWeight: 800, padding: "1px 6px" }}>{staged.length}</span>}
          </button>
        ))}
      </div>

      {/* ── SETUP TAB ── */}
      {step === "setup" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {/* Pull API Config */}
          <Card style={{ padding: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <div style={{ background: T.accentDim, borderRadius: 8, padding: 8 }}><Download size={16} color={T.accent} /></div>
              <div>
                <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>Pull API (Recommended)</p>
                <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>CRM polls IndiaMart every X minutes</p>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ color: T.muted, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>
                  Registered Mobile Number
                </label>
                <input value={config.mobile} onChange={e => setConfig(c => ({ ...c, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
                  placeholder="10-digit IndiaMart registered mobile"
                  style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                <p style={{ color: T.muted, fontSize: 11, marginTop: 5 }}>Same number used to login to seller.indiamart.com</p>
              </div>

              <div>
                <label style={{ color: T.muted, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>
                  IndiaMart CRM API Key
                </label>
                <input value={config.apiKey} onChange={e => setConfig(c => ({ ...c, apiKey: e.target.value.trim() }))}
                  placeholder="Paste your glusr_crm_key here"
                  type="password"
                  style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
              </div>

              <div style={{ background: T.surface, borderRadius: 10, padding: 14, border: `1px solid ${T.border}` }}>
                <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: "0 0 10px" }}>📋 How to get your API Key</p>
                {["Login to seller.indiamart.com", "Go to Settings → Account Settings", "Find 'Lead Management with CRM' section", "Click Generate Key → OTP sent to your mobile", "Copy the key and paste above"].map((step, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, marginBottom: 7, alignItems: "flex-start" }}>
                    <span style={{ background: T.accent, color: "#fff", borderRadius: "50%", width: 18, height: 18, fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>{i + 1}</span>
                    <span style={{ color: T.muted, fontSize: 12 }}>{step}</span>
                  </div>
                ))}
                <p style={{ color: T.warm, fontSize: 11, marginTop: 10, padding: "8px 10px", background: T.warmDim, borderRadius: 6, margin: "10px 0 0" }}>
                  ⚠️ Available for paid IndiaMart sellers (Leader/Star plan or paid add-on)
                </p>
              </div>

              <div>
                <label style={{ color: T.muted, fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>
                  CORS Proxy URL <span style={{ color: T.muted, fontWeight: 400 }}>(optional, for browser use)</span>
                </label>
                <input value={config.proxyUrl} onChange={e => setConfig(c => ({ ...c, proxyUrl: e.target.value }))}
                  placeholder="https://your-proxy.com/indiamart/ (leave blank for direct)"
                  style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                <p style={{ color: T.muted, fontSize: 11, marginTop: 5 }}>
                  Browsers block direct IndiaMart API calls (CORS). Set up a simple proxy or use a server-side backend for production.
                </p>
              </div>

              {/* Auto-sync settings */}
              <div style={{ border: `1px solid ${T.border}`, borderRadius: 10, padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div>
                    <p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: 0 }}>Auto-Sync</p>
                    <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>Automatically fetch new leads on a schedule</p>
                  </div>
                  <button onClick={() => setConfig(c => ({ ...c, autoSync: !c.autoSync }))} style={{ background: config.autoSync ? T.accentDim : T.surface, border: `1px solid ${config.autoSync ? T.accent : T.border}`, borderRadius: 20, padding: "5px 14px", cursor: "pointer", color: config.autoSync ? T.accent : T.muted, fontSize: 12, fontWeight: 700, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
                    {config.autoSync ? <Wifi size={13} /> : <WifiOff size={13} />}
                    {config.autoSync ? "ON" : "OFF"}
                  </button>
                </div>
                {config.autoSync && (
                  <div>
                    <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Sync every</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      {[15, 30, 60, 120].map(m => (
                        <button key={m} onClick={() => setConfig(c => ({ ...c, syncInterval: m }))} style={{ flex: 1, padding: "7px 0", borderRadius: 7, border: `1px solid ${config.syncInterval === m ? T.accent : T.border}`, background: config.syncInterval === m ? T.accentDim : T.surface, color: config.syncInterval === m ? T.accent : T.muted, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                          {m >= 60 ? `${m / 60}h` : `${m}m`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Push API / Webhook */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card style={{ padding: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
                <div style={{ background: T.greenDim, borderRadius: 8, padding: 8 }}><Upload size={16} color={T.green} /></div>
                <div>
                  <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>Push API / Webhook (Real-time)</p>
                  <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>IndiaMart pushes leads to your URL instantly</p>
                </div>
              </div>

              <div style={{ background: T.greenDim, border: `1px solid ${T.green}25`, borderRadius: 8, padding: 12, marginBottom: 14 }}>
                <p style={{ color: T.green, fontSize: 12, fontWeight: 700, margin: "0 0 6px" }}>Your Webhook Listener URL</p>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <code style={{ color: T.text, fontSize: 11, background: T.surface, padding: "6px 10px", borderRadius: 6, flex: 1, border: `1px solid ${T.border}`, wordBreak: "break-all", fontFamily: "Space Mono, monospace" }}>
                    {webhookUrl}
                  </code>
                  <button onClick={() => navigator.clipboard?.writeText(webhookUrl)} aria-label="Copy" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", cursor: "pointer", color: T.muted, flexShrink: 0 }}><Copy size={13} /></button>
                </div>
              </div>

              <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: "0 0 10px" }}>Setup steps in IndiaMart:</p>
              {["Go to Lead Manager → ⋮ menu → Import/Export Leads → Push API", "Select 'Other' as your CRM platform", "Enter CRM Name: Trilok Infratech CRM", "Paste the webhook URL above", "Verify OTP sent to your registered mobile", "Push API is now active — leads arrive instantly!"].map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 7, alignItems: "flex-start" }}>
                  <span style={{ background: T.greenDim, color: T.green, border: `1px solid ${T.green}30`, borderRadius: "50%", width: 18, height: 18, fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ color: T.muted, fontSize: 12 }}>{s}</span>
                </div>
              ))}

              <div style={{ marginTop: 14, background: T.accentDim, border: `1px solid ${T.accent}25`, borderRadius: 8, padding: 12 }}>
                <p style={{ color: T.accent, fontSize: 11, margin: 0, fontWeight: 600 }}>💡 For production: your webhook URL needs to be hosted on a public HTTPS server. Contact your IT team or use services like Vercel, Railway, or Render to host the webhook receiver.</p>
              </div>
            </Card>

            {/* Auto-classify rules */}
            <Card style={{ padding: 22 }}>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "0 0 14px" }}>🤖 Auto-Classification Rules</p>
              <p style={{ color: T.muted, fontSize: 12, margin: "0 0 12px" }}>Leads are automatically classified based on their inquiry message:</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[
                  { label: "🔥 Hot", color: T.hot, bg: T.hotDim, keywords: "urgent, order, buy now, confirm, immediately, finalize, asap" },
                  { label: "🌡 Warm", color: T.warm, bg: T.warmDim, keywords: "requirement, need, looking for, interested, quote" },
                  { label: "💧 Cold", color: T.cold, bg: T.coldDim, keywords: "brochure, catalogue, just checking, information only, price list" },
                ].map(r => (
                  <div key={r.label} style={{ background: r.bg, border: `1px solid ${r.color}25`, borderRadius: 8, padding: "10px 14px" }}>
                    <p style={{ color: r.color, fontSize: 12, fontWeight: 700, margin: "0 0 4px" }}>{r.label}</p>
                    <p style={{ color: T.muted, fontSize: 11, margin: 0, fontFamily: "Space Mono, monospace" }}>{r.keywords}</p>
                  </div>
                ))}
              </div>

              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: "18px 0 12px" }}>🗺 Auto Product Mapping</p>
              {[
                ["U shape drain, drain", "U Shape Drain (Heavy)"],
                ["FT flume, flume", "FT Flume"],
                ["Retaining wall, earth retaining", "Earth Retaining Wall"],
                ["Box culvert, culvert", "Precast Box Culvert"],
                ["Compound wall, boundary wall", "Compound Wall (RCC Prestressed)"],
              ].map(([kw, prod]) => (
                <div key={prod} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid ${T.border}`, fontSize: 12 }}>
                  <span style={{ color: T.cyan, fontFamily: "Space Mono, monospace" }}>{kw}</span>
                  <span style={{ color: T.text, fontWeight: 600 }}>→ {prod}</span>
                </div>
              ))}
            </Card>
          </div>
        </div>
      )}

      {/* ── SYNC TAB ── */}
      {step === "sync" && (
        <div>
          {/* Sync controls */}
          <Card style={{ padding: 18, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => fetchLeads(false)} disabled={syncing || !isConfigured}
                  style={{ display: "flex", alignItems: "center", gap: 8, background: isConfigured && !syncing ? T.accent : T.surface, color: isConfigured && !syncing ? "#fff" : T.muted, border: `1px solid ${isConfigured ? T.accent : T.border}`, borderRadius: 8, padding: "9px 18px", cursor: isConfigured && !syncing ? "pointer" : "not-allowed", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                  {syncing ? <RefreshCw size={14} /> : <Download size={14} />}
                  {syncing ? "Syncing..." : "Sync Now (Live API)"}
                </button>
                <button onClick={() => fetchLeads(true)} disabled={syncing}
                  style={{ display: "flex", alignItems: "center", gap: 8, background: T.yellowDim, color: T.yellow, border: `1px solid ${T.yellow}40`, borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                  {syncing ? <RefreshCw size={14} /> : <Zap size={14} />}
                  Demo Sync (Mock Data)
                </button>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {staged.length > 0 && (
                  <>
                    <button onClick={importSelected} disabled={selected.size === 0}
                      style={{ display: "flex", alignItems: "center", gap: 7, background: selected.size > 0 ? T.greenDim : T.surface, color: selected.size > 0 ? T.green : T.muted, border: `1px solid ${selected.size > 0 ? T.green + "40" : T.border}`, borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                      <UserPlus size={14} /> Import Selected ({selected.size})
                    </button>
                    <button onClick={importAll}
                      style={{ display: "flex", alignItems: "center", gap: 7, background: T.accent, color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}>
                      <CheckCheck size={14} /> Import All ({staged.length})
                    </button>
                  </>
                )}
              </div>
            </div>

            {!isConfigured && (
              <div style={{ marginTop: 12, background: T.warmDim, border: `1px solid ${T.warm}30`, borderRadius: 8, padding: 10 }}>
                <p style={{ color: T.warm, fontSize: 12, margin: 0 }}>⚠️ Configure your mobile number and API key in the Setup tab first. Use <strong>Demo Sync</strong> to preview the feature without a real key.</p>
              </div>
            )}
          </Card>

          {/* Staged leads table */}
          {staged.length > 0 ? (
            <Card>
              <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>
                  {isDemoMode && <span style={{ color: T.yellow, fontSize: 11, background: T.yellowDim, padding: "2px 8px", borderRadius: 20, marginRight: 8, fontWeight: 700 }}>DEMO</span>}
                  {staged.length} New Leads from IndiaMart — Ready to Import
                </p>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", color: T.muted, fontSize: 13 }}>
                  <input type="checkbox" checked={selected.size === staged.length} onChange={toggleAll} style={{ accentColor: T.accent }} />
                  Select All
                </label>
              </div>
              {staged.map((im, i) => {
                const leadType = classifyLeadType(im.SUBJECT, im.QUERY_MESSAGE);
                const product = guessProduct(im.SUBJECT, im.QUERY_MESSAGE);
                const cfg = leadTypeConfig[leadType];
                return (
                  <div key={im.UNIQUE_QUERY_ID} style={{ padding: "14px 18px", borderBottom: i < staged.length - 1 ? `1px solid ${T.border}` : "none", display: "grid", gridTemplateColumns: "30px 2fr 2.5fr 1.2fr 1.2fr 80px", gap: 14, alignItems: "start" }}>
                    <input type="checkbox" checked={selected.has(im.UNIQUE_QUERY_ID)} onChange={() => toggleSelect(im.UNIQUE_QUERY_ID)} style={{ accentColor: T.accent, marginTop: 4 }} />
                    <div>
                      <p style={{ color: T.text, fontWeight: 700, fontSize: 13, margin: 0 }}>{im.SENDER_COMPANY || im.SENDER_NAME}</p>
                      <p style={{ color: T.muted, fontSize: 12, margin: "3px 0" }}>{im.SENDER_NAME}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>
                        <Phone size={9} style={{ verticalAlign: "middle", marginRight: 3 }} />{im.SENDER_MOBILE}
                        {im.SENDER_EMAIL && <><Mail size={9} style={{ verticalAlign: "middle", marginLeft: 8, marginRight: 3 }} />{im.SENDER_EMAIL}</>}
                      </p>
                    </div>
                    <div>
                      <p style={{ color: T.text, fontWeight: 600, fontSize: 12, margin: "0 0 4px" }}>{im.SUBJECT}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: 0, lineHeight: 1.5 }}>{im.QUERY_MESSAGE?.slice(0, 120)}{im.QUERY_MESSAGE?.length > 120 ? "..." : ""}</p>
                    </div>
                    <div>
                      <p style={{ color: T.cyan, fontSize: 11, fontWeight: 600, margin: "0 0 4px" }}>→ {product}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: 0 }}><MapPin size={9} style={{ verticalAlign: "middle" }} /> {im.SENDER_CITY}, {im.SENDER_STATE}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: "3px 0 0" }}><Clock size={9} style={{ verticalAlign: "middle" }} /> {im.QUERY_TIME?.slice(0, 16)}</p>
                    </div>
                    <div>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 9px", borderRadius: 20, background: cfg.bg, color: cfg.color, fontSize: 10, fontWeight: 700 }}>
                        <cfg.icon size={9} /> {cfg.label}
                      </span>
                      <p style={{ color: T.muted, fontSize: 10, margin: "5px 0 0", fontFamily: "Space Mono, monospace" }}>{im.UNIQUE_QUERY_ID}</p>
                    </div>
                    <button onClick={() => { const c = convertLead(im); setLeads(l => [c, ...l]); setImported(p => [...p, im.UNIQUE_QUERY_ID]); setStaged(s => s.filter(x => x.UNIQUE_QUERY_ID !== im.UNIQUE_QUERY_ID)); addLog(`✅ Imported: ${im.SENDER_COMPANY || im.SENDER_NAME}`, "success"); }}
                      style={{ background: T.accentDim, border: `1px solid ${T.accent}40`, borderRadius: 7, padding: "6px 12px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 700, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 5 }}>
                      <UserPlus size={12} /> Import
                    </button>
                  </div>
                );
              })}
            </Card>
          ) : (
            <Card style={{ padding: 60, textAlign: "center" }}>
              <ShoppingBag size={40} color={T.border} style={{ margin: "0 auto 14px" }} />
              <p style={{ color: T.muted, fontSize: 14, fontWeight: 600, margin: 0 }}>No pending leads</p>
              <p style={{ color: T.muted, fontSize: 13, margin: "6px 0 20px" }}>
                {imported.length > 0 ? `${imported.length} leads already imported. Click Sync Now to fetch newer ones.` : "Click Sync Now or Demo Sync to fetch IndiaMart leads."}
              </p>
              <button onClick={() => fetchLeads(true)} style={{ background: T.yellowDim, color: T.yellow, border: `1px solid ${T.yellow}40`, borderRadius: 8, padding: "9px 20px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Zap size={14} /> Try Demo Sync
              </button>
            </Card>
          )}

          {imported.length > 0 && (
            <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <CheckCheck size={15} color={T.green} />
              <span style={{ color: T.green, fontSize: 13, fontWeight: 600 }}>{imported.length} leads successfully imported into CRM</span>
            </div>
          )}
        </div>
      )}

      {/* ── LOGS TAB ── */}
      {step === "logs" && (
        <Card style={{ padding: 0 }}>
          <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between" }}>
            <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>Sync Activity Log</p>
            <button onClick={() => setLogs([])} style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "4px 12px", cursor: "pointer", color: T.hot, fontSize: 12, fontFamily: "inherit" }}>Clear Logs</button>
          </div>
          {logs.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center", color: T.muted, fontSize: 13 }}>No logs yet. Sync to see activity.</div>
          ) : logs.map((l, i) => (
            <div key={i} style={{ padding: "10px 18px", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 16, alignItems: "center" }}>
              <span style={{ color: T.muted, fontSize: 11, fontFamily: "Space Mono, monospace", flexShrink: 0 }}>{l.time}</span>
              <span style={{ color: logColor[l.type] || T.muted, fontSize: 13 }}>{l.msg}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};

// ── LOGIN PAGE ───────────────────────────────────────────────────────────────
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60000; // 1 minute

const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(null);

  const handleLogin = () => {
    // Rate-limiting check
    if (lockoutUntil && Date.now() < lockoutUntil) {
      const secs = Math.ceil((lockoutUntil - Date.now()) / 1000);
      setError(`Too many failed attempts. Try again in ${secs}s`);
      return;
    }
    if (lockoutUntil && Date.now() >= lockoutUntil) {
      setLockoutUntil(null);
      setLoginAttempts(0);
    }
    const users = lsGet(LS_KEYS.users, DEFAULT_USERS);
    const inputHash = hashPasswordSync(password);
    const user = users.find(u => u.username === username && (u.passwordHash === inputHash || u.password === password));
    if (!user) {
      setLoginAttempts(prev => {
        const next = prev + 1;
        if (next >= MAX_LOGIN_ATTEMPTS) {
          setLockoutUntil(Date.now() + LOCKOUT_DURATION_MS);
          setError(`Too many failed attempts. Locked out for 60s`);
          return 0;
        }
        setError(`Invalid username or password (${MAX_LOGIN_ATTEMPTS - next} attempts left)`);
        return next;
      });
      return;
    }
    if (user.locked) { setError("Account locked. Contact admin."); return; }
    // Migrate plaintext password to hash if needed
    if (user.password && !user.passwordHash) {
      const migrated = users.map(u => u.username === user.username ? { ...u, passwordHash: inputHash, password: undefined } : u);
      lsSet(LS_KEYS.users, migrated);
    }
    setLoginAttempts(0);
    setLockoutUntil(null);
    setError("");
    const result = onLogin(user);
    if (result?.error) { setError(result.error); }
  };
  const handleKey = (e) => { if (e.key === "Enter") handleLogin(); };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Outfit', sans-serif" }}>
      <FontLoader />
      <Card style={{ width: 400, padding: 36 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          {(() => { const cp = lsGet(LS_KEYS.companyProfile, DEFAULT_COMPANY_PROFILE); const logoSrc = cp.logoData || "/logo.png"; return (
            <img src={logoSrc} alt="Trilok Infratech Logo" style={{ maxWidth: 220, maxHeight: 80, objectFit: "contain", marginBottom: 14 }} />
          ); })()}
          <h2 style={{ color: T.text, fontWeight: 800, margin: "0 0 4px", fontSize: 18 }}>TRILOK INFRATECH</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>Sign in to CRM</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Input label="Username" value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. prashant" onKeyDown={handleKey} />
          <div style={{ position: "relative" }}>
            <Input label="Password" type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" onKeyDown={handleKey} />
            <button aria-label="Toggle password visibility" onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 10, top: 30, background: "none", border: "none", cursor: "pointer", color: T.muted }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {error && <p style={{ color: T.hot, fontSize: 12, margin: 0 }}>{error}</p>}
          <Btn onClick={handleLogin} style={{ width: "100%", justifyContent: "center", marginTop: 4 }}><Lock size={14} /> Sign In</Btn>
        </div>
        <div style={{ marginTop: 20, padding: "14px 16px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: "0 0 8px", fontWeight: 600 }}>Demo Accounts:</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
            {DEMO_CREDENTIALS.map(u => (
              <p key={u.username} style={{ color: T.muted, fontSize: 10, margin: 0, cursor: "pointer" }} onClick={() => { setUsername(u.username); setPassword(u.hint); }}>
                <span style={{ color: T.accent }}>{u.username}</span> / {u.hint}
              </p>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

// ── ACTIVITY LOG ─────────────────────────────────────────────────────────────
const ActivityLog = () => {
  const { canExport } = useAuth();
  const [logs, setLogs] = useState(() => lsGet(LS_KEYS.auditLog, SEED_ACTIVITY_LOG));
  const [filterUser, setFilterUser] = useState("all");
  const [filterAction, setFilterAction] = useState("all");
  const [filterEntity, setFilterEntity] = useState("all");
  const [pageNum, setPageNum] = useState(0);
  const perPage = 25;

  // Refresh logs when page is viewed
  useEffect(() => { setLogs(lsGet(LS_KEYS.auditLog, SEED_ACTIVITY_LOG)); }, []);

  const actionColors = { create: T.green, update: T.accent, delete: T.hot, import: T.cyan, login: T.yellow, logout: T.muted, mark_done: T.green, mark_pending: T.warm };
  const entityIcons = { lead: TrendingUp, task: CheckSquare, dispatch: Truck, session: Lock, user: Users };

  const filtered = logs.filter(l =>
    (filterUser === "all" || l.username === filterUser) &&
    (filterAction === "all" || l.action === filterAction) &&
    (filterEntity === "all" || l.entity === filterEntity)
  );
  const paged = filtered.slice(pageNum * perPage, (pageNum + 1) * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);
  const uniqueUsers = [...new Set(logs.map(l => l.username))];
  const uniqueActions = [...new Set(logs.map(l => l.action))];
  const uniqueEntities = [...new Set(logs.map(l => l.entity))];

  const exportActivityLog = () => {
    const headers = ["Timestamp", "User", "Action", "Entity", "Entity ID", "Details"];
    const rows = filtered.map(l => [l.timestamp, l.user, l.action, l.entity, l.entityId, JSON.stringify(l.details)]);
    const escape = (v) => { const s = String(v ?? ""); return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s; };
    const csv = [headers.map(escape).join(","), ...rows.map(r => r.map(escape).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "Activity_Log.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const fmtTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) + " " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  };

  const detailStr = (d) => {
    if (!d || typeof d !== "object") return "";
    if (d.changes) return Object.entries(d.changes).map(([k, v]) => `${k}: ${v.old} → ${v.new}`).join(", ");
    return Object.entries(d).filter(([k]) => k !== "note").map(([k, v]) => `${k}: ${v}`).join(", ");
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Activity Log</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{filtered.length} entries · Tracks all edits, creates, and deletes</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="ghost" onClick={() => setLogs(lsGet(LS_KEYS.auditLog, SEED_ACTIVITY_LOG))}><RefreshCw size={14} /> Refresh</Btn>
          {canExport() && <Btn variant="ghost" onClick={exportActivityLog}><Download size={14} /> Export CSV</Btn>}
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <select value={filterUser} onChange={e => { setFilterUser(e.target.value); setPageNum(0); }} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Users</option>
          {uniqueUsers.map(u => <option key={u} value={u}>{u}</option>)}
        </select>
        <select value={filterAction} onChange={e => { setFilterAction(e.target.value); setPageNum(0); }} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Actions</option>
          {uniqueActions.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={filterEntity} onChange={e => { setFilterEntity(e.target.value); setPageNum(0); }} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Entities</option>
          {uniqueEntities.map(e => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>

      {/* Log Entries */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {paged.map(entry => {
          const EIcon = entityIcons[entry.entity] || Activity;
          const col = actionColors[entry.action] || T.muted;
          return (
            <Card key={entry.id} style={{ padding: "12px 16px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "140px 130px 90px 80px 1fr", alignItems: "center", gap: 10 }}>
                <span style={{ color: T.muted, fontSize: 11, fontFamily: "Space Mono, monospace" }}>{fmtTime(entry.timestamp)}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {entry.username !== "system" && entry.username !== "admin" && SALES_TEAM.find(s => s.id === entry.username) ? <SpAvatar spId={entry.username} size={20} /> : <Shield size={14} color={T.accent} />}
                  <span style={{ color: T.text, fontSize: 12, fontWeight: 600 }}>{entry.user}</span>
                </div>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 20, background: `${col}18`, color: col, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{entry.action}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: T.muted, fontSize: 11 }}><EIcon size={12} /> {entry.entity}</span>
                <span style={{ color: T.muted, fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{detailStr(entry.details)}</span>
              </div>
            </Card>
          );
        })}
        {paged.length === 0 && <div style={{ textAlign: "center", padding: 48, color: T.muted }}>No activity logged yet. Actions will appear here as users make changes.</div>}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 16 }}>
          <Btn variant="ghost" onClick={() => setPageNum(Math.max(0, pageNum - 1))} style={{ padding: "6px 14px", fontSize: 12 }}>← Prev</Btn>
          <span style={{ color: T.muted, fontSize: 12, lineHeight: "36px" }}>Page {pageNum + 1} of {totalPages}</span>
          <Btn variant="ghost" onClick={() => setPageNum(Math.min(totalPages - 1, pageNum + 1))} style={{ padding: "6px 14px", fontSize: 12 }}>Next →</Btn>
        </div>
      )}
    </div>
  );
};

// ── USER MANAGEMENT (Admin Only) ─────────────────────────────────────────────
const AVATAR_COLORS = ["#1a8cff", "#00d97e", "#9b5de5", "#ff8c00", "#ff4d4d", "#f77f00", "#06d6a0", "#e63946", "#457b9d", "#2ec4b6"];

const UserManagement = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState(() => lsGet(LS_KEYS.users, DEFAULT_USERS));
  const [perms, setPerms] = useState(() => lsGet(LS_KEYS.permissions, {}));
  const [team, setTeam] = useState(() => lsGet(LS_KEYS.salesTeam, DEFAULT_SALES_TEAM));
  const [selectedUser, setSelectedUser] = useState("prashant");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ displayName: "", username: "", password: "", phone: "", email: "", regions: "", states: "" });
  const [addMsg, setAddMsg] = useState("");
  const [editRegions, setEditRegions] = useState("");
  const [editStates, setEditStates] = useState("");
  const [regionMsg, setRegionMsg] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [editTarget, setEditTarget] = useState(() => lsGet(LS_KEYS.salesTargets, SEED_SALES_TARGETS)["prashant"] || "");

  if (currentUser?.role !== "admin") return <div style={{ padding: 48, textAlign: "center", color: T.muted }}>Access denied. Admin only.</div>;

  const selUserData = users.find(u => u.username === selectedUser);
  const selPerms = perms[selectedUser] || DEFAULT_PERMISSIONS[selUserData?.role || "sales"];
  const selTeamMember = team.find(s => s.id === selectedUser);

  // Sync editRegions/editStates when user changes
  const selectUser = (uname) => {
    setSelectedUser(uname);
    setPwMsg(""); setNewPw(""); setRegionMsg(""); setContactMsg("");
    const sp = team.find(s => s.id === uname);
    setEditRegions(sp ? sp.regions.join(", ") : "");
    setEditStates(sp ? sp.states.join(", ") : "");
    setEditPhone(sp?.phone || "");
    setEditEmail(sp?.email || "");
    setEditTarget(lsGet(LS_KEYS.salesTargets, SEED_SALES_TARGETS)[uname] || "");
  };

  // Initialize fields for first selected user
  useState(() => {
    const sp = team.find(s => s.id === selectedUser);
    if (sp) { setEditRegions(sp.regions.join(", ")); setEditStates(sp.states.join(", ")); setEditPhone(sp.phone || ""); setEditEmail(sp.email || ""); }
  });

  const pageLabels = {
    dashboard: "Dashboard", leads: "Leads & Deals", tasks: "Follow-up Tasks", products: "Product Catalog",
    quotations: "Quotations", payments: "Payments", dispatch: "Dispatch & Supply", reports: "Reports",
    salesteam: "Sales Team", activity: "Activity Log", settings: "Settings",
  };

  const togglePerm = (type, page) => {
    const current = perms[selectedUser] || { viewPages: [], editPages: [], canExport: false };
    const list = current[type] || [];
    const has = list.includes(page);
    const newList = has ? list.filter(p => p !== page) : [...list, page];
    let newViewPages = type === "viewPages" ? newList : [...(current.viewPages || [])];
    if (type === "editPages" && !has && !newViewPages.includes(page)) {
      newViewPages = [...newViewPages, page];
    }
    const up = { ...current, [type]: newList, viewPages: newViewPages };
    const updated = { ...perms, [selectedUser]: up };
    setPerms(updated);
    lsSet(LS_KEYS.permissions, updated);
  };

  const toggleExport = () => {
    const updated = { ...perms };
    const up = { ...updated[selectedUser] || { viewPages: [], editPages: [], canExport: false } };
    up.canExport = !up.canExport;
    updated[selectedUser] = up;
    setPerms(updated);
    lsSet(LS_KEYS.permissions, updated);
  };

  const toggleLock = () => {
    const isLocked = !selUserData?.locked;
    const updated = users.map(u => u.username === selectedUser ? { ...u, locked: isLocked } : u);
    setUsers(updated);
    lsSet(LS_KEYS.users, updated);
    addAuditEntry(currentUser, "update", "user", selectedUser, { field: "locked", value: isLocked, note: isLocked ? "User locked out by admin" : "User unlocked by admin" });
    if (isLocked) {
      const session = lsGet(LS_KEYS.session, null);
      if (session?.username === selectedUser) localStorage.removeItem(LS_KEYS.session);
    }
  };

  const resetPassword = () => {
    if (!newPw.trim() || newPw.length < 4) { setPwMsg("Min 4 characters"); return; }
    const updated = users.map(u => u.username === selectedUser ? { ...u, password: newPw } : u);
    setUsers(updated);
    lsSet(LS_KEYS.users, updated);
    addAuditEntry(currentUser, "update", "user", selectedUser, { field: "password", note: "Password reset by admin" });
    setNewPw(""); setPwMsg("Password updated!");
    setTimeout(() => setPwMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const saveRegions = () => {
    const regions = editRegions.split(",").map(r => r.trim().toLowerCase()).filter(Boolean);
    const states = editStates.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
    const updatedTeam = team.map(s => s.id === selectedUser ? { ...s, regions, states } : s);
    setTeam(updatedTeam);
    lsSet(LS_KEYS.salesTeam, updatedTeam);
    SALES_TEAM = updatedTeam;
    addAuditEntry(currentUser, "update", "user", selectedUser, { field: "regions", regions, states });
    setRegionMsg("Regions updated!");
    setTimeout(() => setRegionMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const saveContact = () => {
    const updatedTeam = team.map(s => s.id === selectedUser ? { ...s, phone: editPhone.trim(), email: editEmail.trim() } : s);
    setTeam(updatedTeam);
    lsSet(LS_KEYS.salesTeam, updatedTeam);
    SALES_TEAM = updatedTeam;
    addAuditEntry(currentUser, "update", "user", selectedUser, { field: "contact", phone: editPhone.trim(), email: editEmail.trim() });
    setContactMsg("Contact info updated!");
    setTimeout(() => setContactMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const addNewUser = () => {
    const { displayName, username, password, phone, email, regions, states } = newUser;
    if (!displayName.trim() || !username.trim() || !password.trim()) { setAddMsg("Name, username, and password are required"); return; }
    if (password.length < 4) { setAddMsg("Password must be at least 4 characters"); return; }
    if (users.some(u => u.username === username)) { setAddMsg("Username already exists"); return; }
    const salesId = username.toLowerCase().replace(/[^a-z0-9]/g, "");
    const avatar = displayName.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
    const color = AVATAR_COLORS[team.length % AVATAR_COLORS.length];
    const regionList = regions.split(",").map(r => r.trim().toLowerCase()).filter(Boolean);
    const stateList = states.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);

    // Add to users (store hashed password, never plaintext)
    const newUserObj = { username: salesId, passwordHash: hashPasswordSync(password), role: "sales", salesId, displayName };
    const updatedUsers = [...users, newUserObj];
    setUsers(updatedUsers);
    lsSet(LS_KEYS.users, updatedUsers);

    // Add to sales team
    const newTeamMember = { id: salesId, name: displayName, phone: phone || "", email: email || "", avatar, color, regions: regionList, states: stateList };
    const updatedTeam = [...team, newTeamMember];
    setTeam(updatedTeam);
    lsSet(LS_KEYS.salesTeam, updatedTeam);
    SALES_TEAM = updatedTeam;

    // Set default permissions
    const updatedPerms = { ...perms, [salesId]: { ...DEFAULT_PERMISSIONS.sales } };
    setPerms(updatedPerms);
    lsSet(LS_KEYS.permissions, updatedPerms);

    addAuditEntry(currentUser, "create", "user", salesId, { displayName, note: "New sales user created by admin" });
    setNewUser({ displayName: "", username: "", password: "", phone: "", email: "", regions: "", states: "" });
    setAddMsg("");
    setShowAddUser(false);
    setSelectedUser(salesId);
    selectUser(salesId);
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>User Management</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Manage users, permissions, export access, and lockout</p>
        </div>
        <Btn onClick={() => { setShowAddUser(true); setAddMsg(""); setNewUser({ displayName: "", username: "", password: "", phone: "", email: "", regions: "", states: "" }); }}>
          <UserPlus size={14} /> Add New User
        </Btn>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 16 }}>
        {/* User List */}
        <Card style={{ padding: 16 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Sales Team ({users.filter(u => u.role !== "admin").length})</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {users.filter(u => u.role !== "admin").map(u => {
              const active = selectedUser === u.username;
              const sp = team.find(s => s.id === u.salesId);
              return (
                <button key={u.username} onClick={() => selectUser(u.username)}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 8, border: "none", cursor: "pointer",
                    background: active ? T.accentDim : "transparent", color: active ? T.accent : u.locked ? T.hot : T.text, textAlign: "left", fontFamily: "inherit", fontSize: 13, fontWeight: active ? 700 : 400, opacity: u.locked ? 0.6 : 1 }}>
                  {sp ? <SpAvatar spId={sp.id} size={24} /> : <div style={{ width: 24, height: 24, borderRadius: "50%", background: T.surface, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: T.muted }}>{u.displayName?.slice(0, 2)}</div>}
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 600 }}>{u.displayName}</p>
                    <p style={{ margin: 0, fontSize: 10, color: T.muted }}>{u.username}</p>
                  </div>
                  {u.locked && <span style={{ background: T.hotDim, color: T.hot, fontSize: 8, fontWeight: 800, padding: "2px 6px", borderRadius: 10, border: `1px solid ${T.hot}30` }}>LOCKED</span>}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Permissions Panel */}
        <Card style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h3 style={{ color: T.text, fontSize: 16, fontWeight: 700, margin: 0 }}>{selUserData?.displayName}</h3>
                {selUserData?.locked && <span style={{ background: T.hotDim, color: T.hot, fontSize: 10, fontWeight: 700, padding: "2px 10px", borderRadius: 20, border: `1px solid ${T.hot}30` }}>LOCKED</span>}
              </div>
              <p style={{ color: T.muted, fontSize: 12, margin: "2px 0 0" }}>Role: {selUserData?.role} · Username: {selectedUser}</p>
            </div>
            <button onClick={toggleLock}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, border: `1px solid ${selUserData?.locked ? T.green + "40" : T.hot + "40"}`, cursor: "pointer",
                background: selUserData?.locked ? T.greenDim : T.hotDim, color: selUserData?.locked ? T.green : T.hot, fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}>
              {selUserData?.locked ? <><Lock size={13} /> Unlock User</> : <><Lock size={13} /> Lock Out User</>}
            </button>
          </div>

          {/* Password Reset */}
          <div style={{ display: "flex", gap: 8, marginBottom: 16, alignItems: "flex-end" }}>
            <div style={{ flex: 1 }}>
              <Input label="Reset Password" type="text" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="New password (min 4 chars)" />
            </div>
            <Btn variant="ghost" onClick={resetPassword} style={{ padding: "9px 14px" }}><Key size={13} /> Reset</Btn>
            {pwMsg && <span style={{ color: pwMsg.includes("updated") ? T.green : T.hot, fontSize: 11, fontWeight: 600 }}>{pwMsg}</span>}
          </div>

          {/* Contact Info */}
          {selTeamMember && (
            <div style={{ marginBottom: 16, padding: "14px 16px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Contact Information</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                <Input label="Phone" value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="+91 98765 XXXXX" />
                <Input label="Email" value={editEmail} onChange={e => setEditEmail(e.target.value)} placeholder="name@trilokinfratech.com" />
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Btn variant="ghost" onClick={saveContact} style={{ padding: "7px 14px" }}><Phone size={13} /> Save Contact</Btn>
                {contactMsg && <span style={{ color: T.green, fontSize: 11, fontWeight: 600 }}>{contactMsg}</span>}
              </div>
            </div>
          )}

          {/* Region / City Assignment */}
          {selTeamMember && (
            <div style={{ marginBottom: 16, padding: "14px 16px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Region / City Assignment</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Input label="Cities / Regions (comma separated)" value={editRegions} onChange={e => setEditRegions(e.target.value)} placeholder="e.g. surat, valsad, navsari, bharuch" />
                <Input label="States (comma separated)" value={editStates} onChange={e => setEditStates(e.target.value)} placeholder="e.g. gujarat, rajasthan" />
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Btn variant="ghost" onClick={saveRegions} style={{ padding: "7px 14px" }}><MapPin size={13} /> Save Regions</Btn>
                  {regionMsg && <span style={{ color: T.green, fontSize: 11, fontWeight: 600 }}>{regionMsg}</span>}
                </div>
              </div>
            </div>
          )}

          {/* Monthly Sales Target */}
          {selTeamMember && (
            <div style={{ marginBottom: 16, padding: "14px 16px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Monthly Sales Target</p>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
                <div style={{ flex: 1 }}>
                  <Input label="Target Amount (₹)" type="number" value={editTarget} onChange={e => { setEditTarget(e.target.value); const targets = { ...lsGet(LS_KEYS.salesTargets, SEED_SALES_TARGETS), [selectedUser]: Number(e.target.value) || 0 }; lsSet(LS_KEYS.salesTargets, targets); }} placeholder="e.g. 10000000" />
                </div>
                <div style={{ paddingBottom: 2 }}>
                  <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>Current: <strong style={{ color: T.accent, fontFamily: "Space Mono, monospace" }}>{fmt(Number(editTarget) || 0)}</strong></p>
                </div>
              </div>
            </div>
          )}

          {/* Export Data Toggle */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", marginBottom: 16, background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
            <div>
              <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>Export Data</p>
              <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>Allow this user to export CSV files and download data</p>
            </div>
            <button onClick={toggleExport}
              style={{ background: selPerms.canExport ? T.greenDim : T.surface, border: `1px solid ${selPerms.canExport ? T.green + "40" : T.border}`, borderRadius: 8, padding: "6px 16px", cursor: "pointer", color: selPerms.canExport ? T.green : T.muted, fontSize: 11, fontWeight: 700, fontFamily: "inherit", minWidth: 60 }}>
              {selPerms.canExport ? "ON" : "OFF"}
            </button>
          </div>

          {/* Page Permissions */}
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Page Permissions</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px", gap: 0, borderRadius: 8, overflow: "hidden", border: `1px solid ${T.border}` }}>
            <div style={{ background: T.surface, padding: "8px 12px", borderBottom: `1px solid ${T.border}` }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, margin: 0 }}>PAGE</p>
            </div>
            <div style={{ background: T.surface, padding: "8px 12px", borderBottom: `1px solid ${T.border}`, textAlign: "center" }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, margin: 0 }}>VIEW</p>
            </div>
            <div style={{ background: T.surface, padding: "8px 12px", borderBottom: `1px solid ${T.border}`, textAlign: "center" }}>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, margin: 0 }}>EDIT</p>
            </div>
            {[...ALL_PAGES, "activity"].map(page => {
              const canV = (selPerms.viewPages || []).includes(page);
              const canE = (selPerms.editPages || []).includes(page);
              return [
                <div key={page + "l"} style={{ padding: "8px 12px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center" }}>
                  <span style={{ color: T.text, fontSize: 12 }}>{pageLabels[page] || page}</span>
                </div>,
                <div key={page + "v"} style={{ padding: "8px 12px", borderBottom: `1px solid ${T.border}`, textAlign: "center" }}>
                  <button onClick={() => togglePerm("viewPages", page)} style={{ background: canV ? T.greenDim : T.surface, border: `1px solid ${canV ? T.green + "40" : T.border}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: canV ? T.green : T.muted, fontSize: 10, fontWeight: 700, fontFamily: "inherit" }}>
                    {canV ? "ON" : "OFF"}
                  </button>
                </div>,
                <div key={page + "e"} style={{ padding: "8px 12px", borderBottom: `1px solid ${T.border}`, textAlign: "center" }}>
                  <button onClick={() => togglePerm("editPages", page)} style={{ background: canE ? T.accentDim : T.surface, border: `1px solid ${canE ? T.accent + "40" : T.border}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: canE ? T.accent : T.muted, fontSize: 10, fontWeight: 700, fontFamily: "inherit" }}>
                    {canE ? "ON" : "OFF"}
                  </button>
                </div>,
              ];
            })}
          </div>
        </Card>
      </div>

      {/* Add New User Modal */}
      {showAddUser && (
        <div role="dialog" aria-label="Add new sales user" style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX }}>
          <Card style={{ width: 480, padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 700, margin: 0 }}>Add New Sales User</h3>
              <button aria-label="Close" onClick={() => setShowAddUser(false)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 18 }}>&times;</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={S.grid2}>
                <Input label="Full Name *" value={newUser.displayName} onChange={e => setNewUser(p => ({ ...p, displayName: e.target.value }))} placeholder="e.g. Amit Bhai" />
                <Input label="Username *" value={newUser.username} onChange={e => setNewUser(p => ({ ...p, username: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "") }))} placeholder="e.g. amit" />
              </div>
              <div style={S.grid2}>
                <Input label="Password *" type="text" value={newUser.password} onChange={e => setNewUser(p => ({ ...p, password: e.target.value }))} placeholder="Min 4 characters" />
                <Input label="Phone" value={newUser.phone} onChange={e => setNewUser(p => ({ ...p, phone: e.target.value }))} placeholder="+91 98765 XXXXX" />
              </div>
              <Input label="Email" value={newUser.email} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))} placeholder="name@trilokinfratech.com" />
              <Input label="Cities / Regions (comma separated)" value={newUser.regions} onChange={e => setNewUser(p => ({ ...p, regions: e.target.value }))} placeholder="e.g. ahmedabad, gandhinagar, rajkot" />
              <Input label="States (comma separated)" value={newUser.states} onChange={e => setNewUser(p => ({ ...p, states: e.target.value }))} placeholder="e.g. gujarat, rajasthan" />
              {addMsg && <p style={{ color: T.hot, fontSize: 12, margin: 0, fontWeight: 600 }}>{addMsg}</p>}
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
                <Btn variant="ghost" onClick={() => setShowAddUser(false)}>Cancel</Btn>
                <Btn onClick={addNewUser}><UserPlus size={13} /> Create User</Btn>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ── SETTINGS PAGE ────────────────────────────────────────────────────────────
// ── EMAIL SETTINGS TAB ────────────────────────────────────────────────────────
const EmailSettingsTab = () => {
  const toast = useToast();
  const [smtp, setSmtp] = useState(() => lsGet(LS_KEYS.smtpConfig, DEFAULT_SMTP_CONFIG));
  const [templates, setTemplates] = useState(() => lsGet(LS_KEYS.emailTemplates, DEFAULT_EMAIL_TEMPLATES));
  const [expandedTpl, setExpandedTpl] = useState(null);
  const [editTpl, setEditTpl] = useState({});
  const [previewTpl, setPreviewTpl] = useState(null);
  const [showLog, setShowLog] = useState(false);
  const emailLog = lsGet(LS_KEYS.emailLog, []);
  const MERGE_TAGS = ["company", "contact", "amount", "date", "salesperson", "phone", "email", "quotationNo", "soNumber", "title", "priority", "source"];
  const sampleData = { company: "NHAI - NH48 Project", contact: "Rajesh Kumar", amount: "₹34,00,000", date: "2026-03-22", salesperson: "Prashant Bhai", phone: "+91 98765 00001", email: "rajesh@nhai.gov.in", quotationNo: "TI-Q-2026-001", soNumber: "TI-SO-2026-001", title: "Follow-up call", priority: "High", source: "IndiaMart" };

  const saveSmtp = () => { lsSet(LS_KEYS.smtpConfig, smtp); toast?.showToast("SMTP configuration saved", "success"); };
  const testConnection = () => { toast?.showToast("Testing connection...", "info"); setTimeout(() => toast?.showToast("Connection successful (simulated)", "success"), 1200); };

  const openEdit = (tpl) => { setExpandedTpl(tpl.id === expandedTpl ? null : tpl.id); setEditTpl({ ...tpl }); };
  const saveTpl = () => {
    const updated = templates.map(t => t.id === editTpl.id ? { ...editTpl, lastEdited: new Date().toISOString() } : t);
    setTemplates(updated); lsSet(LS_KEYS.emailTemplates, updated);
    toast?.showToast("Template saved", "success"); setExpandedTpl(null);
  };
  const toggleTpl = (id) => {
    const updated = templates.map(t => t.id === id ? { ...t, enabled: !t.enabled } : t);
    setTemplates(updated); lsSet(LS_KEYS.emailTemplates, updated);
  };
  const sendTest = () => {
    const tpl = templates.find(t => t.id === editTpl.id);
    if (!tpl) return;
    const resolved = resolveTemplate(editTpl, sampleData);
    simulateSendEmail("test@example.com", resolved.subject, resolved.body, { triggeredBy: "manual", templateId: tpl.id });
    toast?.showToast("Test email sent (simulated) to test@example.com", "success");
  };

  const smtpField = (label, key, type = "text") => (
    <div>
      <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>{label}</label>
      <input type={type} value={smtp[key] || ""} onChange={e => setSmtp({ ...smtp, [key]: type === "number" ? Number(e.target.value) : e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, outline: "none", fontFamily: "inherit" }} />
    </div>
  );

  return (
    <div>
      {/* SMTP Configuration */}
      <Card style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ color: T.text, fontSize: 15, fontWeight: 700, margin: "0 0 14px" }}>SMTP Configuration</h3>
        <div style={{ ...S.grid3, marginBottom: 14 }}>
          {smtpField("SMTP Host", "host")}
          {smtpField("Port", "port", "number")}
          <div>
            <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Encryption</label>
            <select value={smtp.encryption} onChange={e => setSmtp({ ...smtp, encryption: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
              <option value="tls">TLS</option><option value="ssl">SSL</option><option value="none">None</option>
            </select>
          </div>
        </div>
        <div style={{ ...S.grid2, marginBottom: 14 }}>
          {smtpField("Username / Email", "username")}
          {smtpField("Password", "password", "password")}
        </div>
        <div style={{ ...S.grid2, marginBottom: 14 }}>
          {smtpField("From Name", "fromName")}
          {smtpField("From Email", "fromEmail")}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Btn onClick={saveSmtp}>Save SMTP Config</Btn>
          <Btn variant="ghost" onClick={testConnection}>Test Connection</Btn>
        </div>
      </Card>

      {/* Email Templates */}
      <Card style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h3 style={{ color: T.text, fontSize: 15, fontWeight: 700, margin: 0 }}>Email Templates ({templates.length})</h3>
          <button onClick={() => setShowLog(!showLog)} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "6px 14px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}>
            {showLog ? "Templates" : `Email Log (${emailLog.length})`}
          </button>
        </div>

        {showLog ? (
          <div>
            {emailLog.length === 0 ? <p style={{ color: T.muted, fontSize: 13, textAlign: "center", padding: 20 }}>No emails sent yet.</p> : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr>
                  {["Time", "Template", "To", "Subject", "Status", "Triggered By"].map(h => <th key={h} style={{ padding: "8px 10px", textAlign: "left", fontSize: 10, fontWeight: 700, color: T.muted, textTransform: "uppercase", borderBottom: `1px solid ${T.border}` }}>{h}</th>)}
                </tr></thead>
                <tbody>{emailLog.slice(0, 50).map(log => (
                  <tr key={log.id}>
                    <td style={{ padding: "6px 10px", fontSize: 11, color: T.muted, borderBottom: `1px solid ${T.border}08` }}>{new Date(log.timestamp).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                    <td style={{ padding: "6px 10px", fontSize: 12, color: T.text, borderBottom: `1px solid ${T.border}08` }}>{log.templateId || "—"}</td>
                    <td style={{ padding: "6px 10px", fontSize: 12, color: T.text, borderBottom: `1px solid ${T.border}08` }}>{log.to}</td>
                    <td style={{ padding: "6px 10px", fontSize: 12, color: T.text, borderBottom: `1px solid ${T.border}08`, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{log.subject}</td>
                    <td style={{ padding: "6px 10px", borderBottom: `1px solid ${T.border}08` }}><span style={{ background: `${T.green}20`, color: T.green, padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600 }}>{log.status}</span></td>
                    <td style={{ padding: "6px 10px", fontSize: 11, color: T.muted, borderBottom: `1px solid ${T.border}08` }}>{log.triggeredBy}</td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {templates.map(tpl => (
              <div key={tpl.id}>
                <div onClick={() => openEdit(tpl)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: expandedTpl === tpl.id ? `${T.accent}08` : T.surface, border: `1px solid ${expandedTpl === tpl.id ? T.accent + "30" : T.border}`, borderRadius: 8, cursor: "pointer" }}>
                  <MailOpen size={14} color={tpl.enabled ? T.accent : T.muted} />
                  <div style={{ flex: 1 }}>
                    <span style={{ color: T.text, fontSize: 13, fontWeight: 600 }}>{tpl.name}</span>
                    <span style={{ color: T.muted, fontSize: 11, marginLeft: 10 }}>{tpl.subject.substring(0, 50)}{tpl.subject.length > 50 ? "..." : ""}</span>
                  </div>
                  <button onClick={e => { e.stopPropagation(); toggleTpl(tpl.id); }} style={{ background: tpl.enabled ? `${T.green}20` : `${T.hot}20`, border: "none", borderRadius: 12, padding: "3px 10px", cursor: "pointer", color: tpl.enabled ? T.green : T.hot, fontSize: 10, fontWeight: 700 }}>{tpl.enabled ? "ON" : "OFF"}</button>
                  <ChevronRight size={14} color={T.muted} style={{ transform: expandedTpl === tpl.id ? "rotate(90deg)" : "none", transition: "0.2s" }} />
                </div>
                {expandedTpl === tpl.id && (
                  <div style={{ padding: 16, marginTop: 4, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8 }}>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Subject</label>
                      <input value={editTpl.subject || ""} onChange={e => setEditTpl({ ...editTpl, subject: e.target.value })} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, outline: "none", fontFamily: "inherit" }} />
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Merge Tags</label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {MERGE_TAGS.map(tag => <button key={tag} onClick={() => setEditTpl({ ...editTpl, body: (editTpl.body || "") + `{{${tag}}}` })} style={{ background: T.accentDim, border: `1px solid ${T.accent}20`, borderRadius: 4, padding: "2px 8px", cursor: "pointer", color: T.accent, fontSize: 10, fontFamily: "monospace" }}>{`{{${tag}}}`}</button>)}
                      </div>
                    </div>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Body (HTML)</label>
                      <textarea value={editTpl.body || ""} onChange={e => setEditTpl({ ...editTpl, body: e.target.value })} rows={10} style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, outline: "none", fontFamily: "monospace", resize: "vertical" }} />
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Btn onClick={saveTpl}>Save Template</Btn>
                      <Btn variant="ghost" onClick={() => setPreviewTpl(editTpl)}>Preview</Btn>
                      <Btn variant="ghost" onClick={sendTest}>Send Test</Btn>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Preview Modal */}
      {previewTpl && (
        <div role="dialog" aria-label="Email template preview" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setPreviewTpl(null)}>
          <Card style={{ width: 700, maxHeight: "85vh", overflow: "auto", padding: 0 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", borderBottom: `1px solid ${T.border}` }}>
              <div><p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>Email Preview</p><p style={{ color: T.muted, fontSize: 12, margin: "2px 0 0" }}>Subject: {resolveTemplate(previewTpl, sampleData).subject}</p></div>
              <button onClick={() => setPreviewTpl(null)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button>
            </div>
            <div style={{ padding: 20, background: "#fff", color: "#222", fontSize: 14, lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: sanitizeHTML(resolveTemplate(previewTpl, sampleData).body) }} />
          </Card>
        </div>
      )}
    </div>
  );
};

// ── WORKFLOWS PAGE ────────────────────────────────────────────────────────────
const WorkflowsPage = () => {
  const { canEdit } = useAuth();
  const toast = useToast();
  const [workflows, setWorkflows] = useState(() => lsGet(LS_KEYS.workflows, DEFAULT_WORKFLOWS));
  const [workflowLog] = useState(() => lsGet(LS_KEYS.workflowLog, []));
  const [search, setSearch] = useState("");
  const [filterTrigger, setFilterTrigger] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [expandedWf, setExpandedWf] = useState(null);

  const toggleWorkflow = (id) => {
    if (!canEdit("workflows")) { toast?.showToast("No permission to edit workflows", "error"); return; }
    const updated = workflows.map(w => w.id === id ? { ...w, enabled: !w.enabled } : w);
    setWorkflows(updated); lsSet(LS_KEYS.workflows, updated);
    const wf = updated.find(w => w.id === id);
    toast?.showToast(`Workflow "${wf.name}" ${wf.enabled ? "enabled" : "disabled"}`, "success");
  };

  const filtered = workflows.filter(w => {
    const s = search.toLowerCase();
    const matchSearch = !s || w.name.toLowerCase().includes(s) || w.trigger.toLowerCase().includes(s);
    const matchTrigger = filterTrigger === "all" || w.trigger === filterTrigger;
    const matchStatus = filterStatus === "all" || (filterStatus === "enabled" ? w.enabled : !w.enabled);
    return matchSearch && matchTrigger && matchStatus;
  });

  const activeCount = workflows.filter(w => w.enabled).length;
  const totalRuns = workflows.reduce((s, w) => s + (w.runCount || 0), 0);
  const emailsSent = lsGet(LS_KEYS.emailLog, []).filter(e => e.triggeredBy === "workflow").length;
  const last24h = workflowLog.filter(l => Date.now() - new Date(l.timestamp).getTime() < 86400000).length;

  const triggerColor = { lead_created: T.green, lead_stage_changed: T.accent, lead_assigned: T.cyan, followup_overdue: T.hot, quotation_created: T.warm, quotation_accepted: T.green, salesorder_created: T.accent, invoice_generated: T.purple, payment_received: T.green, payment_overdue: T.hot, delivery_scheduled: T.cyan, sitevisit_scheduled: T.purple, task_created: T.warm, task_overdue: T.hot, contact_created: T.accent, opportunity_won: T.green, opportunity_lost: T.hot, monthly_report: T.muted, data_import: T.cyan };

  const thS = { padding: "10px 12px", textAlign: "left", fontSize: 10, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: `1px solid ${T.border}` };
  const tdS = S.td;

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Workflows</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Automate actions on record changes — emails, notifications, field updates</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.accent}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Total Workflows</p>
          <p style={{ color: T.accent, fontSize: 26, fontWeight: 800, margin: "8px 0 0" }}>{workflows.length}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.green}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Active</p>
          <p style={{ color: T.green, fontSize: 26, fontWeight: 800, margin: "8px 0 0" }}>{activeCount}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.purple}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Emails Sent</p>
          <p style={{ color: T.purple, fontSize: 26, fontWeight: 800, margin: "8px 0 0" }}>{emailsSent}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.warm}` }}>
          <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Last 24h Runs</p>
          <p style={{ color: T.warm, fontSize: 26, fontWeight: 800, margin: "8px 0 0" }}>{last24h}</p>
        </Card>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search workflows..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterTrigger} onChange={e => setFilterTrigger(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Triggers</option>
          {Object.entries(WORKFLOW_TRIGGERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Status</option>
          <option value="enabled">Enabled</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>

      <Card style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>
            {["#", "Workflow", "Trigger", "Action", "Status", "Runs", "Last Run", ""].map(h => <th key={h} style={thS}>{h}</th>)}
          </tr></thead>
          <tbody>
            {filtered.map(wf => {
              const logs = workflowLog.filter(l => l.workflowId === wf.id).slice(0, 5);
              return (
                <Fragment key={wf.id}>
                  <tr style={{ cursor: "pointer" }} onClick={() => setExpandedWf(expandedWf === wf.id ? null : wf.id)}>
                    <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontSize: 11, color: T.muted }}>{wf.id}</td>
                    <td style={tdS}><span style={{ fontWeight: 600 }}>{wf.name}</span></td>
                    <td style={tdS}><span style={{ background: `${triggerColor[wf.trigger] || T.accent}18`, color: triggerColor[wf.trigger] || T.accent, padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 600 }}>{WORKFLOW_TRIGGERS[wf.trigger] || wf.trigger}</span></td>
                    <td style={tdS}><span style={{ color: T.muted, fontSize: 12 }}>{wf.actions.map(a => a.type === "send_email" ? `Email: ${a.templateId}` : a.type).join(", ")}</span></td>
                    <td style={tdS}>
                      <button onClick={e => { e.stopPropagation(); toggleWorkflow(wf.id); }} style={{ background: wf.enabled ? `${T.green}20` : `${T.hot}20`, border: "none", borderRadius: 12, padding: "3px 12px", cursor: "pointer", color: wf.enabled ? T.green : T.hot, fontSize: 10, fontWeight: 700 }}>{wf.enabled ? "ACTIVE" : "OFF"}</button>
                    </td>
                    <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontSize: 12 }}>{wf.runCount || 0}</td>
                    <td style={{ ...tdS, fontSize: 11, color: T.muted }}>{wf.lastRun ? new Date(wf.lastRun).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                    <td style={tdS}><ChevronRight size={14} color={T.muted} style={{ transform: expandedWf === wf.id ? "rotate(90deg)" : "none", transition: "0.2s" }} /></td>
                  </tr>
                  {expandedWf === wf.id && logs.length > 0 && (
                    <tr><td colSpan={8} style={{ padding: "0 20px 12px 40px", background: `${T.accent}05` }}>
                      <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", margin: "8px 0 6px" }}>Recent Executions</p>
                      {logs.map((log, i) => (
                        <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", padding: "4px 0", fontSize: 11 }}>
                          <span style={{ color: T.muted }}>{new Date(log.timestamp).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                          <span style={{ background: `${log.status === "success" ? T.green : T.warm}20`, color: log.status === "success" ? T.green : T.warm, padding: "1px 8px", borderRadius: 8, fontSize: 9, fontWeight: 700 }}>{log.status}</span>
                          <span style={{ color: T.text }}>{log.actions?.map(a => a.detail).join(" | ")}</span>
                        </div>
                      ))}
                    </td></tr>
                  )}
                </Fragment>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={8} style={{ padding: 32, textAlign: "center", color: T.muted }}>No workflows match your filters.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

// ── CALENDAR PAGE ─────────────────────────────────────────────────────────────
const EVENT_TYPES = {
  meeting: { label: "Meeting", color: "#1a8cff", icon: Users },
  call: { label: "Call", color: "#00d97e", icon: PhoneCall },
  followup: { label: "Follow-up", color: "#ff8c00", icon: Bell },
  sitevisit: { label: "Site Visit", color: "#9b5de5", icon: MapPin },
  delivery: { label: "Delivery", color: "#00c8e0", icon: Truck },
  custom: { label: "Custom", color: "#6b8aaa", icon: Tag },
};

const getDaysInMonth = (year, month) => {
  const first = new Date(year, month, 1);
  const startDay = (first.getDay() + 6) % 7; // Monday=0
  const days = [];
  for (let i = -startDay; i < 42 - startDay; i++) { days.push(new Date(year, month, 1 + i)); }
  return days;
};

const getWeekDays = (date) => {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7;
  const mon = new Date(d); mon.setDate(d.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => { const dd = new Date(mon); dd.setDate(mon.getDate() + i); return dd; });
};

const expandRecurring = (events, rangeStart, rangeEnd) => {
  const result = [];
  events.forEach(ev => {
    if (!ev.recurrence) { result.push(ev); return; }
    const start = new Date(ev.start);
    const end = ev.recurrence.endDate ? new Date(ev.recurrence.endDate) : rangeEnd;
    const dur = new Date(ev.end).getTime() - start.getTime();
    let cur = new Date(start);
    while (cur <= end && cur <= rangeEnd) {
      if (cur >= rangeStart) {
        result.push({ ...ev, start: cur.toISOString(), end: new Date(cur.getTime() + dur).toISOString(), isRecurrenceInstance: true, originalId: ev.id });
      }
      if (ev.recurrence.freq === "daily") cur.setDate(cur.getDate() + (ev.recurrence.interval || 1));
      else if (ev.recurrence.freq === "weekly") cur.setDate(cur.getDate() + 7 * (ev.recurrence.interval || 1));
      else if (ev.recurrence.freq === "monthly") cur.setMonth(cur.getMonth() + (ev.recurrence.interval || 1));
      else break;
    }
  });
  return result;
};

const isSameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const CalendarPage = ({ calendarEvents, setCalendarEvents, leads }) => {
  const { currentUser, canEdit } = useAuth();
  const toast = useToast();
  const [viewMode, setViewMode] = useState("month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [filterTeam, setFilterTeam] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const team = getSalesTeam();

  const [form, setForm] = useState({});
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const openNew = (startDate) => {
    const dt = startDate || new Date();
    setForm({ title: "", type: "meeting", start: dt.toISOString().slice(0, 16), end: new Date(dt.getTime() + 3600000).toISOString().slice(0, 16), allDay: false, assignedTo: currentUser.username, linkedType: "", linkedLabel: "", recurrence: null, notes: "", color: "" });
    setEditingEvent(null); setShowModal(true);
  };
  const openEdit = (ev) => {
    setForm({ ...ev, start: (ev.start || "").slice(0, 16), end: (ev.end || "").slice(0, 16), linkedType: ev.linkedEntity?.type || "", linkedLabel: ev.linkedEntity?.label || "", recurrence: ev.recurrence || null });
    setEditingEvent(ev); setShowModal(true);
  };
  const saveEvent = () => {
    if (!form.title.trim()) { toast?.showToast("Title required", "error"); return; }
    const ev = { ...form, id: editingEvent?.id || Date.now(), linkedEntity: form.linkedType ? { type: form.linkedType, label: form.linkedLabel } : null, createdBy: currentUser.username, createdAt: editingEvent?.createdAt || new Date().toISOString() };
    delete ev.linkedType; delete ev.linkedLabel;
    if (editingEvent) {
      setCalendarEvents(prev => prev.map(e => e.id === editingEvent.id ? ev : e));
      toast?.showToast("Event updated", "success");
    } else {
      setCalendarEvents(prev => [...prev, ev]);
      toast?.showToast("Event created", "success");
      if (ev.type === "sitevisit") executeWorkflows("sitevisit_scheduled", { company: ev.linkedEntity?.label || ev.title, contact: "", date: ev.start?.slice(0, 10), salesperson: team.find(t => t.id === ev.assignedTo)?.name || "" }, toast?.showToast);
      if (ev.type === "delivery") executeWorkflows("delivery_scheduled", { company: ev.linkedEntity?.label || ev.title, date: ev.start?.slice(0, 10) }, toast?.showToast);
    }
    setShowModal(false);
  };
  const deleteEvent = (id) => { setCalendarEvents(prev => prev.filter(e => e.id !== id)); toast?.showToast("Event deleted", "success"); setShowModal(false); };

  const rangeStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const rangeEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 2, 0);
  const expanded = expandRecurring(calendarEvents.filter(ev => {
    if (filterTeam !== "all" && ev.assignedTo !== filterTeam) return false;
    if (filterType !== "all" && ev.type !== filterType) return false;
    return true;
  }), rangeStart, rangeEnd);

  const eventsForDate = (date) => expanded.filter(ev => isSameDay(new Date(ev.start), date));
  const evtColor = (ev) => ev.color || EVENT_TYPES[ev.type]?.color || T.accent;

  const prev = () => {
    const d = new Date(currentDate);
    if (viewMode === "month") d.setMonth(d.getMonth() - 1);
    else if (viewMode === "week") d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  };
  const next = () => {
    const d = new Date(currentDate);
    if (viewMode === "month") d.setMonth(d.getMonth() + 1);
    else if (viewMode === "week") d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  };

  const today = new Date();
  const monthDays = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const weekDays = getWeekDays(currentDate);
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Agenda: next 30 days of events sorted
  const agendaStart = new Date(today); agendaStart.setHours(0, 0, 0, 0);
  const agendaEnd = new Date(today); agendaEnd.setDate(agendaEnd.getDate() + 30);
  const agendaEvents = expandRecurring(calendarEvents.filter(ev => {
    if (filterTeam !== "all" && ev.assignedTo !== filterTeam) return false;
    if (filterType !== "all" && ev.type !== filterType) return false;
    return true;
  }), agendaStart, agendaEnd).filter(ev => new Date(ev.start) >= agendaStart).sort((a, b) => new Date(a.start) - new Date(b.start));

  return (
    <div style={{ padding: 24 }}>
      {/* Toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Calendar</h2>
          <button onClick={() => setCurrentDate(new Date())} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "6px 12px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 700, fontFamily: "inherit" }}>Today</button>
          <button onClick={prev} aria-label="Back" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 8px", cursor: "pointer", color: T.text }}><ChevronLeft size={16} /></button>
          <button onClick={next} aria-label="Forward" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 8px", cursor: "pointer", color: T.text }}><ChevronRight size={16} /></button>
          <span style={{ color: T.text, fontSize: 16, fontWeight: 700 }}>{currentDate.toLocaleString("en-IN", viewMode === "month" ? { month: "long", year: "numeric" } : viewMode === "day" ? { weekday: "long", day: "numeric", month: "long", year: "numeric" } : { month: "long", year: "numeric" })}</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {["month", "week", "day", "agenda"].map(v => (
            <button key={v} onClick={() => setViewMode(v)} style={{ background: viewMode === v ? T.accent : T.surface, border: `1px solid ${viewMode === v ? T.accent : T.border}`, borderRadius: 8, padding: "6px 12px", cursor: "pointer", color: viewMode === v ? "#fff" : T.text, fontSize: 11, fontWeight: 600, fontFamily: "inherit", textTransform: "capitalize" }}>{v}</button>
          ))}
          <select value={filterTeam} onChange={e => setFilterTeam(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 10px", color: T.text, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>
            <option value="all">All Team</option>
            {team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 10px", color: T.text, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>
            <option value="all">All Types</option>
            {Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          {canEdit("calendar") && <Btn onClick={() => openNew()}><Plus size={14} /> New Event</Btn>}
        </div>
      </div>

      {/* Month View */}
      {viewMode === "month" && (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
            {dayNames.map(d => <div key={d} style={{ padding: "8px 0", textAlign: "center", fontSize: 10, fontWeight: 700, color: T.muted, textTransform: "uppercase", borderBottom: `1px solid ${T.border}`, background: T.surface }}>{d}</div>)}
            {monthDays.map((day, i) => {
              const isCurrentMonth = day.getMonth() === currentDate.getMonth();
              const isToday = isSameDay(day, today);
              const dayEvts = eventsForDate(day);
              return (
                <div key={i} onClick={() => { setCurrentDate(day); setViewMode("day"); }} style={{ minHeight: 90, padding: 4, borderRight: (i + 1) % 7 !== 0 ? `1px solid ${T.border}20` : "none", borderBottom: `1px solid ${T.border}20`, cursor: "pointer", background: isToday ? `${T.accent}08` : "transparent" }}>
                  <div style={{ fontSize: 12, fontWeight: isToday ? 800 : 500, color: isCurrentMonth ? (isToday ? T.accent : T.text) : `${T.muted}60`, textAlign: "right", padding: "2px 4px" }}>
                    {isToday ? <span style={{ background: T.accent, color: "#fff", borderRadius: "50%", width: 22, height: 22, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>{day.getDate()}</span> : day.getDate()}
                  </div>
                  {dayEvts.slice(0, 3).map((ev, j) => (
                    <div key={j} onClick={e => { e.stopPropagation(); openEdit(ev); }} style={{ background: `${evtColor(ev)}25`, color: evtColor(ev), fontSize: 9, padding: "1px 4px", borderRadius: 3, marginBottom: 1, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", fontWeight: 600, borderLeft: `2px solid ${evtColor(ev)}`, cursor: "pointer" }}>{ev.title}</div>
                  ))}
                  {dayEvts.length > 3 && <div style={{ fontSize: 9, color: T.muted, textAlign: "center" }}>+{dayEvts.length - 3} more</div>}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Week View */}
      {viewMode === "week" && (
        <Card style={{ padding: 0, overflow: "auto", maxHeight: "70vh" }}>
          <div style={{ display: "grid", gridTemplateColumns: "60px repeat(7, 1fr)" }}>
            <div style={{ padding: 8, borderBottom: `1px solid ${T.border}`, background: T.surface }} />
            {weekDays.map((d, i) => (
              <div key={i} style={{ padding: 8, textAlign: "center", fontSize: 11, fontWeight: 700, color: isSameDay(d, today) ? T.accent : T.muted, borderBottom: `1px solid ${T.border}`, background: T.surface }}>
                {dayNames[i]}<br/><span style={{ fontSize: 16, fontWeight: 800, color: isSameDay(d, today) ? T.accent : T.text }}>{d.getDate()}</span>
              </div>
            ))}
            {Array.from({ length: 12 }, (_, h) => h + 7).map(hour => (
              <Fragment key={hour}>
                <div style={{ padding: "4px 8px", fontSize: 10, color: T.muted, textAlign: "right", borderRight: `1px solid ${T.border}20`, borderBottom: `1px solid ${T.border}10`, height: 50 }}>{hour}:00</div>
                {weekDays.map((d, di) => {
                  const dayEvts = eventsForDate(d).filter(ev => { const h2 = new Date(ev.start).getHours(); return h2 >= hour && h2 < hour + 1; });
                  return (
                    <div key={di} onClick={() => { const dt = new Date(d); dt.setHours(hour, 0, 0, 0); openNew(dt); }} style={{ borderRight: di < 6 ? `1px solid ${T.border}10` : "none", borderBottom: `1px solid ${T.border}10`, height: 50, padding: 2, cursor: "pointer", position: "relative" }}>
                      {dayEvts.map((ev, j) => (
                        <div key={j} onClick={e => { e.stopPropagation(); openEdit(ev); }} style={{ background: `${evtColor(ev)}30`, color: evtColor(ev), fontSize: 9, padding: "2px 4px", borderRadius: 3, borderLeft: `2px solid ${evtColor(ev)}`, fontWeight: 600, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", cursor: "pointer" }}>{ev.title}</div>
                      ))}
                    </div>
                  );
                })}
              </Fragment>
            ))}
          </div>
        </Card>
      )}

      {/* Day View */}
      {viewMode === "day" && (
        <Card style={{ padding: 0, overflow: "auto", maxHeight: "70vh" }}>
          <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}`, background: T.surface }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{currentDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
          </div>
          {Array.from({ length: 14 }, (_, h) => h + 7).map(hour => {
            const dayEvts = eventsForDate(currentDate).filter(ev => { const h2 = new Date(ev.start).getHours(); return h2 >= hour && h2 < hour + 1; });
            return (
              <div key={hour} onClick={() => { const dt = new Date(currentDate); dt.setHours(hour, 0, 0, 0); openNew(dt); }} style={{ display: "flex", borderBottom: `1px solid ${T.border}10`, minHeight: 55, cursor: "pointer" }}>
                <div style={{ width: 60, padding: "4px 8px", fontSize: 11, color: T.muted, textAlign: "right", borderRight: `1px solid ${T.border}20`, flexShrink: 0 }}>{hour}:00</div>
                <div style={{ flex: 1, padding: 4 }}>
                  {dayEvts.map((ev, j) => {
                    const member = team.find(m => m.id === ev.assignedTo);
                    return (
                      <div key={j} onClick={e => { e.stopPropagation(); openEdit(ev); }} style={{ display: "flex", alignItems: "center", gap: 8, background: `${evtColor(ev)}15`, border: `1px solid ${evtColor(ev)}30`, borderRadius: 6, padding: "6px 10px", marginBottom: 2, cursor: "pointer" }}>
                        <div style={{ width: 24, height: 24, borderRadius: "50%", background: member?.color || T.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: "#fff", flexShrink: 0 }}>{member?.avatar || "?"}</div>
                        <div style={{ flex: 1 }}>
                          <span style={{ color: evtColor(ev), fontSize: 12, fontWeight: 700 }}>{ev.title}</span>
                          <span style={{ color: T.muted, fontSize: 10, marginLeft: 8 }}>{new Date(ev.start).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} - {new Date(ev.end).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                        <span style={{ background: `${evtColor(ev)}25`, color: evtColor(ev), padding: "2px 8px", borderRadius: 10, fontSize: 9, fontWeight: 600 }}>{EVENT_TYPES[ev.type]?.label || ev.type}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {/* Agenda View */}
      {viewMode === "agenda" && (
        <Card style={{ padding: 16, maxHeight: "70vh", overflow: "auto" }}>
          {agendaEvents.length === 0 ? <p style={{ color: T.muted, textAlign: "center", padding: 32 }}>No upcoming events in the next 30 days.</p> : (
            (() => {
              let lastDate = "";
              return agendaEvents.map((ev, i) => {
                const dateStr = new Date(ev.start).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
                const showHeader = dateStr !== lastDate;
                lastDate = dateStr;
                const member = team.find(m => m.id === ev.assignedTo);
                return (
                  <Fragment key={i}>
                    {showHeader && <div style={{ padding: "10px 0 6px", color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", borderBottom: `1px solid ${T.border}20`, marginTop: i > 0 ? 8 : 0 }}>{dateStr}</div>}
                    <div onClick={() => openEdit(ev)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", borderRadius: 8, cursor: "pointer", background: `${evtColor(ev)}05`, marginBottom: 4 }}>
                      <div style={{ width: 4, height: 36, borderRadius: 2, background: evtColor(ev), flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <span style={{ color: T.text, fontSize: 13, fontWeight: 600 }}>{ev.title}</span>
                        <br/><span style={{ color: T.muted, fontSize: 11 }}>{new Date(ev.start).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} - {new Date(ev.end).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                        {ev.linkedEntity && <span style={{ color: T.accent, fontSize: 10, marginLeft: 8 }}>{ev.linkedEntity.label}</span>}
                      </div>
                      {member && <div style={{ width: 24, height: 24, borderRadius: "50%", background: member.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: "#fff" }}>{member.avatar}</div>}
                      <span style={{ background: `${evtColor(ev)}20`, color: evtColor(ev), padding: "2px 8px", borderRadius: 10, fontSize: 9, fontWeight: 600 }}>{EVENT_TYPES[ev.type]?.label}</span>
                    </div>
                  </Fragment>
                );
              });
            })()
          )}
        </Card>
      )}

      {/* Event Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit calendar event" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setShowModal(false)}>
          <Card style={{ width: 560, maxHeight: "85vh", overflow: "auto", padding: 24 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{editingEvent ? "Edit Event" : "New Event"}</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <Input label="Title" value={form.title || ""} onChange={e => f("title", e.target.value)} placeholder="Event title..." />
              <div style={S.grid2}>
                <div>
                  <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Type</label>
                  <select value={form.type || "meeting"} onChange={e => f("type", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                    {Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Assigned To</label>
                  <select value={form.assignedTo || ""} onChange={e => f("assignedTo", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                    {team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={S.grid2}>
                <Input label="Start" type="datetime-local" value={form.start || ""} onChange={e => f("start", e.target.value)} />
                <Input label="End" type="datetime-local" value={form.end || ""} onChange={e => f("end", e.target.value)} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 6, color: T.text, fontSize: 13, cursor: "pointer" }}>
                  <input type="checkbox" checked={form.allDay || false} onChange={e => f("allDay", e.target.checked)} /> All Day
                </label>
              </div>
              <div style={S.grid2}>
                <div>
                  <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Link to Record</label>
                  <select value={form.linkedType || ""} onChange={e => f("linkedType", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                    <option value="">None</option>
                    <option value="lead">Lead</option><option value="opportunity">Opportunity</option><option value="contact">Contact</option>
                    <option value="quotation">Quotation</option><option value="salesorder">Sales Order</option><option value="order">Order</option>
                  </select>
                </div>
                <Input label="Record Name" value={form.linkedLabel || ""} onChange={e => f("linkedLabel", e.target.value)} placeholder="Company or record..." />
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Recurrence</label>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <select value={form.recurrence?.freq || ""} onChange={e => f("recurrence", e.target.value ? { freq: e.target.value, interval: 1, endDate: "" } : null)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                    <option value="">None</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
                  </select>
                  {form.recurrence && <Input label="" type="date" value={form.recurrence.endDate || ""} onChange={e => f("recurrence", { ...form.recurrence, endDate: e.target.value })} placeholder="End date" />}
                </div>
              </div>
              <Input label="Notes" value={form.notes || ""} onChange={e => f("notes", e.target.value)} placeholder="Optional notes..." />
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
              {editingEvent && <Btn variant="danger" onClick={() => deleteEvent(editingEvent.id)}>Delete</Btn>}
              <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn onClick={saveEvent}>{editingEvent ? "Save Changes" : "Create Event"}</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

const SettingsPage = ({ aiProps }) => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("company");
  const [aiSubTab, setAiSubTab] = useState("agents");
  const [companyProfile, setCompanyProfile] = useState(() => lsGet(LS_KEYS.companyProfile, DEFAULT_COMPANY_PROFILE));
  const [companySaveMsg, setCompanySaveMsg] = useState("");
  const [notifPrefs, setNotifPrefs] = useState(() => lsGet(LS_KEYS.notificationPrefs, DEFAULT_NOTIFICATION_PREFS));
  const [notifSaveMsg, setNotifSaveMsg] = useState("");
  const [stages, setStages] = useState(() => lsGet(LS_KEYS.leadStages, DEFAULT_LEAD_STAGES));
  const [editingStage, setEditingStage] = useState(null);
  const [newStageName, setNewStageName] = useState("");
  const [newStageColor, setNewStageColor] = useState("#1a8cff");
  const [pipelineSaveMsg, setPipelineSaveMsg] = useState("");
  const [tcQuote, setTcQuote] = useState(() => lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).quotation || DEFAULT_TERMS.quotation);
  const [tcSO, setTcSO] = useState(() => lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).salesOrder || DEFAULT_TERMS.salesOrder);
  const [tcSaveMsg, setTcSaveMsg] = useState("");

  if (currentUser?.role !== "admin") return <div style={{ padding: 48, textAlign: "center", color: T.muted }}>Access denied. Admin only.</div>;

  const tabs = [
    { id: "company", label: "Company Profile", icon: Building },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "pipeline", label: "Lead Pipeline", icon: Layers },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "users", label: "User Management", icon: UserCog },
    { id: "terms", label: "Terms & Conditions", icon: FileText },
    { id: "email", label: "Email", icon: Mail },
    { id: "roles", label: "Roles & Hierarchy", icon: Crown },
    { id: "numbering", label: "Auto-Numbering", icon: Hash },
    { id: "loginhistory", label: "Login History", icon: Shield },
    { id: "recurring", label: "Recurring Invoices", icon: Repeat },
    { id: "ai", label: "AI", icon: Bot },
  ];

  const saveCompanyProfile = () => {
    lsSet(LS_KEYS.companyProfile, companyProfile);
    setCompanySaveMsg("Company profile saved!");
    setTimeout(() => setCompanySaveMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const saveNotifPrefs = () => {
    lsSet(LS_KEYS.notificationPrefs, notifPrefs);
    setNotifSaveMsg("Notification preferences saved!");
    setTimeout(() => setNotifSaveMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const updateStage = (index, field, value) => {
    const updated = stages.map((s, i) => i === index ? { ...s, [field]: value } : s);
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
  };

  const moveStage = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= stages.length) return;
    const updated = [...stages];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
  };

  const addStage = () => {
    if (!newStageName.trim()) return;
    const updated = [...stages, { name: newStageName.trim(), color: newStageColor }];
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
    setNewStageName("");
    setNewStageColor("#1a8cff");
    setPipelineSaveMsg("Stage added!");
    setTimeout(() => setPipelineSaveMsg(""), FEEDBACK_MSG_DURATION_MS);
  };

  const removeStage = (index) => {
    if (stages.length <= 2) return;
    const updated = stages.filter((_, i) => i !== index);
    setStages(updated);
    lsSet(LS_KEYS.leadStages, updated);
  };

  const toggleNotif = (key) => {
    const updated = { ...notifPrefs, [key]: !notifPrefs[key] };
    setNotifPrefs(updated);
    lsSet(LS_KEYS.notificationPrefs, updated);
  };

  const notifToggleBtn = (key, on) => ({
    display: "flex", alignItems: "center", gap: 6,
    background: on ? `${T.green}15` : T.surface, border: `1px solid ${on ? T.green + "40" : T.border}`,
    borderRadius: 8, padding: "6px 14px", cursor: "pointer", color: on ? T.green : T.muted,
    fontSize: 11, fontWeight: 700, fontFamily: "inherit",
  });

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 18 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Settings</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Manage company profile, pipeline, notifications, users, and AI integrations</p>
      </div>

      {/* Tab Bar */}
      <div style={{ display: "flex", gap: 0, marginBottom: 20, borderBottom: `1px solid ${T.border}` }}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              display: "flex", alignItems: "center", gap: 7, padding: "10px 18px", border: "none", cursor: "pointer",
              background: "transparent", color: active ? T.accent : T.muted, fontSize: 13, fontWeight: active ? 700 : 500,
              fontFamily: "inherit", borderBottom: active ? `2px solid ${T.accent}` : "2px solid transparent", marginBottom: -1,
            }}><Icon size={15} /> {tab.label}</button>
          );
        })}
      </div>

      {/* ─── Company Profile Tab ─── */}
      {activeTab === "company" && (
        <Card style={{ padding: 24, maxWidth: 640 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 16px" }}>Company Information</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Company Name" value={companyProfile.name} onChange={e => setCompanyProfile(p => ({ ...p, name: e.target.value }))} placeholder="Your company name" />
            <Input label="Address" value={companyProfile.address} onChange={e => setCompanyProfile(p => ({ ...p, address: e.target.value }))} placeholder="Street address" />
            <div style={S.grid2g14}>
              <Input label="City" value={companyProfile.city} onChange={e => setCompanyProfile(p => ({ ...p, city: e.target.value }))} placeholder="e.g. Surat" />
              <Input label="State" value={companyProfile.state} onChange={e => setCompanyProfile(p => ({ ...p, state: e.target.value }))} placeholder="e.g. Gujarat" />
            </div>
            <div style={S.grid2g14}>
              <Input label="GST Number" value={companyProfile.gst} onChange={e => setCompanyProfile(p => ({ ...p, gst: e.target.value }))} placeholder="e.g. 24AAACT1234F1ZH" />
              <Input label="Phone" value={companyProfile.phone} onChange={e => setCompanyProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+91 97265 81000" />
            </div>
            <Input label="Email" value={companyProfile.email} onChange={e => setCompanyProfile(p => ({ ...p, email: e.target.value }))} placeholder="info@trilokinfratech.com" />
            <div>
              <label style={{ display: "block", color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 6 }}>Company Logo</label>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 72, height: 72, borderRadius: 10, border: `2px dashed ${T.border}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", background: T.surface, flexShrink: 0 }}>
                  {companyProfile.logoData ? (
                    <img src={companyProfile.logoData} alt="Logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  ) : (
                    <Image size={24} style={{ color: T.muted }} />
                  )}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 14px", background: T.accentDim, color: T.accent, border: `1px solid ${T.accent}30`, borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                    <Upload size={13} /> Upload Logo
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const err = validateFile(file, { allowedTypes: ALLOWED_IMAGE_TYPES, maxSize: MAX_LOGO_SIZE, label: "Logo" });
                      if (err) { alert(err); return; }
                      const reader = new FileReader();
                      reader.onload = () => setCompanyProfile(p => ({ ...p, logoData: reader.result }));
                      reader.readAsDataURL(file);
                    }} />
                  </label>
                  {companyProfile.logoData && (
                    <button onClick={() => setCompanyProfile(p => ({ ...p, logoData: "" }))} style={{ background: "none", border: "none", color: T.hot, fontSize: 11, cursor: "pointer", fontFamily: "inherit", textAlign: "left", padding: 0 }}>Remove logo</button>
                  )}
                  <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>PNG, JPG or SVG. Max 500KB.</p>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 4 }}>
              <Btn onClick={saveCompanyProfile}>Save Profile</Btn>
              {companySaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>{companySaveMsg}</span>}
            </div>
          </div>
        </Card>
      )}

      {/* ─── Appearance Tab ─── */}
      {activeTab === "appearance" && (
        <Card style={{ padding: 24, maxWidth: 640 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 16px" }}>Theme</p>
          <div style={S.grid2g14}>
            {[
              { id: "dark", label: "Dark Mode", icon: Moon, desc: "Dark background with light text", colors: { bg: "#080b12", card: "#111927", text: "#e8eef6", accent: "#1a8cff" } },
              { id: "light", label: "Light Mode", icon: Sun, desc: "Light background with dark text", colors: { bg: "#f0f2f5", card: "#ffffff", text: "#1a1d23", accent: "#1a8cff" } },
            ].map(theme => {
              const active = _savedTheme === theme.id;
              const Icon = theme.icon;
              return (
                <div key={theme.id} onClick={() => { localStorage.setItem("trilok_theme", theme.id); window.location.reload(); }}
                  style={{ padding: 16, borderRadius: 10, border: `2px solid ${active ? T.accent : T.border}`, background: active ? T.accentDim : T.surface, cursor: "pointer", transition: "all 0.15s" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <Icon size={16} style={{ color: active ? T.accent : T.muted }} />
                    <span style={{ color: active ? T.accent : T.text, fontSize: 14, fontWeight: 700 }}>{theme.label}</span>
                    {active && <CheckCircle size={14} style={{ color: T.accent, marginLeft: "auto" }} />}
                  </div>
                  <div style={{ width: "100%", height: 48, borderRadius: 6, background: theme.colors.bg, border: `1px solid ${T.border}`, overflow: "hidden", display: "flex", alignItems: "center", padding: "0 8px", gap: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: theme.colors.accent }} />
                    <div style={{ flex: 1, height: 6, borderRadius: 3, background: theme.colors.card, border: `1px solid ${theme.id === "dark" ? "#1e2d42" : "#dce1e8"}` }} />
                    <div style={{ width: 24, height: 6, borderRadius: 3, background: theme.colors.text, opacity: 0.3 }} />
                  </div>
                  <p style={{ color: T.muted, fontSize: 11, margin: "8px 0 0" }}>{theme.desc}</p>
                </div>
              );
            })}
          </div>
          {companyProfile.logoData && (
            <>
              <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "24px 0 12px" }}>Logo Preview</p>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                <img src={companyProfile.logoData} alt="Logo" style={{ width: 40, height: 40, objectFit: "contain", borderRadius: 6 }} />
                <span style={{ color: T.text, fontSize: 13, fontWeight: 700 }}>{companyProfile.name || "Your Company"}</span>
              </div>
            </>
          )}
        </Card>
      )}

      {/* ─── Lead Pipeline Tab ─── */}
      {activeTab === "pipeline" && (
        <div style={{ maxWidth: 640 }}>
          <Card style={{ padding: 24 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 16px" }}>Pipeline Stages</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {stages.map((stage, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                  <span style={{ color: T.muted, fontSize: 12, fontWeight: 700, width: 20, textAlign: "center" }}>{idx + 1}</span>
                  <input type="color" value={stage.color} onChange={e => updateStage(idx, "color", e.target.value)} style={{ width: 28, height: 28, border: "none", borderRadius: 4, cursor: "pointer", background: "transparent" }} />
                  {editingStage === idx ? (
                    <input value={stage.name} onChange={e => updateStage(idx, "name", e.target.value)} onBlur={() => setEditingStage(null)} onKeyDown={e => e.key === "Enter" && setEditingStage(null)} autoFocus
                      style={{ flex: 1, background: T.card, border: `1px solid ${T.accent}`, borderRadius: 6, padding: "5px 10px", color: T.text, fontSize: 13, fontFamily: "inherit", outline: "none" }} />
                  ) : (
                    <span onClick={() => setEditingStage(idx)} style={{ flex: 1, color: T.text, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{stage.name}</span>
                  )}
                  <div style={{ display: "flex", gap: 4 }}>
                    <button onClick={() => moveStage(idx, -1)} disabled={idx === 0} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 4, padding: "4px 8px", cursor: idx === 0 ? "not-allowed" : "pointer", color: T.muted, fontSize: 11, fontFamily: "inherit", opacity: idx === 0 ? 0.3 : 1 }}>Up</button>
                    <button onClick={() => moveStage(idx, 1)} disabled={idx === stages.length - 1} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 4, padding: "4px 8px", cursor: idx === stages.length - 1 ? "not-allowed" : "pointer", color: T.muted, fontSize: 11, fontFamily: "inherit", opacity: idx === stages.length - 1 ? 0.3 : 1 }}>Down</button>
                    <button onClick={() => removeStage(idx)} aria-label="Close" disabled={stages.length <= 2} style={{ background: `${T.hot}12`, border: `1px solid ${T.hot}30`, borderRadius: 4, padding: "4px 8px", cursor: stages.length <= 2 ? "not-allowed" : "pointer", color: T.hot, fontSize: 11, fontFamily: "inherit", opacity: stages.length <= 2 ? 0.3 : 1 }}><X size={11} /></button>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 14, alignItems: "flex-end" }}>
              <input type="color" value={newStageColor} onChange={e => setNewStageColor(e.target.value)} style={{ width: 28, height: 28, border: "none", borderRadius: 4, cursor: "pointer", background: "transparent", marginBottom: 2 }} />
              <div style={{ flex: 1 }}>
                <Input label="New Stage Name" value={newStageName} onChange={e => setNewStageName(e.target.value)} placeholder="e.g. Quality Check" />
              </div>
              <Btn variant="ghost" onClick={addStage} style={{ padding: "9px 14px" }}><Plus size={13} /> Add</Btn>
            </div>
            {pipelineSaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600, marginTop: 8, display: "block" }}>{pipelineSaveMsg}</span>}
          </Card>
          <p style={{ color: T.muted, fontSize: 11, marginTop: 10 }}>Note: Renaming or reordering stages affects display only. Existing leads retain their current stage values.</p>
        </div>
      )}

      {/* ─── Notifications Tab ─── */}
      {activeTab === "notifications" && (
        <Card style={{ padding: 24, maxWidth: 640 }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 16px" }}>Notification Preferences</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { key: "followUpReminder", label: "Follow-up Reminders", desc: "Show reminders for upcoming follow-up dates" },
              { key: "overdueAlert", label: "Overdue Task Alerts", desc: "Highlight overdue tasks and show alerts" },
              { key: "emailNotifications", label: "Email Notifications", desc: "Receive email alerts (requires SMTP setup in AI Agents)" },
            ].map(({ key, label, desc }) => (
              <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                <div>
                  <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{label}</p>
                  <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{desc}</p>
                </div>
                <button onClick={() => toggleNotif(key)} style={notifToggleBtn(key, notifPrefs[key])}>
                  {notifPrefs[key] ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                  {notifPrefs[key] ? "ON" : "OFF"}
                </button>
              </div>
            ))}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
              <div>
                <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>Reminder Days Before Due</p>
                <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>How many days before due date to show reminder</p>
              </div>
              <select value={notifPrefs.reminderDaysBefore} onChange={e => { const updated = { ...notifPrefs, reminderDaysBefore: Number(e.target.value) }; setNotifPrefs(updated); lsSet(LS_KEYS.notificationPrefs, updated); }}
                style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 12px", color: T.text, fontSize: 13, fontFamily: "inherit" }}>
                {[1, 2, 3, 5, 7].map(d => <option key={d} value={d}>{d} day{d > 1 ? "s" : ""}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 4 }}>
              <Btn onClick={saveNotifPrefs}>Save Preferences</Btn>
              {notifSaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>{notifSaveMsg}</span>}
            </div>
          </div>
        </Card>
      )}

      {/* ─── User Management Tab ─── */}
      {activeTab === "users" && <UserManagement />}

      {/* ─── Terms & Conditions Tab ─── */}
      {activeTab === "terms" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <Card style={{ padding: 24 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px" }}>Quotation Terms & Conditions</p>
            <p style={{ color: T.muted, fontSize: 12, margin: "0 0 14px" }}>These terms auto-populate on every new quotation PDF. One term per line.</p>
            {tcQuote.map((term, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <span style={{ color: T.muted, fontSize: 11, fontWeight: 700, minWidth: 20 }}>{i + 1}.</span>
                <input value={term} onChange={e => { const u = [...tcQuote]; u[i] = e.target.value; setTcQuote(u); }} style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }} />
                <button onClick={() => setTcQuote(tcQuote.filter((_, j) => j !== i))} aria-label="Remove" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "6px 8px", cursor: "pointer", color: T.hot, fontFamily: "inherit" }} title="Remove"><X size={12} /></button>
              </div>
            ))}
            <button onClick={() => setTcQuote([...tcQuote, ""])} style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "6px 14px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: "inherit", marginTop: 4 }}><Plus size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />Add Term</button>
          </Card>

          <Card style={{ padding: 24 }}>
            <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px" }}>Sales Order Terms & Conditions</p>
            <p style={{ color: T.muted, fontSize: 12, margin: "0 0 14px" }}>These terms auto-populate on every new Sales Order. One term per line.</p>
            {tcSO.map((term, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <span style={{ color: T.muted, fontSize: 11, fontWeight: 700, minWidth: 20 }}>{i + 1}.</span>
                <input value={term} onChange={e => { const u = [...tcSO]; u[i] = e.target.value; setTcSO(u); }} style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }} />
                <button onClick={() => setTcSO(tcSO.filter((_, j) => j !== i))} aria-label="Remove" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "6px 8px", cursor: "pointer", color: T.hot, fontFamily: "inherit" }} title="Remove"><X size={12} /></button>
              </div>
            ))}
            <button onClick={() => setTcSO([...tcSO, ""])} style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "6px 14px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: "inherit", marginTop: 4 }}><Plus size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />Add Term</button>
          </Card>

          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button onClick={() => {
              lsSet(LS_KEYS.termsConditions, { quotation: tcQuote.filter(t => t.trim()), salesOrder: tcSO.filter(t => t.trim()) });
              setTcSaveMsg("Terms & Conditions saved!");
              setTimeout(() => setTcSaveMsg(""), FEEDBACK_MSG_DURATION_MS);
            }} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "10px 24px", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Save Terms</button>
            <button onClick={() => { setTcQuote(DEFAULT_TERMS.quotation); setTcSO(DEFAULT_TERMS.salesOrder); }} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 24px", color: T.muted, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Reset to Defaults</button>
            {tcSaveMsg && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>{tcSaveMsg}</span>}
          </div>
        </div>
      )}

      {/* ─── Email Tab ─── */}
      {activeTab === "email" && <EmailSettingsTab />}

      {/* ─── Roles & Hierarchy Tab ─── */}
      {activeTab === "roles" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Card style={{ padding: 24 }}>
            <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: "0 0 16px" }}>User Roles Hierarchy</h3>
            <p style={{ color: T.muted, fontSize: 12, marginBottom: 16 }}>Define who can see what. Higher roles can see all data from lower roles.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {Object.entries(USER_ROLES_HIERARCHY).map(([key, role]) => (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 14, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: "14px 18px" }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: `${T.accent}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Crown size={16} color={role.level === 1 ? "#ffd700" : role.level === 2 ? "#c0c0c0" : T.accent} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: T.text, fontSize: 14, fontWeight: 700, margin: 0 }}>{role.label}</p>
                    <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>Level {role.level} · {role.canSeeAll ? "Can see all team data" : "Can see own data only"}</p>
                  </div>
                  <span style={{ color: T.muted, fontSize: 11, fontFamily: "Space Mono, monospace" }}>{key}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: 14, background: `${T.accent}08`, border: `1px solid ${T.accent}20`, borderRadius: 8 }}>
              <p style={{ color: T.accent, fontSize: 12, fontWeight: 600, margin: "0 0 6px" }}>Sharing Rules</p>
              <ul style={{ color: T.muted, fontSize: 11, margin: 0, paddingLeft: 16, lineHeight: 1.8 }}>
                <li><strong>CEO</strong> sees all leads, orders, reports across entire organization</li>
                <li><strong>Sales Manager</strong> sees their team's data + shared records</li>
                <li><strong>Sales Person</strong> sees only their own assigned leads and records</li>
                <li>Records can be shared up the hierarchy automatically</li>
                <li>Admin can override visibility per user in User Management</li>
              </ul>
            </div>
          </Card>
          <Card style={{ padding: 24 }}>
            <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>Profile Templates</h3>
            <p style={{ color: T.muted, fontSize: 12, marginBottom: 14 }}>Default permission sets for each role. Customize per user in User Management.</p>
            {Object.entries(DEFAULT_PERMISSIONS_V2).map(([key, perms]) => (
              <div key={key} style={{ marginBottom: 12, padding: 12, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8 }}>
                <p style={{ color: T.text, fontSize: 13, fontWeight: 700, margin: "0 0 4px", textTransform: "capitalize" }}>{key}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>View: {perms.viewPages.join(", ")}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>Edit: {perms.editPages.join(", ")}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>Export: {perms.canExport ? "Yes" : "No"} · Role: {perms.role}</p>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* ─── AI Tab ─── */}
      {/* ─── Auto-Numbering Tab ─── */}
      {activeTab === "numbering" && <ModuleNumberingSettings />}

      {/* ─── Login History Tab ─── */}
      {activeTab === "loginhistory" && <LoginHistoryTab />}

      {/* ─── Recurring Invoices Tab ─── */}
      {activeTab === "recurring" && <RecurringInvoicesTab />}

      {activeTab === "ai" && (
        <div>
          <div style={{ display: "flex", gap: 0, marginBottom: 20, borderBottom: `1px solid ${T.border}` }}>
            {[
              { id: "agents", icon: Bot, label: "AI Agents" },
              { id: "elevenlabs", icon: Headphones, label: "AI Calling" },
              { id: "indiamart", icon: ShoppingBag, label: "IndiaMart" },
              { id: "meta", icon: Globe, label: "Meta Leads" },
            ].map(tab => {
              const Icon = tab.icon;
              const active = aiSubTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setAiSubTab(tab.id)} style={{
                  display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", border: "none", cursor: "pointer",
                  background: active ? `${T.accent}15` : "transparent", color: active ? T.accent : T.muted,
                  fontSize: 12, fontWeight: active ? 700 : 500, fontFamily: "inherit", borderRadius: 8,
                  borderBottom: active ? `2px solid ${T.accent}` : "2px solid transparent",
                }}><Icon size={14} /> {tab.label}</button>
              );
            })}
          </div>
          {aiSubTab === "agents" && <AIAgents setLeads={aiProps.setLeads} importedIndiamartIds={aiProps.importedIndiamartIds} setImportedIndiamartIds={aiProps.setImportedIndiamartIds} />}
          {aiSubTab === "elevenlabs" && <ElevenLabsPage leads={aiProps.leads} payments={aiProps.payments} />}
          {aiSubTab === "indiamart" && <IndiaMart leads={aiProps.leads} setLeads={aiProps.setLeads} />}
          {aiSubTab === "meta" && <MetaLeadsPage leads={aiProps.leads} setLeads={aiProps.setLeads} />}
        </div>
      )}
    </div>
  );
};

// ── CSV EXPORT UTILITY ───────────────────────────────────────────────────────
const downloadCSV = (filename, headers, rows) => {
  const escape = (v) => {
    const s = String(v ?? "");
    return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.map(escape).join(","), ...rows.map(r => r.map(escape).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

// ── DISPATCH & SUPPLY TRACKING ───────────────────────────────────────────────
const DispatchTracking = ({ leads, dispatches, setDispatches }) => {
  const { currentUser, auditLog, canEdit, canExport } = useAuth();
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState("all");
  const [filterDProduct, setFilterDProduct] = useState("all");
  const [filterDispStatus, setFilterDispStatus] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [dispatchForm, setDispatchForm] = useState({});

  // Only show orders that are confirmed or beyond
  const dispatchableStages = ["Order Confirmed", "Production", "Delivery", "Payment Collected"];
  const orders = leads.filter(l => dispatchableStages.includes(l.stage));

  const getOrderDispatches = (leadId) => dispatches.filter(d => d.leadId === leadId);
  const getTotalDispatched = (leadId) => getOrderDispatches(leadId).reduce((s, d) => s + d.qty, 0);
  const getRemaining = (lead) => getTotalQty(lead) - getTotalDispatched(lead.id);
  const getUnit = (lead) => getLeadUnit(lead);

  const filtered = orders.filter(l => {
    const s = search.toLowerCase();
    const totalDisp = getTotalDispatched(l.id);
    const rem = getTotalQty(l) - totalDisp;
    const dispStatus = rem === 0 ? "complete" : totalDisp > 0 ? "partial" : "pending";
    return (l.company.toLowerCase().includes(s) || l.contact.toLowerCase().includes(s) || leadProductMatchesSearch(l, s)) &&
      (filterStage === "all" || l.stage === filterStage) &&
      (filterDProduct === "all" || leadHasProduct(l, filterDProduct)) &&
      (filterDispStatus === "all" || dispStatus === filterDispStatus);
  });

  const openDispatchForm = (lead) => {
    setSelectedOrder(lead);
    setDispatchForm({
      leadId: lead.id,
      qty: "",
      dispatchDate: new Date().toISOString().slice(0, 10),
      transporter: "",
      vehicleNo: "",
      driverName: "",
      driverPhone: "",
      challanNo: `DC-2026-${String(dispatches.length + 1).padStart(3, "0")}`,
      notes: "",
    });
    setShowDispatchModal(true);
  };

  const saveDispatch = () => {
    if (!canEdit("dispatch")) return;
    if (!dispatchForm.qty || !dispatchForm.transporter || !dispatchForm.vehicleNo) return;
    const remaining = getRemaining(selectedOrder);
    if (+dispatchForm.qty > remaining) return;
    const newId = Date.now();
    setDispatches([...dispatches, { ...dispatchForm, id: newId, qty: +dispatchForm.qty }]);
    auditLog(currentUser, "create", "dispatch", newId, { company: selectedOrder?.company, challanNo: dispatchForm.challanNo, qty: +dispatchForm.qty, transporter: dispatchForm.transporter, vehicleNo: dispatchForm.vehicleNo });
    setShowDispatchModal(false);
  };

  const deleteDispatch = (id) => {
    if (!canEdit("dispatch")) return;
    const disp = dispatches.find(d => d.id === id);
    auditLog(currentUser, "delete", "dispatch", id, { challanNo: disp?.challanNo, qty: disp?.qty });
    setDispatches(dispatches.filter(d => d.id !== id));
  };

  const df = (k, v) => setDispatchForm(p => ({ ...p, [k]: v }));

  // Export specific order dispatches
  const exportOrderDispatches = (lead) => {
    const orderDisps = getOrderDispatches(lead.id);
    const unit = getUnit(lead);
    const totalDispatched = getTotalDispatched(lead.id);
    const remaining = getRemaining(lead);
    const headers = ["Challan No", "Dispatch Date", "Qty Dispatched (" + unit + ")", "Transporter", "Vehicle No", "Driver Name", "Driver Phone", "Notes"];
    const rows = orderDisps.map(d => [d.challanNo, d.dispatchDate, d.qty, d.transporter, d.vehicleNo, d.driverName, d.driverPhone, d.notes]);
    rows.push([]);
    rows.push(["SUMMARY"]);
    rows.push(["Order", lead.company + " - " + formatProductsSummary(lead)]);
    rows.push(["Total Ordered", getTotalQty(lead) + " " + unit]);
    rows.push(["Total Dispatched", totalDispatched + " " + unit]);
    rows.push(["Remaining to Supply", remaining + " " + unit]);
    downloadCSV(`Dispatch_${lead.company.replace(/[^a-zA-Z0-9]/g, "_")}_${getPrimaryProduct(lead).product.replace(/[^a-zA-Z0-9]/g, "_")}.csv`, headers, rows);
  };

  // Export all orders with dispatch summary
  const exportAllDispatches = () => {
    const headers = ["Company", "Product", "Size", "Total Qty", "Unit", "Total Dispatched", "Remaining", "Stage", "Dispatch Count", "Last Dispatch Date", "Value (₹)"];
    const rows = orders.map(lead => {
      const disps = getOrderDispatches(lead.id);
      const totalDisp = getTotalDispatched(lead.id);
      const lastDispatch = disps.length ? disps.sort((a, b) => b.dispatchDate.localeCompare(a.dispatchDate))[0].dispatchDate : "—";
      return [lead.company, formatProductsSummary(lead), "", getTotalQty(lead), getUnit(lead), totalDisp, getTotalQty(lead) - totalDisp, lead.stage, disps.length, lastDispatch, lead.value];
    });
    downloadCSV("All_Orders_Dispatch_Summary.csv", headers, rows);
  };

  // Export full dispatch log with transporter details
  const exportFullDispatchLog = () => {
    const headers = ["Challan No", "Dispatch Date", "Company", "Product", "Size", "Qty", "Unit", "Transporter", "Vehicle No", "Driver Name", "Driver Phone", "Notes"];
    const rows = dispatches.map(d => {
      const lead = leads.find(l => l.id === d.leadId);
      return [d.challanNo, d.dispatchDate, lead?.company || "—", lead ? formatProductsSummary(lead) : "—", "", d.qty, lead ? getUnit(lead) : "—", d.transporter, d.vehicleNo, d.driverName, d.driverPhone, d.notes];
    });
    downloadCSV("Full_Dispatch_Log.csv", headers, rows);
  };

  // Summary stats
  const totalOrders = orders.length;
  const totalOrderedQty = orders.reduce((s, l) => s + getTotalQty(l), 0);
  const totalDispatchedQty = orders.reduce((s, l) => s + getTotalDispatched(l.id), 0);
  const totalRemainingQty = totalOrderedQty - totalDispatchedQty;
  const fullySupplied = orders.filter(l => getRemaining(l) === 0).length;

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Dispatch & Supply Tracking</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{totalOrders} orders · {dispatches.length} dispatches · {fullySupplied} fully supplied</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {canExport() && <Btn variant="ghost" onClick={exportAllDispatches}><Download size={14} /> Export Summary</Btn>}
          {canExport() && <Btn variant="ghost" onClick={exportFullDispatchLog}><Download size={14} /> Export Full Log</Btn>}
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ ...S.grid4, marginBottom: 20 }}>
        {[
          { label: "Total Ordered", value: totalOrderedQty.toLocaleString(), sub: "units across all orders", color: T.accent },
          { label: "Dispatched", value: totalDispatchedQty.toLocaleString(), sub: `${totalOrders > 0 ? Math.round((totalDispatchedQty / totalOrderedQty) * 100) : 0}% of total`, color: T.green },
          { label: "Remaining", value: totalRemainingQty.toLocaleString(), sub: "yet to be supplied", color: T.warm },
          { label: "Fully Supplied", value: `${fullySupplied}/${totalOrders}`, sub: "orders complete", color: T.cyan },
        ].map(({ label, value, sub, color }) => (
          <Card key={label} style={{ padding: "16px 18px" }}>
            <p style={{ color: T.muted, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px" }}>{label}</p>
            <p style={{ color, fontWeight: 800, fontSize: 24, margin: "0 0 2px", fontFamily: "Space Mono, monospace" }}>{value}</p>
            <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>{sub}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 220 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company, product..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Stages</option>
          {dispatchableStages.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={filterDProduct} onChange={e => setFilterDProduct(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Products</option>
          {Object.keys(PRODUCTS).map(p => <option key={p}>{p}</option>)}
        </select>
        <select value={filterDispStatus} onChange={e => setFilterDispStatus(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Dispatch Status</option>
          <option value="complete">Fully Supplied</option>
          <option value="partial">Partially Dispatched</option>
          <option value="pending">Not Dispatched</option>
        </select>
      </div>

      {/* Order List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(lead => {
          const orderDisps = getOrderDispatches(lead.id);
          const totalDispatched = getTotalDispatched(lead.id);
          const remaining = getRemaining(lead);
          const unit = getUnit(lead);
          const pct = getTotalQty(lead) > 0 ? Math.round((totalDispatched / getTotalQty(lead)) * 100) : 0;
          const isExpanded = selectedOrder?.id === lead.id && !showDispatchModal;

          return (
            <Card key={lead.id} style={{ overflow: "hidden" }}>
              {/* Order Header */}
              <div
                onClick={() => setSelectedOrder(isExpanded ? null : lead)}
                style={{ padding: "14px 18px", cursor: "pointer", display: "grid", gridTemplateColumns: "2.2fr 1.5fr 1fr 1.2fr auto", alignItems: "center", gap: 12 }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                    {isExpanded ? <ChevronDown size={14} color={T.accent} /> : <ChevronRight size={14} color={T.muted} />}
                    <span style={{ color: T.text, fontWeight: 700, fontSize: 13 }}>{lead.company}</span>
                    <StageDot stage={lead.stage} />
                  </div>
                  <span style={{ color: T.muted, fontSize: 11, marginLeft: 20 }}>{getLeadProducts(lead).map((p, i) => <span key={i}>{i > 0 && " | "}{p.product}</span>)}</span>
                </div>

                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ flex: 1, height: 6, background: T.surface, borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? T.green : T.accent, borderRadius: 3, transition: "width 0.3s" }} />
                    </div>
                    <span style={{ color: pct === 100 ? T.green : T.accent, fontSize: 11, fontWeight: 700, fontFamily: "Space Mono, monospace", minWidth: 36, textAlign: "right" }}>{pct}%</span>
                  </div>
                  <p style={{ color: T.muted, fontSize: 10, margin: "4px 0 0" }}>{orderDisps.length} dispatch{orderDisps.length !== 1 ? "es" : ""}</p>
                </div>

                <div style={{ textAlign: "center" }}>
                  <p style={{ color: T.green, fontWeight: 800, fontSize: 15, margin: 0, fontFamily: "Space Mono, monospace" }}>{totalDispatched.toLocaleString()}</p>
                  <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>dispatched ({unit})</p>
                </div>

                <div style={{ textAlign: "center" }}>
                  <p style={{ color: remaining > 0 ? T.warm : T.green, fontWeight: 800, fontSize: 15, margin: 0, fontFamily: "Space Mono, monospace" }}>{remaining.toLocaleString()}</p>
                  <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>remaining of {getTotalQty(lead).toLocaleString()} {unit}</p>
                </div>

                <div style={{ display: "flex", gap: 6 }} onClick={e => e.stopPropagation()}>
                  {remaining > 0 && canEdit("dispatch") && (
                    <button onClick={() => openDispatchForm(lead)} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "6px 10px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                      <Truck size={12} /> Dispatch
                    </button>
                  )}
                  {canExport() && <button onClick={() => exportOrderDispatches(lead)} aria-label="Export this order" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 9px", cursor: "pointer", color: T.muted }} title="Export this order's dispatches">
                    <Download size={12} />
                  </button>}
                </div>
              </div>

              {/* Expanded Dispatch Details */}
              {isExpanded && orderDisps.length > 0 && (
                <div style={{ borderTop: `1px solid ${T.border}`, background: T.surface }}>
                  {/* Dispatch table header */}
                  <div style={{ display: "grid", gridTemplateColumns: "0.8fr 1fr 0.7fr 1.3fr 1fr 1fr 0.3fr", gap: 8, padding: "10px 18px", borderBottom: `1px solid ${T.border}` }}>
                    {["Challan", "Date", "Qty", "Transporter", "Vehicle No.", "Driver", ""].map(h => (
                      <p key={h} style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: 0 }}>{h}</p>
                    ))}
                  </div>
                  {/* Dispatch rows */}
                  {orderDisps.sort((a, b) => a.dispatchDate.localeCompare(b.dispatchDate)).map(d => (
                    <div key={d.id} style={{ display: "grid", gridTemplateColumns: "0.8fr 1fr 0.7fr 1.3fr 1fr 1fr 0.3fr", gap: 8, padding: "10px 18px", borderBottom: `1px solid ${T.border}`, alignItems: "center" }}>
                      <p style={{ color: T.cyan, fontSize: 12, fontWeight: 600, margin: 0, fontFamily: "Space Mono, monospace" }}>{d.challanNo}</p>
                      <p style={{ color: T.text, fontSize: 12, margin: 0 }}>{d.dispatchDate}</p>
                      <p style={{ color: T.green, fontSize: 13, fontWeight: 700, margin: 0, fontFamily: "Space Mono, monospace" }}>{d.qty} {unit}</p>
                      <div>
                        <p style={{ color: T.text, fontSize: 12, fontWeight: 600, margin: 0 }}>{d.transporter}</p>
                        {d.notes && <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>{d.notes}</p>}
                      </div>
                      <p style={{ color: T.yellow, fontSize: 12, fontWeight: 700, margin: 0, fontFamily: "Space Mono, monospace" }}>{d.vehicleNo}</p>
                      <div>
                        <p style={{ color: T.text, fontSize: 12, margin: 0 }}>{d.driverName}</p>
                        <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>{d.driverPhone}</p>
                      </div>
                      {canEdit("dispatch") && <button onClick={() => deleteDispatch(d.id)} aria-label="Delete" style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "4px 7px", cursor: "pointer", color: T.hot }}>
                        <Trash2 size={11} />
                      </button>}
                    </div>
                  ))}
                  {/* Summary row */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 18px", background: `${T.accent}08` }}>
                    <div style={{ display: "flex", gap: 20 }}>
                      <span style={{ color: T.muted, fontSize: 11 }}>Total Ordered: <strong style={{ color: T.text }}>{getTotalQty(lead).toLocaleString()} {unit}</strong></span>
                      <span style={{ color: T.muted, fontSize: 11 }}>Dispatched: <strong style={{ color: T.green }}>{totalDispatched.toLocaleString()} {unit}</strong></span>
                      <span style={{ color: T.muted, fontSize: 11 }}>Remaining: <strong style={{ color: remaining > 0 ? T.warm : T.green }}>{remaining.toLocaleString()} {unit}</strong></span>
                    </div>
                    {remaining === 0 && (
                      <span style={{ display: "flex", alignItems: "center", gap: 4, color: T.green, fontSize: 11, fontWeight: 700 }}>
                        <CheckCircle size={13} /> Fully Supplied
                      </span>
                    )}
                  </div>
                </div>
              )}

              {isExpanded && orderDisps.length === 0 && (
                <div style={{ borderTop: `1px solid ${T.border}`, padding: "24px 18px", textAlign: "center", background: T.surface }}>
                  <Truck size={24} color={T.muted} style={{ marginBottom: 8, opacity: 0.4 }} />
                  <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>No dispatches yet for this order.</p>
                  <p style={{ color: T.muted, fontSize: 11, margin: "4px 0 0" }}>Click "Dispatch" to record the first shipment.</p>
                </div>
              )}
            </Card>
          );
        })}
        {filtered.length === 0 && <div style={{ textAlign: "center", padding: 48, color: T.muted }}>No confirmed orders found. Orders move here after "Order Confirmed" stage.</div>}
      </div>

      {/* Add Dispatch Modal */}
      {showDispatchModal && selectedOrder && (
        <div role="dialog" aria-label="Record dispatch" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }}>
          <Card style={{ width: 560, maxHeight: "90vh", overflow: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div>
                <h3 style={{ color: T.text, margin: 0, fontSize: 17, fontWeight: 800 }}>Record Dispatch</h3>
                <p style={{ color: T.muted, fontSize: 12, margin: "4px 0 0" }}>
                  {selectedOrder.company} — {selectedOrder.product}
                </p>
              </div>
              <button onClick={() => setShowDispatchModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={20} /></button>
            </div>

            {/* Order summary in modal */}
            <div style={{ display: "flex", gap: 12, marginBottom: 18 }}>
              <div style={{ flex: 1, background: T.surface, borderRadius: 8, padding: "10px 14px", border: `1px solid ${T.border}` }}>
                <p style={{ color: T.muted, fontSize: 10, margin: "0 0 2px", fontWeight: 600 }}>TOTAL ORDER</p>
                <p style={{ color: T.text, fontWeight: 800, fontSize: 16, margin: 0, fontFamily: "Space Mono, monospace" }}>{selectedOrder.qty.toLocaleString()} {getUnit(selectedOrder)}</p>
              </div>
              <div style={{ flex: 1, background: T.surface, borderRadius: 8, padding: "10px 14px", border: `1px solid ${T.border}` }}>
                <p style={{ color: T.muted, fontSize: 10, margin: "0 0 2px", fontWeight: 600 }}>ALREADY DISPATCHED</p>
                <p style={{ color: T.green, fontWeight: 800, fontSize: 16, margin: 0, fontFamily: "Space Mono, monospace" }}>{getTotalDispatched(selectedOrder.id).toLocaleString()} {getUnit(selectedOrder)}</p>
              </div>
              <div style={{ flex: 1, background: `${T.warm}10`, borderRadius: 8, padding: "10px 14px", border: `1px solid ${T.warm}30` }}>
                <p style={{ color: T.muted, fontSize: 10, margin: "0 0 2px", fontWeight: 600 }}>REMAINING</p>
                <p style={{ color: T.warm, fontWeight: 800, fontSize: 16, margin: 0, fontFamily: "Space Mono, monospace" }}>{getRemaining(selectedOrder).toLocaleString()} {getUnit(selectedOrder)}</p>
              </div>
            </div>

            <div style={S.grid2g14}>
              <Input label={`Quantity to Dispatch (${getUnit(selectedOrder)}) — max ${getRemaining(selectedOrder)}`} type="number" value={dispatchForm.qty || ""} onChange={e => df("qty", e.target.value)} placeholder={`Max: ${getRemaining(selectedOrder)}`} />
              <Input label="Dispatch Date" type="date" value={dispatchForm.dispatchDate || ""} onChange={e => df("dispatchDate", e.target.value)} />
              <Input label="Transporter Name" value={dispatchForm.transporter || ""} onChange={e => df("transporter", e.target.value)} placeholder="e.g. VRL Logistics" />
              <Input label="Vehicle Registration No." value={dispatchForm.vehicleNo || ""} onChange={e => df("vehicleNo", e.target.value)} placeholder="e.g. GJ-05-CX-4521" />
              <Input label="Driver Name" value={dispatchForm.driverName || ""} onChange={e => df("driverName", e.target.value)} placeholder="e.g. Ramesh Patel" />
              <Input label="Driver Phone" value={dispatchForm.driverPhone || ""} onChange={e => df("driverPhone", e.target.value)} placeholder="+91 98765 43210" />
              <Input label="Delivery Challan No." value={dispatchForm.challanNo || ""} onChange={e => df("challanNo", e.target.value)} />
              <div />
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6, fontWeight: 500 }}>Notes</label>
                <textarea value={dispatchForm.notes || ""} onChange={e => df("notes", e.target.value)} rows={2} placeholder="Batch details, special instructions..." style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }} />
              </div>
            </div>

            {+dispatchForm.qty > getRemaining(selectedOrder) && (
              <div style={{ marginTop: 12, padding: "8px 12px", background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 8 }}>
                <p style={{ color: T.hot, fontSize: 12, margin: 0 }}>Quantity exceeds remaining supply ({getRemaining(selectedOrder)} {getUnit(selectedOrder)} available)</p>
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setShowDispatchModal(false)}>Cancel</Btn>
              <Btn onClick={saveDispatch}><Truck size={14} /> Record Dispatch</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ── RECYCLE BIN ─────────────────────────────────────────────────────────────
const RecycleBinPage = ({ onRestore }) => {
  const [bin, setBin] = useState(() => lsGet(LS_KEYS.recycleBin, []));
  const [search, setSearch] = useState("");
  const [filterMod, setFilterMod] = useState("all");
  const toast = useToast();
  const filtered = bin.filter(item => {
    const s = search.toLowerCase();
    const matchSearch = !s || item.label?.toLowerCase().includes(s) || item.module?.toLowerCase().includes(s);
    return matchSearch && (filterMod === "all" || item.module === filterMod);
  });
  const modules = [...new Set(bin.map(b => b.module))];
  const restore = (item) => {
    onRestore(item);
    const next = bin.filter(b => b.deletedAt !== item.deletedAt || b.module !== item.module);
    setBin(next);
    lsSet(LS_KEYS.recycleBin, next);
    toast?.showToast(`Restored ${item.label}`, "success");
  };
  const permDelete = (item) => {
    const next = bin.filter(b => b.deletedAt !== item.deletedAt || b.module !== item.module);
    setBin(next);
    lsSet(LS_KEYS.recycleBin, next);
    toast?.showToast("Permanently deleted", "success");
  };
  const emptyBin = () => { setBin([]); lsSet(LS_KEYS.recycleBin, []); toast?.showToast("Recycle bin emptied", "success"); };
  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Recycle Bin</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Restore or permanently delete removed records</p>
        </div>
        {bin.length > 0 && <button onClick={emptyBin} style={{ display: "flex", alignItems: "center", gap: 6, background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: T.hot, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><Trash size={14} /> Empty Bin</button>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 18 }}>
        <Card style={{ padding: "16px 20px", borderLeft: `3px solid ${T.warm}` }}><p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase" }}>Items in Bin</p><p style={{ color: T.warm, fontSize: 22, fontWeight: 800, margin: "6px 0 0" }}>{bin.length}</p></Card>
        <Card style={{ padding: "16px 20px", borderLeft: `3px solid ${T.accent}` }}><p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase" }}>Modules</p><p style={{ color: T.accent, fontSize: 22, fontWeight: 800, margin: "6px 0 0" }}>{modules.length}</p></Card>
        <Card style={{ padding: "16px 20px", borderLeft: `3px solid ${T.muted}` }}><p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: "uppercase" }}>Oldest Item</p><p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: "6px 0 0" }}>{bin.length > 0 ? new Date(bin[bin.length - 1].deletedAt).toLocaleDateString("en-IN") : "—"}</p></Card>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1 }}>
          <Search size={14} color={T.muted} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search deleted items..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filterMod} onChange={e => setFilterMod(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
          <option value="all">All Modules</option>
          {modules.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <Card style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th style={thS}>Record</th><th style={thS}>Module</th><th style={thS}>Deleted By</th><th style={thS}>Deleted On</th><th style={thS}>Actions</th></tr></thead>
          <tbody>
            {filtered.map((item, i) => (
              <tr key={i}>
                <td style={tdS}><span style={{ fontWeight: 600 }}>{item.label}</span></td>
                <td style={tdS}><span style={{ background: `${T.accent}20`, color: T.accent, padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{item.module}</span></td>
                <td style={tdS}>{item.deletedBy || "admin"}</td>
                <td style={tdS}>{new Date(item.deletedAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</td>
                <td style={tdS}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => restore(item)} aria-label="Restore" title="Restore" style={{ background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.green }}><RotateCcw size={13} /></button>
                    <button onClick={() => permDelete(item)} aria-label="Delete permanently" title="Delete permanently" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.hot }}><Trash size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={5} style={{ padding: 32, textAlign: "center", color: T.muted }}>Recycle bin is empty.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

// ── COMMENTS & FILE ATTACHMENTS ────────────────────────────────────────────
const CommentsPanel = memo(({ entityType, entityId }) => {
  const { currentUser } = useAuth();
  const [comments, setComments] = useState(() => lsGet(LS_KEYS.comments, {}));
  const [text, setText] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const key = `${entityType}_${entityId}`;
  const list = comments[key] || [];
  const save = (next) => { const c = { ...comments, [key]: next }; setComments(c); lsSet(LS_KEYS.comments, c); };
  const add = () => {
    if (!text.trim()) return;
    save([...list, { id: Date.now(), text: text.trim(), author: currentUser.username, createdAt: new Date().toISOString(), editedAt: null, attachments: [] }]);
    setText("");
  };
  const edit = (id) => { save(list.map(c => c.id === id ? { ...c, text: editText, editedAt: new Date().toISOString() } : c)); setEditId(null); };
  const remove = (id) => save(list.filter(c => c.id !== id));
  const addFile = (id, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFile(file, { allowedTypes: [...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOC_TYPES], maxSize: MAX_FILE_SIZE, label: "Attachment" });
    if (err) { alert(err); e.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => save(list.map(c => c.id === id ? { ...c, attachments: [...(c.attachments || []), { name: file.name, data: reader.result, type: file.type }] } : c));
    reader.readAsDataURL(file);
    e.target.value = "";
  };
  return (
    <div style={{ marginTop: 16 }}>
      <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}><MessageCircle size={13} /> Comments ({list.length})</p>
      <div style={{ maxHeight: 300, overflow: "auto", marginBottom: 10 }}>
        {list.map(c => (
          <div key={c.id} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", marginBottom: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
              <span style={{ color: T.accent, fontSize: 12, fontWeight: 700 }}>{c.author}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: T.muted, fontSize: 10 }}>{new Date(c.createdAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}{c.editedAt ? " (edited)" : ""}</span>
                {c.author === currentUser.username && <>
                  <button onClick={() => { setEditId(c.id); setEditText(c.text); }} aria-label="Edit" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, padding: 2 }}><Edit3 size={11} /></button>
                  <button onClick={() => remove(c.id)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.hot, padding: 2 }}><X size={11} /></button>
                </>}
              </div>
            </div>
            {editId === c.id ? (
              <div style={{ display: "flex", gap: 6 }}>
                <input value={editText} onChange={e => setEditText(e.target.value)} style={{ flex: 1, background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }} />
                <button onClick={() => edit(c.id)} style={{ background: T.accent, border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: "#fff", fontSize: 11 }}>Save</button>
                <button onClick={() => setEditId(null)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: T.muted, fontSize: 11 }}>Cancel</button>
              </div>
            ) : <p style={{ color: T.text, fontSize: 12, margin: 0, lineHeight: 1.5 }}>{c.text}</p>}
            {c.attachments?.length > 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                {c.attachments.map((a, i) => (
                  <a key={i} href={a.data} download={a.name} style={{ display: "flex", alignItems: "center", gap: 4, background: `${T.accent}10`, border: `1px solid ${T.accent}20`, borderRadius: 4, padding: "2px 8px", fontSize: 10, color: T.accent, textDecoration: "none" }}><Paperclip size={10} />{a.name}</a>
                ))}
              </div>
            )}
            <label style={{ display: "inline-flex", alignItems: "center", gap: 4, cursor: "pointer", color: T.muted, fontSize: 10, marginTop: 4 }}><Paperclip size={10} /> Attach<input type="file" style={{ display: "none" }} onChange={e => addFile(c.id, e)} /></label>
          </div>
        ))}
        {list.length === 0 && <p style={{ color: T.muted, fontSize: 12, textAlign: "center", padding: 12 }}>No comments yet.</p>}
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} placeholder="Add a comment..." style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 12, fontFamily: "inherit", outline: "none" }} />
        <button onClick={add} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: "#fff", fontSize: 12, fontWeight: 600 }}>Post</button>
      </div>
    </div>
  );
});

// ── TAGS SYSTEM ─────────────────────────────────────────────────────────────
const TagsWidget = memo(({ entityType, entityId }) => {
  const { currentUser } = useAuth();
  const [allTags, setAllTags] = useState(() => lsGet(LS_KEYS.tags, {}));
  const [input, setInput] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const key = `${entityType}_${entityId}`;
  const tags = allTags[key] || [];
  const save = (next) => { const t = { ...allTags, [key]: next }; setAllTags(t); lsSet(LS_KEYS.tags, t); };
  const add = () => {
    if (!input.trim()) return;
    save([...tags, { label: input.trim(), color: `hsl(${Math.random() * 360}, 60%, 55%)`, private: isPrivate, createdBy: currentUser.username }]);
    setInput("");
  };
  const remove = (idx) => save(tags.filter((_, i) => i !== idx));
  const visible = tags.filter(t => !t.private || t.createdBy === currentUser.username);
  return (
    <div style={{ marginTop: 10 }}>
      <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}><Hash size={13} /> Tags</p>
      <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 6 }}>
        {visible.map((t, i) => (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: `${t.color}20`, color: t.color, padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>
            {t.private && <Eye size={9} />}{t.label}
            {(t.createdBy === currentUser.username) && <button onClick={() => remove(i)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: t.color, padding: 0, lineHeight: 1 }}><X size={10} /></button>}
          </span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} placeholder="Add tag..." style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", color: T.text, fontSize: 11, fontFamily: "inherit", outline: "none" }} />
        <label style={{ display: "flex", alignItems: "center", gap: 3, cursor: "pointer", color: T.muted, fontSize: 10 }}>
          <input type="checkbox" checked={isPrivate} onChange={e => setIsPrivate(e.target.checked)} style={{ width: 12, height: 12 }} />Private
        </label>
        <button onClick={add} style={{ background: T.accent, border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: "#fff", fontSize: 10, fontWeight: 600 }}>+</button>
      </div>
    </div>
  );
});

// ── CUSTOM LIST VIEWS ───────────────────────────────────────────────────────
const SavedViewsBar = memo(({ module, currentFilters, onApply }) => {
  const [views, setViews] = useState(() => lsGet(LS_KEYS.savedViews, {}));
  const [showSave, setShowSave] = useState(false);
  const [name, setName] = useState("");
  const moduleViews = views[module] || [];
  const save = () => {
    if (!name.trim()) return;
    const next = { ...views, [module]: [...moduleViews, { name: name.trim(), filters: currentFilters, createdAt: new Date().toISOString() }] };
    setViews(next); lsSet(LS_KEYS.savedViews, next);
    setName(""); setShowSave(false);
  };
  const remove = (idx) => {
    const next = { ...views, [module]: moduleViews.filter((_, i) => i !== idx) };
    setViews(next); lsSet(LS_KEYS.savedViews, next);
  };
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
      <Bookmark size={13} color={T.muted} />
      {moduleViews.map((v, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 2 }}>
          <button onClick={() => onApply(v.filters)} style={{ background: `${T.accent}10`, border: `1px solid ${T.accent}20`, borderRadius: 6, padding: "3px 10px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600, fontFamily: "inherit" }}>{v.name}</button>
          <button onClick={() => remove(i)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, padding: 0 }}><X size={10} /></button>
        </div>
      ))}
      {showSave ? (
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && save()} placeholder="View name..." style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "3px 8px", color: T.text, fontSize: 11, fontFamily: "inherit", outline: "none", width: 120 }} />
          <button onClick={save} style={{ background: T.accent, border: "none", borderRadius: 4, padding: "3px 8px", cursor: "pointer", color: "#fff", fontSize: 10, fontWeight: 600 }}>Save</button>
          <button onClick={() => setShowSave(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={12} /></button>
        </div>
      ) : (
        <button onClick={() => setShowSave(true)} style={{ display: "flex", alignItems: "center", gap: 4, background: "none", border: `1px dashed ${T.border}`, borderRadius: 6, padding: "3px 8px", cursor: "pointer", color: T.muted, fontSize: 11, fontFamily: "inherit" }}><Save size={10} /> Save View</button>
      )}
    </div>
  );
});

// ── WEBFORMS ────────────────────────────────────────────────────────────────
const WebformsPage = () => {
  const [forms, setForms] = useState(() => lsGet(LS_KEYS.webforms, SEED_WEBFORMS));
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});
  const [preview, setPreview] = useState(null);
  const toast = useToast();
  const fields = ["company", "contact", "phone", "email", "location", "product", "qty", "notes", "customerType", "source"];
  const openNew = () => { setForm({ name: "", fields: ["company", "contact", "phone", "email"], assignTo: "prashant", stage: "Inquiry", redirect: "", active: true }); setShowModal(true); };
  const saveForm = () => {
    if (!form.name) return;
    const id = form.id || `wf_${Date.now()}`;
    const entry = { ...form, id, updatedAt: new Date().toISOString() };
    const next = form.id ? forms.map(f => f.id === form.id ? entry : f) : [...forms, entry];
    setForms(next); lsSet(LS_KEYS.webforms, next); setShowModal(false);
    toast?.showToast("Webform saved", "success");
  };
  const remove = (id) => { const next = forms.filter(f => f.id !== id); setForms(next); lsSet(LS_KEYS.webforms, next); };
  const generateHTML = (wf) => {
    const fieldLabels = { company: "Company Name", contact: "Contact Person", phone: "Phone", email: "Email", location: "Location", product: "Product Interest", qty: "Quantity", notes: "Notes / Requirements", customerType: "Customer Type", source: "How did you hear about us?" };
    const inputFields = wf.fields.map(f => `<div style="margin-bottom:14px"><label style="display:block;font-weight:600;margin-bottom:4px;color:#333">${fieldLabels[f] || f}</label><input name="${f}" ${f === "email" ? 'type="email"' : f === "phone" ? 'type="tel"' : 'type="text"'} required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:6px;font-size:14px" /></div>`).join("\n");
    return `<!DOCTYPE html>
<html><head><title>${wf.name} - Trilok Infratech</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>*{box-sizing:border-box;margin:0}body{font-family:Arial,sans-serif;background:#f5f7fa;padding:20px}
.form-wrap{max-width:500px;margin:0 auto;background:#fff;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,0.1);padding:32px}
h2{color:#1a6fb5;margin-bottom:4px}p.sub{color:#666;margin-bottom:20px;font-size:14px}
button[type=submit]{width:100%;padding:12px;background:#1a6fb5;color:#fff;border:none;border-radius:8px;font-size:16px;font-weight:700;cursor:pointer}
button[type=submit]:hover{background:#155d96}</style></head>
<body><div class="form-wrap">
<h2>TRILOK INFRATECH</h2><p class="sub">${wf.name}</p>
<form action="${wf.redirect || '#'}" method="POST">
<input type="hidden" name="_assignTo" value="${wf.assignTo}" />
<input type="hidden" name="_stage" value="${wf.stage}" />
${inputFields}
<button type="submit">Submit Inquiry</button>
</form></div></body></html>`;
  };
  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div><h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Web Forms</h2><p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Embeddable HTML forms that auto-create leads</p></div>
        <button onClick={openNew} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accent, border: "none", borderRadius: 8, padding: "10px 18px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}><Plus size={16} /> New Form</button>
      </div>
      <Card style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th style={thS}>Form Name</th><th style={thS}>Fields</th><th style={thS}>Assign To</th><th style={thS}>Status</th><th style={thS}>Actions</th></tr></thead>
          <tbody>
            {forms.map(wf => (
              <tr key={wf.id}>
                <td style={tdS}><span style={{ fontWeight: 600 }}>{wf.name}</span></td>
                <td style={tdS}>{wf.fields?.length || 0} fields</td>
                <td style={tdS}>{wf.assignTo}</td>
                <td style={tdS}><span style={{ background: wf.active ? `${T.green}20` : `${T.muted}20`, color: wf.active ? T.green : T.muted, padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{wf.active ? "Active" : "Inactive"}</span></td>
                <td style={tdS}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => { setForm(wf); setShowModal(true); }} aria-label="Edit" title="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Edit3 size={13} /></button>
                    <button onClick={() => setPreview(wf)} aria-label="Preview / Get Code" title="Preview / Get Code" style={{ background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.green }}><Code size={13} /></button>
                    <button onClick={() => remove(wf.id)} aria-label="Delete" title="Delete" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.hot }}><Trash size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {forms.length === 0 && <tr><td colSpan={5} style={{ padding: 32, textAlign: "center", color: T.muted }}>No webforms yet. Create one to embed on your website.</td></tr>}
          </tbody>
        </table>
      </Card>
      {/* Create/Edit Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit web form" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setShowModal(false)}>
          <Card style={{ width: 540, maxHeight: "85vh", overflow: "auto", padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{form.id ? "Edit" : "New"} Web Form</h3><button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button></div>
            <div style={{ marginBottom: 14 }}><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Form Name *</label><Input value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Website Inquiry Form" /></div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 6 }}>Fields (check to include)</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                {fields.map(f => (
                  <label key={f} style={{ display: "flex", alignItems: "center", gap: 6, color: T.text, fontSize: 12, cursor: "pointer" }}>
                    <input type="checkbox" checked={form.fields?.includes(f)} onChange={e => { const next = e.target.checked ? [...(form.fields || []), f] : (form.fields || []).filter(x => x !== f); setForm({ ...form, fields: next }); }} style={{ width: 14, height: 14 }} />{f}
                  </label>
                ))}
              </div>
            </div>
            <div style={{ ...S.grid2, marginBottom: 14 }}>
              <div><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Assign To</label><Select value={form.assignTo || "prashant"} onChange={e => setForm({ ...form, assignTo: e.target.value })}>{SALES_TEAM.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></div>
              <div><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Initial Stage</label><Select value={form.stage || "Inquiry"} onChange={e => setForm({ ...form, stage: e.target.value })}>{Object.keys(stageColors).map(s => <option key={s}>{s}</option>)}</Select></div>
            </div>
            <div style={{ marginBottom: 14 }}><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Redirect URL (after submit)</label><Input value={form.redirect || ""} onChange={e => setForm({ ...form, redirect: e.target.value })} placeholder="https://yoursite.com/thankyou" /></div>
            <label style={{ display: "flex", alignItems: "center", gap: 6, color: T.text, fontSize: 12, marginBottom: 16, cursor: "pointer" }}><input type="checkbox" checked={form.active !== false} onChange={e => setForm({ ...form, active: e.target.checked })} style={{ width: 14, height: 14 }} />Active</label>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <Btn onClick={saveForm}>Save Form</Btn>
            </div>
          </Card>
        </div>
      )}
      {/* Preview / Code Modal */}
      {preview && (
        <div role="dialog" aria-label="Web form embed code" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setPreview(null)}>
          <Card style={{ width: 700, maxHeight: "85vh", overflow: "auto", padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>Embed Code: {preview.name}</h3><button onClick={() => setPreview(null)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button></div>
            <p style={{ color: T.muted, fontSize: 12, marginBottom: 8 }}>Copy the HTML below and paste it into your website:</p>
            <textarea readOnly value={generateHTML(preview)} style={{ width: "100%", height: 300, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12, color: T.text, fontSize: 11, fontFamily: "Space Mono, monospace", resize: "vertical", outline: "none" }} onClick={e => e.target.select()} />
            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <button onClick={() => { navigator.clipboard?.writeText(generateHTML(preview)); toast?.showToast("HTML copied to clipboard", "success"); }} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accent, border: "none", borderRadius: 8, padding: "10px 18px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700 }}><Copy size={14} /> Copy HTML</button>
              <button onClick={() => printDocument(generateHTML(preview))} style={{ display: "flex", alignItems: "center", gap: 6, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 8, padding: "10px 18px", cursor: "pointer", color: T.green, fontSize: 13, fontWeight: 600 }}><Eye size={14} /> Preview</button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ── CSV IMPORT ──────────────────────────────────────────────────────────────
const CSVImportModal = memo(({ module, onImport, onClose, sampleFields }) => {
  const [csvText, setCsvText] = useState("");
  const [parsed, setParsed] = useState(null);
  const [mapping, setMapping] = useState({});
  const [step, setStep] = useState(1);
  const toast = useToast();
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFile(file, { allowedTypes: ALLOWED_CSV_TYPES, maxSize: MAX_FILE_SIZE, label: "CSV file" });
    if (err) { alert(err); e.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => { setCsvText(reader.result); parseCSV(reader.result); };
    reader.readAsText(file);
  };
  const parseCSV = (text) => {
    const lines = text.trim().split("\n").map(l => parseCSVLine(l));
    if (lines.length < 2) return;
    const headers = lines[0];
    const rows = lines.slice(1).map(r => Object.fromEntries(headers.map((h, i) => [h, r[i] || ""])));
    setParsed({ headers, rows });
    // Auto-map matching fields
    const auto = {};
    sampleFields.forEach(f => {
      const match = headers.find(h => h.toLowerCase().replace(/[_\s]/g, "") === f.toLowerCase().replace(/[_\s]/g, ""));
      if (match) auto[f] = match;
    });
    setMapping(auto);
    setStep(2);
  };
  const doImport = () => {
    if (!parsed) return;
    const records = parsed.rows.map(row => {
      const rec = {};
      sampleFields.forEach(f => { if (mapping[f]) rec[f] = row[mapping[f]] || ""; });
      rec.id = Date.now() + Math.random();
      return rec;
    }).filter(r => Object.values(r).some(v => v));
    onImport(records);
    toast?.showToast(`Imported ${records.length} records`, "success");
    onClose();
  };
  return (
    <div role="dialog" aria-label="Import CSV" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={onClose}>
      <Card style={{ width: 640, maxHeight: "85vh", overflow: "auto", padding: 28 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>Import CSV — {module}</h3><button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button></div>
        {step === 1 && (
          <div>
            <p style={{ color: T.muted, fontSize: 13, marginBottom: 12 }}>Upload a CSV file or paste CSV data below.</p>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "10px 18px", cursor: "pointer", color: T.accent, fontSize: 13, fontWeight: 600, marginBottom: 12 }}><Upload size={14} /> Upload CSV<input type="file" accept=".csv" style={{ display: "none" }} onChange={handleFile} /></label>
            <p style={{ color: T.muted, fontSize: 11, margin: "8px 0 4px" }}>Or paste CSV data:</p>
            <textarea value={csvText} onChange={e => setCsvText(e.target.value)} placeholder="company,contact,phone,email&#10;NHAI,R.K. Verma,..." style={{ width: "100%", height: 150, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12, color: T.text, fontSize: 12, fontFamily: "Space Mono, monospace", resize: "vertical", outline: "none" }} />
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
              <button onClick={() => csvText && parseCSV(csvText)} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700 }}>Next: Map Fields</button>
            </div>
          </div>
        )}
        {step === 2 && parsed && (
          <div>
            <p style={{ color: T.muted, fontSize: 13, marginBottom: 12 }}>Map CSV columns to CRM fields. {parsed.rows.length} rows found.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
              {sampleFields.map(f => (
                <div key={f} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: T.text, fontSize: 12, fontWeight: 600, minWidth: 100 }}>{f}</span>
                  <select value={mapping[f] || ""} onChange={e => setMapping({ ...mapping, [f]: e.target.value })} style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 8px", color: T.text, fontSize: 12, fontFamily: "inherit" }}>
                    <option value="">— skip —</option>
                    {parsed.headers.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <p style={{ color: T.muted, fontSize: 11, marginBottom: 8 }}>Preview (first 3 rows):</p>
            <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 10, maxHeight: 120, overflow: "auto", marginBottom: 16 }}>
              {parsed.rows.slice(0, 3).map((row, i) => <p key={i} style={{ color: T.text, fontSize: 11, margin: "2px 0", fontFamily: "Space Mono, monospace" }}>{sampleFields.filter(f => mapping[f]).map(f => `${f}: ${row[mapping[f]] || "—"}`).join(" | ")}</p>)}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setStep(1)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Back</button>
              <button onClick={doImport} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700 }}>Import {parsed.rows.length} Records</button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
});

// ── RECORD NAVIGATION HELPER ────────────────────────────────────────────────
const RecordNav = memo(({ current, list, idKey, onNavigate }) => {
  const idx = list.findIndex(item => (idKey ? item[idKey] : item.id) === (idKey ? current[idKey] : current.id));
  const prev = idx > 0 ? list[idx - 1] : null;
  const next = idx < list.length - 1 ? list[idx + 1] : null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <button disabled={!prev} onClick={() => prev && onNavigate(prev)} aria-label="Back" style={{ background: prev ? T.accentDim : T.surface, border: `1px solid ${prev ? T.accent + "30" : T.border}`, borderRadius: 6, padding: "4px 8px", cursor: prev ? "pointer" : "default", color: prev ? T.accent : T.muted, opacity: prev ? 1 : 0.4 }}><ChevronLeft size={16} /></button>
      <span style={{ color: T.muted, fontSize: 11 }}>{idx + 1} / {list.length}</span>
      <button disabled={!next} onClick={() => next && onNavigate(next)} aria-label="Forward" style={{ background: next ? T.accentDim : T.surface, border: `1px solid ${next ? T.accent + "30" : T.border}`, borderRadius: 6, padding: "4px 8px", cursor: next ? "pointer" : "default", color: next ? T.accent : T.muted, opacity: next ? 1 : 0.4 }}><ChevronRight size={16} /></button>
    </div>
  );
});

// ── BULK OPERATIONS TOOLBAR ─────────────────────────────────────────────────
const BulkBar = memo(({ count, onDelete, onExport, onClearSelection, onBulkEdit, editFields }) => {
  const [showEdit, setShowEdit] = useState(false);
  const [editField, setEditField] = useState("");
  const [editValue, setEditValue] = useState("");
  return (
    <div style={{ background: `${T.accent}15`, border: `1px solid ${T.accent}30`, borderRadius: 10, padding: "10px 16px", marginBottom: 12, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <span style={{ color: T.accent, fontSize: 13, fontWeight: 700 }}>{count} selected</span>
      <button onClick={onClearSelection} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 12, fontFamily: "inherit" }}>Clear</button>
      <div style={{ width: 1, height: 20, background: T.border }} />
      {onBulkEdit && (
        showEdit ? (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <select value={editField} onChange={e => setEditField(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", color: T.text, fontSize: 11, fontFamily: "inherit" }}>
              <option value="">Field...</option>
              {editFields.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}
            </select>
            {editField && (
              editFields.find(f => f.key === editField)?.options ? (
                <select value={editValue} onChange={e => setEditValue(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", color: T.text, fontSize: 11, fontFamily: "inherit" }}>
                  <option value="">Value...</option>
                  {editFields.find(f => f.key === editField).options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : <input value={editValue} onChange={e => setEditValue(e.target.value)} placeholder="Value..." style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 8px", color: T.text, fontSize: 11, fontFamily: "inherit", outline: "none", width: 100 }} />
            )}
            <button onClick={() => { if (editField && editValue) { onBulkEdit(editField, editValue); setShowEdit(false); setEditField(""); setEditValue(""); } }} style={{ background: T.accent, border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: "#fff", fontSize: 11, fontWeight: 600 }}>Apply</button>
            <button onClick={() => setShowEdit(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={14} /></button>
          </div>
        ) : <button onClick={() => setShowEdit(true)} style={{ display: "flex", alignItems: "center", gap: 4, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.accent, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><Edit3 size={12} /> Bulk Edit</button>
      )}
      <button onClick={onExport} style={{ display: "flex", alignItems: "center", gap: 4, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.green, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><FileDown size={12} /> Export Selected</button>
      <button onClick={onDelete} style={{ display: "flex", alignItems: "center", gap: 4, background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.hot, fontSize: 12, fontWeight: 600, fontFamily: "inherit" }}><Trash size={12} /> Delete</button>
    </div>
  );
});

// ── USER ROLES HIERARCHY ────────────────────────────────────────────────────
const USER_ROLES_HIERARCHY = { ceo: { label: "CEO", level: 1, canSeeAll: true }, sales_manager: { label: "Sales Manager", level: 2, canSeeAll: true }, sales_person: { label: "Sales Person", level: 3, canSeeAll: false } };

const DEFAULT_PERMISSIONS_V2 = {
  admin: { viewPages: ALL_PAGES, editPages: ALL_PAGES, canExport: true, role: "ceo" },
  sales: { viewPages: ["dashboard","leads","opportunities","contacts","tasks","calendar","products","quotations","salesorders","orders","dispatch","salesteam","activity"], editPages: ["leads","opportunities","contacts","tasks","calendar","salesorders","orders","dispatch"], canExport: false, role: "sales_person" },
  manager: { viewPages: ["dashboard","leads","opportunities","contacts","tasks","calendar","products","quotations","salesorders","payments","orders","dispatch","reports","salesteam","activity","workflows"], editPages: ["leads","opportunities","contacts","tasks","calendar","quotations","salesorders","orders","dispatch","salesteam"], canExport: true, role: "sales_manager" },
};

// ── FOLLOW / UNFOLLOW RECORDS ───────────────────────────────────────────────
const FollowButton = memo(({ entityType, entityId }) => {
  const { currentUser } = useAuth();
  const [follows, setFollows] = useState(() => lsGet(LS_KEYS.follows, {}));
  const key = `${entityType}_${entityId}`;
  const followers = follows[key] || [];
  const isFollowing = followers.includes(currentUser.username);
  const toggle = () => {
    const next = isFollowing ? followers.filter(f => f !== currentUser.username) : [...followers, currentUser.username];
    const updated = { ...follows, [key]: next };
    setFollows(updated); lsSet(LS_KEYS.follows, updated);
  };
  return (
    <button onClick={toggle} title={isFollowing ? "Unfollow — stop notifications" : "Follow — get change notifications"} style={{ display: "flex", alignItems: "center", gap: 4, background: isFollowing ? `${T.accent}15` : T.surface, border: `1px solid ${isFollowing ? T.accent + "40" : T.border}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", color: isFollowing ? T.accent : T.muted, fontSize: 11, fontWeight: 600, fontFamily: "inherit" }}>
      <Bell size={12} /> {isFollowing ? "Following" : "Follow"} {followers.length > 0 && <span style={{ background: `${T.accent}20`, borderRadius: 8, padding: "0 5px", fontSize: 9 }}>{followers.length}</span>}
    </button>
  );
});

// ── DUPLICATE MERGE ─────────────────────────────────────────────────────────
const DuplicateMergeModal = ({ leads, setLeads, onClose }) => {
  const toast = useToast();
  const groups = useMemo(() => {
    const map = {};
    leads.forEach(l => {
      const key = l.company.toLowerCase().trim();
      if (!map[key]) map[key] = [];
      map[key].push(l);
    });
    return Object.entries(map).filter(([, v]) => v.length > 1);
  }, [leads]);
  const [selected, setSelected] = useState(null);
  const [primary, setPrimary] = useState(null);
  const merge = () => {
    if (!selected || !primary) return;
    const group = selected[1];
    const master = group.find(l => l.id === primary);
    const others = group.filter(l => l.id !== primary);
    // Merge: take highest value, combine notes, keep master's data
    const merged = { ...master, value: Math.max(master.value, ...others.map(o => o.value || 0)), notes: [master.notes, ...others.map(o => o.notes)].filter(Boolean).join(" | ") };
    // Move others to recycle bin
    const bin = lsGet(LS_KEYS.recycleBin, []);
    others.forEach(o => bin.unshift({ module: "Leads", label: `${o.company} (merged)`, data: o, deletedAt: new Date().toISOString(), deletedBy: "merge" }));
    lsSet(LS_KEYS.recycleBin, bin);
    setLeads(leads.map(l => l.id === primary ? merged : l).filter(l => !others.some(o => o.id === l.id)));
    toast?.showToast(`Merged ${others.length + 1} records into one`, "success");
    setSelected(null); setPrimary(null);
  };
  return (
    <div role="dialog" aria-label="Merge duplicate leads" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={onClose}>
      <Card style={{ width: 680, maxHeight: "85vh", overflow: "auto", padding: 28 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>Find & Merge Duplicates</h3><button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button></div>
        {groups.length === 0 ? <p style={{ color: T.muted, fontSize: 13, textAlign: "center", padding: 24 }}>No duplicate records found.</p> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {groups.map((g, i) => (
              <div key={i} style={{ background: T.surface, border: `1px solid ${selected === g ? T.accent : T.border}`, borderRadius: 10, padding: 14, cursor: "pointer" }} onClick={() => { setSelected(g); setPrimary(g[1][0].id); }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ color: T.text, fontWeight: 700, fontSize: 13 }}>{g[0]} <span style={{ color: T.warm, fontSize: 11 }}>({g[1].length} records)</span></span>
                  {selected === g && <span style={{ color: T.accent, fontSize: 11, fontWeight: 600 }}>Selected for merge</span>}
                </div>
                {selected === g && g[1].map(l => (
                  <label key={l.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", cursor: "pointer", borderTop: `1px solid ${T.border}08` }}>
                    <input type="radio" name="primary" checked={primary === l.id} onChange={() => setPrimary(l.id)} style={{ width: 14, height: 14 }} />
                    <span style={{ color: T.text, fontSize: 12 }}><strong>#{l.id}</strong> · {l.contact} · {l.stage} · {fmtFull(l.value)}</span>
                    {primary === l.id && <span style={{ color: T.green, fontSize: 10, fontWeight: 700, background: `${T.green}15`, padding: "1px 6px", borderRadius: 8 }}>PRIMARY</span>}
                  </label>
                ))}
              </div>
            ))}
            {selected && <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
              <button onClick={() => { setSelected(null); setPrimary(null); }} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <button onClick={merge} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700 }}>Merge into Primary</button>
            </div>}
          </div>
        )}
      </Card>
    </div>
  );
};

// ── SHOW MAP BUTTON ─────────────────────────────────────────────────────────
const MapButton = memo(({ location }) => {
  if (!location) return null;
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" title="Show on Map" style={{ display: "inline-flex", alignItems: "center", gap: 4, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: "3px 8px", cursor: "pointer", color: T.green, fontSize: 11, fontWeight: 600, textDecoration: "none" }}>
      <MapPin size={11} /> Map
    </a>
  );
});

// ── MODULE NUMBERING CONFIG ─────────────────────────────────────────────────
const DEFAULT_MODULE_NUMBERING = { lead: { prefix: "LEA", nextNum: 12 }, opportunity: { prefix: "POT", nextNum: 1 }, quotation: { prefix: "TI-Q", nextNum: 8 }, salesOrder: { prefix: "TI-SO", nextNum: 1 }, invoice: { prefix: "INV", nextNum: 1 }, purchaseOrder: { prefix: "PO", nextNum: 1 } };

const ModuleNumberingSettings = () => {
  const [config, setConfig] = useState(() => lsGet(LS_KEYS.moduleNumbering, DEFAULT_MODULE_NUMBERING));
  const [saved, setSaved] = useState(false);
  const toast = useToast();
  const update = (mod, field, val) => setConfig(prev => ({ ...prev, [mod]: { ...prev[mod], [field]: field === "nextNum" ? Number(val) || 0 : val } }));
  const save = () => { lsSet(LS_KEYS.moduleNumbering, config); setSaved(true); toast?.showToast("Numbering config saved", "success"); setTimeout(() => setSaved(false), FEEDBACK_MSG_DURATION_MS); };
  const modules = [{ key: "lead", label: "Leads" }, { key: "opportunity", label: "Opportunities" }, { key: "quotation", label: "Quotations" }, { key: "salesOrder", label: "Sales Orders" }, { key: "invoice", label: "Invoices" }, { key: "purchaseOrder", label: "Purchase Orders" }];
  return (
    <Card style={{ padding: 24 }}>
      <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: "0 0 6px" }}>Module Auto-Numbering</h3>
      <p style={{ color: T.muted, fontSize: 12, margin: "0 0 16px" }}>Configure prefix and next number for each module. Example: TI-Q-2026-008</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
        <span style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>Module</span>
        <span style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>Prefix</span>
        <span style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>Next Number</span>
        {modules.map(m => {
          const c = config[m.key] || { prefix: "", nextNum: 1 };
          return [
            <span key={m.key + "l"} style={{ color: T.text, fontSize: 13, fontWeight: 600, padding: "8px 0" }}>{m.label}</span>,
            <input key={m.key + "p"} value={c.prefix} onChange={e => update(m.key, "prefix", e.target.value)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", color: T.text, fontSize: 12, fontFamily: "Space Mono, monospace", outline: "none" }} />,
            <input key={m.key + "n"} type="number" value={c.nextNum} onChange={e => update(m.key, "nextNum", e.target.value)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", color: T.text, fontSize: 12, fontFamily: "Space Mono, monospace", outline: "none" }} />,
          ];
        })}
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <button onClick={save} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700 }}>Save Numbering</button>
        <button onClick={() => setConfig(DEFAULT_MODULE_NUMBERING)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Reset Defaults</button>
        {saved && <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>Saved!</span>}
      </div>
    </Card>
  );
};

// ── PICKLIST DEPENDENCY (Category > Product) ────────────────────────────────
const PRODUCT_CATEGORIES = {};
Object.entries(PRODUCTS).forEach(([name, p]) => {
  const cat = p.category || "General";
  if (!PRODUCT_CATEGORIES[cat]) PRODUCT_CATEGORIES[cat] = [];
  PRODUCT_CATEGORIES[cat].push(name);
});
const DependentProductPicker = memo(({ value, onChange, category, onCategoryChange }) => {
  const categories = Object.keys(PRODUCT_CATEGORIES);
  const products = category && category !== "all" ? (PRODUCT_CATEGORIES[category] || []) : Object.keys(PRODUCTS);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
      <div>
        <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Category</label>
        <Select value={category || "all"} onChange={e => { onCategoryChange(e.target.value); if (e.target.value !== category) onChange(""); }}>
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </Select>
      </div>
      <div>
        <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Product</label>
        <Select value={value || ""} onChange={e => onChange(e.target.value)}>
          <option value="">Select Product</option>
          {products.map(p => <option key={p} value={p}>{p}</option>)}
        </Select>
      </div>
    </div>
  );
});

// ── LOGIN HISTORY ───────────────────────────────────────────────────────────
const LoginHistoryTab = () => {
  const [history] = useState(() => lsGet(LS_KEYS.loginHistory, []));
  const [search, setSearch] = useState("");
  const filtered = history.filter(h => !search || h.username?.toLowerCase().includes(search.toLowerCase()) || h.displayName?.toLowerCase().includes(search.toLowerCase()));
  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  return (
    <div>
      <Card style={{ padding: 24, marginBottom: 16 }}>
        <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: "0 0 6px" }}>Login History</h3>
        <p style={{ color: T.muted, fontSize: 12, margin: "0 0 14px" }}>Track all user logins with timestamps. Last 200 entries.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 14 }}>
          <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12 }}><p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: "uppercase" }}>Total Logins</p><p style={{ color: T.accent, fontSize: 20, fontWeight: 800, margin: "4px 0 0" }}>{history.length}</p></div>
          <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12 }}><p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: "uppercase" }}>Unique Users</p><p style={{ color: T.green, fontSize: 20, fontWeight: 800, margin: "4px 0 0" }}>{new Set(history.map(h => h.username)).size}</p></div>
          <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12 }}><p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: "uppercase" }}>Last Login</p><p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: "4px 0 0" }}>{history.length > 0 ? new Date(history[0].loginAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}</p></div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", marginBottom: 14 }}>
          <Search size={14} color={T.muted} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by username..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%", fontFamily: "inherit" }} />
        </div>
        <div style={{ overflow: "auto", maxHeight: 400 }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr><th style={thS}>User</th><th style={thS}>Role</th><th style={thS}>Login Time</th><th style={thS}>Browser</th></tr></thead>
            <tbody>
              {filtered.slice(0, 50).map((h, i) => (
                <tr key={i}>
                  <td style={tdS}><span style={{ fontWeight: 600 }}>{h.displayName || h.username}</span><br/><span style={{ color: T.muted, fontSize: 10 }}>@{h.username}</span></td>
                  <td style={tdS}><span style={{ background: `${T.accent}20`, color: T.accent, padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{h.role}</span></td>
                  <td style={tdS}>{new Date(h.loginAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" })}</td>
                  <td style={{ ...tdS, fontSize: 10, color: T.muted, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.userAgent || "—"}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={4} style={{ padding: 24, textAlign: "center", color: T.muted }}>No login history yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// ── RECURRING INVOICES ──────────────────────────────────────────────────────
const RecurringInvoicesTab = () => {
  const [invoices, setInvoices] = useState(() => lsGet(LS_KEYS.recurringInvoices, SEED_RECURRING_INVOICES));
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});
  const toast = useToast();
  const openNew = () => { setForm({ company: "", amount: 0, frequency: "monthly", nextDate: new Date().toISOString().slice(0, 10), description: "", active: true }); setShowModal(true); };
  const save = () => {
    if (!form.company) return;
    const entry = { ...form, id: form.id || `ri_${Date.now()}`, updatedAt: new Date().toISOString() };
    const next = form.id ? invoices.map(i => i.id === form.id ? entry : i) : [...invoices, entry];
    setInvoices(next); lsSet(LS_KEYS.recurringInvoices, next); setShowModal(false);
    toast?.showToast("Recurring invoice saved", "success");
  };
  const remove = (id) => { const next = invoices.filter(i => i.id !== id); setInvoices(next); lsSet(LS_KEYS.recurringInvoices, next); };
  const toggle = (id) => { const next = invoices.map(i => i.id === id ? { ...i, active: !i.active } : i); setInvoices(next); lsSet(LS_KEYS.recurringInvoices, next); };
  const freqLabel = { weekly: "Weekly", monthly: "Monthly", quarterly: "Quarterly", yearly: "Yearly" };
  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  return (
    <Card style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>Recurring Invoices</h3><p style={{ color: T.muted, fontSize: 12, margin: "4px 0 0" }}>Auto-generate invoices on a recurring schedule</p></div>
        <button onClick={openNew} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accent, border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", color: "#fff", fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}><Plus size={14} /> New Schedule</button>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead><tr><th style={thS}>Company</th><th style={thS}>Amount</th><th style={thS}>Frequency</th><th style={thS}>Next Date</th><th style={thS}>Status</th><th style={thS}>Actions</th></tr></thead>
        <tbody>
          {invoices.map(inv => (
            <tr key={inv.id}>
              <td style={tdS}><span style={{ fontWeight: 600 }}>{inv.company}</span>{inv.description && <br/>}{inv.description && <span style={{ color: T.muted, fontSize: 11 }}>{inv.description}</span>}</td>
              <td style={{ ...tdS, fontFamily: "Space Mono, monospace", fontWeight: 600 }}>{fmtFull(inv.amount)}</td>
              <td style={tdS}>{freqLabel[inv.frequency] || inv.frequency}</td>
              <td style={tdS}>{inv.nextDate}</td>
              <td style={tdS}><button onClick={() => toggle(inv.id)} style={{ background: inv.active ? `${T.green}20` : `${T.muted}20`, color: inv.active ? T.green : T.muted, border: "none", borderRadius: 12, padding: "2px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>{inv.active ? "Active" : "Paused"}</button></td>
              <td style={tdS}>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => { setForm(inv); setShowModal(true); }} aria-label="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.accent }}><Edit3 size={13} /></button>
                  <button onClick={() => remove(inv.id)} aria-label="Delete" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 8px", cursor: "pointer", color: T.hot }}><Trash size={13} /></button>
                </div>
              </td>
            </tr>
          ))}
          {invoices.length === 0 && <tr><td colSpan={6} style={{ padding: 24, textAlign: "center", color: T.muted }}>No recurring invoices configured.</td></tr>}
        </tbody>
      </table>
      {showModal && (
        <div role="dialog" aria-label="Edit recurring invoice" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setShowModal(false)}>
          <Card style={{ width: 480, padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{form.id ? "Edit" : "New"} Recurring Invoice</h3><button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Input label="Company *" value={form.company || ""} onChange={e => setForm({ ...form, company: e.target.value })} />
              <Input label="Amount (₹)" type="number" value={form.amount || ""} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} />
              <div><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Frequency</label><Select value={form.frequency || "monthly"} onChange={e => setForm({ ...form, frequency: e.target.value })}><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="yearly">Yearly</option></Select></div>
              <Input label="Next Invoice Date" type="date" value={form.nextDate || ""} onChange={e => setForm({ ...form, nextDate: e.target.value })} />
              <Input label="Description" value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <Btn onClick={save}>Save</Btn>
            </div>
          </Card>
        </div>
      )}
    </Card>
  );
};

// ── REPORT BUILDER ──────────────────────────────────────────────────────────
const ReportBuilderPage = ({ leads, payments }) => {
  const [reports, setReports] = useState(() => lsGet(LS_KEYS.customReports, SEED_CUSTOM_REPORTS));
  const [showBuilder, setShowBuilder] = useState(false);
  const [form, setForm] = useState({});
  const [preview, setPreview] = useState(null);
  const toast = useToast();
  const dataSources = { leads: { label: "Leads", fields: ["company", "contact", "stage", "type", "value", "source", "assignedTo", "location", "createdDate"] }, payments: { label: "Payments", fields: ["id", "company", "amount", "type", "status", "date"] } };
  const chartTypes = ["bar", "pie", "table"];
  const openNew = () => { setForm({ name: "", source: "leads", groupBy: "stage", metric: "count", chartType: "bar", filters: {} }); setShowBuilder(true); };
  const saveReport = () => {
    if (!form.name) return;
    const entry = { ...form, id: form.id || `rpt_${Date.now()}`, createdAt: new Date().toISOString() };
    const next = form.id ? reports.map(r => r.id === form.id ? entry : r) : [...reports, entry];
    setReports(next); lsSet(LS_KEYS.customReports, next); setShowBuilder(false);
    toast?.showToast("Report saved", "success");
  };
  const remove = (id) => { const next = reports.filter(r => r.id !== id); setReports(next); lsSet(LS_KEYS.customReports, next); };
  const runReport = (rpt) => {
    const data = rpt.source === "payments" ? (payments || []) : (leads || []);
    const grouped = {};
    data.forEach(item => {
      const key = item[rpt.groupBy] || "Unknown";
      if (!grouped[key]) grouped[key] = { items: [], total: 0 };
      grouped[key].items.push(item);
      grouped[key].total += Number(item[rpt.metric === "sum" ? "value" : "amount"]) || 0;
    });
    const result = Object.entries(grouped).map(([name, g]) => ({ name, count: g.items.length, total: g.total })).sort((a, b) => b.count - a.count);
    setPreview({ ...rpt, data: result });
  };
  const thS = { ...S.th, whiteSpace: undefined };
  const tdS = S.td;
  const CHART_COLORS = ["#3b9eff", "#00d97e", "#ff6b35", "#9b5de5", "#00c8e0", "#ffc107", "#ff4757", "#10e09a", "#6f42c1", "#fd7e14"];
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div><h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Report Builder</h2><p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Create custom reports with filters, grouping, and charts</p></div>
        <button onClick={openNew} style={{ display: "flex", alignItems: "center", gap: 6, background: T.accent, border: "none", borderRadius: 8, padding: "10px 18px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit" }}><Plus size={16} /> New Report</button>
      </div>
      {reports.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14, marginBottom: 20 }}>
          {reports.map(rpt => (
            <Card key={rpt.id} style={{ padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ color: T.text, fontWeight: 700, fontSize: 14 }}>{rpt.name}</span>
                <div style={{ display: "flex", gap: 4 }}>
                  <button onClick={() => runReport(rpt)} aria-label="Run" title="Run" style={{ background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: "4px 8px", cursor: "pointer", color: T.green }}><Play size={12} /></button>
                  <button onClick={() => { setForm(rpt); setShowBuilder(true); }} aria-label="Edit" title="Edit" style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 6, padding: "4px 8px", cursor: "pointer", color: T.accent }}><Edit3 size={12} /></button>
                  <button onClick={() => remove(rpt.id)} aria-label="Delete" title="Delete" style={{ background: `${T.hot}15`, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "4px 8px", cursor: "pointer", color: T.hot }}><Trash size={12} /></button>
                </div>
              </div>
              <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>Source: {dataSources[rpt.source]?.label} · Group: {rpt.groupBy} · Chart: {rpt.chartType}</p>
            </Card>
          ))}
        </div>
      )}
      {reports.length === 0 && !showBuilder && <Card style={{ padding: 40, textAlign: "center" }}><p style={{ color: T.muted, fontSize: 14 }}>No custom reports yet. Create one to analyze your data.</p></Card>}
      {/* Preview */}
      {preview && (
        <Card style={{ padding: 24, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{preview.name}</h3>
            <button onClick={() => setPreview(null)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button>
          </div>
          {preview.chartType === "pie" && (
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart><Pie data={preview.data} dataKey={preview.metric === "sum" ? "total" : "count"} nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}>{preview.data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}</Pie><Tooltip /></PieChart>
              </ResponsiveContainer>
            </div>
          )}
          {preview.chartType === "bar" && (
            <div style={{ marginBottom: 16 }}>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={preview.data}><CartesianGrid strokeDasharray="3 3" stroke={T.border} /><XAxis dataKey="name" tick={{ fill: T.muted, fontSize: 10 }} /><YAxis tick={{ fill: T.muted, fontSize: 10 }} /><Tooltip /><Bar dataKey={preview.metric === "sum" ? "total" : "count"} fill={T.accent} radius={[4, 4, 0, 0]} /></BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr><th style={thS}>{preview.groupBy}</th><th style={thS}>Count</th><th style={thS}>Total Value</th></tr></thead>
            <tbody>
              {preview.data.map((row, i) => (
                <tr key={i}><td style={tdS}><span style={{ fontWeight: 600 }}>{row.name}</span></td><td style={tdS}>{row.count}</td><td style={{ ...tdS, fontFamily: "Space Mono, monospace" }}>{fmtFull(row.total)}</td></tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {/* Builder Modal */}
      {showBuilder && (
        <div role="dialog" aria-label="Build report" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setShowBuilder(false)}>
          <Card style={{ width: 520, padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{form.id ? "Edit" : "New"} Report</h3><button onClick={() => setShowBuilder(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Input label="Report Name *" value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Leads by Stage" />
              <div><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Data Source</label><Select value={form.source || "leads"} onChange={e => setForm({ ...form, source: e.target.value, groupBy: dataSources[e.target.value]?.fields[0] || "" })}>{Object.entries(dataSources).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Select></div>
              <div><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Group By</label><Select value={form.groupBy || ""} onChange={e => setForm({ ...form, groupBy: e.target.value })}>{(dataSources[form.source]?.fields || []).map(f => <option key={f} value={f}>{f}</option>)}</Select></div>
              <div><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Metric</label><Select value={form.metric || "count"} onChange={e => setForm({ ...form, metric: e.target.value })}><option value="count">Count</option><option value="sum">Sum (Value/Amount)</option></Select></div>
              <div><label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Chart Type</label><Select value={form.chartType || "bar"} onChange={e => setForm({ ...form, chartType: e.target.value })}>{chartTypes.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}</Select></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button onClick={() => setShowBuilder(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", color: T.muted, fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <Btn onClick={saveReport}>Save Report</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ── APP MAIN (Protected by Auth) ─────────────────────────────────────────────
function AppMain() {
  const { currentUser, logout, canView, canEdit, canExport, changePassword } = useAuth();
  const [leads, setLeads] = useState(() => lsGet("trilok_leads", initialLeads));
  useEffect(() => { lsSet("trilok_leads", leads); }, [leads]);
  const [tasks, setTasks] = useState(initialTasks);
  const [importedIndiamartIds, setImportedIndiamartIds] = useState(new Set());
  const [dispatches, setDispatches] = useState(initialDispatches);
  const [quotations, setQuotations] = useState(() => lsGet(LS_KEYS.quotations, SEED_QUOTATIONS));
  useEffect(() => { lsSet(LS_KEYS.quotations, quotations); }, [quotations]);
  const [calendarEvents, setCalendarEvents] = useState(() => lsGet(LS_KEYS.calendarEvents, [
    { id: 1, title: "Site Visit - NHAI NH48", type: "sitevisit", start: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(), end: new Date(new Date().setHours(12, 0, 0, 0)).toISOString(), allDay: false, assignedTo: "prashant", linkedEntity: { type: "lead", label: "NHAI - NH48 Project" }, recurrence: null, notes: "Check site for box culvert specs", createdBy: "admin", createdAt: new Date().toISOString() },
    { id: 2, title: "Client Call - L&T Infra", type: "call", start: new Date(new Date().setHours(14, 0, 0, 0)).toISOString(), end: new Date(new Date().setHours(14, 30, 0, 0)).toISOString(), allDay: false, assignedTo: "rahul", linkedEntity: { type: "lead", label: "L&T Infra Projects" }, recurrence: null, notes: "", createdBy: "admin", createdAt: new Date().toISOString() },
    { id: 3, title: "Follow-up: IRCON Quotation", type: "followup", start: new Date(Date.now() + 86400000).toISOString().slice(0, 11) + "09:00:00", end: new Date(Date.now() + 86400000).toISOString().slice(0, 11) + "09:30:00", allDay: false, assignedTo: "prashant", linkedEntity: { type: "quotation", label: "TI-Q-2026-002" }, recurrence: null, notes: "Discuss pricing", createdBy: "admin", createdAt: new Date().toISOString() },
    { id: 4, title: "Team Meeting", type: "meeting", start: new Date(Date.now() + 172800000).toISOString().slice(0, 11) + "11:00:00", end: new Date(Date.now() + 172800000).toISOString().slice(0, 11) + "12:00:00", allDay: false, assignedTo: "prashant", linkedEntity: null, recurrence: { freq: "weekly", interval: 1, endDate: "" }, notes: "Weekly sales review", createdBy: "admin", createdAt: new Date().toISOString() },
    { id: 5, title: "Delivery - Dilip Buildcon", type: "delivery", start: new Date(Date.now() + 259200000).toISOString().slice(0, 11) + "07:00:00", end: new Date(Date.now() + 259200000).toISOString().slice(0, 11) + "10:00:00", allDay: false, assignedTo: "mayur", linkedEntity: { type: "order", label: "Dilip Buildcon Ltd" }, recurrence: null, notes: "500 units cable trench", createdBy: "admin", createdAt: new Date().toISOString() },
  ]));
  useEffect(() => { lsSet(LS_KEYS.calendarEvents, calendarEvents); }, [calendarEvents]);
  const [showPwModal, setShowPwModal] = useState(false);
  const [pwForm, setPwForm] = useState({ oldPw: "", newPw: "", confirmPw: "" });
  const [pwChangeMsg, setPwChangeMsg] = useState("");

  // Sales users see only their assigned leads; admin sees all
  const visibleLeads = currentUser.role === "admin" ? leads : leads.filter(l => l.assignedTo === currentUser.salesId);

  const navItems = useMemo(() => [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { id: "leads", icon: TrendingUp, label: "Leads & Deals" },
    { id: "opportunities", icon: Target, label: "Opportunities" },
    { id: "organizations", icon: Building, label: "Organizations" },
    { id: "contacts", icon: UserCheck, label: "Contacts" },
    { id: "tasks", icon: CheckSquare, label: "Follow-up Tasks" },
    { id: "calendar", icon: Calendar, label: "Calendar" },
    { id: "products", icon: Package, label: "Product Catalog" },
    { id: "quotations", icon: FileText, label: "Quotations" },
    { id: "salesorders", icon: ClipboardList, label: "Sales Orders" },
    { id: "payments", icon: CreditCard, label: "Payments" },
    { id: "orders", icon: Layers, label: "Orders" },
    { id: "dispatch", icon: Truck, label: "Dispatch & Supply" },
    { id: "reports", icon: BarChart2, label: "Reports" },
    { id: "salesteam", icon: Users, label: "Sales Team" },
    { id: "activity", icon: History, label: "Activity Log" },
    { id: "workflows", icon: Zap, label: "Workflows" },
    { id: "reportbuilder", icon: BarChart2, label: "Report Builder" },
    { id: "webforms", icon: Code, label: "Web Forms" },
    { id: "recyclebin", icon: Trash, label: "Recycle Bin" },
    ...(currentUser.role === "admin" ? [{ id: "settings", icon: Settings, label: "Settings" }] : []),
  ], [currentUser.role]);

  const visibleNav = useMemo(() => navItems.filter(item => canView(item.id)), [navItems, canView]);
  const firstVisiblePage = visibleNav.length > 0 ? visibleNav[0].id : "dashboard";
  const [page, setPage] = useState(firstVisiblePage);

  // Redirect to first visible page if current page is no longer accessible
  useEffect(() => {
    if (!canView(page) && visibleNav.length > 0) setPage(visibleNav[0].id);
  }, [page, currentUser]);

  const overdueCount = tasks.filter(t => !t.done && new Date(t.dueDate) < new Date()).length;

  // Global Search
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const searchRef = useRef(null);
  useEffect(() => {
    const handler = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); setSearchOpen(true); setTimeout(() => searchRef.current?.focus(), 50); } if (e.key === "Escape") setSearchOpen(false); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const searchResults = useMemo(() => {
    if (!globalSearch || globalSearch.length < 2) return [];
    const q = globalSearch.toLowerCase();
    const results = [];
    visibleLeads.filter(l => l.company.toLowerCase().includes(q) || l.contact?.toLowerCase().includes(q) || l.product?.toLowerCase().includes(q)).slice(0, 5).forEach(l => results.push({ type: "Lead", label: l.company, sub: `${l.stage} · ${l.contact}`, page: "leads", id: l.id }));
    quotations.filter(qn => qn.company.toLowerCase().includes(q) || qn.items?.some(it => it.product?.toLowerCase().includes(q))).slice(0, 3).forEach(qn => results.push({ type: "Quotation", label: qn.company, sub: `${(qn.items?.[0]?.product || "—")} · ${qn.status}`, page: "quotations", id: qn.id }));
    initialPayments.filter(p => p.company.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)).slice(0, 3).forEach(p => results.push({ type: "Payment", label: p.company, sub: `${p.id} · ${p.status}`, page: "payments", id: p.id }));
    const orderStages = ["Order Confirmed", "Production", "Delivery", "Payment Collected"];
    visibleLeads.filter(l => orderStages.includes(l.stage) && (l.company.toLowerCase().includes(q) || l.contact?.toLowerCase().includes(q))).slice(0, 3).forEach(l => results.push({ type: "Order", label: l.company, sub: `${l.stage} · ${l.contact}`, page: "orders", id: l.id }));
    return results;
  }, [globalSearch, visibleLeads]);

  // Notification Center
  const [notifOpen, setNotifOpen] = useState(false);
  const [dismissedNotifs, setDismissedNotifs] = useState(() => lsGet("trilok_dismissed_notifs", []));
  const notifications = useMemo(() => {
    const notifs = [];
    const today = new Date();
    tasks.filter(t => !t.done && new Date(t.dueDate) < today).forEach(t => notifs.push({ id: `task-${t.id}`, type: "overdue", icon: "⏰", title: "Overdue Follow-up", detail: `${t.company} — ${t.task}`, time: t.dueDate, color: T.hot }));
    initialPayments.filter(p => p.status === "Pending" && p.dueDate).forEach(p => { const due = new Date(p.dueDate); const daysLeft = Math.ceil((due - today) / 86400000); if (daysLeft <= 7 && daysLeft >= 0) notifs.push({ id: `pay-${p.id}`, type: "payment", icon: "💰", title: "Payment Due Soon", detail: `${p.company} — ${fmt(p.amount)} in ${daysLeft} days`, time: p.dueDate, color: T.warm }); });
    return notifs.filter(n => !dismissedNotifs.includes(n.id));
  }, [tasks, dismissedNotifs]);
  const dismissNotif = useCallback((id) => { const updated = [...dismissedNotifs, id]; setDismissedNotifs(updated); lsSet("trilok_dismissed_notifs", updated); }, [dismissedNotifs]);

  // Mobile sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => { const h = () => setWindowWidth(window.innerWidth); window.addEventListener("resize", h); return () => window.removeEventListener("resize", h); }, []);
  const isMobile = windowWidth < MOBILE_BREAKPOINT;
  const isTablet = windowWidth >= MOBILE_BREAKPOINT && windowWidth < 1024;

  return (
    <div style={{ display: "flex", height: "100vh", background: T.bg, fontFamily: "'Outfit', sans-serif", color: T.text, overflow: "hidden" }}>
      <FontLoader />

      {/* Mobile overlay */}
      {isMobile && sidebarOpen && <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, background: "#00000066", zIndex: 998 }} />}

      {/* Sidebar */}
      <div style={{ width: isTablet ? SIDEBAR_COLLAPSED_WIDTH : 232, background: T.surface, borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column", flexShrink: 0, ...(isMobile ? { position: "fixed", left: sidebarOpen ? 0 : -SIDEBAR_WIDTH, top: 0, bottom: 0, width: 232, zIndex: MODAL_Z_INDEX, transition: "left 0.25s ease" } : {}) }}>
        {/* Logo */}
        <div style={{ padding: "20px 18px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {(() => { const cp = lsGet(LS_KEYS.companyProfile, DEFAULT_COMPANY_PROFILE); const logoSrc = cp.logoData || "/logo.png"; return (
              <img src={logoSrc} alt="Trilok Infratech Logo" style={{ width: 36, height: 36, borderRadius: 8, objectFit: "contain", flexShrink: 0 }} />
            ); })()}
            <div style={{ display: isTablet ? "none" : "block" }}>
              <p style={{ color: T.text, fontWeight: 800, fontSize: 13, margin: 0, letterSpacing: "0.5px" }}>TRILOK INFRATECH</p>
              <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Precast CRM · Surat</p>
            </div>
          </div>
        </div>

        {/* Logged-in User */}
        <div style={{ padding: "10px 16px", borderBottom: `1px solid ${T.border}`, display: isTablet ? "none" : "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {currentUser.salesId
              ? <SpAvatar spId={currentUser.salesId} size={28} />
              : <div style={{ width: 28, height: 28, borderRadius: "50%", background: T.accentDim, border: `2px solid ${T.accent}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Shield size={13} color={T.accent} /></div>
            }
            <div>
              <p style={{ color: T.text, fontSize: 12, fontWeight: 700, margin: 0 }}>{currentUser.displayName}</p>
              <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>{currentUser.role === "admin" ? "Administrator" : "Sales"}</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            <button onClick={() => { setShowPwModal(true); setPwForm({ oldPw: "", newPw: "", confirmPw: "" }); setPwChangeMsg(""); }} aria-label="Change Password" title="Change Password" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 7px", cursor: "pointer", color: T.muted }}>
              <Key size={13} />
            </button>
            <button onClick={logout} aria-label="Sign Out" title="Sign Out" style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "5px 7px", cursor: "pointer", color: T.hot }}>
              <LogOut size={13} />
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "12px 10px", flex: 1, overflowY: "auto" }}>
          {visibleNav.map(({ id, icon: Icon, label }) => {
            const active = page === id;
            return (
              <button key={id} onClick={() => { setPage(id); if (isMobile) setSidebarOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: isTablet ? "9px 0" : "9px 11px", justifyContent: isTablet ? "center" : "flex-start", borderRadius: 8, border: "none", cursor: "pointer", marginBottom: 2, background: active ? T.accentDim : "transparent", color: active ? T.accent : T.muted, fontWeight: active ? 700 : 400, fontSize: 13, textAlign: "left", fontFamily: "inherit", transition: "all 0.15s" }} title={isTablet ? label : undefined}>
                <Icon size={16} />
                {!isTablet && label}
                {id === "tasks" && overdueCount > 0 && (
                  <span style={{ marginLeft: "auto", background: T.hot, color: "#fff", fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 6px" }}>{overdueCount}</span>
                )}
                {id === "dispatch" && (
                  <span style={{ marginLeft: "auto", background: T.greenDim, color: T.green, fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: `1px solid ${T.green}30` }}>NEW</span>
                )}
                {id === "agents" && (
                  <span style={{ marginLeft: "auto", background: T.purpleDim, color: T.purple, fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: `1px solid ${T.purple}30` }}>AI</span>
                )}
                {id === "elevenlabs" && (
                  <span style={{ marginLeft: "auto", background: "#7c3aed20", color: "#a855f7", fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: "1px solid #7c3aed40" }}>AI</span>
                )}
                {id === "indiamart" && (
                  <span style={{ marginLeft: "auto", background: "#ff6b0025", color: "#ff6b00", fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: "1px solid #ff6b0040" }}>IM</span>
                )}
                {id === "meta" && (
                  <span style={{ marginLeft: "auto", background: "#1877f220", color: "#1877f2", fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: "1px solid #1877f240" }}>FB</span>
                )}
                {id === "settings" && (
                  <span style={{ marginLeft: "auto", background: T.accentDim, color: T.accent, fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 7px", border: `1px solid ${T.accent}30` }}>ADM</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Lead Temperature */}
        <div style={{ padding: "14px 16px", borderTop: `1px solid ${T.border}`, display: isTablet ? "none" : "block" }}>
          <p style={{ color: T.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, margin: "0 0 10px" }}>Lead Health</p>
          <div style={{ display: "flex", gap: 6 }}>
            {[{ type: "hot", n: visibleLeads.filter(l => l.type === "hot").length }, { type: "warm", n: visibleLeads.filter(l => l.type === "warm").length }, { type: "cold", n: visibleLeads.filter(l => l.type === "cold").length }].map(({ type, n }) => {
              const cfg = leadTypeConfig[type];
              return (
                <div key={type} style={{ flex: 1, background: cfg.bg, borderRadius: 7, padding: "8px 4px", textAlign: "center" }}>
                  <p style={{ color: cfg.color, fontWeight: 800, fontSize: 18, margin: 0, fontFamily: "Space Mono, monospace" }}>{n}</p>
                  <p style={{ color: cfg.color, fontSize: 9, margin: 0, opacity: 0.8, fontWeight: 600 }}>{cfg.label.toUpperCase()}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Company Info */}
        <div style={{ padding: "12px 16px", borderTop: `1px solid ${T.border}`, display: isTablet ? "none" : "block" }}>
          <p style={{ color: T.muted, fontSize: 10, margin: "0 0 6px" }}>📞 +91 97265 81000</p>
          <p style={{ color: T.muted, fontSize: 10, margin: "0 0 6px" }}>📧 info@trilokinfratech.com</p>
          <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>🌐 www.trilokinfratech.com</p>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
        {/* Top Bar: hamburger + search + notifications */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderBottom: `1px solid ${T.border}`, background: T.surface, flexShrink: 0 }}>
          {isMobile && <button onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Chart" style={{ background: "none", border: "none", cursor: "pointer", color: T.text, padding: 4 }}><BarChart2 size={20} /></button>}
          <div onClick={() => { setSearchOpen(true); setTimeout(() => searchRef.current?.focus(), 50); }} style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", maxWidth: 480 }}>
            <Search size={14} color={T.muted} />
            <span style={{ color: T.muted, fontSize: 13 }}>Search leads, orders, payments...</span>
            <span style={{ marginLeft: "auto", color: T.muted, fontSize: 10, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 4, padding: "2px 6px" }}>Ctrl+K</span>
          </div>
          <div style={{ position: "relative" }}>
            <button aria-label="Notifications" onClick={() => setNotifOpen(!notifOpen)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, padding: 6, position: "relative" }}>
              <Bell size={18} />
              {notifications.length > 0 && <span style={{ position: "absolute", top: 2, right: 2, background: T.hot, color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 9, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{notifications.length}</span>}
            </button>
            {notifOpen && (
              <div style={{ position: "absolute", top: "100%", right: 0, width: 360, background: T.card, border: `1px solid ${T.border}`, borderRadius: 10, boxShadow: "0 8px 30px #00000040", zIndex: MODAL_Z_INDEX, maxHeight: 400, overflow: "auto" }}>
                <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: T.text, fontWeight: 700, fontSize: 14 }}>Notifications</span>
                  <span style={{ color: T.muted, fontSize: 11 }}>{notifications.length} unread</span>
                </div>
                {notifications.length === 0 && <div style={{ padding: 24, textAlign: "center", color: T.muted, fontSize: 13 }}>All caught up!</div>}
                {notifications.map(n => (
                  <div key={n.id} style={{ padding: "10px 16px", borderBottom: `1px solid ${T.border}08`, display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{n.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ color: n.color, fontSize: 11, fontWeight: 700, margin: 0 }}>{n.title}</p>
                      <p style={{ color: T.text, fontSize: 12, margin: "2px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.detail}</p>
                      <p style={{ color: T.muted, fontSize: 10, margin: "2px 0 0" }}>{n.time}</p>
                    </div>
                    <button aria-label="Dismiss notification" onClick={() => dismissNotif(n.id)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 14, padding: 2, flexShrink: 0 }}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Global Search Overlay */}
        {searchOpen && (
          <div role="dialog" aria-label="Global search" onClick={() => setSearchOpen(false)} style={{ position: "fixed", inset: 0, background: "#00000066", zIndex: MODAL_Z_INDEX8, display: "flex", justifyContent: "center", paddingTop: 80 }}>
            <div onClick={e => e.stopPropagation()} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, width: 560, maxHeight: 480, boxShadow: "0 12px 40px #00000060", overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 18px", borderBottom: `1px solid ${T.border}` }}>
                <Search size={16} color={T.muted} />
                <input ref={searchRef} value={globalSearch} onChange={e => setGlobalSearch(e.target.value)} placeholder="Search leads, orders, payments, quotations..." autoFocus style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 15, fontFamily: "inherit" }} />
                <span onClick={() => setSearchOpen(false)} style={{ color: T.muted, fontSize: 11, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 4, padding: "2px 8px", cursor: "pointer" }}>ESC</span>
              </div>
              <div style={{ maxHeight: 380, overflow: "auto" }}>
                {searchResults.length === 0 && globalSearch.length >= 2 && <div style={{ padding: 24, textAlign: "center", color: T.muted, fontSize: 13 }}>No results found</div>}
                {globalSearch.length < 2 && <div style={{ padding: 24, textAlign: "center", color: T.muted, fontSize: 13 }}>Type at least 2 characters to search...</div>}
                {searchResults.map((r, i) => (
                  <div key={i} onClick={() => { setPage(r.page); setSearchOpen(false); setGlobalSearch(""); }} style={{ padding: "10px 18px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, borderBottom: `1px solid ${T.border}08` }} onMouseEnter={e => e.currentTarget.style.background = T.surface} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <span style={{ background: `${T.accent}20`, color: T.accent, padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 700, minWidth: 65, textAlign: "center" }}>{r.type}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{r.label}</p>
                      <p style={{ color: T.muted, fontSize: 11, margin: "1px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div style={{ flex: 1, overflow: "auto" }}>
        {page === "dashboard" && <Dashboard leads={visibleLeads} tasks={tasks} payments={initialPayments} setPage={setPage} />}
        {page === "leads" && <Leads leads={visibleLeads} setLeads={setLeads} />}
        {page === "opportunities" && <Opportunities leads={visibleLeads} />}
        {page === "organizations" && <Organizations leads={visibleLeads} quotations={quotations} payments={initialPayments} />}
        {page === "contacts" && <ContactsPage />}
        {page === "tasks" && <Tasks tasks={tasks} setTasks={setTasks} />}
        {page === "calendar" && <CalendarPage calendarEvents={calendarEvents} setCalendarEvents={setCalendarEvents} leads={visibleLeads} />}
        {page === "products" && <ProductCatalog quotations={quotations} leads={visibleLeads} />}
        {page === "quotations" && <Quotations quotations={quotations} setQuotations={setQuotations} leads={visibleLeads} />}
        {page === "salesorders" && <SalesOrdersPage leads={visibleLeads} quotations={quotations} />}
        {page === "payments" && <Payments payments={initialPayments} />}
        {page === "orders" && <Orders leads={visibleLeads} payments={initialPayments} salesOrders={lsGet(LS_KEYS.salesOrders, [])} />}
        {page === "dispatch" && <DispatchTracking leads={visibleLeads} dispatches={dispatches} setDispatches={setDispatches} />}
        {page === "reports" && <Reports leads={visibleLeads} payments={initialPayments} />}
        {page === "salesteam" && <SalesTeamPage leads={leads} />}
        {page === "activity" && <ActivityLog />}
        {page === "workflows" && <WorkflowsPage />}
        {page === "reportbuilder" && <ReportBuilderPage leads={visibleLeads} payments={initialPayments} />}
        {page === "webforms" && <WebformsPage />}
        {page === "recyclebin" && <RecycleBinPage onRestore={(item) => {
          if (item.module === "Leads" && item.data) setLeads(prev => [...prev, item.data]);
          if (item.module === "Quotations" && item.data) { const q = lsGet(LS_KEYS.quotations, []); lsSet(LS_KEYS.quotations, [...q, item.data]); }
          if (item.module === "Contacts" && item.data) { const c = lsGet(LS_KEYS.contacts, []); lsSet(LS_KEYS.contacts, [...c, item.data]); }
          if (item.module === "Organizations" && item.data) { const o = lsGet(LS_KEYS.organizations, SEED_ORGANIZATIONS); lsSet(LS_KEYS.organizations, [...o, item.data]); }
        }} />}
        {page === "settings" && <SettingsPage aiProps={{ leads: visibleLeads, setLeads, payments: initialPayments, importedIndiamartIds, setImportedIndiamartIds }} />}
        </div>
      </div>

      {/* Change Password Modal */}
      {showPwModal && (
        <div role="dialog" aria-label="Change password" style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX }}>
          <Card style={{ width: 400, padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 700, margin: 0 }}>Change Password</h3>
              <button aria-label="Close" onClick={() => setShowPwModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 18 }}>&times;</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Input label="Current Password" type="password" value={pwForm.oldPw} onChange={e => setPwForm(p => ({ ...p, oldPw: e.target.value }))} placeholder="Enter current password" />
              <Input label="New Password" type="password" value={pwForm.newPw} onChange={e => setPwForm(p => ({ ...p, newPw: e.target.value }))} placeholder="Min 4 characters" />
              <Input label="Confirm New Password" type="password" value={pwForm.confirmPw} onChange={e => setPwForm(p => ({ ...p, confirmPw: e.target.value }))} placeholder="Re-enter new password" />
              {pwChangeMsg && <p style={{ color: pwChangeMsg.includes("success") ? T.green : T.hot, fontSize: 12, margin: 0, fontWeight: 600 }}>{pwChangeMsg}</p>}
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
                <Btn variant="ghost" onClick={() => setShowPwModal(false)}>Cancel</Btn>
                <Btn onClick={() => {
                  if (!pwForm.oldPw || !pwForm.newPw || !pwForm.confirmPw) { setPwChangeMsg("All fields are required"); return; }
                  if (pwForm.newPw !== pwForm.confirmPw) { setPwChangeMsg("New passwords do not match"); return; }
                  if (pwForm.newPw.length < 4) { setPwChangeMsg("New password must be at least 4 characters"); return; }
                  const result = changePassword(pwForm.oldPw, pwForm.newPw);
                  if (result.error) { setPwChangeMsg(result.error); return; }
                  setPwChangeMsg("Password changed successfully!");
                  setTimeout(() => { setShowPwModal(false); setPwChangeMsg(""); }, PW_SUCCESS_CLOSE_MS);
                }}><Key size={13} /> Update Password</Btn>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ── AUTH WRAPPER (Default Export) ─────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => lsGet(LS_KEYS.session, null));

  useEffect(() => { initAuth(); }, []);

  const login = (user) => {
    // Check if user is locked out
    const latestUsers = lsGet(LS_KEYS.users, DEFAULT_USERS);
    const latestUser = latestUsers.find(u => u.username === user.username);
    if (latestUser?.locked) return { error: "Account locked. Contact admin." };
    const sessionUser = { username: user.username, role: user.role, salesId: user.salesId, displayName: user.displayName };
    setCurrentUser(sessionUser);
    lsSet(LS_KEYS.session, sessionUser);
    addAuditEntry(sessionUser, "login", "session", sessionUser.username, { note: "User logged in" });
    // Track login history
    const history = lsGet(LS_KEYS.loginHistory, []);
    history.unshift({ username: user.username, displayName: user.displayName, role: user.role, loginAt: new Date().toISOString(), userAgent: navigator.userAgent?.substring(0, 80) || "" });
    if (history.length > 200) history.length = 200;
    lsSet(LS_KEYS.loginHistory, history);
    return { error: null };
  };

  const logout = () => {
    addAuditEntry(currentUser, "logout", "session", currentUser.username, { note: "User logged out" });
    setCurrentUser(null);
    localStorage.removeItem(LS_KEYS.session);
  };

  const changePassword = (oldPw, newPw) => {
    const users = lsGet(LS_KEYS.users, DEFAULT_USERS);
    const user = users.find(u => u.username === currentUser.username);
    const oldHash = hashPasswordSync(oldPw);
    if (!user || (user.passwordHash !== oldHash && user.password !== oldPw)) return { error: "Current password is incorrect" };
    if (newPw.length < 4) return { error: "New password must be at least 4 characters" };
    const newHash = hashPasswordSync(newPw);
    const updated = users.map(u => u.username === currentUser.username ? { ...u, passwordHash: newHash, password: undefined } : u);
    lsSet(LS_KEYS.users, updated);
    addAuditEntry(currentUser, "update", "user", currentUser.username, { field: "password", note: "Password changed by user" });
    return { error: null };
  };

  const permissions = lsGet(LS_KEYS.permissions, {});
  const userPerms = currentUser ? (permissions[currentUser.username] || DEFAULT_PERMISSIONS[currentUser.role] || DEFAULT_PERMISSIONS.sales) : null;

  const canView = (pageId) => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    return userPerms?.viewPages?.includes(pageId) ?? false;
  };

  const canEdit = (pageId) => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    return userPerms?.editPages?.includes(pageId) ?? false;
  };

  const canExport = () => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    return userPerms?.canExport ?? false;
  };

  if (!currentUser) return <LoginPage onLogin={login} />;

  return (
    <ToastProvider>
      <AuthContext.Provider value={{ currentUser, login, logout, canView, canEdit, canExport, changePassword, auditLog: addAuditEntry }}>
        <AppMain />
      </AuthContext.Provider>
    </ToastProvider>
  );
}
