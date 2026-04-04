// ── Seed / Mock Data ──────────────────────────────────────────────────────────

export const SEED_QUOTATIONS = [
  { id: "TI-Q-2026-001", company: "NHAI - NH48 Project", contact: "", phone: "", email: "", items: [{ product: "FT Flume", size: "H:1200", qty: 850, rate: 40000, discount: 0, amount: 34000000 }], subtotal: 34000000, discount: 0, gstPercent: 18, gstAmount: 6120000, grandTotal: 40120000, status: "Negotiating", date: "2026-02-18", validTill: "2026-03-18", assignedTo: "prashant", notes: "" },
  { id: "TI-Q-2026-002", company: "Surat Municipal Corporation", contact: "", phone: "", email: "", items: [{ product: "U Shape Drain (Light)", size: "600×300", qty: 2200, rate: 5682, discount: 0, amount: 12500400 }], subtotal: 12500400, discount: 0, gstPercent: 18, gstAmount: 2250072, grandTotal: 14750472, status: "Pending", date: "2026-02-20", validTill: "2026-03-20", assignedTo: "prashant", notes: "" },
  { id: "TI-Q-2026-003", company: "NTPC - Power Project", contact: "", phone: "", email: "", items: [{ product: "Precast Box Culvert", size: "Custom", qty: 400, rate: 47250, discount: 0, amount: 18900000 }], subtotal: 18900000, discount: 0, gstPercent: 18, gstAmount: 3402000, grandTotal: 22302000, status: "Under Review", date: "2026-02-15", validTill: "2026-03-15", assignedTo: "mayur", notes: "" },
  { id: "TI-Q-2026-004", company: "NHSRCL (Bullet Train)", contact: "", phone: "", email: "", items: [{ product: "FT Flume", size: "H:1500", qty: 1800, rate: 26667, discount: 0, amount: 48000600 }], subtotal: 48000600, discount: 0, gstPercent: 18, gstAmount: 8640108, grandTotal: 56640708, status: "Accepted", date: "2026-02-10", validTill: "2026-03-10", assignedTo: "prashant", notes: "" },
  { id: "TI-Q-2026-005", company: "Vikram Solar", contact: "", phone: "", email: "", items: [{ product: "Compound Wall (RCC Prestressed)", size: "H:2400", qty: 1200, rate: 4000, discount: 0, amount: 4800000 }], subtotal: 4800000, discount: 0, gstPercent: 18, gstAmount: 864000, grandTotal: 5664000, status: "Negotiating", date: "2026-02-22", validTill: "2026-03-22", assignedTo: "rahul", notes: "" },
  { id: "TI-Q-2026-006", company: "Godrej & Boyce - Plant", contact: "", phone: "", email: "", items: [{ product: "Compound Wall (RCC Prestressed)", size: "H:2100", qty: 800, rate: 2625, discount: 0, amount: 2100000 }], subtotal: 2100000, discount: 0, gstPercent: 18, gstAmount: 378000, grandTotal: 2478000, status: "Pending", date: "2026-02-08", validTill: "2026-03-08", assignedTo: "rahul", notes: "" },
  { id: "TI-Q-2026-007", company: "Dedicated Freight Corridor", contact: "", phone: "", email: "", items: [{ product: "Precast Box Culvert", size: "1000×1000", qty: 180, rate: 52778, discount: 0, amount: 9500040 }], subtotal: 9500040, discount: 0, gstPercent: 18, gstAmount: 1710007, grandTotal: 11210047, status: "Accepted", date: "2026-01-10", validTill: "2026-02-10", assignedTo: "mayur", notes: "" },
];

