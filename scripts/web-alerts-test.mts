/**
 * Unit test for lib/web-alerts-message.ts. Run: node scripts/web-alerts-test.mts
 * Sample payloads only, no network, no real people.
 */
import assert from "node:assert/strict";
import {
  buildFormAlert,
  buildTicketSaleAlert,
  pickKeyLines,
} from "../lib/web-alerts-message.ts";

const nominate = {
  subject: "New speaker nomination: Jane Doe",
  text: [
    "Sam Sample nominated Jane Doe.",
    "",
    "Nominee: Jane Doe (Marine biologist)",
    "Where they're from: Newcastle",
    "Nominator: Sam Sample",
    "Email: sam@example.com",
    "Relationship: Colleague",
    "Link: https://example.com/jane",
    "",
    "The idea:",
    "Private free text that must never be posted: Name: secret",
    "",
    "Open in admin: https://tedxnewy.com.au/admin/forms/nominations",
  ].join("\n"),
};
const a = buildFormAlert(nominate, { test: true });
const flat = JSON.stringify(a);
assert.equal(a.text, "[TEST] New speaker nomination: Jane Doe");
assert.ok(!flat.includes("sam@example.com"), "email dropped");
assert.ok(!flat.includes("Private free text"), "free text dropped");
assert.ok(flat.includes("Nominee: Jane Doe"));
assert.ok(flat.includes("admin/forms/nominations"));
assert.ok(pickKeyLines(nominate.text).length <= 4);

const student = {
  subject: "New Student Speaker entry: Alex Kid (Example High)",
  text: [
    "Alex Kid entered the Student Speaker Competition.",
    "",
    "Name: Alex Kid",
    "Email: p@example.com",
    "Phone: 0400000000",
    "School: Example High",
    "City: Newcastle 2300",
    "Talk title: Why moss matters",
    "Video: https://example.com/v",
    "",
    "Open in admin: https://tedxnewy.com.au/admin/forms/student-speaker",
  ].join("\n"),
};
const s = JSON.stringify(buildFormAlert(student));
assert.ok(!s.includes("0400000000") && !s.includes("p@example.com"));

const t = buildTicketSaleAlert(
  {
    buyerName: "Jane Doe",
    items: [{ name: "Standard", quantity: 2 }],
    eventName: "Sample Event",
    sold: 143,
    capacity: 800,
    url: "https://tedxnewy.com.au/admin/tickets",
  },
  { test: true },
);
assert.equal(t.text, "[TEST] Ticket sale: 2 x Standard, Jane Doe");
assert.ok(JSON.stringify(t).includes("Total sold: 143 of 800"));

console.log("web-alerts message tests passed");
console.log(JSON.stringify(a.blocks, null, 1));
console.log(JSON.stringify(t.blocks, null, 1));
