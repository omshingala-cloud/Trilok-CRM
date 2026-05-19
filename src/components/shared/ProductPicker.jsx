import { useState, useEffect, useRef, memo } from "react";
import { Search, ChevronDown, Plus, X } from "lucide-react";
import { lsGet } from "../../utils/storage.js";
import { LS_KEYS, DROPDOWN_Z_INDEX } from "../../constants.js";
import { PRODUCTS, DEFAULT_PRODUCT_LIST } from "../../data/products-catalog.js";
import { Card, Input } from "./UIComponents.jsx";
import { T } from "../../theme.js";

const getProductList = () => {
  const raw = lsGet(LS_KEYS.products, null) || DEFAULT_PRODUCT_LIST;
  return raw.map(p => Array.isArray(p) ? { name: p[0], category: p[1], unit: p[2], id: p[3] } : p);
};

export const SizePicker = memo(({ product, value, onChange }) => {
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

export const SearchableProductDropdown = memo(({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);
  const PRODUCT_LIST = getProductList();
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

export const ProductLineItems = memo(({ items, onChange }) => {
  const PRODUCT_LIST = getProductList();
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