export const SEED_CONTACTS = [
  { id: "C-001", name: "Dir. R.K. Verma", designation: "Project Director", phone: "+91 11234 56789", email: "rk.verma@nhai.gov.in", organization: "NHAI - NH48 Project", notes: "Key decision maker for NH48 drainage" },
  { id: "C-002", name: "Kavita Patel", designation: "Procurement Head", phone: "+91 22987 65432", email: "kavita.p@lntecc.com", organization: "L&T Construction", notes: "Handles all precast orders for western region" },
  { id: "C-003", name: "Vivek Mishra", designation: "Plant Manager", phone: "+91 22567 89123", email: "vivek.m@ril.com", organization: "Reliance Industries - Jamnagar", notes: "Prefers email communication" },
  { id: "C-004", name: "IAS Priya Sharma", designation: "Commissioner", phone: "+91 261 000 1234", email: "priya.s@suratmunicipal.gov.in", organization: "Surat Municipal Corporation", notes: "Government protocol required for meetings" },
  { id: "C-005", name: "Sanjay Joshi", designation: "Project Engineer", phone: "+91 79456 78901", email: "s.joshi@adaniwilmar.com", organization: "Adani Wilmar - Mundra", notes: "Technical contact for boundary wall project" },
  { id: "C-006", name: "Anand Mehta", designation: "Procurement Manager", phone: "+91 79234 56789", email: "anand@vikramsolar.com", organization: "Vikram Solar", notes: "Price sensitive - always compares 3 quotes" },
  { id: "C-007", name: "Project Head V. Rao", designation: "Chief Project Manager", phone: "+91 79123 45678", email: "v.rao@nhsrcl.in", organization: "NHSRCL (Bullet Train)", notes: "Bullet train project - high priority contact" },
  { id: "C-008", name: "Deepa Nair", designation: "Purchase Officer", phone: "+91 22456 78012", email: "deepa@godrejboyce.com", organization: "Godrej & Boyce - Plant", notes: "Comparing local competitors" },
  { id: "C-009", name: "Eng. Rajesh Mistry", designation: "Site Engineer", phone: "+91 11567 89012", email: "rmistry@dfccil.com", organization: "Dedicated Freight Corridor", notes: "Project completed - maintain relationship for future work" },
  { id: "C-010", name: "Rohan Shah", designation: "Infrastructure Head", phone: "+91 79345 67890", email: "r.shah@tatamotors.com", organization: "Tata Motors - Sanand Plant", notes: "Not responding to calls - try email" },
];

export const SEED_ORGANIZATIONS = [
  { id: "ORG-001", company: "NHAI - NH48 Project", contact: "Dir. R.K. Verma", phone: "+91 11234 56789", email: "rk.verma@nhai.gov.in", customerType: "Government / Municipality", location: "Delhi / Rajasthan", website: "www.nhai.gov.in", gst: "", notes: "National Highway Authority - ongoing drainage projects" },
  { id: "ORG-002", company: "L&T Construction", contact: "Kavita Patel", phone: "+91 22987 65432", email: "kavita.p@lntecc.com", customerType: "Contractors & Builders", location: "Pune", website: "www.lntecc.com", gst: "", notes: "Major EPC contractor - repeat business potential" },
  { id: "ORG-003", company: "Reliance Industries - Jamnagar", contact: "Vivek Mishra", phone: "+91 22567 89123", email: "vivek.m@ril.com", customerType: "Large Manufacturing Industry", location: "Jamnagar, Gujarat", website: "www.ril.com", gst: "", notes: "Jamnagar refinery complex - recurring drainage needs" },
  { id: "ORG-004", company: "Surat Municipal Corporation", contact: "IAS Priya Sharma", phone: "+91 261 000 1234", email: "priya.s@suratmunicipal.gov.in", customerType: "Government / Municipality", location: "Surat, Gujarat", website: "www.suratmunicipal.gov.in", gst: "", notes: "Smart city drainage project" },
  { id: "ORG-005", company: "NHSRCL (Bullet Train)", contact: "Project Head V. Rao", phone: "+91 79123 45678", email: "v.rao@nhsrcl.in", customerType: "Government / Municipality", location: "Surat, Gujarat", website: "www.nhsrcl.in", gst: "", notes: "High-speed rail corridor - premium orders" },
  { id: "ORG-006", company: "Adani Wilmar - Mundra", contact: "Sanjay Joshi", phone: "+91 79456 78901", email: "s.joshi@adaniwilmar.com", customerType: "Large Manufacturing Industry", location: "Mundra, Gujarat", website: "www.adaniwilmar.com", gst: "", notes: "Plant boundary wall requirement" },
  { id: "ORG-007", company: "NTPC - Power Project", contact: "Dir. S. Kumar", phone: "+91 11456 78901", email: "s.kumar@ntpc.co.in", customerType: "Government / Municipality", location: "Bhopal, Madhya Pradesh", website: "www.ntpc.co.in", gst: "", notes: "Custom box culvert sizes needed" },
  { id: "ORG-008", company: "Dedicated Freight Corridor", contact: "Eng. Rajesh Mistry", phone: "+91 11567 89012", email: "rmistry@dfccil.com", customerType: "Government / Municipality", location: "Gujarat Section", website: "www.dfccil.com", gst: "", notes: "Project completed - potential for Phase 2" },
];

