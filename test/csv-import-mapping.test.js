/**
 * Tests for the generic CSV importer's header → field auto-mapping. The old
 * `includes()` match mapped the contact to the first *_name column (ad_name);
 * this locks in the exact-alias behaviour, including the Meta export headers.
 */
import { describe, it, expect } from "vitest";
import { autoMapHeaders } from "../src/components/shared/CSVImportModal.jsx";

const LEAD_FIELDS = ["company", "contact", "phone", "email", "location", "value", "stage", "type", "source", "assignedTo", "notes"];

describe("autoMapHeaders", () => {
  it("maps Meta export headers to the right CRM fields", () => {
    const headers = [
      "id", "created_time", "ad_name", "campaign_name", "form_name",
      "first name", "phone_number", "email", "company_name", "city", "phone_number_verified",
    ];
    const map = autoMapHeaders(headers, LEAD_FIELDS);
    expect(map.company).toBe("company_name");
    expect(map.contact).toBe("first name");     // NOT ad_name / campaign_name
    expect(map.phone).toBe("phone_number");      // NOT phone_number_verified
    expect(map.email).toBe("email");
    expect(map.location).toBe("city");
  });

  it("never maps contact to a system *_name column", () => {
    const map = autoMapHeaders(["ad_name", "adset_name", "campaign_name", "form_name"], ["contact"]);
    expect(map.contact).toBeUndefined();
  });

  it("maps plain human-readable CSV headers", () => {
    const map = autoMapHeaders(["Company", "Full Name", "Mobile", "Email"], ["company", "contact", "phone", "email"]);
    expect(map).toEqual({ company: "Company", contact: "Full Name", phone: "Mobile", email: "Email" });
  });
});
