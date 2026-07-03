/**
 * Tests for the lead → Organization promotion rule: a lead's company only
 * enters Organizations at "Purchase Order" or later.
 */
import { describe, it, expect } from "vitest";
import { isAtOrAfterOrgStage, orgFromLead, ORG_FROM_STAGE } from "../src/utils/org-sync.js";

describe("lead → Organization promotion", () => {
  it("uses Purchase Order as the threshold", () => {
    expect(ORG_FROM_STAGE).toBe("Purchase Order");
  });

  it("is false for every stage before Purchase Order", () => {
    ["Inquiry", "Site Visited", "Under Discussion", "Quotation Shared", "Qualified", "Hot"].forEach((s) => {
      expect(isAtOrAfterOrgStage(s)).toBe(false);
    });
  });

  it("is true at Purchase Order and every later stage", () => {
    ["Purchase Order", "Order Confirmed", "Production", "Delivery", "Payment Collected"].forEach((s) => {
      expect(isAtOrAfterOrgStage(s)).toBe(true);
    });
  });

  it("is false for an unknown stage (fails closed)", () => {
    expect(isAtOrAfterOrgStage("Totally Made Up")).toBe(false);
  });

  it("builds an Organization from the lead's raw fields", () => {
    const lead = {
      id: "lead-1", company: "RVL Infra", phone: "0701", email: "a@b.com",
      location: "Surat", customerType: "Government / Municipality",
    };
    const org = orgFromLead(lead, "2026-06-30");
    expect(org).toMatchObject({
      company: "RVL Infra", phone: "0701", email: "a@b.com", location: "Surat",
      customerType: "Government / Municipality", gst: "", address: "",
      source: "auto", leadId: "lead-1", createdDate: "2026-06-30",
    });
    expect(org.id.startsWith("org_")).toBe(true);
  });
});
