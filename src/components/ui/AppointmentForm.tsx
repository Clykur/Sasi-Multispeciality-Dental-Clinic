"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, CheckCircle2, ChevronDown, Phone, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { APPOINTMENT_TREATMENT_OPTIONS, CLINIC } from "@/config/clinic";
import {
  buildAppointmentMessage,
  buildWhatsAppUrl,
  formatReadableDate,
  getTodayIST,
  validateAppointment,
  type ValidationErrors,
} from "@/lib/whatsapp";

interface AppointmentFormProps {
  treatment: string;
  onTreatmentChange: (treatment: string) => void;
}

export function AppointmentForm({ treatment, onTreatmentChange }: AppointmentFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const todayMin = useSyncExternalStore(
    () => () => {},
    () => getTodayIST(),
    () => ""
  );
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [treatmentModalOpen, setTreatmentModalOpen] = useState(false);
  const prefersReduced = Boolean(useReducedMotion());

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const treatmentRef = useRef<HTMLButtonElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!treatmentModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTreatmentModalOpen(false);
        treatmentRef.current?.focus();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [treatmentModalOpen]);

  const validateSingle = (field: keyof ValidationErrors) => {
    const result = validateAppointment(
      { name, phone, treatment, date },
      todayMin || undefined
    );
    setErrors((prev) => ({ ...prev, [field]: result[field] }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const allErrors = validateAppointment(
      { name, phone, treatment, date, notes },
      todayMin || undefined
    );
    setErrors(allErrors);
    setTouched({ name: true, phone: true, treatment: true, date: true });

    if (allErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (allErrors.phone) {
      phoneRef.current?.focus();
      return;
    }
    if (allErrors.treatment) {
      treatmentRef.current?.focus();
      return;
    }
    if (allErrors.date) {
      dateRef.current?.focus();
      return;
    }

    const message = buildAppointmentMessage({ name, phone, treatment, date, notes });
    setSubmittedUrl(buildWhatsAppUrl(message));
    setSummaryText(`${name.trim()}, ${treatment}, ${formatReadableDate(date)}`);
  };

  const resetForm = () => {
    setName("");
    setPhone("");
    onTreatmentChange(APPOINTMENT_TREATMENT_OPTIONS[0]);
    setDate("");
    setNotes("");
    setErrors({});
    setTouched({});
    setSubmittedUrl(null);
    setSummaryText(null);
  };

  return (
    <div className="border-t border-line pt-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
      <h3 className="font-display text-3xl text-teal-deep sm:text-[2.3rem]">
        Request an appointment
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-muted">
        Send your preferred date and treatment directly to the clinic on WhatsApp.
      </p>

      {submittedUrl ? (
        <div role="status" aria-live="polite" className="mt-8 border border-teal/25 bg-mint-tint p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
            <div>
              <p className="font-display text-2xl text-teal-deep">Ready to send on WhatsApp</p>
              <p className="mt-1 text-sm text-ink-muted">{summaryText}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={submittedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-teal px-6 text-sm font-medium text-ivory shadow-[0_12px_28px_-12px_rgba(10,63,63,0.45)] transition hover:bg-teal-deep"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              Open WhatsApp
            </a>
            <a
              href={CLINIC.phoneHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-teal/25 bg-ivory px-6 text-sm font-medium text-teal-deep transition hover:border-teal hover:bg-mint-tint/60"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call Clinic
            </a>
          </div>

          <button
            type="button"
            onClick={resetForm}
            className="mt-5 text-sm text-teal underline underline-offset-4 hover:text-teal-deep"
          >
            Edit or submit another request
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate aria-labelledby="booking-form-label" className="mt-6 space-y-5">
          <span id="booking-form-label" className="sr-only">
            Appointment booking form
          </span>

          <div className="field-wrap">
            <label htmlFor="patient-name" className="block text-sm font-medium text-ink">
              Patient name
            </label>
            <input
              ref={nameRef}
              id="patient-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              enterKeyHint="next"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, name: true }));
                validateSingle("name");
              }}
              aria-invalid={Boolean(touched.name && errors.name)}
              aria-describedby={touched.name && errors.name ? "patient-name-error" : undefined}
              placeholder="Your full name"
              className="mt-1.5 min-h-12 w-full border-b border-line bg-transparent px-0 text-base text-ink placeholder:text-ink-muted/60 focus:border-teal focus:outline-none"
            />
            {touched.name && errors.name ? (
              <p id="patient-name-error" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-teal">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {errors.name}
              </p>
            ) : null}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="field-wrap">
              <label htmlFor="patient-phone" className="block text-sm font-medium text-ink">
                Mobile number
              </label>
              <input
                ref={phoneRef}
                id="patient-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                required
                autoComplete="tel"
                enterKeyHint="next"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, phone: true }));
                  validateSingle("phone");
                }}
                aria-invalid={Boolean(touched.phone && errors.phone)}
                aria-describedby={touched.phone && errors.phone ? "patient-phone-error" : undefined}
                placeholder="10-digit number"
                className="mt-1.5 min-h-12 w-full border-b border-line bg-transparent px-0 text-base text-ink placeholder:text-ink-muted/60 focus:border-teal focus:outline-none"
              />
              {touched.phone && errors.phone ? (
                <p id="patient-phone-error" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-teal">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {errors.phone}
                </p>
              ) : null}
            </div>

            <div className="field-wrap">
              <label htmlFor="preferred-date" className="block text-sm font-medium text-ink">
                Preferred date
              </label>
              <input
                ref={dateRef}
                id="preferred-date"
                name="date"
                type="date"
                required
                min={todayMin || undefined}
                enterKeyHint="next"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, date: true }));
                  validateSingle("date");
                }}
                aria-invalid={Boolean(touched.date && errors.date)}
                aria-describedby={touched.date && errors.date ? "preferred-date-error" : undefined}
                className="mt-1.5 min-h-12 w-full border-b border-line bg-transparent px-0 text-base text-ink focus:border-teal focus:outline-none"
              />
              {touched.date && errors.date ? (
                <p id="preferred-date-error" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-teal">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {errors.date}
                </p>
              ) : null}
            </div>
          </div>

          <div className="field-wrap">
            <label htmlFor="treatment-select" className="block text-sm font-medium text-ink">
              Treatment
            </label>
            <button
              ref={treatmentRef}
              id="treatment-select"
              type="button"
              onClick={() => setTreatmentModalOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={treatmentModalOpen}
              aria-describedby={touched.treatment && errors.treatment ? "treatment-error" : undefined}
              className="mt-1.5 flex min-h-12 w-full items-center justify-between gap-3 border-b border-line bg-transparent px-0 text-left text-base text-ink transition hover:border-teal focus:border-teal focus:outline-none"
            >
              <span className="truncate">{treatment}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
            </button>
            {touched.treatment && errors.treatment ? (
              <p id="treatment-error" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-teal">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {errors.treatment}
              </p>
            ) : null}
          </div>

          <AnimatePresence>
            {treatmentModalOpen ? (
              <motion.div
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.2 }}
                onClick={() => {
                  setTreatmentModalOpen(false);
                  treatmentRef.current?.focus();
                }}
                className="fixed inset-0 z-50 flex items-end justify-center bg-teal/45 p-0 backdrop-blur-sm sm:items-center sm:p-5"
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="treatment-modal-title"
                  initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: 16, scale: 0.98 }}
                  transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex max-h-[82svh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-line bg-ivory shadow-[0_28px_70px_-20px_rgba(10,63,63,0.45)] sm:rounded-3xl"
                >
                  <div className="flex items-center justify-between border-b border-line px-6 py-4">
                    <div>
                      <h4
                        id="treatment-modal-title"
                        className="font-display text-2xl text-teal-deep"
                      >
                        Select treatment
                      </h4>
                      <p className="text-xs text-ink-muted">
                        Choose the care you would like to enquire about
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTreatmentModalOpen(false);
                        treatmentRef.current?.focus();
                      }}
                      aria-label="Close treatment selector"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-teal transition hover:bg-mint-tint"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <ul className="divide-y divide-line overflow-y-auto px-2 py-2">
                    {APPOINTMENT_TREATMENT_OPTIONS.map((option) => {
                      const isSelected = option === treatment;
                      return (
                        <li key={option}>
                          <button
                            type="button"
                            onClick={() => {
                              onTreatmentChange(option);
                              setTouched((prev) => ({ ...prev, treatment: true }));
                              if (errors.treatment) {
                                setErrors((prev) => ({ ...prev, treatment: undefined }));
                              }
                              setTreatmentModalOpen(false);
                              treatmentRef.current?.focus();
                            }}
                            className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-[15px] transition ${
                              isSelected
                                ? "bg-mint-tint font-medium text-teal-deep"
                                : "text-ink hover:bg-mint-tint/45"
                            }`}
                          >
                            <span>{option}</span>
                            {isSelected ? (
                              <Check className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="field-wrap">
            <label htmlFor="patient-notes" className="block text-sm font-medium text-ink">
              Note for the clinic (optional)
            </label>
            <textarea
              id="patient-notes"
              name="notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pain, sensitivity, or preferred time of day"
              className="mt-1.5 w-full border-b border-line bg-transparent px-0 py-2 text-base text-ink placeholder:text-ink-muted/60 focus:border-teal focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-teal px-8 text-sm font-medium text-ivory shadow-[0_12px_28px_-12px_rgba(10,63,63,0.45)] transition hover:bg-teal-deep active:scale-[0.99] sm:w-auto sm:min-w-[260px]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              Continue to WhatsApp
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
