/**
 * File-upload validation helpers.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 3
 * monolith breakup. The MIME-type allowlists and size caps used to
 * live alongside the components that consumed them; now any module
 * (CommentsPanel, CSVImportModal, file-upload form fields) imports
 * them from here.
 *
 * Two-layer check: trust the browser-reported `file.type` first,
 * then fall back to extension parsing when the MIME type is missing
 * or generic (some Office docs come through as `application/octet-stream`
 * on certain browsers).
 */

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg', 'image/png', 'image/svg+xml', 'image/gif', 'image/webp',
];

export const ALLOWED_DOC_TYPES = [
  'application/pdf',
  'image/jpeg', 'image/png', 'image/svg+xml',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const ALLOWED_CSV_TYPES = [
  'text/csv', 'text/plain', 'application/vnd.ms-excel',
];

export const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
export const MAX_LOGO_SIZE = 500 * 1024;       // 500KB

const EXT_TO_MIME = {
  jpg:  'image/jpeg',
  jpeg: 'image/jpeg',
  png:  'image/png',
  svg:  'image/svg+xml',
  gif:  'image/gif',
  webp: 'image/webp',
  pdf:  'application/pdf',
  csv:  'text/csv',
  txt:  'text/plain',
  doc:  'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

/**
 * Validates a File object against allowed MIME types and a maximum size.
 * @param {File} file - The File object to validate.
 * @param {{ allowedTypes?: string[], maxSize?: number, label?: string }} [options]
 * @returns {string|null} Error message if invalid, null if valid.
 */
export const validateFile = (file, { allowedTypes, maxSize = MAX_FILE_SIZE, label = 'File' } = {}) => {
  if (!file) return 'No file selected';
  if (file.size > maxSize) return `${label} must be under ${Math.round(maxSize / 1024)}KB`;
  if (allowedTypes && !allowedTypes.includes(file.type)) {
    const ext = file.name.split('.').pop()?.toLowerCase();
    // Fallback: check extension if MIME type is missing or generic.
    if (!ext || !allowedTypes.includes(EXT_TO_MIME[ext])) {
      return `${label} type not allowed. Accepted: ${allowedTypes.map(t => t.split('/')[1]).join(', ')}`;
    }
  }
  return null;
};
