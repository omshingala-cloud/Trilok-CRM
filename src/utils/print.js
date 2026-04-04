import { lsGet } from "./storage.js";
import { fmtINR } from "./format.js";
import { LS_KEYS, DEFAULT_TERMS, PRINT_DELAY_MS } from "../constants.js";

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
