import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { CLINIC } from "@/config/clinic";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { AppointmentForm } from "@/components/ui/AppointmentForm";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Reveal } from "@/components/ui/Reveal";

interface ContactProps {
  selectedTreatment: string;
  onTreatmentChange: (treatment: string) => void;
}

export function Contact({ selectedTreatment, onTreatmentChange }: ContactProps) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="section-screen bg-surface py-16 sm:py-20 lg:py-16"
    >
      <Reveal className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-4 pb-8 lg:grid-cols-12 lg:items-end lg:pb-10">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.14em] text-teal/75 uppercase">
              Appointments & Directions
            </p>
            <h2
              id="contact-heading"
              className="mt-2 font-display text-[clamp(2.5rem,4.6vw,4.2rem)] leading-[1.0] font-normal tracking-[-0.025em] text-teal-deep"
            >
              Visit the clinic
            </h2>
          </div>
          <p className="max-w-md text-sm leading-[1.68] text-ink-muted sm:text-[15px] lg:col-span-5 lg:col-start-8">
            Find us in Anandhapuram, {CLINIC.city}, call or message on WhatsApp, or send your preferred date using the form.
          </p>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Clinic Info & Rounded Map */}
          <div className="space-y-6 lg:col-span-5">
            <dl className="divide-y divide-line border-y border-line text-sm">
              <div className="flex items-start gap-3.5 py-4">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint-tint text-teal">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[11px] font-semibold tracking-[0.1em] text-ink-muted uppercase">
                    Address
                  </dt>
                  <dd className="mt-1 text-[15px] leading-relaxed font-medium text-teal-deep">
                    {CLINIC.address}
                  </dd>
                  <a
                    href={CLINIC.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-teal underline underline-offset-4 transition hover:text-teal-deep"
                  >
                    Open directions
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint-tint text-teal">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <dt className="text-[11px] font-semibold tracking-[0.1em] text-ink-muted uppercase">
                    Phone & WhatsApp
                  </dt>
                  <dd className="mt-2 flex flex-wrap items-center gap-2.5">
                    <a
                      href={CLINIC.phoneHref}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-teal/25 bg-ivory px-4 text-sm font-medium text-teal-deep transition hover:border-teal hover:bg-mint-tint/55"
                    >
                      {CLINIC.phoneDisplay}
                    </a>
                    <a
                      href={buildWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-teal px-4 text-sm font-medium text-ivory transition hover:bg-teal-deep"
                    >
                      <WhatsAppIcon className="h-4 w-4 shrink-0" />
                      WhatsApp
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint-tint text-teal">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <dt className="text-[11px] font-semibold tracking-[0.1em] text-ink-muted uppercase">
                    Timings
                  </dt>
                  <dd className="mt-1.5 space-y-1.5 text-sm text-ink">
                    {CLINIC.hours.map((row) => (
                      <div key={row.days} className="flex flex-col justify-between gap-0.5 sm:flex-row">
                        <span className="font-medium text-teal-deep">{row.days}</span>
                        <span className="text-ink-muted">{row.time}</span>
                      </div>
                    ))}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint-tint text-teal">
                  <InstagramIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[11px] font-semibold tracking-[0.1em] text-ink-muted uppercase">
                    Instagram
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={CLINIC.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[15px] font-medium text-teal-deep transition hover:text-teal"
                    >
                      {CLINIC.instagramHandle}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              </div>
            </dl>

            <div className="overflow-hidden rounded-[1.75rem] border border-teal/10 bg-mint-tint/30 shadow-[0_24px_54px_-26px_rgba(10,63,63,0.28)]">
              <iframe
                title="Google Maps location for Dr. Sasi's Multispeciality Dental Clinic in Venkatagiri"
                src={CLINIC.googleMapsEmbedUrl}
                width="600"
                height="260"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-56 w-full border-0 lg:h-60"
              />
            </div>
          </div>

          {/* Appointment Booking Form */}
          <div className="lg:col-span-7">
            <AppointmentForm
              treatment={selectedTreatment}
              onTreatmentChange={onTreatmentChange}
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
