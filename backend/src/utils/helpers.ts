export function guessProduct(subject: string, msg: string): string {
  const text = `${subject} ${msg}`.toLowerCase();
  if (text.includes('box culvert') || text.includes('culvert')) return 'Precast Box Culvert';
  if (text.includes('ft flume') || text.includes('flume')) return 'FT Flume';
  if (text.includes('retaining wall') || text.includes('erw')) return 'Earth Retaining Wall';
  if (text.includes('compound wall') || text.includes('boundary wall')) return 'Compound Wall (RCC Prestressed)';
  if (text.includes('median') || text.includes('road divider')) return 'Precast Median';
  if (text.includes('kerb') || text.includes('curb')) return 'Kerb Stone';
  if (text.includes('manhole') || text.includes('chamber')) return 'Precast Manhole';
  if (text.includes('cable trench') || text.includes('trench')) return 'Cable Trench';
  if (text.includes('drain') || text.includes('u shape') || text.includes('nala')) return 'U Shape Drain (Heavy)';
  return 'U Shape Drain (Heavy)';
}

export function classifyLeadType(subject: string, msg: string): 'hot' | 'warm' | 'cold' {
  const text = `${subject} ${msg}`.toLowerCase();
  const hotKeywords = ['urgent', 'immediately', 'asap', 'confirm', 'order', 'purchase', 'buy now', 'ready to buy', 'requirement', 'need urgently'];
  const coldKeywords = ['enquiry only', 'just checking', 'information', 'brochure', 'catalogue', 'price list', 'general inquiry'];
  if (hotKeywords.some(k => text.includes(k))) return 'hot';
  if (coldKeywords.some(k => text.includes(k))) return 'cold';
  return 'warm';
}
