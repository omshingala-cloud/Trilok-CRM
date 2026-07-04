/**
 * Tests for Meta Lead Ads parsing — the real export is UTF-16LE, tab-separated,
 * with prefixed values and snake_case answers. These lock in the fixes.
 */
import { describe, it, expect } from "vitest";
import {
  decodeUploadedBuffer, detectDelimiter, stripMetaPrefix, cleanAnswer,
  parseMetaText, normalizeMetaRow,
} from "../src/utils/meta-leads.js";

describe("decodeUploadedBuffer", () => {
  it("decodes a UTF-16LE buffer with a BOM", () => {
    // "AB" in UTF-16LE, preceded by the FF FE BOM.
    const bytes = new Uint8Array([0xff, 0xfe, 0x41, 0x00, 0x42, 0x00]);
    expect(decodeUploadedBuffer(bytes.buffer)).toBe("AB");
  });

  it("decodes plain UTF-8 when there's no UTF-16 BOM", () => {
    const bytes = new TextEncoder().encode("hello");
    expect(decodeUploadedBuffer(bytes.buffer)).toBe("hello");
  });
});

describe("detectDelimiter", () => {
  it("picks tab for Meta exports", () => {
    expect(detectDelimiter("id\tname\tphone")).toBe("\t");
  });
  it("picks comma for plain CSV", () => {
    expect(detectDelimiter("id,name,phone")).toBe(",");
  });
});

describe("stripMetaPrefix / cleanAnswer", () => {
  it("strips Meta value prefixes", () => {
    expect(stripMetaPrefix("p:+919923002796")).toBe("+919923002796");
    expect(stripMetaPrefix("l:9866917508741127")).toBe("9866917508741127");
    expect(stripMetaPrefix("+919923002796")).toBe("+919923002796"); // no prefix → unchanged
  });
  it("humanises snake_case answers", () => {
    expect(cleanAnswer("within_15_days")).toBe("within 15 days");
    expect(cleanAnswer("industrial_project")).toBe("industrial project");
  });
});

describe("parseMetaText", () => {
  it("parses tab-separated rows and strips quotes", () => {
    const text =
      'id\tfirst name\tphone_number\tcompany_name\tcity\n' +
      'l:1\tPrashant\tp:+919923002796\t"Bramha Cotfab"\tShirpur';
    const rows = parseMetaText(text);
    expect(rows).toHaveLength(1);
    expect(rows[0]["first name"]).toBe("Prashant");
    expect(rows[0].company_name).toBe("Bramha Cotfab");
    expect(rows[0].phone_number).toBe("p:+919923002796");
  });
});

describe("normalizeMetaRow (real export shape)", () => {
  const row = {
    id: "l:9866917508741127",
    created_time: "2026-07-02T19:06:04+05:30",
    ad_name: "ushape drain_30may",
    campaign_name: "U Drain Lead Campaign - delhi - 18 june 26",
    form_name: "U Drain Lead Campaign | 1 june 26",
    is_organic: "false",
    platform: "ig",
    "what_type_of_project_is_this_for?": "industrial_project",
    "required_drain_size?": "300_mm_-_600_mm",
    "requirement_timeline?_": "within_15_days",
    "project_location?": "Shirpur District Dhule Maharashtra pin 425405",
    "first name": "Prashant",
    phone_number: "p:+919923002796",
    email: "prashant@pramukhcotex.in",
    company_name: "Bramha Cotfab Private Limited",
    city: "Shirpur",
    phone_number_verified: "true",
  };

  it("maps the person name from 'first name', not ad_name", () => {
    expect(normalizeMetaRow(row).contact).toBe("Prashant");
  });
  it("strips the p: prefix from the phone", () => {
    expect(normalizeMetaRow(row).phone).toBe("+919923002796");
  });
  it("maps company, email, city, and the meta id", () => {
    const n = normalizeMetaRow(row);
    expect(n.company).toBe("Bramha Cotfab Private Limited");
    expect(n.email).toBe("prashant@pramukhcotex.in");
    expect(n.location).toBe("Shirpur");
    expect(n.metaId).toBe("9866917508741127");
  });
  it("folds the custom form questions into notes (humanised)", () => {
    const { notes } = normalizeMetaRow(row);
    expect(notes).toContain("what type of project is this for: industrial project");
    expect(notes).toContain("requirement timeline: within 15 days");
    expect(notes).not.toContain("phone_number_verified"); // system field excluded
  });
});
