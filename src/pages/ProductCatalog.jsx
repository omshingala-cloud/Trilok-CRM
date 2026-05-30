/**
 * ProductCatalog page — master list of catalogue products plus a
 * detail-view with technical specs (when available) and the quotations
 * that include the product.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 12
 * monolith breakup.
 *
 * Props
 * -----
 *   leads, quotations    — read-through entity lists from AppMain
 *   productList          — the current PRODUCT_LIST runtime list
 *   salesTeam            — used by the per-quote assigned-rep column
 *   onProductListChange  — host commits the new productList (the
 *                          legacy page mutated the module-scope
 *                          PRODUCT_LIST `let` directly + called
 *                          `lsSet`; the host now does both)
 *
 * Dropped along with the extraction
 * --------------------------------
 *   `PRODUCT_CATEGORIES` + `DependentProductPicker` — defined but never
 *   used anywhere in the codebase. The PRODUCT_CATEGORIES init block
 *   was orphan dead code.
 */
import { useState } from 'react';
import {
  Package, Edit3, ChevronRight, Layers, FileText, Search, Plus,
} from 'lucide-react';
import { T, S } from '../theme.js';
import { PRODUCTS } from '../data/products-catalog.js';
import { fmtFull as fmt } from '../utils/format.ts';
import {
  Card, Btn, Input, Select,
} from '../components/ui/primitives.jsx';

const CATEGORY_TO_QUOTE = {
  'FT Flume':              ['FT Flume'],
  'T25 Heavy duty Drain':  ['U Shape Drain (Heavy)'],
  'T6-Light duty':         ['U Shape Drain (Light)'],
  'Box Culvert':           ['Precast Box Culvert'],
  'Retaining wall':        ['Earth Retaining Wall'],
  'Boundary wall':         ['Compound Wall (RCC Prestressed)'],
  'Drain Cover':           [],
  'Lid Cover':             [],
  'Other':                 [],
};

const UNIT_OPTIONS = ['RMTR', 'Quantity', 'NOS', 'Cubic meter', 'SQM', 'Pieces'];
const PER_PAGE = 50;

