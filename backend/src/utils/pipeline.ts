/**
 * Lead funnel → Opportunity pipeline mapping.
 *
 * When a lead reaches SYNC_FROM_STAGE ("Under Discussion") or any later funnel
 * stage, leads.routes mirrors it into an Opportunity whose stage is the mapped
 * OPP value below. This is the single source of the (approximate) mapping —
 * tweak `LEAD_TO_OPP_STAGE` to taste.
 *
 * LEAD_STAGE_ORDER mirrors the frontend `DEFAULT_LEAD_STAGES` order
 * (src/constants.js). The funnel is static today; if it becomes runtime-
 * editable, this list must follow.
 */
const LEAD_STAGE_ORDER = [
  'Inquiry', 'Follow Up', 'Planning Site Visit', 'Site Visited', 'Office Visited',
  'Under Discussion', 'Quotation Shared', 'BOQ Submit', 'Size Note Confirm',
  'Pre Qualified', 'Qualified', 'Hot', 'Purchase Order', 'Order Confirmed',
  'Production', 'Delivery', 'Payment Collected',
];

export const SYNC_FROM_STAGE = 'Under Discussion';
const SYNC_FROM_RANK = LEAD_STAGE_ORDER.indexOf(SYNC_FROM_STAGE);

/** Approximate lead-stage → opportunity-stage map (see OPP_STAGES on the FE). */
const LEAD_TO_OPP_STAGE: Record<string, string> = {
  'Under Discussion':  'Qualification',
  'Quotation Shared':  'Proposal / Quotation',
  'BOQ Submit':        'Proposal / Quotation',
  'Size Note Confirm': 'Negotiation',
  'Pre Qualified':     'Negotiation',
  'Qualified':         'Negotiation / Review',
  'Hot':               'Negotiation / Review',
  'Purchase Order':    'Closed Won',
  'Order Confirmed':   'Closed Won',
  'Production':        'Closed Won',
  'Delivery':          'Closed Won',
  'Payment Collected': 'Closed Won',
};

/** Opportunity stage → probability % (mirror of OPP_STAGES). */
const OPP_PROB: Record<string, number> = {
  'Qualification': 10,
  'Needs Analysis': 20,
  'Value Proposition': 30,
  'Proposal / Quotation': 40,
  'Negotiation': 60,
  'Decision Makers': 70,
  'Perception Analysis': 75,
  'Proposal / Price Quote': 80,
  'Negotiation / Review': 90,
  'Closed Won': 100,
  'Closed Lost': 0,
};

/** True when a lead at `stage` should have a synced opportunity. */
export function isAtOrAfterSync(stage: string): boolean {
  const rank = LEAD_STAGE_ORDER.indexOf(stage);
  return SYNC_FROM_RANK >= 0 && rank >= SYNC_FROM_RANK;
}

/** Map a lead stage to its opportunity {stage, prob}. Defaults to Qualification. */
export function mapLeadStageToOpp(stage: string): { stage: string; prob: number } {
  const oppStage = LEAD_TO_OPP_STAGE[stage] || 'Qualification';
  return { stage: oppStage, prob: OPP_PROB[oppStage] ?? 0 };
}
