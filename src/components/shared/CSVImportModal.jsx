/**
 * CSVImportModal — two-step CSV upload + field mapping modal.
 *
 * Step 1: User uploads a file or pastes CSV text. Step 2: User maps
 * detected headers to the target fields. On confirm, `onImport(records)`
 * is called with an array of normalised row objects.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 3
 * monolith breakup; unblocked by the `validateFile` extraction.
 */
import { memo, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { T } from '../../theme.js';
import { MODAL_Z_INDEX } from '../../constants.js';
import { parseCSVLine } from '../../utils/csv.ts';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Card } from '../ui/primitives.jsx';
import {
  validateFile, ALLOWED_CSV_TYPES, MAX_FILE_SIZE,
} from '../../utils/file-validation.js';

export const CSVImportModal = memo(({ module, onImport, onClose, sampleFields }) => {
  const [csvText, setCsvText] = useState('');
  const [parsed, setParsed] = useState(null);
  const [mapping, setMapping] = useState({});
  const [step, setStep] = useState(1);
  const toast = useToast();
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFile(file, { allowedTypes: ALLOWED_CSV_TYPES, maxSize: MAX_FILE_SIZE, label: 'CSV file' });
    if (err) { alert(err); e.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => { setCsvText(reader.result); parseCSV(reader.result); };
    reader.readAsText(file);
  };
  const parseCSV = (text) => {
    const lines = text.trim().split('\n').map(l => parseCSVLine(l));
    if (lines.length < 2) return;
    const headers = lines[0];
    const rows = lines.slice(1).map(r => Object.fromEntries(headers.map((h, i) => [h, r[i] || ''])));
    setParsed({ headers, rows });
    // Auto-map matching fields
    const auto = {};
    sampleFields.forEach(f => {
      const match = headers.find(h => h.toLowerCase().replace(/[_\s]/g, '') === f.toLowerCase().replace(/[_\s]/g, ''));
      if (match) auto[f] = match;
    });
    setMapping(auto);
    setStep(2);
  };
  const doImport = () => {
    if (!parsed) return;
    const records = parsed.rows.map(row => {
      const rec = {};
      sampleFields.forEach(f => { if (mapping[f]) rec[f] = row[mapping[f]] || ''; });
      rec.id = Date.now() + Math.random();
      return rec;
    }).filter(r => Object.values(r).some(v => v));
    onImport(records);
    toast?.showToast(`Imported ${records.length} records`, 'success');
    onClose();
  };
  return (
    <div role="dialog" aria-label="Import CSV" style={{ position: 'fixed', inset: 0, background: '#00000099', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={onClose}>
      <Card style={{ width: 640, maxHeight: '85vh', overflow: 'auto', padding: 28 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}><h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>Import CSV — {module}</h3><button onClick={onClose} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}><X size={18} /></button></div>
        {step === 1 && (
          <div>
            <p style={{ color: T.muted, fontSize: 13, marginBottom: 12 }}>Upload a CSV file or paste CSV data below.</p>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: '10px 18px', cursor: 'pointer', color: T.accent, fontSize: 13, fontWeight: 600, marginBottom: 12 }}><Upload size={14} /> Upload CSV<input type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFile} /></label>
            <p style={{ color: T.muted, fontSize: 11, margin: '8px 0 4px' }}>Or paste CSV data:</p>
            <textarea value={csvText} onChange={e => setCsvText(e.target.value)} placeholder="company,contact,phone,email&#10;NHAI,R.K. Verma,..." style={{ width: '100%', height: 150, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 12, color: T.text, fontSize: 12, fontFamily: 'Space Mono, monospace', resize: 'vertical', outline: 'none' }} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <button onClick={() => csvText && parseCSV(csvText)} style={{ background: T.accent, border: 'none', borderRadius: 8, padding: '10px 20px', cursor: 'pointer', color: '#fff', fontSize: 13, fontWeight: 700 }}>Next: Map Fields</button>
            </div>
          </div>
        )}
        {step === 2 && parsed && (
          <div>
            <p style={{ color: T.muted, fontSize: 13, marginBottom: 12 }}>Map CSV columns to CRM fields. {parsed.rows.length} rows found.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
              {sampleFields.map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: T.text, fontSize: 12, fontWeight: 600, minWidth: 100 }}>{f}</span>
                  <select value={mapping[f] || ''} onChange={e => setMapping({ ...mapping, [f]: e.target.value })} style={{ flex: 1, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: '6px 8px', color: T.text, fontSize: 12, fontFamily: 'inherit' }}>
                    <option value="">— skip —</option>
                    {parsed.headers.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <p style={{ color: T.muted, fontSize: 11, marginBottom: 8 }}>Preview (first 3 rows):</p>
            <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: 10, maxHeight: 120, overflow: 'auto', marginBottom: 16 }}>
              {parsed.rows.slice(0, 3).map((row, i) => <p key={i} style={{ color: T.text, fontSize: 11, margin: '2px 0', fontFamily: 'Space Mono, monospace' }}>{sampleFields.filter(f => mapping[f]).map(f => `${f}: ${row[mapping[f]] || '—'}`).join(' | ')}</p>)}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setStep(1)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '10px 20px', cursor: 'pointer', color: T.muted, fontSize: 13, fontWeight: 600 }}>Back</button>
              <button onClick={doImport} style={{ background: T.accent, border: 'none', borderRadius: 8, padding: '10px 20px', cursor: 'pointer', color: '#fff', fontSize: 13, fontWeight: 700 }}>Import {parsed.rows.length} Records</button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
});