export const ProductCatalog = ({
  quotations = [], leads = [],
  productList = [], salesTeam = [],
  onProductListChange,
}) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [filterCat, setFilterCat] = useState('all');
  const [filterUnit, setFilterUnit] = useState('all');
  const [search, setSearch] = useState('');
  const [detailTab, setDetailTab] = useState('details');
  const [qSearch, setQSearch] = useState('');
  const [qStatusFilter, setQStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct, setShowEditProduct] = useState(false);
  const [productForm, setProductForm] = useState({ name: '', category: '', unit: 'RMTR', customCategory: '' });
  const [productMsg, setProductMsg] = useState('');

  const categoryColor = { 'FT Flume': T.accent, 'Box Culvert': T.purple, 'Drain Cover': T.cyan, 'T25 Heavy duty Drain': T.hot, 'T6-Light duty': T.warm, 'Retaining wall': T.green, 'Boundary wall': '#8B4513', 'Lid Cover': T.yellow, 'Other': T.muted };
  const categories = [...new Set(productList.map(p => p.category))].sort();
  const units = [...new Set(productList.map(p => p.unit))].sort();

  const addProduct = () => {
    const name = productForm.name.trim();
    if (!name) { setProductMsg('Product name is required'); return; }
    if (productList.find(p => p.name.toLowerCase() === name.toLowerCase())) {
      setProductMsg('A product with this name already exists');
      return;
    }
    const cat = productForm.category === '__custom' ? productForm.customCategory.trim() : productForm.category;
    if (!cat) { setProductMsg('Category is required'); return; }
    const maxId = productList.reduce((m, p) => {
      const n = parseInt(p.id.replace('PRO', ''), 10);
      return n > m ? n : m;
    }, 0);
    const newProduct = { name, category: cat, unit: productForm.unit || 'RMTR', id: `PRO${maxId + 1}` };
    onProductListChange?.([...productList, newProduct]);
    setShowAddProduct(false);
    setProductMsg('');
  };

  const saveProductEdit = () => {
    const name = productForm.name.trim();
    if (!name) { setProductMsg('Product name is required'); return; }
    const cat = productForm.category === '__custom' ? productForm.customCategory.trim() : productForm.category;
    if (!cat) { setProductMsg('Category is required'); return; }
    const idx = productList.findIndex(p => p.id === selectedProduct.id);
    if (idx === -1) return;
    const dupeIdx = productList.findIndex(p => p.name.toLowerCase() === name.toLowerCase() && p.id !== selectedProduct.id);
    if (dupeIdx !== -1) { setProductMsg('Another product with this name already exists'); return; }
    const next = productList.map(p => p.id === selectedProduct.id
      ? { ...p, name, category: cat, unit: productForm.unit || 'RMTR' }
      : p);
    onProductListChange?.(next);
    setSelectedProduct(next[idx]);
    setShowEditProduct(false);
    setProductMsg('');
  };

  const productFormModal = (isEdit) => (
    <div role="dialog" aria-label="Add or edit product" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={e => { if (e.target === e.currentTarget) { isEdit ? setShowEditProduct(false) : setShowAddProduct(false); } }}>
      <Card style={{ padding: 24, width: 440, maxHeight: '80vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{isEdit ? 'Edit Product' : 'Add New Product'}</h3>
          <button aria-label="Close" onClick={() => { isEdit ? setShowEditProduct(false) : setShowAddProduct(false); }} style={{ background: 'none', border: 'none', color: T.muted, cursor: 'pointer', fontSize: 18 }}>&times;</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Product Name *" placeholder="e.g. FT Drain 1200x1200mm" value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} />
          <Select label="Category *" value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })}>
            <option value="">Select category...</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
            <option value="__custom">+ New Custom Category</option>
          </Select>
          {productForm.category === '__custom' && (
            <Input label="Custom Category Name" placeholder="e.g. Hume Pipe" value={productForm.customCategory} onChange={e => setProductForm({ ...productForm, customCategory: e.target.value })} />
          )}
          <Select label="Unit" value={productForm.unit} onChange={e => setProductForm({ ...productForm, unit: e.target.value })}>
            {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
          </Select>
        </div>
        {productMsg && <p style={{ color: T.hot, fontSize: 12, margin: '12px 0 0' }}>{productMsg}</p>}
        <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
          <Btn variant="ghost" onClick={() => { isEdit ? setShowEditProduct(false) : setShowAddProduct(false); }}>Cancel</Btn>
          <Btn onClick={isEdit ? saveProductEdit : addProduct}>{isEdit ? 'Save Changes' : 'Add Product'}</Btn>
        </div>
      </Card>
    </div>
  );

  const getAssignedTo = (companyName) => {
    const lead = leads.find(l => l.company === companyName);
    if (!lead) return null;
    return salesTeam.find(s => s.id === lead.assignedTo) || null;
  };

  const filteredProducts = productList.filter(p =>
    (filterCat === 'all' || p.category === filterCat)
    && (filterUnit === 'all' || p.unit === filterUnit)
    && (search === ''
      || p.name.toLowerCase().includes(search.toLowerCase())
      || p.category.toLowerCase().includes(search.toLowerCase())
      || p.id.toLowerCase().includes(search.toLowerCase())),
  );

  const totalPages = Math.ceil(filteredProducts.length / PER_PAGE);
  const pagedProducts = filteredProducts.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // ─ Detail View ─
  if (selectedProduct) {
    const prod = selectedProduct;
    const cc = categoryColor[prod.category] || T.muted;
    const quoteProducts = CATEGORY_TO_QUOTE[prod.category] || [];
    const productQuotations = quotations.filter(q =>
      q.items?.some(it => quoteProducts.includes(it.product))
      || quoteProducts.includes(q.product),
    );
    const totalQuotedValue = productQuotations.reduce((s, q) => s + (q.grandTotal || q.subtotal || 0), 0);
    const acceptedValue = productQuotations.filter(q => q.status === 'Accepted').reduce((s, q) => s + (q.grandTotal || q.subtotal || 0), 0);
    const pendingCount = productQuotations.filter(q => !['Accepted', 'Rejected'].includes(q.status)).length;
    const statusColor = { Pending: T.warm, 'Under Review': T.cold, Negotiating: '#ff6b35', Accepted: T.green, Rejected: T.hot };

    const filteredPQ = productQuotations.filter(q => {
      const s = qSearch.toLowerCase();
      return (s === '' || q.company.toLowerCase().includes(s) || q.id.toLowerCase().includes(s))
        && (qStatusFilter === 'all' || q.status === qStatusFilter);
    });

    // Find matching PRODUCTS spec entry for technical details
    const specMatch = Object.entries(PRODUCTS).find(([, info]) => {
      if (prod.category === 'FT Flume' && (prod.name.includes('FT Drain') || prod.name.includes('FT Flume'))) return info.category === 'Drainage' && prod.name.includes('FT');
      if (prod.category === 'T25 Heavy duty Drain')                                                          return info.category === 'Drainage' && !info.description?.includes('light');
      if (prod.category === 'T6-Light duty')                                                                 return info.category === 'Drainage' && info.description?.includes('light');
      if (prod.category === 'Box Culvert')                                                                   return info.category === 'Structural' && prod.name.includes('Box');
      if (prod.category === 'Retaining wall')                                                                return info.category === 'Structural' && prod.name.includes('Retaining');
      if (prod.category === 'Boundary wall')                                                                 return info.category === 'Compound';
      return false;
    });
    const specs = specMatch ? specMatch[1] : null;

    return (
      <div style={{ padding: 24 }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 20 }}>
          <button onClick={() => { setSelectedProduct(null); setQSearch(''); setQStatusFilter('all'); setDetailTab('details'); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.accent, fontSize: 13, fontWeight: 600, fontFamily: 'inherit', padding: 0 }}>Products</button>
          <ChevronRight size={14} color={T.muted} />
          <span style={{ color: T.text, fontSize: 13, fontWeight: 700 }}>{prod.name}</span>
        </div>

        {/* Product Header Card */}
        <Card style={{ padding: 20, marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{ background: T.surface, borderRadius: 10, padding: 10 }}><Package size={22} color={cc} /></div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>{prod.name}</h2>
                    <button onClick={() => { setShowEditProduct(true); setProductForm({ name: prod.name, category: prod.category, unit: prod.unit, customCategory: '' }); setProductMsg(''); }} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: '5px 10px', cursor: 'pointer', color: T.muted, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontFamily: 'inherit' }}><Edit3 size={12} /> Edit</button>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                    <span style={{ color: cc, background: `${cc}18`, padding: '2px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>{prod.category}</span>
                    <span style={{ color: T.muted, background: T.surface, padding: '2px 10px', borderRadius: 20, fontSize: 10, fontWeight: 600 }}>{prod.unit}</span>
                    <span style={{ color: T.muted, background: T.surface, padding: '2px 10px', borderRadius: 20, fontSize: 10, fontFamily: 'Space Mono, monospace' }}>{prod.id}</span>
                  </div>
                </div>
              </div>
              {specs && <p style={{ color: T.muted, fontSize: 12, margin: '10px 0 0' }}>{specs.description}</p>}
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 18px', textAlign: 'center' }}>
                <p style={{ color: T.accent, fontWeight: 800, fontSize: 22, margin: 0, fontFamily: 'Space Mono, monospace' }}>{productQuotations.length}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Quotations</p>
              </div>
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 18px', textAlign: 'center' }}>
                <p style={{ color: T.green, fontWeight: 800, fontSize: 22, margin: 0, fontFamily: 'Space Mono, monospace' }}>{fmt(totalQuotedValue)}</p>
                <p style={{ color: T.muted, fontSize: 10, margin: 0 }}>Quoted Value</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: T.surface, borderRadius: 10, padding: 4, width: 'fit-content', border: `1px solid ${T.border}` }}>
          {[['details', Layers, 'Details'], ['quotations', FileText, 'Quotations']].map(([id, Icon, label]) => (
            <button key={id} onClick={() => setDetailTab(id)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', background: detailTab === id ? T.card : 'transparent', color: detailTab === id ? T.text : T.muted, fontWeight: detailTab === id ? 700 : 400, fontSize: 13, fontFamily: 'inherit' }}>
              <Icon size={14} />{label}
              {id === 'quotations' && productQuotations.length > 0 && <span style={{ background: T.accent, color: '#fff', borderRadius: 10, fontSize: 9, fontWeight: 800, padding: '1px 6px' }}>{productQuotations.length}</span>}
            </button>
          ))}
        </div>

        {/* Details Tab */}
        {detailTab === 'details' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Card style={{ padding: 20 }}>
              <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>Product Information</p>
              {[
                { label: 'Product Name',   value: prod.name,                                       color: T.text },
                { label: 'Category',       value: prod.category,                                   color: cc },
                { label: 'Unit',           value: prod.unit,                                       color: T.text },
                { label: 'Product Number', value: prod.id,                                         color: T.accent },
                ...(specs ? [
                  { label: 'Base Rate',      value: specs.baseRate > 0 ? `₹${specs.baseRate.toLocaleString('en-IN')}/${specs.unit}` : 'Custom Pricing', color: T.accent },
                  { label: 'Concrete Grade', value: specs.concreteGrade, color: T.text },
                  ...(specs.loadCapacity ? [{ label: 'Load Capacity', value: specs.loadCapacity, color: T.green }] : []),
                ] : []),
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${T.border}` }}>
                  <span style={{ color: T.muted, fontSize: 12 }}>{row.label}</span>
                  <span style={{ color: row.color, fontWeight: 700, fontSize: 12, textAlign: 'right', maxWidth: '60%' }}>{row.value}</span>
                </div>
              ))}
            </Card>
            <Card style={{ padding: 20 }}>
              <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>Quotation Summary</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  { label: 'Total Quotes', v: productQuotations.length, c: T.accent },
                  { label: 'Quoted Value', v: fmt(totalQuotedValue),     c: T.cyan },
                  { label: 'Accepted',     v: fmt(acceptedValue),        c: T.green },
                  { label: 'Pending',      v: pendingCount,              c: T.warm },
                ].map(s => (
                  <div key={s.label} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 14px' }}>
                    <p style={{ color: T.muted, fontSize: 10, margin: 0, textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</p>
                    <p style={{ color: s.c, fontSize: 18, fontWeight: 800, margin: '4px 0 0', fontFamily: 'Space Mono, monospace' }}>{s.v}</p>
                  </div>
                ))}
              </div>
            </Card>
            {specs && specs.dims && (
              <Card style={{ padding: 20, gridColumn: '1 / -1' }}>
                <p style={{ color: T.muted, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Dimensions (mm)</p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <thead><tr>{specs.dimCols.map(c => <th key={c} style={{ padding: '8px 12px', color: T.muted, fontWeight: 700, textAlign: 'left', borderBottom: `1px solid ${T.border}`, whiteSpace: 'nowrap' }}>{c}</th>)}</tr></thead>
                    <tbody>
                      {Object.entries(specs.dims).map(([size, vals]) => (
                        <tr key={size} style={{ borderBottom: `1px solid ${T.border}20` }}>
                          <td style={{ padding: '6px 12px', color: T.cyan, fontFamily: 'Space Mono, monospace', fontWeight: 600 }}>{size}</td>
                          {vals.map((v, i) => <td key={i} style={{ padding: '6px 12px', color: T.text, fontFamily: 'Space Mono, monospace' }}>{v}</td>)}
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
        {detailTab === 'quotations' && (
          <div>
            <div style={{ ...S.grid4, marginBottom: 18 }}>
              {[
                { label: 'Total Quotations',   v: productQuotations.length, c: T.accent },
                { label: 'Total Quoted Value', v: fmt(totalQuotedValue),    c: T.cyan },
                { label: 'Accepted Value',     v: fmt(acceptedValue),       c: T.green },
                { label: 'Pending',            v: pendingCount,             c: T.warm },
              ].map(s => (
                <Card key={s.label} style={{ padding: '16px 20px' }}>
                  <p style={{ color: T.muted, fontSize: 11, margin: 0, textTransform: 'uppercase', letterSpacing: 1 }}>{s.label}</p>
                  <p style={{ color: s.c, fontSize: 22, fontWeight: 800, margin: '6px 0 0', fontFamily: 'Space Mono, monospace' }}>{s.v}</p>
                </Card>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', flex: 1, minWidth: 200 }}>
                <Search size={14} color={T.muted} />
                <input value={qSearch} onChange={e => setQSearch(e.target.value)} placeholder="Search quote ID, company..." style={{ background: 'transparent', border: 'none', outline: 'none', color: T.text, fontSize: 13, width: '100%', fontFamily: 'inherit' }} />
              </div>
              <select value={qStatusFilter} onChange={e => setQStatusFilter(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
                <option value="all">All Status</option>
                {Object.keys(statusColor).map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <Card>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                    {['Quote No', 'Organization', 'Size', 'Qty', 'Rate', 'Total Amount', 'Status', 'Assigned To'].map(h => (
                      <th key={h} style={{ padding: '12px 14px', color: T.muted, fontSize: 10, fontWeight: 700, textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredPQ.map((q, i) => {
                    const sp = getAssignedTo(q.company);
                    return (
                      <tr key={q.id} style={{ borderBottom: `1px solid ${T.border}`, background: i % 2 === 0 ? 'transparent' : '#ffffff03' }}>
                        <td style={{ padding: '11px 14px', color: T.accent, fontSize: 11, fontFamily: 'Space Mono, monospace' }}>{q.id}</td>
                        <td style={{ padding: '11px 14px', color: T.text, fontSize: 13, fontWeight: 700 }}>{q.company}</td>
                        <td style={{ padding: '11px 14px', color: T.cyan, fontSize: 11, fontFamily: 'Space Mono, monospace' }}>{q.items?.[0]?.size || '—'}</td>
                        <td style={{ padding: '11px 14px', color: T.text, fontSize: 12 }}>{q.items?.reduce((s, it) => s + (it.qty || 0), 0) || 0}</td>
                        <td style={{ padding: '11px 14px', color: T.text, fontSize: 12 }}>{q.items?.length === 1 ? fmt(q.items[0].rate) : `${q.items?.length || 0} items`}</td>
                        <td style={{ padding: '11px 14px', color: T.accent, fontSize: 13, fontWeight: 800, fontFamily: 'Space Mono, monospace' }}>{fmt(q.grandTotal || q.subtotal || 0)}</td>
                        <td style={{ padding: '11px 14px' }}><span style={{ color: statusColor[q.status] || T.muted, background: `${statusColor[q.status] || T.muted}18`, padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700 }}>{q.status}</span></td>
                        <td style={{ padding: '11px 14px' }}>{sp ? <span style={{ color: T.text, fontSize: 12 }}>{sp.name}</span> : <span style={{ color: T.muted, fontSize: 12 }}>--</span>}</td>
                      </tr>
                    );
                  })}
                  {filteredPQ.length === 0 && <tr><td colSpan={8} style={{ padding: 32, textAlign: 'center', color: T.muted }}>No quotations found for this product category.</td></tr>}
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Product Catalog</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: '4px 0 0' }}>Trilok Infratech · {productList.length} products · High-Performance Concrete M50-M75</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: T.accent, fontSize: 13, fontWeight: 700 }}>{filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}</span>
          <Btn onClick={() => { setShowAddProduct(true); setProductMsg(''); setProductForm({ name: '', category: '', unit: 'RMTR', customCategory: '' }); }} style={{ padding: '7px 14px', fontSize: 12 }}><Plus size={13} /> Add Product</Btn>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search product name, category, ID..." style={{ background: 'transparent', border: 'none', outline: 'none', color: T.text, fontSize: 13, width: '100%', fontFamily: 'inherit' }} />
        </div>
        <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={filterUnit} onChange={e => { setFilterUnit(e.target.value); setPage(1); }} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', color: T.text, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="all">All Units</option>
          {units.map(u => <option key={u}>{u}</option>)}
        </select>
      </div>

      <Card>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${T.border}` }}>
              {['Product Name', 'Category', 'Unit', 'Product No', ''].map(h => (
                <th key={h} style={{ padding: '12px 14px', color: T.muted, fontSize: 10, fontWeight: 700, textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagedProducts.map((p, i) => {
              const cc2 = categoryColor[p.category] || T.muted;
              return (
                <tr key={p.id + i} onClick={() => { setSelectedProduct(p); setDetailTab('details'); }} style={{ borderBottom: `1px solid ${T.border}`, cursor: 'pointer', background: i % 2 === 0 ? 'transparent' : '#ffffff03' }} onMouseOver={e => e.currentTarget.style.background = T.cardHover} onMouseOut={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : '#ffffff03'}>
                  <td style={{ padding: '11px 14px', color: T.text, fontSize: 13, fontWeight: 600 }}>{p.name}</td>
                  <td style={{ padding: '11px 14px' }}><span style={{ color: cc2, background: `${cc2}18`, padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>{p.category}</span></td>
                  <td style={{ padding: '11px 14px', color: T.muted, fontSize: 12 }}>{p.unit}</td>
                  <td style={{ padding: '11px 14px', color: T.muted, fontSize: 11, fontFamily: 'Space Mono, monospace' }}>{p.id}</td>
                  <td style={{ padding: '11px 10px' }}><ChevronRight size={14} color={T.muted} /></td>
                </tr>
              );
            })}
            {filteredProducts.length === 0 && <tr><td colSpan={5} style={{ padding: 32, textAlign: 'center', color: T.muted }}>No products found.</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 16 }}>
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: '6px 12px', color: page === 1 ? T.muted : T.text, cursor: page === 1 ? 'default' : 'pointer', fontSize: 12, fontFamily: 'inherit' }}>Prev</button>
          <span style={{ color: T.muted, fontSize: 12 }}>Page {page} of {totalPages}</span>
          <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: '6px 12px', color: page === totalPages ? T.muted : T.text, cursor: page === totalPages ? 'default' : 'pointer', fontSize: 12, fontFamily: 'inherit' }}>Next</button>
        </div>
      )}
      {showAddProduct && productFormModal(false)}
    </div>
  );
};
