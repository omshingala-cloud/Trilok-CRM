import { lsGet } from "./storage.js";
import { LS_KEYS } from "../constants.js";
import { DEFAULT_PRODUCT_LIST } from "../data/products-catalog.js";

const getProductList = () => {
  const raw = lsGet(LS_KEYS.products, null) || DEFAULT_PRODUCT_LIST;
  return raw.map(p => Array.isArray(p) ? { name: p[0], category: p[1], unit: p[2], id: p[3] } : p);
};

export const getLeadProducts = (lead) => {
  if (lead.products && lead.products.length > 0) return lead.products;
  if (lead.product) return [{ product: lead.product, qty: lead.qty || 0 }];
  return [];
};

export const getPrimaryProduct = (lead) => {
  const prods = getLeadProducts(lead);
  return prods[0] || { product: "", qty: 0 };
};

export const getTotalQty = (lead) => getLeadProducts(lead).reduce((sum, p) => sum + (p.qty || 0), 0);

export const getLeadUnit = (lead) => {
  const name = getPrimaryProduct(lead).product;
  const entry = getProductList().find(p => p.name === name);
  return entry ? entry.unit : "nos";
};

export const formatProductsSummary = (lead) => {
  const prods = getLeadProducts(lead);
  if (prods.length === 0) return "No product";
  const p = prods[0];
  const label = `${p.product}${p.qty ? ` × ${p.qty}` : ""}`;
  return prods.length > 1 ? `${p.product} +${prods.length - 1} more` : label;
};

export const leadHasProduct = (lead, name) => getLeadProducts(lead).some(p => p.product === name);

export const leadProductMatchesSearch = (lead, text) => getLeadProducts(lead).some(p =>
  p.product?.toLowerCase().includes(text)
);
