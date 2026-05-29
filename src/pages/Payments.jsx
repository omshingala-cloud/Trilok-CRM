/**
 * Payments page — invoice / payment tracker with KPI cards, filter bar,
 * paginated table, and a print-ready invoice viewer modal.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 4
 * monolith breakup. Receives `payments` as a prop from AppMain (read out of
 * the React Query cache); all UI state (search, filters, viewer) is local.
 *
 * The CSV export uses `exportCSV` (UTF-8 BOM + always-quoted fields) so
 * Excel on Windows opens the file without mojibake — matches the legacy
 * behaviour from when this code lived in the monolith.
 */
import { useState } from 'react';
import { Download, Search, Eye, FileText } from 'lucide-react';
import { T } from '../theme.js';
import { MODAL_Z_INDEX } from '../constants.js';
import { Card } from '../components/ui/primitives.jsx';
import { fmtFull as fmt, fmtINR } from '../utils/format.ts';
import { exportCSV } from '../utils/csv.ts';
import {
  printDocument, numberToWords, generateInvoiceHTML,
} from '../utils/print.js';

export const Payments = ({ payments }) => {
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
                <p style={{ fontSize: 11, color: "#555", margin: 0 }}>+91 97265 81000 | sales@trilokinfratech.com</p>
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