export const SEED_OPPORTUNITIES = [
  { id: "OPP-001", name: "Surat Smart City Drainage Phase 2", company: "Surat Municipal Corporation", contact: "IAS Priya Sharma", stage: "Proposal", amount: 25000000, probability: 60, assignedTo: "prashant", expectedClose: "2026-05-15", notes: "Extension of existing drainage project", createdDate: "2026-02-20" },
  { id: "OPP-002", name: "NHAI NH48 Extension Order", company: "NHAI - NH48 Project", contact: "Dir. R.K. Verma", stage: "Negotiation", amount: 18000000, probability: 75, assignedTo: "prashant", expectedClose: "2026-04-10", notes: "Additional FT Flume for extended section", createdDate: "2026-03-01" },
  { id: "OPP-003", name: "Adani Solar Farm Compound Wall", company: "Adani Wilmar - Mundra", contact: "Sanjay Joshi", stage: "Qualification", amount: 12000000, probability: 40, assignedTo: "prashant", expectedClose: "2026-06-01", notes: "Large compound wall for new solar farm", createdDate: "2026-02-25" },
  { id: "OPP-004", name: "NHSRCL Phase 2 Flumes", company: "NHSRCL (Bullet Train)", contact: "Project Head V. Rao", stage: "Proposal", amount: 35000000, probability: 80, assignedTo: "prashant", expectedClose: "2026-04-30", notes: "Phase 2 order expected after current delivery", createdDate: "2026-03-05" },
  { id: "OPP-005", name: "Godrej Vikhroli Plant Expansion", company: "Godrej & Boyce - Plant", contact: "Deepa Nair", stage: "Prospecting", amount: 8500000, probability: 25, assignedTo: "rahul", expectedClose: "2026-07-15", notes: "New plant expansion - compound wall + drainage", createdDate: "2026-03-10" },
];

export const SEED_SALES_ORDERS = [
  { id: "TI-SO-2026-001", company: "NHSRCL (Bullet Train)", contact: "Project Head V. Rao", phone: "+91 79123 45678", email: "v.rao@nhsrcl.in", items: [{ product: "FT Flume", size: "H:1500", unit: "RMTR", qty: 1800, rate: 26667, discount: 0, amount: 48000600 }], subtotal: 48000600, discount: 0, gstPercent: 18, gstAmount: 8640108, grandTotal: 56640708, status: "Confirmed", date: "2026-02-15", deliveryDate: "2026-05-01", assignedTo: "prashant", notes: "Bullet train project - highest priority", poNumber: "NHSRCL/PO/2026/0142", createdDate: "2026-02-15" },
  { id: "TI-SO-2026-002", company: "L&T Construction", contact: "Kavita Patel", phone: "+91 22987 65432", email: "kavita.p@lntecc.com", items: [{ product: "Precast Box Culvert", size: "1200×1000", unit: "RMTR", qty: 300, rate: 50667, discount: 0, amount: 15200100 }], subtotal: 15200100, discount: 0, gstPercent: 18, gstAmount: 2736018, grandTotal: 17936118, status: "In Production", date: "2026-02-10", deliveryDate: "2026-04-01", assignedTo: "rahul", notes: "60% production complete", poNumber: "LT/PUR/2026/3891", createdDate: "2026-02-10" },
  { id: "TI-SO-2026-003", company: "Dedicated Freight Corridor", contact: "Eng. Rajesh Mistry", phone: "+91 11567 89012", email: "rmistry@dfccil.com", items: [{ product: "Precast Box Culvert", size: "1000×1000", unit: "RMTR", qty: 180, rate: 52778, discount: 0, amount: 9500040 }], subtotal: 9500040, discount: 0, gstPercent: 18, gstAmount: 1710007, grandTotal: 11210047, status: "Delivered", date: "2026-01-10", deliveryDate: "2026-02-15", assignedTo: "prashant", notes: "Project completed", poNumber: "DFCCIL/PO/2026/0089", createdDate: "2026-01-10" },
  { id: "TI-SO-2026-004", company: "Reliance Industries - Jamnagar", contact: "Vivek Mishra", phone: "+91 22567 89123", email: "vivek.m@ril.com", items: [{ product: "U Shape Drain (Heavy)", size: "600×600", unit: "RMTR", qty: 1200, rate: 6333, discount: 0, amount: 7599600 }], subtotal: 7599600, discount: 0, gstPercent: 18, gstAmount: 1367928, grandTotal: 8967528, status: "Delivered", date: "2026-02-05", deliveryDate: "2026-02-28", assignedTo: "prashant", notes: "All batches dispatched", poNumber: "RIL/JAM/PO/2026/567", createdDate: "2026-02-05" },
];

