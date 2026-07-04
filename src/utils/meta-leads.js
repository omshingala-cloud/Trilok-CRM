/**
 * Meta (Facebook/Instagram) Lead Ads CSV/TSV parsing.
 *
 * Meta's "Download leads" export is a gotcha on three fronts, all of which
 * broke the old importer:
 *   1. It's **UTF-16LE** encoded (with a BOM) — a naive `readAsText` (UTF-8)
 *      turns every value into mojibake.
 *   2. It's **tab-separated**, not comma-separated.
 *   3. Values carry short prefixes (`l:` id, `p:` phone, `ag:`/`c:`/`as:`/`f:`)
 *      and free-form answers are snake_cased (`within_15_days`).
 *
 * These helpers decode + parse + normalise a Meta export into CRM lead fields.
 * They also handle the Graph API / demo shape (full_name, state_name) so the
 * whole page can share one mapper.
 */
import { parseCSVLine } from './csv.ts';
import { guessProduct } from './indiamart.js';

// Meta metadata columns we never surface as lead data.
const META_SYSTEM = new Set([
  'id', 'created_time', 'ad_id', 'ad_name', 'adset_id', 'adset_name',
  'campaign_id', 'campaign_name', 'form_id', 'form_name', 'is_organic',
  'platform', 'phone_number_verified',
]);

const stripQuotes = (s) => String(s ?? '').replace(/^"|"$/g, '').trim();

/**
 * Decode an uploaded file's bytes into text, honouring a UTF-16/UTF-8 BOM.
 * @param {ArrayBuffer} buf
 * @returns {string}
 */
export function decodeUploadedBuffer(buf) {
  const b = new Uint8Array(buf);
  let label = 'utf-8';
  if (b.length >= 2 && b[0] === 0xff && b[1] === 0xfe) label = 'utf-16le';
  else if (b.length >= 2 && b[0] === 0xfe && b[1] === 0xff) label = 'utf-16be';
  return new TextDecoder(label).decode(buf); // TextDecoder strips the BOM
}

/** Sniff the delimiter from the header line (Meta export = tab; plain CSV = comma). */
export function detectDelimiter(headerLine) {
  const tabs = (headerLine.match(/\t/g) || []).length;
  const commas = (headerLine.match(/,/g) || []).length;
  return tabs > commas ? '\t' : ',';
}

/** Strip Meta's short value prefix ("p:+91…", "l:123…") → clean value. */
export function stripMetaPrefix(v) {
  return String(v ?? '').replace(/^[a-z]{1,4}:/i, '').trim();
}

/** Snake_cased Meta answer → readable text: "within_15_days" → "within 15 days". */
export function cleanAnswer(v) {
  return stripQuotes(v).replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Decoded delimited text → array of row objects keyed by lowercased header.
 * @param {string} text
 * @returns {Array<Record<string,string>>}
 */
export function parseMetaText(text) {
  const lines = String(text ?? '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return [];
  const delim = detectDelimiter(lines[0]);
  const headers = parseCSVLine(lines[0], delim).map((h) => stripQuotes(h).toLowerCase());
  return lines.slice(1).map((line) => {
    const vals = parseCSVLine(line, delim);
    const row = {};
    headers.forEach((h, i) => { row[h] = stripQuotes(vals[i] ?? ''); });
    return row;
  });
}

/**
 * Extract CRM-relevant fields from a raw Meta row. Handles both the download
 * export (first name / city / snake_case answers) and the Graph API / demo
 * shape (full_name / state_name).
 * @param {Record<string, string>} row
 */
export function normalizeMetaRow(row) {
  const keys = Object.keys(row);
  // Person name — prefer full/first name; never a system *_name column.
  const contactKey =
    keys.find((h) => /^(full[_ ]?name|first[_ ]?name)$/.test(h)) ||
    keys.find((h) => h === 'name') ||
    keys.find((h) => /name$/.test(h) && !META_SYSTEM.has(h));
  const contact = contactKey ? row[contactKey] : '';

  const phone = stripMetaPrefix(row.phone_number ?? row.phone ?? '');
  const email = String(row.email ?? '').trim();
  const company = String(row.company_name ?? '').trim();
  const city = String(row.city ?? '').trim();
  const state = String(row.state_name ?? row.state ?? '').trim();

  const mapped = new Set(
    [contactKey, 'phone_number', 'phone', 'email', 'company_name', 'city', 'state_name', 'state'].filter(Boolean),
  );
  // Everything else (the form's custom questions) → labelled answers.
  const answers = keys
    .filter((h) => !META_SYSTEM.has(h) && !mapped.has(h))
    .map((h) => ({ q: cleanAnswer(h).replace(/\?/g, '').replace(/\s+/g, ' ').trim(), a: cleanAnswer(row[h]) }))
    .filter((x) => x.a);

  const locAnswer = answers.find((x) => /location|address|site|pin|project/i.test(x.q));
  const location = [city, state].filter(Boolean).join(', ') || (locAnswer ? locAnswer.a : '');

  const product = guessProduct('', `${row.campaign_name || ''} ${row.form_name || ''} ${row.ad_name || ''}`);
  const created = String(row.created_time || '').slice(0, 10);

  const formName = stripQuotes(row.form_name || '');
  const campaign = stripQuotes(row.campaign_name || '');
  const notes = [
    `[Meta Lead${formName ? ` · ${formName}` : ''}]`,
    campaign ? `Campaign: ${campaign}` : '',
    ...answers.map((x) => `${x.q}: ${x.a}`),
  ].filter(Boolean).join('\n');

  return { contact, phone, email, company, location, product, created, notes, metaId: stripMetaPrefix(row.id || '') };
}
