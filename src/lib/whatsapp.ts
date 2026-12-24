import { CLINIC } from "../config/clinic";

export interface AppointmentPayload {
  name: string;
  phone: string;
  treatment: string;
  date: string;
  notes?: string;
}

export interface ValidationErrors {
  name?: string;
  phone?: string;
  treatment?: string;
  date?: string;
}

/** Strips formatting and accepts 10-digit Indian mobile numbers (optional +91/0 prefix). */
export function normalizeIndianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0") && /^[6-9]/.test(digits.slice(1))) {
    return `91${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return digits;
  }
  return null;
}

export function getTodayIST(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function validateAppointment(payload: AppointmentPayload, todayISO?: string): ValidationErrors {
  const errors: ValidationErrors = {};
  const trimmedName = payload.name.trim();

  if (trimmedName.length < 2) {
    errors.name = "Please enter the patient's full name (at least 2 characters).";
  }

  if (!normalizeIndianPhone(payload.phone)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number (e.g. 98765 43210).";
  }

  if (!payload.treatment.trim()) {
    errors.treatment = "Please select a dental treatment or consultation.";
  }

  if (!payload.date) {
    errors.date = "Please choose a preferred appointment date.";
  } else {
    const reference = todayISO ?? getTodayIST();
    if (payload.date < reference) {
      errors.date = "Preferred date cannot be in the past.";
    }
  }

  return errors;
}

export function formatReadableDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function buildAppointmentMessage(payload: AppointmentPayload): string {
  const lines = [
    `Hello ${CLINIC.name},`,
    "",
    "I would like to request a dental appointment:",
    `• Patient Name: ${payload.name.trim()}`,
    `• Mobile: ${payload.phone.trim()}`,
    `• Treatment: ${payload.treatment.trim()}`,
    `• Preferred Date: ${formatReadableDate(payload.date)}`,
  ];

  if (payload.notes?.trim()) {
    lines.push(`• Notes: ${payload.notes.trim()}`);
  }

  lines.push("", "Please confirm slot availability. Thank you.");
  return lines.join("\n");
}

export function buildWhatsAppUrl(message?: string): string {
  const defaultMsg = `Hello ${CLINIC.name}, I would like to enquire about booking a dental appointment.`;
  const text = encodeURIComponent(message ?? defaultMsg);
  return `https://wa.me/${CLINIC.whatsappNumber}?text=${text}`;
}
