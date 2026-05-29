/**
 * IndiaMart helpers + mock data.
 *
 * Extracted from `trilok-infratech-crm.jsx` during the Phase 4 round 9
 * monolith breakup. All four AI page components (`AIAgents` via
 * `IndiaMartPanel`, `MetaLeadsPage`, `IndiaMart`) share these helpers,
 * so they live in one module that every page imports from.
 *
 * Everything here is pure (no React, no localStorage). The only real-
 * world side effect would be wiring `INDIAMART_API_URL` to a fetch call
 * once the proxy/CORS story is solved.
 */
import { PRODUCTS } from '../data/products-catalog.js';

/** IndiaMart brand orange — used for the IndiaMart-themed UI chrome. */
export const INDIAMART_IM = '#ff6c2f';

/** Real IndiaMart Buy Leads API endpoint. Hit through a server proxy. */
export const INDIAMART_API_URL = 'https://mapi.indiamart.com/wservce/crm/crmListing/v2/';

/**
 * Classifies a lead's temperature from its subject + message text.
 * Returns one of `"hot" | "warm" | "cold"`.
 *
 *   - "hot"  — contains words signalling intent to buy now
 *   - "cold" — contains words signalling pure browsing intent
 *   - "warm" — the default
 *
 * @param {string} subject
 * @param {string} msg
 * @returns {"hot" | "warm" | "cold"}
 */
export const classifyLeadType = (subject = '', msg = '') => {
  const text = (subject + ' ' + msg).toLowerCase();
  const hotWords  = ['urgent', 'immediately', 'asap', 'today', 'confirm', 'finalize', 'order', 'purchase', 'buy now', 'ready to buy'];
  const coldWords = ['enquiry only', 'just checking', 'information', 'brochure', 'catalogue', 'price list'];
  if (hotWords.some(w => text.includes(w))) return 'hot';
  if (coldWords.some(w => text.includes(w))) return 'cold';
  return 'warm';
};

/**
 * Best-effort mapping of free-text product hints (from an IndiaMart query)
 * to one of our catalogue products. Returns "Custom Precast Product" when
 * nothing matches, so the lead still routes into the system instead of
 * falling on the floor.
 *
 * @param {string} subject
 * @param {string} msg
 * @returns {string}
 */
export const guessProduct = (subject = '', msg = '') => {
  const text = (subject + ' ' + msg).toLowerCase();
  if (text.includes('u shape') || text.includes('u-shape') || text.includes('drain')) return 'U Shape Drain (Heavy)';
  if (text.includes('ft flume') || text.includes('flume')) return 'FT Flume';
  if (text.includes('retaining wall') || text.includes('earth retaining')) return 'Earth Retaining Wall';
  if (text.includes('box culvert') || text.includes('culvert')) return 'Precast Box Culvert';
  if (text.includes('compound wall') || text.includes('boundary wall')) return 'Compound Wall (RCC Prestressed)';
  return 'Custom Precast Product';
};

/**
 * Returns a synthetic batch of IndiaMart API responses for demo mode. The
 * shape matches the real `crmListing/v2/` payload — ids are randomised so
 * repeated calls produce fresh "incoming" leads.
 */
