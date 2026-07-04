/**
 * Parses a single delimited line into an array of field values, handling
 * quoted fields that may contain the delimiter and escaped double-quotes.
 * Defaults to comma; pass "\t" for Meta / tab-separated exports.
 */
export const parseCSVLine = (line: string, delimiter = ","): string[] => {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
};

/**
 * Generates and triggers a CSV file download.
 *
 * Uses conditional escaping (only quotes fields containing comma, quote, or
 * newline). No UTF-8 BOM — fine for parsers that respect the charset header,
 * but Excel on Windows may misread non-ASCII without a BOM. If your target is
 * Excel, prefer `exportCSV` below.
 */
export const downloadCSV = (filename: string, headers: string[], rows: unknown[][]): void => {
  const escape = (v: unknown): string => {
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

/**
 * Generates and triggers a CSV file download with a UTF-8 BOM (U+FEFF) prefix
 * and always-quoted fields. The BOM makes Excel on Windows correctly detect
 * the UTF-8 charset (without it, non-ASCII characters render as mojibake).
 *
 * Extracted from `trilok-infratech-crm.jsx` during Phase 4 round 4 so that the
 * Payments page can be moved out of the monolith without changing its export
 * behaviour. Different from `downloadCSV` in two ways:
 *   1. Prepends the UTF-8 BOM.
 *   2. Always wraps every field in double quotes (instead of conditionally),
 *      so spreadsheets that parse CSV strictly behave the same on every row.
 */
export const exportCSV = (filename: string, headers: string[], rows: unknown[][]): void => {
  const escape = (v: unknown): string => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map(r => r.map(escape).join(","))].join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};
