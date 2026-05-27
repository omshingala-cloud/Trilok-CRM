import { lsGet } from "./storage.js";
import { fmtINR } from "./format.js";
import { LS_KEYS, DEFAULT_TERMS, PRINT_DELAY_MS } from "../constants.js";
import { getLeadProducts } from "./lead-helpers.js";
import { TRILOK_LOGO } from "../assets/logo.js";

/**
 * Opens a full HTML document in a new browser window and triggers the print dialog.
 * Creates a temporary Blob URL that is revoked after the window loads.
 * @param {string} htmlContent - Complete HTML string to render and print.
 * @returns {void}
 */
export const printDocument = (htmlContent) => {
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank", "width=800,height=1100");
  if (win) { win.onload = () => { URL.revokeObjectURL(url); setTimeout(() => win.print(), PRINT_DELAY_MS); }; }
  else { URL.revokeObjectURL(url); }
};

export const numberToWords = (n) => {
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
 * Generates a complete HTML string for a Sales Quotation document suitable for printing.
 * @param {Object} q - The quotation object.
 * @returns {string} Full HTML document string.
 */
export const generateQuotationHTML = (q) => {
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
  .logo-placeholder{display:none}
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
  <div class="logo-box"><img src="${TRILOK_LOGO}" alt="Trilok Infratech" style="width:100%;height:auto" /></div>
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

// generateInvoiceHTML, generateSOHTML, generatePOHTML are defined in the monolith
// and will be moved here in a future phase. For now they remain in trilok-infratech-crm.jsx.
// PLACEHOLDER_END

export const generateInvoiceHTML = (p) => {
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
    <img src="${TRILOK_LOGO}" alt="Trilok Infratech" style="height:60px;width:auto;margin-bottom:6px" />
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

export const generateSOHTML = (so) => {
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
    <img src="${TRILOK_LOGO}" alt="Trilok Infratech" style="height:60px;width:auto;margin-bottom:6px" />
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

export const generatePOHTML = (order, meta, linkedSO) => {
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
    <img src="${TRILOK_LOGO}" alt="Trilok Infratech" style="height:60px;width:auto;margin-bottom:6px" />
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
