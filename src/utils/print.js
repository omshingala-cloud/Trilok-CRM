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
  const itemRows = items.map((it, i) => {
    const amt = (it.qty || 0) * (it.rate || 0);
    const stripe = i % 2 === 0 ? "" : ' class="stripe"';
    // Column order: Sr · Description · Unit · Qty · Rate · Amount (Qty
    // before Rate so the reader sees "how many" before "how much each").
    return `<tr${stripe}><td class="c">${i + 1}</td><td class="desc">${it.product || "—"}</td><td class="c">${it.unit || "RMTR"}</td><td class="r">${Number(it.qty).toFixed(2)}</td><td class="r">${Number(it.rate).toFixed(2)} ₹</td><td class="r bold">${Number(amt).toFixed(2)} ₹</td></tr>`;
  }).join("");
  const preparedBy = q.assignedTo ? (typeof q.assignedTo === "string" ? q.assignedTo : "") : "";
  const dateFormatted = q.date ? new Date(q.date).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  const wordsStr = numberToWords(grandTotal);

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Sales Quotation ${q.id}</title>
<style>
  @page{size:A4;margin:0}
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Segoe UI',Arial,Helvetica,sans-serif;color:#1a1d23;font-size:12px;line-height:1.5;padding:0;background:#fff}

  /* ── Top accent bar ── */
  .accent-bar{height:6px;background:linear-gradient(90deg,#0a4d8c 0%,#1a8cff 50%,#00b8d4 100%)}

  /* ── Page wrapper ── */
  .page{padding:28px 36px 20px}

  /* ── Header ── */
  .header{display:flex;align-items:center;gap:18px;padding-bottom:16px;border-bottom:2px solid #0a4d8c}
  .logo{width:240px;min-width:240px}
  .logo img{width:100%;height:auto}
  .company-info{flex:1;text-align:right}
  .company-info .addr{font-size:11px;color:#444;line-height:1.7}
  .company-info .gst{font-size:11px;color:#0a4d8c;font-weight:700;margin-top:4px}
  .company-info .contact-row{font-size:10.5px;color:#444;margin-top:3px}
  .company-info .contact-row span{margin:0 6px}
  .company-info .contact-row a{color:#0a4d8c;text-decoration:none;font-weight:600}

  /* ── Title banner ── */
  .title-bar{background:#0a4d8c;color:#fff;text-align:center;padding:10px 0;margin:16px 0 14px;border-radius:4px;font-size:18px;font-weight:700;letter-spacing:2px;text-transform:uppercase}

  /* ── Meta row: quotation info + client info ── */
  .meta-row{display:flex;gap:16px;margin-bottom:16px}
  .meta-box{flex:1;background:#f7f9fc;border:1px solid #dce3ed;border-radius:6px;padding:12px 16px}
  .meta-box h4{font-size:9px;text-transform:uppercase;letter-spacing:1px;color:#0a4d8c;font-weight:700;margin-bottom:8px;border-bottom:1px solid #dce3ed;padding-bottom:4px}
  .meta-box p{font-size:12px;margin:3px 0;color:#333}
  .meta-box p strong{color:#1a1d23}

  /* ── Items table ── */
  .items{width:100%;border-collapse:collapse;margin-bottom:0;border:1px solid #c8d0da}
  .items th{background:#0a4d8c;color:#fff;padding:9px 10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;text-align:center;border:1px solid #08406f}
  .items th.desc-col{text-align:left}
  .items td{padding:9px 10px;font-size:11.5px;border:1px solid #dce3ed;vertical-align:middle}
  .items .c{text-align:center}
  .items .r{text-align:right;font-variant-numeric:tabular-nums}
  .items .desc{font-weight:600;color:#1a1d23}
  .items .bold{font-weight:700}
  .items .stripe td{background:#f4f7fb}

  /* ── Totals ── */
  .totals{width:100%;border-collapse:collapse;border:1px solid #c8d0da;border-top:none}
  .totals td{padding:8px 10px;font-size:12px;border:1px solid #dce3ed}
  .totals .lbl{text-align:right;color:#555;width:75%}
  .totals .val{text-align:right;font-weight:700;width:25%;font-variant-numeric:tabular-nums;color:#1a1d23}
  .totals .grand td{background:#0a4d8c;color:#fff;font-size:13px;font-weight:800;border-color:#08406f}
  .totals .grand .lbl{color:#d0e3ff}

  /* ── Words ── */
  .words{background:#f0f6ff;border:1px solid #b8d4f5;border-radius:4px;padding:8px 14px;margin:12px 0;font-size:11px;color:#0a4d8c}
  .words strong{color:#08406f}

  /* ── Terms ── */
  .terms{margin-top:20px;page-break-inside:avoid}
  .terms h3{font-size:12px;font-weight:700;color:#0a4d8c;border-bottom:1px solid #dce3ed;padding-bottom:4px;margin-bottom:10px}
  .terms ul{padding-left:20px;font-size:11px;color:#444;line-height:1.65;list-style-type:disc;margin:0}
  .terms ul li{margin-bottom:3px}
  .terms ul li::marker{color:#0a4d8c}

  /* ── Closing ── */
  .closing{margin-top:16px;font-size:11px;color:#555;font-style:italic;line-height:1.5}

  /* ── Signature ── */
  .sig{display:flex;justify-content:space-between;align-items:flex-end;margin-top:40px;page-break-inside:avoid}
  .sig-left{font-size:12px;color:#333}
  .sig-left p{margin:2px 0}
  .sig-right{text-align:right}
  .sig-right .company{font-size:12px;font-weight:600;color:#1a1d23}
  .sig-right .line{margin-top:50px;border-top:1px solid #333;display:inline-block;padding-top:4px;font-size:11px;color:#555}

  /* ── Footer ── */
  .page-footer{margin-top:30px;border-top:2px solid #0a4d8c;padding-top:10px;display:flex;justify-content:space-between;align-items:center;font-size:9px;color:#888}
  .page-footer .iso{color:#0a4d8c;font-weight:700;font-size:9px}

  @media print{
    body{padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    button{display:none!important}
    .page{padding:20px 30px 16px}
  }
</style></head><body>
<div class="accent-bar"></div>
<div class="page">

<!-- Header -->
<div class="header">
  <div class="logo"><img src="${TRILOK_LOGO}" alt="Trilok Infratech Pvt Ltd" /></div>
  <div class="company-info">
    <p class="addr">401, Vikas Shopper, Vraj Chowk Road,<br/>Opp. Rushikesh Residency, Sarthana Jakatnaka,<br/>Varaccha Road, Surat &ndash; 395006</p>
    <p class="gst">GST No. 24AAMCT7058C1Z9</p>
    <p class="contact-row"><a href="tel:+919519439933">+91 95194 39933</a><span>|</span><a href="mailto:sales@trilokinfratech.com">sales@trilokinfratech.com</a><span>|</span><a href="https://www.trilokinfratech.com">www.trilokinfratech.com</a></p>
  </div>
</div>

<!-- Title -->
<div class="title-bar">Sales Quotation</div>

<!-- Meta: Quotation info + Client info -->
<div class="meta-row">
  <div class="meta-box">
    <h4>Quotation Details</h4>
    <p><strong>Quotation No :</strong> ${q.id}</p>
    <p><strong>Date :</strong> ${dateFormatted}</p>
  </div>
  <div class="meta-box">
    <h4>Client Details</h4>
    <p><strong>To :</strong> ${q.company}</p>
    ${q.location ? `<p><strong>Location :</strong> ${q.location}</p>` : ""}
    ${q.contact ? `<p><strong>Contact :</strong> ${q.contact}</p>` : ""}
    ${q.phone ? `<p><strong>Phone :</strong> ${q.phone}</p>` : ""}
  </div>
</div>

<!-- Items table -->
<table class="items">
  <thead>
    <tr>
      <th style="width:34px">Sr.</th>
      <th class="desc-col">Description</th>
      <th style="width:60px">Unit</th>
      <th style="width:80px">Qty</th>
      <th style="width:100px">Rate</th>
      <th style="width:120px">Amount</th>
    </tr>
  </thead>
  <tbody>${itemRows}</tbody>
</table>

<!-- Totals -->
<table class="totals">
  <tr><td class="lbl">Net Price without TAX</td><td class="val">${Number(subtotal).toFixed(2)} ₹</td></tr>
  <tr><td class="lbl">GST @ ${Number(gstPercent).toFixed(1)}%</td><td class="val">${Number(gstAmount).toFixed(2)} ₹</td></tr>
  <tr class="grand"><td class="lbl">Grand Total</td><td class="val">${Number(grandTotal).toFixed(2)} ₹</td></tr>
</table>

<!-- Amount in words -->
<div class="words"><strong>Amount in Words:</strong> ${wordsStr}</div>

<!-- Terms — always from Settings, bullet points -->
<div class="terms">
  <h3>Terms &amp; Conditions</h3>
  ${(() => {
    const tc = (lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).quotation || DEFAULT_TERMS.quotation).filter(t => t.trim());
    return tc.length ? `<ul>${tc.map(t => "<li>" + t + "</li>").join("")}</ul>` : "";
  })()}
</div>

<!-- Closing -->
<p class="closing">We trust that you shall find our offer competitive and will favor us with your valued order giving clear details, such as thanking you and assuring you of our best services always.</p>

<!-- Signature / Prepared By -->
<div class="sig">
  <div class="sig-left">
    ${q.preparedByName ? `<p style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#0a4d8c;font-weight:700;margin-bottom:6px">Prepared By</p>
    <p style="margin:2px 0;font-weight:600">${q.preparedByName}</p>
    ${q.preparedByPhone ? `<p style="margin:2px 0;color:#555">${q.preparedByPhone}</p>` : ""}
    ${q.preparedByEmail ? `<p style="margin:2px 0;color:#555">${q.preparedByEmail}</p>` : ""}` : (preparedBy ? `<p><strong>Prepared By:</strong> ${preparedBy}</p>` : "")}
  </div>
  <div class="sig-right">
    <p class="company">For Trilok Infratech Pvt Ltd.</p>
    <p class="line">Authorized Signature</p>
  </div>
</div>

<!-- Footer -->
<div class="page-footer">
  <span>Trilok Infratech Pvt Ltd &bull; Survey No. 18, NH 8 To Velanja Road, Antroli &bull; 394150 Surat &bull; Gujarat</span>
  <span class="iso">Smart Concrete &bull; An ISO 9001:2015 Certified Company</span>
</div>

</div>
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
    <p>Phone: +91 95194 39933 | Email: sales@trilokinfratech.com | www.trilokinfratech.com</p>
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
  const itemRows = items.map((it, i) => {
    const amt = (it.qty || 0) * (it.rate || 0);
    const stripe = i % 2 === 0 ? "" : ' class="stripe"';
    return `<tr${stripe}><td class="c">${i + 1}</td><td class="desc">${it.product || "—"}</td><td class="c">${it.unit || "RMTR"}</td><td class="r">${Number(it.rate).toFixed(2)} ₹</td><td class="r">${Number(it.qty).toFixed(2)}</td><td class="r bold">${Number(amt).toFixed(2)} ₹</td></tr>`;
  }).join("");
  const tc = (lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).salesOrder || DEFAULT_TERMS.salesOrder).filter(t => t.trim());
  const dateFormatted = so.createdDate ? new Date(so.createdDate).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  const wordsStr = numberToWords(grandTotal);

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Sales Order ${so.soNumber}</title>
<style>
  @page{size:A4;margin:0}
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Segoe UI',Arial,Helvetica,sans-serif;color:#1a1d23;font-size:12px;line-height:1.5;padding:0;background:#fff}
  .accent-bar{height:6px;background:linear-gradient(90deg,#0a4d8c 0%,#1a8cff 50%,#00b8d4 100%)}
  .page{padding:28px 36px 20px}
  .header{display:flex;align-items:center;gap:18px;padding-bottom:16px;border-bottom:2px solid #0a4d8c}
  .logo{width:140px;min-width:140px}
  .logo img{width:100%;height:auto}
  .company-info{flex:1;text-align:center}
  .company-info .tagline{font-size:10px;color:#0a4d8c;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px}
  .company-info .addr{font-size:11px;color:#444;line-height:1.6}
  .company-info .gst{font-size:11px;color:#0a4d8c;font-weight:700;margin-top:3px}
  .company-info .web{font-size:10px;color:#666}
  .title-bar{background:#0a4d8c;color:#fff;text-align:center;padding:10px 0;margin:16px 0 14px;border-radius:4px;font-size:18px;font-weight:700;letter-spacing:2px;text-transform:uppercase}
  .meta-row{display:flex;gap:16px;margin-bottom:16px}
  .meta-box{flex:1;background:#f7f9fc;border:1px solid #dce3ed;border-radius:6px;padding:12px 16px}
  .meta-box h4{font-size:9px;text-transform:uppercase;letter-spacing:1px;color:#0a4d8c;font-weight:700;margin-bottom:8px;border-bottom:1px solid #dce3ed;padding-bottom:4px}
  .meta-box p{font-size:12px;margin:3px 0;color:#333}
  .meta-box p strong{color:#1a1d23}
  .items{width:100%;border-collapse:collapse;margin-bottom:0;border:1px solid #c8d0da}
  .items th{background:#0a4d8c;color:#fff;padding:9px 10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;text-align:center;border:1px solid #08406f}
  .items th.desc-col{text-align:left}
  .items td{padding:9px 10px;font-size:11.5px;border:1px solid #dce3ed;vertical-align:middle}
  .items .c{text-align:center}
  .items .r{text-align:right;font-variant-numeric:tabular-nums}
  .items .desc{font-weight:600;color:#1a1d23}
  .items .bold{font-weight:700}
  .items .stripe td{background:#f4f7fb}
  .totals{width:100%;border-collapse:collapse;border:1px solid #c8d0da;border-top:none}
  .totals td{padding:8px 10px;font-size:12px;border:1px solid #dce3ed}
  .totals .lbl{text-align:right;color:#555;width:75%}
  .totals .val{text-align:right;font-weight:700;width:25%;font-variant-numeric:tabular-nums;color:#1a1d23}
  .totals .disc td{color:#e65100}
  .totals .grand td{background:#0a4d8c;color:#fff;font-size:13px;font-weight:800;border-color:#08406f}
  .totals .grand .lbl{color:#d0e3ff}
  .words{background:#f0f6ff;border:1px solid #b8d4f5;border-radius:4px;padding:8px 14px;margin:12px 0;font-size:11px;color:#0a4d8c}
  .words strong{color:#08406f}
  .terms{margin-top:20px;page-break-inside:avoid}
  .terms h3{font-size:12px;font-weight:700;color:#0a4d8c;border-bottom:1px solid #dce3ed;padding-bottom:4px;margin-bottom:10px}
  .terms ul{padding-left:20px;font-size:11px;color:#444;line-height:1.65;list-style-type:disc;margin:0}
  .terms ul li{margin-bottom:3px}
  .terms ul li::marker{color:#0a4d8c}
  .closing{margin-top:16px;font-size:11px;color:#555;font-style:italic;line-height:1.5}
  .sig{display:flex;justify-content:space-between;align-items:flex-end;margin-top:40px;page-break-inside:avoid}
  .sig-left{font-size:12px;color:#333}
  .sig-left p{margin:2px 0}
  .sig-right{text-align:right}
  .sig-right .company{font-size:12px;font-weight:600;color:#1a1d23}
  .sig-right .line{margin-top:50px;border-top:1px solid #333;display:inline-block;padding-top:4px;font-size:11px;color:#555}
  .page-footer{margin-top:30px;border-top:2px solid #0a4d8c;padding-top:10px;display:flex;justify-content:space-between;align-items:center;font-size:9px;color:#888}
  .page-footer .iso{color:#0a4d8c;font-weight:700;font-size:9px}
  @media print{body{padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}button{display:none!important}.page{padding:20px 30px 16px}}
</style></head><body>
<div class="accent-bar"></div>
<div class="page">

<!-- Header -->
<div class="header">
  <div class="logo"><img src="${TRILOK_LOGO}" alt="Trilok Infratech Pvt Ltd" /></div>
  <div class="company-info">
    <p class="tagline">Mfg. of U Shape Drain, Cable Trench, Box Culvert &amp; All Customized Precast Products</p>
    <p class="addr">401, Vikas Shopper, Vraj Chowk Road, Opp. Rushikesh Residency,<br/>Sarthana Jakatnaka, Varaccha Road, Surat &ndash; 395006</p>
    <p class="gst">GST No. 24AAMCT7058C1Z9</p>
    <p class="web">www.trilokinfratech.com &nbsp;|&nbsp; +91 95194 39933 &nbsp;|&nbsp; sales@trilokinfratech.com</p>
  </div>
</div>

<!-- Title -->
<div class="title-bar">Sales Order</div>

<!-- Meta: SO info + Client info -->
<div class="meta-row">
  <div class="meta-box">
    <h4>Order Details</h4>
    <p><strong>SO No :</strong> ${so.soNumber}</p>
    <p><strong>Date :</strong> ${dateFormatted}</p>
    <p><strong>Status :</strong> ${so.status}</p>
    ${so.poNumber ? `<p><strong>PO No :</strong> ${so.poNumber}</p>` : ""}
    ${so.deliveryDate ? `<p><strong>Delivery Date :</strong> ${so.deliveryDate}</p>` : ""}
    ${so.paymentTerms ? `<p><strong>Payment Terms :</strong> ${so.paymentTerms}</p>` : ""}
  </div>
  <div class="meta-box">
    <h4>Customer Details</h4>
    <p><strong>To :</strong> ${so.company}</p>
    ${so.location ? `<p><strong>Location :</strong> ${so.location}</p>` : ""}
    ${so.contact ? `<p><strong>Contact :</strong> ${so.contact}</p>` : ""}
    ${so.phone ? `<p><strong>Phone :</strong> ${so.phone}</p>` : ""}
    ${so.email ? `<p><strong>Email :</strong> ${so.email}</p>` : ""}
  </div>
</div>

<!-- Items table -->
<table class="items">
  <thead>
    <tr>
      <th style="width:34px">Sr.</th>
      <th class="desc-col">Description</th>
      <th style="width:60px">Unit</th>
      <th style="width:100px">Rate</th>
      <th style="width:80px">Qty</th>
      <th style="width:120px">Amount</th>
    </tr>
  </thead>
  <tbody>${itemRows}</tbody>
</table>

<!-- Totals -->
<table class="totals">
  <tr><td class="lbl">Subtotal</td><td class="val">${Number(subtotal).toFixed(2)} ₹</td></tr>
  ${discountPct > 0 ? `<tr class="disc"><td class="lbl">Discount (${discountPct}%)</td><td class="val">-${Number(discountAmt).toFixed(2)} ₹</td></tr>` : ""}
  <tr><td class="lbl">GST @ ${Number(gstPercent).toFixed(1)}%</td><td class="val">${Number(gstAmount).toFixed(2)} ₹</td></tr>
  <tr class="grand"><td class="lbl">Grand Total</td><td class="val">${Number(grandTotal).toFixed(2)} ₹</td></tr>
</table>

<!-- Amount in words -->
<div class="words"><strong>Amount in Words:</strong> ${wordsStr}</div>

<!-- Terms — always from Settings, bullet points -->
<div class="terms">
  <h3>Terms &amp; Conditions</h3>
  ${tc.length ? `<ul>${tc.map(t => "<li>" + t + "</li>").join("")}</ul>` : ""}
</div>

<!-- Closing -->
<p class="closing">We thank you for your valued order and assure you of our best services at all times.</p>

<!-- Signature -->
<div class="sig">
  <div class="sig-left">
    <p><strong>Customer Acceptance</strong></p>
    <div style="margin-top:40px;border-top:1px solid #555;width:180px;padding-top:4px;font-size:11px;color:#555">Signature &amp; Stamp</div>
  </div>
  <div class="sig-right">
    <p class="company">For Trilok Infratech Pvt Ltd.</p>
    <p class="line">Authorized Signature</p>
  </div>
</div>

<!-- Footer -->
<div class="page-footer">
  <span>Trilok Infratech Pvt Ltd &bull; Survey No. 18, NH 8 To Velanja Road, Antroli &bull; 394150 Surat &bull; Gujarat</span>
  <span class="iso">Smart Concrete &bull; An ISO 9001:2015 Certified Company</span>
</div>

</div>
</body></html>`;
};

export const generatePOHTML = (order, meta, linkedSO) => {
  const prods = getLeadProducts(order);
  const actual = meta.actualAmount || order.value || 0;
  const advance = meta.advanceAmount || 0;
  const pending = actual - advance;
  const poNumber = linkedSO?.poNumber || `PO-${order.id}`;
  const itemRows = prods.map((p, i) => {
    const amt = (p.qty || 0) * (p.rate || 0);
    const stripe = i % 2 === 0 ? "" : ' class="stripe"';
    return `<tr${stripe}><td class="c">${i + 1}</td><td class="desc">${p.product || "—"}</td><td class="c">${p.size || "—"}</td><td class="c">${p.qty || 0} ${order.products?.[0]?.unit || "RMT"}</td><td class="r">${Number(p.rate || 0).toFixed(2)} ₹</td><td class="r bold">${Number(amt).toFixed(2)} ₹</td></tr>`;
  }).join("");
  const tc = (lsGet(LS_KEYS.termsConditions, DEFAULT_TERMS).salesOrder || DEFAULT_TERMS.salesOrder).filter(t => t.trim());
  const dateFormatted = (order.createdDate || new Date().toISOString().slice(0, 10));
  const wordsStr = numberToWords(actual);

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Purchase Order ${poNumber}</title>
<style>
  @page{size:A4;margin:0}
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Segoe UI',Arial,Helvetica,sans-serif;color:#1a1d23;font-size:12px;line-height:1.5;padding:0;background:#fff}
  .accent-bar{height:6px;background:linear-gradient(90deg,#0a4d8c 0%,#1a8cff 50%,#00b8d4 100%)}
  .page{padding:28px 36px 20px}
  .header{display:flex;align-items:center;gap:18px;padding-bottom:16px;border-bottom:2px solid #0a4d8c}
  .logo{width:140px;min-width:140px}
  .logo img{width:100%;height:auto}
  .company-info{flex:1;text-align:center}
  .company-info .tagline{font-size:10px;color:#0a4d8c;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px}
  .company-info .addr{font-size:11px;color:#444;line-height:1.6}
  .company-info .gst{font-size:11px;color:#0a4d8c;font-weight:700;margin-top:3px}
  .company-info .web{font-size:10px;color:#666}
  .title-bar{background:#0a4d8c;color:#fff;text-align:center;padding:10px 0;margin:16px 0 14px;border-radius:4px;font-size:18px;font-weight:700;letter-spacing:2px;text-transform:uppercase}
  .meta-row{display:flex;gap:16px;margin-bottom:16px}
  .meta-box{flex:1;background:#f7f9fc;border:1px solid #dce3ed;border-radius:6px;padding:12px 16px}
  .meta-box h4{font-size:9px;text-transform:uppercase;letter-spacing:1px;color:#0a4d8c;font-weight:700;margin-bottom:8px;border-bottom:1px solid #dce3ed;padding-bottom:4px}
  .meta-box p{font-size:12px;margin:3px 0;color:#333}
  .meta-box p strong{color:#1a1d23}
  .items{width:100%;border-collapse:collapse;margin-bottom:0;border:1px solid #c8d0da}
  .items th{background:#0a4d8c;color:#fff;padding:9px 10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;text-align:center;border:1px solid #08406f}
  .items th.desc-col{text-align:left}
  .items td{padding:9px 10px;font-size:11.5px;border:1px solid #dce3ed;vertical-align:middle}
  .items .c{text-align:center}
  .items .r{text-align:right;font-variant-numeric:tabular-nums}
  .items .desc{font-weight:600;color:#1a1d23}
  .items .bold{font-weight:700}
  .items .stripe td{background:#f4f7fb}
  .totals{width:100%;border-collapse:collapse;border:1px solid #c8d0da;border-top:none}
  .totals td{padding:8px 10px;font-size:12px;border:1px solid #dce3ed}
  .totals .lbl{text-align:right;color:#555;width:75%}
  .totals .val{text-align:right;font-weight:700;width:25%;font-variant-numeric:tabular-nums;color:#1a1d23}
  .totals .grand td{background:#0a4d8c;color:#fff;font-size:13px;font-weight:800;border-color:#08406f}
  .totals .grand .lbl{color:#d0e3ff}
  .words{background:#f0f6ff;border:1px solid #b8d4f5;border-radius:4px;padding:8px 14px;margin:12px 0;font-size:11px;color:#0a4d8c}
  .words strong{color:#08406f}
  .terms{margin-top:20px;page-break-inside:avoid}
  .terms h3{font-size:12px;font-weight:700;color:#0a4d8c;border-bottom:1px solid #dce3ed;padding-bottom:4px;margin-bottom:10px}
  .terms ul{padding-left:20px;font-size:11px;color:#444;line-height:1.65;list-style-type:disc;margin:0}
  .terms ul li{margin-bottom:3px}
  .terms ul li::marker{color:#0a4d8c}
  .sig{display:flex;justify-content:space-between;align-items:flex-end;margin-top:40px;page-break-inside:avoid}
  .sig-left{font-size:12px;color:#333}
  .sig-left p{margin:2px 0}
  .sig-right{text-align:right}
  .sig-right .company{font-size:12px;font-weight:600;color:#1a1d23}
  .sig-right .line{margin-top:50px;border-top:1px solid #333;display:inline-block;padding-top:4px;font-size:11px;color:#555}
  .page-footer{margin-top:30px;border-top:2px solid #0a4d8c;padding-top:10px;display:flex;justify-content:space-between;align-items:center;font-size:9px;color:#888}
  .page-footer .iso{color:#0a4d8c;font-weight:700;font-size:9px}
  @media print{body{padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}button{display:none!important}.page{padding:20px 30px 16px}}
</style></head><body>
<div class="accent-bar"></div>
<div class="page">

<!-- Header -->
<div class="header">
  <div class="logo"><img src="${TRILOK_LOGO}" alt="Trilok Infratech Pvt Ltd" /></div>
  <div class="company-info">
    <p class="tagline">Mfg. of U Shape Drain, Cable Trench, Box Culvert &amp; All Customized Precast Products</p>
    <p class="addr">401, Vikas Shopper, Vraj Chowk Road, Opp. Rushikesh Residency,<br/>Sarthana Jakatnaka, Varaccha Road, Surat &ndash; 395006</p>
    <p class="gst">GST No. 24AAMCT7058C1Z9</p>
    <p class="web">www.trilokinfratech.com &nbsp;|&nbsp; +91 95194 39933 &nbsp;|&nbsp; sales@trilokinfratech.com</p>
  </div>
</div>

<!-- Title -->
<div class="title-bar">Purchase Order</div>

<!-- Meta: PO info + Vendor info -->
<div class="meta-row">
  <div class="meta-box">
    <h4>Order Details</h4>
    <p><strong>PO No :</strong> ${poNumber}</p>
    <p><strong>Date :</strong> ${dateFormatted}</p>
    <p><strong>Status :</strong> ${order.stage}</p>
    ${linkedSO ? `<p><strong>SO Ref :</strong> ${linkedSO.soNumber}</p>` : ""}
  </div>
  <div class="meta-box">
    <h4>Vendor / Supplier</h4>
    <p><strong>To :</strong> ${order.company}</p>
    ${order.contact ? `<p><strong>Contact :</strong> ${order.contact}</p>` : ""}
    ${order.phone ? `<p><strong>Phone :</strong> ${order.phone}</p>` : ""}
    ${order.email ? `<p><strong>Email :</strong> ${order.email}</p>` : ""}
    ${order.location ? `<p><strong>Location :</strong> ${order.location}</p>` : ""}
  </div>
</div>

<!-- Payment Summary -->
<div class="meta-row" style="margin-bottom:16px">
  <div class="meta-box" style="flex:none;width:100%">
    <h4>Payment Summary</h4>
    <div style="display:flex;gap:40px;font-size:12px">
      <p><strong>Order Value :</strong> ${fmtINR(actual)}</p>
      <p><strong>Advance Paid :</strong> ${fmtINR(advance)}</p>
      <p><strong>Pending :</strong> ${fmtINR(pending)}</p>
      <p><strong>Payment :</strong> ${meta.paymentConfirmed ? "Confirmed" : "Pending"}</p>
    </div>
  </div>
</div>

<!-- Items table -->
<table class="items">
  <thead>
    <tr>
      <th style="width:34px">Sr.</th>
      <th class="desc-col">Product</th>
      <th style="width:70px">Size</th>
      <th style="width:80px">Qty</th>
      <th style="width:100px">Rate</th>
      <th style="width:120px">Amount</th>
    </tr>
  </thead>
  <tbody>${itemRows}</tbody>
</table>

<!-- Totals -->
<table class="totals">
  <tr class="grand"><td class="lbl">Order Total</td><td class="val">${Number(actual).toFixed(2)} ₹</td></tr>
</table>

<!-- Amount in words -->
<div class="words"><strong>Amount in Words:</strong> ${wordsStr}</div>

<!-- Terms — bullet points from Settings -->
<div class="terms">
  <h3>Terms &amp; Conditions</h3>
  ${tc.length ? `<ul>${tc.map(t => "<li>" + t + "</li>").join("")}</ul>` : ""}
</div>

<!-- Signature -->
<div class="sig">
  <div class="sig-left">
    <p><strong>Vendor Acceptance</strong></p>
    <div style="margin-top:40px;border-top:1px solid #555;width:180px;padding-top:4px;font-size:11px;color:#555">Signature &amp; Stamp</div>
  </div>
  <div class="sig-right">
    <p class="company">For Trilok Infratech Pvt Ltd.</p>
    <p class="line">Authorized Signature</p>
  </div>
</div>

<!-- Footer -->
<div class="page-footer">
  <span>Trilok Infratech Pvt Ltd &bull; Survey No. 18, NH 8 To Velanja Road, Antroli &bull; 394150 Surat &bull; Gujarat</span>
  <span class="iso">Smart Concrete &bull; An ISO 9001:2015 Certified Company</span>
</div>

</div>
</body></html>`;
};
