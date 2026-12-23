import assert from "node:assert/strict";
import {
  buildAppointmentMessage,
  buildWhatsAppUrl,
  formatReadableDate,
  normalizeIndianPhone,
  validateAppointment,
} from "./whatsapp";

// Phone normalization
assert.equal(normalizeIndianPhone("9876543210"), "919876543210");
assert.equal(normalizeIndianPhone("+91 86881 95495"), "918688195495");
assert.equal(normalizeIndianPhone("098765-43210"), "919876543210");
assert.equal(normalizeIndianPhone("12345"), null);
assert.equal(normalizeIndianPhone("5123456789"), null);

// Date formatting
assert.equal(formatReadableDate("2026-12-25"), "25 December 2026");

// Validation edge cases
const invalid = validateAppointment(
  { name: "A", phone: "123", treatment: "", date: "2026-12-20" },
  "2026-12-23"
);
assert.ok(invalid.name);
assert.ok(invalid.phone);
assert.ok(invalid.treatment);
assert.ok(invalid.date);

const valid = validateAppointment(
  {
    name: "Ananya Rao",
    phone: "+91 98765 43210",
    treatment: "Root Canal Treatment",
    date: "2026-12-28",
  },
  "2026-12-23"
);
assert.deepEqual(valid, {});

// WhatsApp message & deep-link encoding
const msg = buildAppointmentMessage({
  name: "Ananya Rao",
  phone: "98765 43210",
  treatment: "Root Canal Treatment",
  date: "2026-12-28",
  notes: "Mild sensitivity",
});
assert.ok(msg.includes("Ananya Rao"));
assert.ok(msg.includes("Root Canal Treatment"));
assert.ok(msg.includes("28 December 2026"));
assert.ok(msg.includes("Mild sensitivity"));

const url = buildWhatsAppUrl(msg);
assert.ok(url.startsWith("https://wa.me/918688195495?text="));
assert.ok(decodeURIComponent(url.split("?text=")[1]).includes("Ananya Rao"));

console.log("All whatsapp & appointment validation checks passed.");
