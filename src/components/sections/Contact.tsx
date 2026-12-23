import { ArrowUpRight } from "lucide-react";
import { CLINIC } from "@/config/clinic";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { AppointmentForm } from "@/components/ui/AppointmentForm";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { Reveal } from "@/components/ui/Reveal";

interface ContactProps {
  preselectedTreatment?: string;
}

export function Contact({ preselectedTreatment }: ContactProps) {
  return (
    <section id="contact" className="section-screen bg-surface py-14 sm:py-16 lg:py-14">
      <Reveal className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <h2 className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1.02] font-normal tracking-[-0.02em] text-teal-deep">
          Visit the clinic
        </h2>

        <div className="mt-7 grid items-start gap-8 lg:mt-8 lg:grid-cols-12 lg:gap-10">
          {/* Clinic Info, Map & Instagram */}
          <div className="space-y-5 lg:col-span-5">
            <dl className="divide-y divide-line border-y border-line text-sm">
              <div className="py-3.5">
                <dt className="text-ink-muted">Address</dt>
                <dd className="mt-1.5 text-[15px] leading-relaxed font-medium text-teal-deep">
                  {CLINIC.address}
                </dd>
                <a
                  href={CLINIC.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 border-b border-teal pb-0.5 text-sm text-teal-deep hover:text-teal"
                >
                  Open directions
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="py-3.5">
                <dt className="text-ink-muted">Phone & WhatsApp</dt>
                <dd className="mt-1.5 flex flex-wrap items-center gap-5">
                  <a href={CLINIC.phoneHref} className="text-lg font-medium text-teal-deep hover:underline">
                    {CLINIC.phoneDisplay}
                  </a>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-b border-teal pb-0.5 text-sm text-teal-deep hover:text-teal"
                  >
                    Chat on WhatsApp
                  </a>
                </dd>
              </div>

              <div className="py-3.5">
                <dt className="text-ink-muted">Timings</dt>
                <dd className="mt-2 space-y-1.5 text-sm text-ink">
                  {CLINIC.hours.map((row) => (
                    <div key={row.days} className="flex flex-col justify-between gap-0.5 sm:flex-row">
                      <span className="font-medium text-teal-deep">{row.days}</span>
                      <span className="text-ink-muted">{row.time}</span>
                    </div>
                  ))}
                </dd>
              </div>

              <div className="py-3.5">
                <dt className="text-ink-muted">Instagram</dt>
                <dd className="mt-1.5">
                  <a
                    href={CLINIC.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[15px] font-medium text-teal-deep hover:text-teal"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    {CLINIC.instagramHandle}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>

            <div className="overflow-hidden border border-line bg-surface">
              <iframe
                title="Google Maps location for Dr. Sasi's Multispeciality Dental Clinic in Venkatagiri"
                src={CLINIC.googleMapsEmbedUrl}
                width="600"
                height="260"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-52 w-full border-0 lg:h-56"
              />
            </div>
          </div>

          {/* Appointment Booking Form */}
          <div className="lg:col-span-7">
            <AppointmentForm
              key={preselectedTreatment ?? "default"}
              preselectedTreatment={preselectedTreatment}
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