export const SEED_ACTIVITY_LOG = [
  { id: 1, timestamp: "2026-03-24T09:15:00", username: "admin", action: "login", entity: "system", entityId: "", details: "Admin logged in" },
  { id: 2, timestamp: "2026-03-23T14:30:00", username: "prashant", action: "create", entity: "quotation", entityId: "TI-Q-2026-007", details: "Created quotation for Dedicated Freight Corridor" },
  { id: 3, timestamp: "2026-03-23T11:00:00", username: "prashant", action: "update", entity: "lead", entityId: "9", details: "NHSRCL stage changed to Purchase Order" },
  { id: 4, timestamp: "2026-03-22T16:45:00", username: "rahul", action: "create", entity: "salesOrder", entityId: "TI-SO-2026-002", details: "Created sales order for L&T Construction" },
  { id: 5, timestamp: "2026-03-22T10:20:00", username: "mayur", action: "update", entity: "lead", entityId: "1", details: "NHAI price negotiation updated" },
  { id: 6, timestamp: "2026-03-21T15:30:00", username: "prashant", action: "create", entity: "dispatch", entityId: "DC-2026-005", details: "Dispatched 250 U Shape Drains to Reliance" },
  { id: 7, timestamp: "2026-03-21T09:00:00", username: "deepak", action: "create", entity: "quotation", entityId: "TI-Q-2026-003", details: "Created quotation for NTPC Power Project" },
  { id: 8, timestamp: "2026-03-20T13:15:00", username: "admin", action: "update", entity: "settings", entityId: "", details: "Updated company profile settings" },
  { id: 9, timestamp: "2026-03-20T11:00:00", username: "prashant", action: "create", entity: "payment", entityId: "TI-INV-004", details: "Recorded payment from Dedicated Freight Corridor" },
  { id: 10, timestamp: "2026-03-19T14:00:00", username: "rahul", action: "update", entity: "lead", entityId: "10", details: "Godrej quotation shared" },
];

export const SEED_RECURRING_INVOICES = [
  { id: "RI-001", company: "Surat Municipal Corporation", amount: 500000, frequency: "monthly", startDate: "2026-01-01", nextDate: "2026-04-01", active: true, description: "Monthly maintenance supply - U Shape Drains", gstPercent: 18, assignedTo: "prashant" },
  { id: "RI-002", company: "Reliance Industries - Jamnagar", amount: 350000, frequency: "quarterly", startDate: "2026-01-15", nextDate: "2026-04-15", active: true, description: "Quarterly drain replacement supply", gstPercent: 18, assignedTo: "prashant" },
  { id: "RI-003", company: "Adani Wilmar - Mundra", amount: 200000, frequency: "monthly", startDate: "2026-02-01", nextDate: "2026-04-01", active: false, description: "Monthly compound wall panels supply", gstPercent: 18, assignedTo: "prashant" },
];

export const SEED_WEBFORMS = [
  { id: "WF-001", name: "Product Inquiry Form", fields: ["Company Name", "Contact Person", "Phone", "Email", "Product Interest", "Quantity Required", "Location"], assignTo: "prashant", stage: "Inquiry", redirect: "", active: true, createdDate: "2026-02-01" },
  { id: "WF-002", name: "Quotation Request Form", fields: ["Company Name", "Contact Person", "Phone", "Email", "Product", "Size", "Quantity", "Delivery Location", "Timeline"], assignTo: "prashant", stage: "Follow Up", redirect: "", active: true, createdDate: "2026-02-15" },
];

export const SEED_CUSTOM_REPORTS = [
  { id: "RPT-001", name: "Monthly Revenue by Salesperson", source: "payments", groupBy: "assignedTo", metric: "sum", chartType: "bar", filters: {}, createdDate: "2026-03-01" },
  { id: "RPT-002", name: "Lead Conversion by Source", source: "leads", groupBy: "source", metric: "count", chartType: "pie", filters: {}, createdDate: "2026-03-05" },
  { id: "RPT-003", name: "Pipeline by Customer Type", source: "leads", groupBy: "customerType", metric: "sum", chartType: "bar", filters: {}, createdDate: "2026-03-10" },
];

export const SEED_SALES_TARGETS = {
  prashant: 15000000,
  mayur: 10000000,
  rahul: 8000000,
  deepak: 8000000,
  kiran: 5000000,
};
