import { lsGet, lsSet } from "./storage.js";
import { LS_KEYS, DEFAULT_PERMISSIONS, DEFAULT_LEAD_STAGES } from "../constants.js";
import { DEFAULT_USERS } from "./auth.js";
import { DEFAULT_SALES_TEAM } from "../data/sales-team.js";
import { SEED_OPPORTUNITIES } from "../data/seed-data.js";

/**
 * Initialize auth, permissions, and run all data migrations.
 * @param {() => void} [onSalesTeamReady] - callback after salesTeam is stored; caller can refresh its module-level reference
 */
export const initAuth = (onSalesTeamReady) => {
  if (!localStorage.getItem(LS_KEYS.users)) lsSet(LS_KEYS.users, DEFAULT_USERS);
  if (!localStorage.getItem(LS_KEYS.permissions)) {
    const perms = {};
    DEFAULT_USERS.forEach(u => { perms[u.username] = { ...DEFAULT_PERMISSIONS[u.role] }; });
    lsSet(LS_KEYS.permissions, perms);
  }
  if (!localStorage.getItem(LS_KEYS.auditLog)) lsSet(LS_KEYS.auditLog, []);
  if (!localStorage.getItem(LS_KEYS.salesTeam)) lsSet(LS_KEYS.salesTeam, DEFAULT_SALES_TEAM);
  if (onSalesTeamReady) onSalesTeamReady();
  // Migrate "usermanagement" -> "settings" in saved permissions
  const savedPerms = lsGet(LS_KEYS.permissions, null);
  if (savedPerms) {
    let migrated = false;
    Object.keys(savedPerms).forEach(uname => {
      const p = savedPerms[uname];
      if (p.viewPages?.includes("usermanagement")) { p.viewPages = p.viewPages.map(pg => pg === "usermanagement" ? "settings" : pg); migrated = true; }
      if (p.editPages?.includes("usermanagement")) { p.editPages = p.editPages.map(pg => pg === "usermanagement" ? "settings" : pg); migrated = true; }
    });
    if (migrated) lsSet(LS_KEYS.permissions, savedPerms);
  }
  // Migrate: add "orders" page to users who have "payments" access
  const perms2 = lsGet(LS_KEYS.permissions, null);
  if (perms2) {
    let m2 = false;
    const p2 = Object.fromEntries(Object.entries(perms2).map(([uname, p]) => {
      let vp = [...(p.viewPages || [])], ep = [...(p.editPages || [])];
      if (vp.includes("payments") && !vp.includes("orders")) { vp.splice(vp.indexOf("payments") + 1, 0, "orders"); m2 = true; }
      if (ep.includes("payments") && !ep.includes("orders")) { ep.splice(ep.indexOf("payments") + 1, 0, "orders"); m2 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m2) lsSet(LS_KEYS.permissions, p2);
  }
  // Migration: Add "Site Visit" stage if missing
  const savedStages = lsGet(LS_KEYS.leadStages, null);
  if (savedStages && !savedStages.find(s => s.name === "Site Visit")) {
    const idx = savedStages.findIndex(s => s.name === "Quotation Sent");
    if (idx > 0) { const updated = [...savedStages.slice(0, idx), { name: "Site Visit", color: "#17a2b8" }, ...savedStages.slice(idx)]; lsSet(LS_KEYS.leadStages, updated); }
  }
  // Initialize organizations & contacts & opportunities stores
  if (!localStorage.getItem(LS_KEYS.organizations)) lsSet(LS_KEYS.organizations, []);
  if (!localStorage.getItem(LS_KEYS.contacts)) lsSet(LS_KEYS.contacts, []);
  if (!localStorage.getItem(LS_KEYS.opportunities)) lsSet(LS_KEYS.opportunities, [
    { id: "opp_1", name: "NHAI NH48 - FT Flume Supply", company: "NHAI - NH48 Project", contact: "Rajesh Mehta", phone: "+91 98765 43210", email: "rajesh.mehta@nhai.gov.in", amount: 34000000, stage: "Negotiation", probability: 60, weightedAmount: 20400000, assignedTo: "prashant", expectedClose: "2026-04-15", source: "direct", notes: "850 units FT Flume H:1200. Site survey completed.", createdDate: "2026-01-20", updatedDate: "2026-03-10" },
    { id: "opp_2", name: "NHSRCL Bullet Train - Flume Order", company: "NHSRCL (Bullet Train)", contact: "Amit Sharma", phone: "+91 99887 66554", email: "amit.sharma@nhsrcl.in", amount: 48000000, stage: "Proposal / Price Quote", probability: 80, weightedAmount: 38400000, assignedTo: "prashant", expectedClose: "2026-04-01", source: "referral", notes: "1800 units FT Flume H:1500. 50% advance received.", createdDate: "2026-01-05", updatedDate: "2026-03-12" },
    { id: "opp_3", name: "Surat Municipal - U Drain", company: "Surat Municipal Corporation", contact: "Priya Patel", phone: "+91 97123 45678", email: "priya.patel@suratmc.gov.in", amount: 12500000, stage: "Proposal / Quotation", probability: 40, weightedAmount: 5000000, assignedTo: "mayur", expectedClose: "2026-05-10", source: "tender", notes: "2200 units U Shape Drain 600x300. Quotation submitted.", createdDate: "2026-02-01", updatedDate: "2026-03-05" },
    { id: "opp_4", name: "L&T Construction - Box Culvert", company: "L&T Construction", contact: "Vikram Singh", phone: "+91 98234 56789", email: "vikram.s@lnt.com", amount: 15200000, stage: "Negotiation / Review", probability: 90, weightedAmount: 13680000, assignedTo: "rahul", expectedClose: "2026-03-25", source: "direct", notes: "300 units Precast Box Culvert. Final pricing discussion.", createdDate: "2025-12-15", updatedDate: "2026-03-18" },
    { id: "opp_5", name: "Vikram Solar - Compound Wall", company: "Vikram Solar", contact: "Sunil Agarwal", phone: "+91 96543 21098", email: "sunil@vikramsolar.com", amount: 4800000, stage: "Needs Analysis", probability: 20, weightedAmount: 960000, assignedTo: "deepak", expectedClose: "2026-06-30", source: "indiamart", notes: "1200 units RCC Prestressed Wall H:2400. Site visit pending.", createdDate: "2026-02-22", updatedDate: "2026-03-08" },
    { id: "opp_6", name: "NTPC Power - Box Culvert", company: "NTPC - Power Project", contact: "Manoj Kumar", phone: "+91 95678 12345", email: "manoj.k@ntpc.co.in", amount: 18900000, stage: "Value Proposition", probability: 30, weightedAmount: 5670000, assignedTo: "mayur", expectedClose: "2026-05-20", source: "tender", notes: "400 units custom Box Culvert. Technical specs under review.", createdDate: "2026-02-10", updatedDate: "2026-03-14" },
    { id: "opp_7", name: "Reliance Jamnagar - Heavy Drain", company: "Reliance Industries - Jamnagar", contact: "Deepak Joshi", phone: "+91 94567 89012", email: "deepak.j@ril.com", amount: 7600000, stage: "Closed Won", probability: 100, weightedAmount: 7600000, assignedTo: "prashant", expectedClose: "2026-02-20", source: "direct", notes: "1200 units U Shape Drain Heavy. Order completed, full payment received.", createdDate: "2025-11-10", updatedDate: "2026-02-20" },
    { id: "opp_8", name: "DFC - Box Culvert Supply", company: "Dedicated Freight Corridor", contact: "Arun Verma", phone: "+91 93456 78901", email: "arun.v@dfccil.com", amount: 9500000, stage: "Closed Won", probability: 100, weightedAmount: 9500000, assignedTo: "rahul", expectedClose: "2026-02-15", source: "tender", notes: "180 units 1000x1000 Box Culvert. Delivered and invoiced.", createdDate: "2025-12-01", updatedDate: "2026-02-15" },
    { id: "opp_9", name: "Godrej Plant - Boundary Wall", company: "Godrej & Boyce - Plant", contact: "Sneha Desai", phone: "+91 92345 67890", email: "sneha.d@godrej.com", amount: 2100000, stage: "Qualification", probability: 10, weightedAmount: 210000, assignedTo: "kiran", expectedClose: "2026-07-15", source: "website", notes: "800 units RCC Wall H:2100. Initial inquiry, needs site assessment.", createdDate: "2026-03-01", updatedDate: "2026-03-15" },
    { id: "opp_10", name: "Adani Mundra - Precast Drain", company: "Adani Ports - Mundra", contact: "Harsh Patel", phone: "+91 91234 56780", email: "harsh.p@adani.com", amount: 22000000, stage: "Decision Makers", probability: 70, weightedAmount: 15400000, assignedTo: "prashant", expectedClose: "2026-04-30", source: "referral", notes: "Large precast drain order for port expansion. Awaiting board approval.", createdDate: "2026-01-15", updatedDate: "2026-03-16" },
  ]);
  if (!localStorage.getItem(LS_KEYS.salesOrders)) lsSet(LS_KEYS.salesOrders, []);
  if (!localStorage.getItem(LS_KEYS.soCounter)) lsSet(LS_KEYS.soCounter, 100);
  // Migration: add "opportunities" page to users who have "leads" access
  const perms3 = lsGet(LS_KEYS.permissions, null);
  if (perms3) {
    let m3 = false;
    const p3 = Object.fromEntries(Object.entries(perms3).map(([uname, p]) => {
      let vp = [...(p.viewPages || [])], ep = [...(p.editPages || [])];
      if (vp.includes("leads") && !vp.includes("opportunities")) { vp.splice(vp.indexOf("leads") + 1, 0, "opportunities"); m3 = true; }
      if (ep.includes("leads") && !ep.includes("opportunities")) { ep.splice(ep.indexOf("leads") + 1, 0, "opportunities"); m3 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m3) lsSet(LS_KEYS.permissions, p3);
  }
  // Migration: add "salesorders" page to users who have "quotations" access
  const perms4 = lsGet(LS_KEYS.permissions, null);
  if (perms4) {
    let m4 = false;
    const p4 = Object.fromEntries(Object.entries(perms4).map(([uname, p]) => {
      let vp = [...(p.viewPages || [])], ep = [...(p.editPages || [])];
      if (vp.includes("quotations") && !vp.includes("salesorders")) { vp.splice(vp.indexOf("quotations") + 1, 0, "salesorders"); m4 = true; }
      if (ep.includes("quotations") && !ep.includes("salesorders")) { ep.splice(ep.indexOf("quotations") + 1, 0, "salesorders"); m4 = true; }
      if (!ep.includes("salesorders") && ep.includes("orders")) { ep.splice(ep.indexOf("orders"), 0, "salesorders"); m4 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m4) lsSet(LS_KEYS.permissions, p4);
  }
  // Migration: seed opportunity dummy data for existing users with empty array
  const existingOpps = lsGet(LS_KEYS.opportunities, SEED_OPPORTUNITIES);
  if (existingOpps.length === 0) {
    lsSet(LS_KEYS.opportunities, [
      { id: "opp_1", name: "NHAI NH48 - FT Flume Supply", company: "NHAI - NH48 Project", contact: "Rajesh Mehta", phone: "+91 98765 43210", email: "rajesh.mehta@nhai.gov.in", amount: 34000000, stage: "Negotiation", probability: 60, weightedAmount: 20400000, assignedTo: "prashant", expectedClose: "2026-04-15", source: "direct", notes: "850 units FT Flume H:1200. Site survey completed.", createdDate: "2026-01-20", updatedDate: "2026-03-10" },
      { id: "opp_2", name: "NHSRCL Bullet Train - Flume Order", company: "NHSRCL (Bullet Train)", contact: "Amit Sharma", phone: "+91 99887 66554", email: "amit.sharma@nhsrcl.in", amount: 48000000, stage: "Proposal / Price Quote", probability: 80, weightedAmount: 38400000, assignedTo: "prashant", expectedClose: "2026-04-01", source: "referral", notes: "1800 units FT Flume H:1500. 50% advance received.", createdDate: "2026-01-05", updatedDate: "2026-03-12" },
      { id: "opp_3", name: "Surat Municipal - U Drain", company: "Surat Municipal Corporation", contact: "Priya Patel", phone: "+91 97123 45678", email: "priya.patel@suratmc.gov.in", amount: 12500000, stage: "Proposal / Quotation", probability: 40, weightedAmount: 5000000, assignedTo: "mayur", expectedClose: "2026-05-10", source: "tender", notes: "2200 units U Shape Drain 600x300. Quotation submitted.", createdDate: "2026-02-01", updatedDate: "2026-03-05" },
      { id: "opp_4", name: "L&T Construction - Box Culvert", company: "L&T Construction", contact: "Vikram Singh", phone: "+91 98234 56789", email: "vikram.s@lnt.com", amount: 15200000, stage: "Negotiation / Review", probability: 90, weightedAmount: 13680000, assignedTo: "rahul", expectedClose: "2026-03-25", source: "direct", notes: "300 units Precast Box Culvert. Final pricing discussion.", createdDate: "2025-12-15", updatedDate: "2026-03-18" },
      { id: "opp_5", name: "Vikram Solar - Compound Wall", company: "Vikram Solar", contact: "Sunil Agarwal", phone: "+91 96543 21098", email: "sunil@vikramsolar.com", amount: 4800000, stage: "Needs Analysis", probability: 20, weightedAmount: 960000, assignedTo: "deepak", expectedClose: "2026-06-30", source: "indiamart", notes: "1200 units RCC Prestressed Wall H:2400. Site visit pending.", createdDate: "2026-02-22", updatedDate: "2026-03-08" },
      { id: "opp_6", name: "NTPC Power - Box Culvert", company: "NTPC - Power Project", contact: "Manoj Kumar", phone: "+91 95678 12345", email: "manoj.k@ntpc.co.in", amount: 18900000, stage: "Value Proposition", probability: 30, weightedAmount: 5670000, assignedTo: "mayur", expectedClose: "2026-05-20", source: "tender", notes: "400 units custom Box Culvert. Technical specs under review.", createdDate: "2026-02-10", updatedDate: "2026-03-14" },
      { id: "opp_7", name: "Reliance Jamnagar - Heavy Drain", company: "Reliance Industries - Jamnagar", contact: "Deepak Joshi", phone: "+91 94567 89012", email: "deepak.j@ril.com", amount: 7600000, stage: "Closed Won", probability: 100, weightedAmount: 7600000, assignedTo: "prashant", expectedClose: "2026-02-20", source: "direct", notes: "1200 units U Shape Drain Heavy. Order completed, full payment received.", createdDate: "2025-11-10", updatedDate: "2026-02-20" },
      { id: "opp_8", name: "DFC - Box Culvert Supply", company: "Dedicated Freight Corridor", contact: "Arun Verma", phone: "+91 93456 78901", email: "arun.v@dfccil.com", amount: 9500000, stage: "Closed Won", probability: 100, weightedAmount: 9500000, assignedTo: "rahul", expectedClose: "2026-02-15", source: "tender", notes: "180 units 1000x1000 Box Culvert. Delivered and invoiced.", createdDate: "2025-12-01", updatedDate: "2026-02-15" },
      { id: "opp_9", name: "Godrej Plant - Boundary Wall", company: "Godrej & Boyce - Plant", contact: "Sneha Desai", phone: "+91 92345 67890", email: "sneha.d@godrej.com", amount: 2100000, stage: "Qualification", probability: 10, weightedAmount: 210000, assignedTo: "kiran", expectedClose: "2026-07-15", source: "website", notes: "800 units RCC Wall H:2100. Initial inquiry, needs site assessment.", createdDate: "2026-03-01", updatedDate: "2026-03-15" },
      { id: "opp_10", name: "Adani Mundra - Precast Drain", company: "Adani Ports - Mundra", contact: "Harsh Patel", phone: "+91 91234 56780", email: "harsh.p@adani.com", amount: 22000000, stage: "Decision Makers", probability: 70, weightedAmount: 15400000, assignedTo: "prashant", expectedClose: "2026-04-30", source: "referral", notes: "Large precast drain order for port expansion. Awaiting board approval.", createdDate: "2026-01-15", updatedDate: "2026-03-16" },
    ]);
  }
  // Migration: add "contacts" page to users who have "leads" access
  const perms5 = lsGet(LS_KEYS.permissions, null);
  if (perms5) {
    let m5 = false;
    const updated5 = Object.fromEntries(Object.entries(perms5).map(([uname, p]) => {
      let vp = p.viewPages || [];
      let ep = p.editPages || [];
      if (vp.includes("leads") && !vp.includes("contacts")) {
        const idx = vp.indexOf("organizations");
        vp = [...vp.slice(0, idx + 1), "contacts", ...vp.slice(idx + 1)];
        m5 = true;
      }
      if (ep.includes("leads") && !ep.includes("contacts")) { ep = [...ep, "contacts"]; m5 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m5) lsSet(LS_KEYS.permissions, updated5);
  }

  // Migration: add "calendar" and "workflows" pages
  const perms6 = lsGet(LS_KEYS.permissions, null);
  if (perms6) {
    let m6 = false;
    const updated6 = Object.fromEntries(Object.entries(perms6).map(([uname, p]) => {
      let vp = p.viewPages || [];
      let ep = p.editPages || [];
      if (vp.includes("tasks") && !vp.includes("calendar")) {
        const idx = vp.indexOf("tasks");
        vp = [...vp.slice(0, idx + 1), "calendar", ...vp.slice(idx + 1)];
        m6 = true;
      }
      if (ep.includes("tasks") && !ep.includes("calendar")) { ep = [...ep, "calendar"]; m6 = true; }
      if (vp.includes("activity") && !vp.includes("workflows")) { vp = [...vp, "workflows"]; m6 = true; }
      return [uname, { ...p, viewPages: vp, editPages: ep }];
    }));
    if (m6) lsSet(LS_KEYS.permissions, updated6);
  }

  // Migration: rename old lead stages to new granular stages
  const stageMap = { "Inquiry / Lead": "Inquiry", "Site Visit": "Planning Site Visit", "Quotation Sent": "Quotation Shared", "Negotiation": "Under Discussion" };
  const existingLeads = lsGet("trilok_leads", null);
  if (existingLeads) {
    let changed = false;
    const updated = existingLeads.map(l => {
      if (stageMap[l.stage]) { changed = true; return { ...l, stage: stageMap[l.stage] }; }
      return l;
    });
    if (changed) lsSet("trilok_leads", updated);
  }
  // Also update custom lead stages in settings
  const savedStages2 = lsGet(LS_KEYS.leadStages, null);
  if (savedStages2 && savedStages2.some(s => stageMap[s.name])) {
    lsSet(LS_KEYS.leadStages, DEFAULT_LEAD_STAGES);
  }
};
