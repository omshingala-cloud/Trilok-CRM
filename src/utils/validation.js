export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/svg+xml", "image/gif", "image/webp"];
export const ALLOWED_DOC_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/svg+xml", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
export const ALLOWED_CSV_TYPES = ["text/csv", "text/plain", "application/vnd.ms-excel"];
export const MAX_FILE_SIZE = 2 * 1024 * 1024;
export const MAX_LOGO_SIZE = 500 * 1024;

export const validateFile = (file, { allowedTypes, maxSize = MAX_FILE_SIZE, label = "File" } = {}) => {
  if (!file) return "No file selected";
  if (allowedTypes && !allowedTypes.includes(file.type)) return `${label}: unsupported file type (${file.type})`;
  if (file.size > maxSize) return `${label}: file too large (${(file.size / 1024).toFixed(0)} KB, max ${(maxSize / 1024).toFixed(0)} KB)`;
  return null;
};
