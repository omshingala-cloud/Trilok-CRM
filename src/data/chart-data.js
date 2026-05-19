import { T } from "../theme.js";

export const revenueData = [
  { month: "Sep", received: 4800000, pending: 2000000 },
  { month: "Oct", received: 7200000, pending: 3500000 },
  { month: "Nov", received: 5600000, pending: 4100000 },
  { month: "Dec", received: 11000000, pending: 2800000 },
  { month: "Jan", received: 13200000, pending: 5500000 },
  { month: "Feb", received: 48700000, pending: 55700000 },
];

export const pipelineData = [
  { stage: "Inquiry", value: 9500000 },
  { stage: "Quote Sent", value: 31400000 },
  { stage: "Negotiation", value: 38800000 },
  { stage: "Confirmed", value: 48000000 },
  { stage: "Production", value: 15200000 },
  { stage: "Delivery", value: 7600000 },
  { stage: "Collected", value: 9500000 },
];

export const customerTypeData = [
  { name: "Govt / Municipal", value: 5, color: T.accent },
  { name: "Manufacturing", value: 4, color: T.yellow },
  { name: "Contractors", value: 2, color: T.green },
];