export const simulateIndiaMartFetch = () => [
  {
    UNIQUE_QUERY_ID: 'MC' + Math.random().toString(36).slice(2, 10).toUpperCase(),
    QUERY_TIME: new Date().toLocaleString('en-IN'),
    SENDER_NAME: 'Suresh Patel',
    SENDER_MOBILE: '9824' + Math.floor(Math.random() * 900000 + 100000),
    SENDER_EMAIL: 'suresh.patel@sscontracts.com',
    SENDER_COMPANY: 'SS Contracts & Infra',
    SENDER_CITY: 'Vadodara',
    SENDER_STATE: 'Gujarat',
    SENDER_PINCODE: '390001',
    QUERY_PRODUCT_NAME: 'U Shape Drain Heavy',
    SUBJECT: 'Urgent requirement for U Shape Drain',
    QUERY_MESSAGE: 'We need 300 units of 600x600 U Shape Drain (Heavy) for storm water project at Vadodara. Urgent. Please send best price.',
    QUERY_TYPE: 'BUY_LEAD',
  },
  {
    UNIQUE_QUERY_ID: 'MC' + Math.random().toString(36).slice(2, 10).toUpperCase(),
    QUERY_TIME: new Date(Date.now() - 1800000).toLocaleString('en-IN'),
    SENDER_NAME: 'Ravi Shankar Yadav',
    SENDER_MOBILE: '9870' + Math.floor(Math.random() * 900000 + 100000),
    SENDER_EMAIL: 'ravi.yadav@npccl.gov.in',
    SENDER_COMPANY: 'National Project Construction Corp',
    SENDER_CITY: 'Lucknow',
    SENDER_STATE: 'Uttar Pradesh',
    SENDER_PINCODE: '226001',
    QUERY_PRODUCT_NAME: 'Precast Box Culvert',
    SUBJECT: 'Box Culvert for National Highway Project',
    QUERY_MESSAGE: 'Requirement of Precast Box Culvert 1200x1000 size, approx 500 units for NH construction. Need IS code certified product with test reports.',
    QUERY_TYPE: 'BUY_LEAD',
  },
  {
    UNIQUE_QUERY_ID: 'MC' + Math.random().toString(36).slice(2, 10).toUpperCase(),
    QUERY_TIME: new Date(Date.now() - 3600000).toLocaleString('en-IN'),
    SENDER_NAME: 'Amit Sharma',
    SENDER_MOBILE: '9911' + Math.floor(Math.random() * 900000 + 100000),
    SENDER_EMAIL: 'amit@sharmaconstruction.in',
    SENDER_COMPANY: 'Sharma Construction Co.',
    SENDER_CITY: 'Jaipur',
    SENDER_STATE: 'Rajasthan',
    SENDER_PINCODE: '302001',
    QUERY_PRODUCT_NAME: 'FT Flume',
    SUBJECT: 'FT Flume requirement - residential colony',
    QUERY_MESSAGE: 'Need FT Flume H:1000 for a residential colony drainage. Approx 150 units. What is your delivery timeline to Jaipur?',
    QUERY_TYPE: 'BUY_LEAD',
  },
];

/**
 * Converts an IndiaMart API record into a Trilok CRM lead object. Inverse-
 * mapping for `productMap` is sloppy but matches the legacy behaviour:
 * we lookup our catalogue product by substring match against the query
 * message, falling back to "Custom Precast Product" when no match.
 *
 * @param {Record<string, string>} im - The IndiaMart API record
 * @returns {Record<string, unknown>}
 */
export const mapIndiaMartToCRM = (im) => {
  const productMap = {
    'u shape drain heavy': 'U Shape Drain (Heavy)',
    'u shape drain light': 'U Shape Drain (Light)',
    'ft flume': 'FT Flume',
    'flume': 'FT Flume',
    'earth retaining': 'Earth Retaining Wall',
    'box culvert': 'Precast Box Culvert',
    'compound wall': 'Compound Wall (RCC Prestressed)',
  };
  const msg = (im.QUERY_PRODUCT_NAME + ' ' + im.QUERY_MESSAGE).toLowerCase();
  let product = 'Custom Precast Product';
  for (const [key, val] of Object.entries(productMap)) {
    if (msg.includes(key)) { product = val; break; }
  }

  // Extract a unit count from the message (e.g. "500 nos", "200 units").
  const qtyMatch = im.QUERY_MESSAGE.match(/(\d+)\s*(units?|nos?|pieces?|pcs)/i);
  const qty = qtyMatch ? parseInt(qtyMatch[1]) : 50;

  const baseRate = PRODUCTS[product]?.baseRate || 10000;

  return {
    // Phase 3 — UUID id (was Date.now() + Math.random()).
    id: crypto.randomUUID(),
    company: im.SENDER_COMPANY || im.SENDER_NAME,
    contact: im.SENDER_NAME,
    phone: '+91 ' + im.SENDER_MOBILE,
    email: im.SENDER_EMAIL,
    location: `${im.SENDER_CITY}, ${im.SENDER_STATE}`,
    product,
    qty,
    value: qty * baseRate,
    type: 'warm',
    stage: 'Inquiry',
    customerType: 'Contractors & Builders',
    lastContact: new Date().toISOString().slice(0, 10),
    nextFollowUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    notes: `[IndiaMart Lead · ${im.UNIQUE_QUERY_ID}] ${im.QUERY_MESSAGE}`,
    source: 'IndiaMart',
    indiamartId: im.UNIQUE_QUERY_ID,
  };
};

