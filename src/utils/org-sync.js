/**
 * Lead → Organization promotion rule.
 *
 * A lead's company only becomes an Organization once the lead reaches
 * "Purchase Order" (i.e. it's a real customer, not a prospect) — nothing
 * before that stage. Organizations are localStorage-only today, so the
 * promotion is driven client-side (see the effect in AppMain).
 */
import { stageColors } from '../constants.js';

/** The earliest lead stage at which the company becomes an Organization. */
export const ORG_FROM_STAGE = 'Purchase Order';

// Ordered funnel — same source the Leads page uses for its stage dropdown.
const ORDERED_STAGES = Object.keys(stageColors);

/**
 * True once a lead is at "Purchase Order" or any later funnel stage.
 * @param {string} stage
 * @returns {boolean}
 */
export function isAtOrAfterOrgStage(stage) {
  const threshold = ORDERED_STAGES.indexOf(ORG_FROM_STAGE);
  const rank = ORDERED_STAGES.indexOf(stage);
  return threshold >= 0 && rank >= threshold;
}

/**
 * Build an Organization record from a lead (used by the PO+ auto-add). Uses
 * the lead's raw fields; GST / address / customer-type are left for the user
 * to fill in on the Organizations page.
 * @param {object} lead
 * @param {string} [today]
 * @returns {object}
 */
export function orgFromLead(lead, today = new Date().toISOString().slice(0, 10)) {
  return {
    id: `org_${crypto.randomUUID()}`,
    company: lead.company || '',
    phone: lead.phone || '',
    email: lead.email || '',
    location: lead.location || '',
    customerType: lead.customerType || '',
    gst: '',
    address: '',
    createdDate: today,
    source: 'auto',
    leadId: lead.id,
  };
}
