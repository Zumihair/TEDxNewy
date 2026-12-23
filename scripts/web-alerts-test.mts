/**
 * Unit test for lib/web-alerts-message.ts. Run: node scripts/web-alerts-test.mts
 * Sample payloads only, no network, no real people.
 */
import assert from "node:assert/strict";
import {
  buildFormAlert,
  buildTicketSaleAlert,
  fieldsFromText,
} from "../lib/web-alerts-message.ts";

const flatten = (p: { blocks: Array<Record<string, any>> }) =>
  p.blocks
    .map((b) => (b.text ? b.text.text : b.elements.map((e: any) => e.text).join("")))
    .join("\n");

const idea = "A long idea. ".repeat(40).trim();
const fields = [
  { label: "Nominee", value: "Jane Doe (Marine biologist)" },
  { label: "Where they're from", value: "Newcastle" },
  { label: "Nominator", value: "Sam Sample" },
  { label: "Email", value: "sam@example.com" },
  { label: "Relationship", value: "Colleague" },
  { label: "Link", value: "https://example.com/jane" },
  { label: "The idea", value: idea },
];
const nominate = {
  subject: "New speaker nomination: Jane Doe",
  text: "",
  fields,
  url: "https://tedxnewy.com.au/admin/forms/nominations",
};
const a = buildFormAlert(nominate, { test: true });
const flat = flatten(a);
assert.equal(a.text, "[TEST] New speaker nomination: Jane Doe");
for (const f of fields) assert.ok(flat.includes(`${f.label}: ${f.value}`), `missing ${f.label}`);
assert.ok(flat.includes("admin/forms/nominations|Open in admin"));
// order preserved
assert.ok(flat.indexOf("Nominee:") < flat.indexOf("Email:") && flat.indexOf("Email:") < flat.indexOf("The idea:"));

// text-only fallback (rows plus long blocks)
const fb = fieldsFromText(
  [
    "Sam Sample nominated Jane Doe.",
    "",
    "Nominee: Jane Doe (Marine biologist)",
    "Email: sam@example.com",
    "",
    "The idea:",
    "Line one",
    "Line two",
    "",
    "Open in admin: https://tedxnewy.com.au/admin/forms/nominations",
  ].join("\n"),
);
assert.deepEqual(fb, [
  { label: "Nominee", value: "Jane Doe (Marine biologist)" },
  { label: "Email", value: "sam@example.com" },
  { label: "The idea", value: "Line one\nLine two" },
]);

// Slack limits: huge free text is split, every section <= 3000, blocks <= 50, truncated note present
const huge = buildFormAlert({
  subject: "New contact message: Big Writer",
  text: "",
  fields: [
    { label: "Name", value: "Big Writer" },
    { label: "Message", value: "word ".repeat(8000) },
    { label: "Second", value: "x".repeat(25000) },
    { label: "Third", value: "y".repeat(25000) },
  ],
  url: "https://tedxnewy.com.au/admin/forms/contact",
});
assert.ok(huge.blocks.length <= 50);
for (const b of huge.blocks as any[]) if (b.text) assert.ok(b.text.text.length <= 3000, "section too long");
assert.ok(flatten(huge).includes("see admin for the rest"));
assert.ok(flatten(huge).includes("Open in admin"));
// a normal long message (2500 chars) is kept in full
const mid = "m".repeat(2500);
assert.ok(flatten(buildFormAlert({ subject: "s", text: "", fields: [{ label: "Message", value: mid }] })).includes(mid));
// empty values are skipped
assert.ok(!flatten(buildFormAlert({ subject: "s", text: "", fields: [{ label: "Phone", value: "" }, { label: "A", value: "b" }] })).includes("Phone"));

const t = buildTicketSaleAlert(
  { buyerName: "Jane Doe", items: [{ name: "Standard", quantity: 2 }], eventName: "Sample Event", sold: 143, capacity: 800, url: "https://tedxnewy.com.au/admin/tickets" },
  { test: true },
);
assert.equal(t.text, "[TEST] Ticket sale: 2 x Standard, Jane Doe");
assert.ok(flatten(t).includes("Total sold: 143 of 800"));

console.log("web-alerts message tests passed");
console.log(flatten(a));