/**
 * Stable demo dataset used by the dedicated IndiaMart page (vs. the
 * randomised `simulateIndiaMartFetch` used by the IndiaMartPanel inside
 * AIAgents). Five canonical leads spanning each major product line.
 */
export const MOCK_IM_LEADS = [
  { UNIQUE_QUERY_ID: 'IM-2026-5531', QUERY_TYPE: 'BuyLead', QUERY_TIME: '2026-03-01 09:12:33', SENDER_NAME: 'Mahesh Patel',         SENDER_MOBILE: '9876543210', SENDER_EMAIL: 'mahesh.patel@example.com',        SENDER_COMPANY: 'Patel Infra Projects',         SENDER_ADDRESS: 'Plot 45, GIDC Vatva',  SENDER_CITY: 'Ahmedabad',  SENDER_STATE: 'Gujarat',         SENDER_PINCODE: '382445', SUBJECT: 'Requirement for U Shape Drain 600x600', QUERY_MESSAGE: 'We need 500 nos of U shape drain urgently for our road drainage project. Please send best price.' },
  { UNIQUE_QUERY_ID: 'IM-2026-5532', QUERY_TYPE: 'BuyLead', QUERY_TIME: '2026-03-01 10:45:11', SENDER_NAME: 'Rajendra Singh',        SENDER_MOBILE: '9812345678', SENDER_EMAIL: 'rsingh@buildwell.co.in',          SENDER_COMPANY: 'Buildwell Infra Ltd',          SENDER_ADDRESS: 'NH-8, Sector 14',      SENDER_CITY: 'Gurugram',   SENDER_STATE: 'Haryana',         SENDER_PINCODE: '122001', SUBJECT: 'Box Culvert requirement for highway project', QUERY_MESSAGE: 'Looking for precast box culvert 1000x1000 and 1200x1000 sizes. Approx 200 nos. Need quote with delivery to Gurugram site.' },
  { UNIQUE_QUERY_ID: 'IM-2026-5533', QUERY_TYPE: 'BuyLead', QUERY_TIME: '2026-03-01 11:22:05', SENDER_NAME: 'Pradeep Sharma',        SENDER_MOBILE: '9856781234', SENDER_EMAIL: 'pradeep@smartcityworks.gov.in',   SENDER_COMPANY: 'Smart City Works - Indore',    SENDER_ADDRESS: 'Collector Office, MG Road', SENDER_CITY: 'Indore', SENDER_STATE: 'Madhya Pradesh',  SENDER_PINCODE: '452001', SUBJECT: 'FT Flume H:1200 for storm water drain', QUERY_MESSAGE: 'Municipal storm water drain project. Need FT Flume H:1200 width 1000. Quantity approx 600 nos. Government project, L1 basis.' },
  { UNIQUE_QUERY_ID: 'IM-2026-5534', QUERY_TYPE: 'BuyLead', QUERY_TIME: '2026-03-01 13:05:44', SENDER_NAME: 'Ankit Shah',            SENDER_MOBILE: '9898989898', SENDER_EMAIL: 'ankit@ahmedabadindustries.com',   SENDER_COMPANY: 'Ahmedabad Textile Industries', SENDER_ADDRESS: 'GIDC Phase 2',         SENDER_CITY: 'Naroda',     SENDER_STATE: 'Gujarat',         SENDER_PINCODE: '382330', SUBJECT: 'Compound boundary wall for factory', QUERY_MESSAGE: 'Need compound wall for our new factory. Site approx 400m perimeter. Please share catalogue and price.' },
  { UNIQUE_QUERY_ID: 'IM-2026-5535', QUERY_TYPE: 'BuyLead', QUERY_TIME: '2026-03-01 14:30:22', SENDER_NAME: 'V. Krishnamurthy',      SENDER_MOBILE: '9444556677', SENDER_EMAIL: 'vk.infra@gmail.com',              SENDER_COMPANY: 'VK Infrastructure',            SENDER_ADDRESS: 'Anna Nagar',           SENDER_CITY: 'Chennai',    SENDER_STATE: 'Tamil Nadu',      SENDER_PINCODE: '600040', SUBJECT: 'Earth retaining wall for embankment', QUERY_MESSAGE: 'Road embankment project. Need earth retaining wall H:1200 and H:1800. Just checking price and availability.' },
];
