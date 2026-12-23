import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CLINIC, NAV_LINKS } from "@/config/clinic";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function Footer() {
  return (
    <footer className="bg-teal-deep text-ivory">
      <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-10 sm:px-8 lg:px-10">
        <div className="grid gap-12 border-b border-ivory/15 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Image
              src={CLINIC.logo.full}
              alt={CLINIC.logo.alt}
              width={985}
              height={600}
              className="h-auto w-60 max-w-full sm:w-68"
            />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/75">
              {CLINIC.doctor.name}, {CLINIC.doctor.qualifications}. {CLINIC.doctor.specialization} in Venkatagiri, Andhra Pradesh.
            </p>
          </div>

          <div className="lg:col-span-2 lg:col-start-7">
            <p className="text-sm font-medium text-mint">Clinic</p>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition hover:text-ivory">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="text-sm font-medium text-mint">Location & Contact</p>
            <p className="mt-4 text-sm leading-relaxed text-ivory/80">{CLINIC.address}</p>
            <p className="mt-3 text-sm font-medium text-ivory">
              <a href={CLINIC.phoneHref} className="hover:underline">
                {CLINIC.phoneDisplay}
              </a>
            </p>
            <div className="mt-5 flex flex-wrap gap-5 text-sm text-mint">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-4 transition hover:text-ivory"
              >
                WhatsApp
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={CLINIC.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-4 transition hover:text-ivory"
              >
                {CLINIC.instagramHandle}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={CLINIC.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-4 transition hover:text-ivory"
              >
                Google Maps
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 text-xs text-ivory/65 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {CLINIC.name}</p>
          <p>
            Demo website and future clinic software partner:{" "}
            <a
              href={CLINIC.agency.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ivory underline decoration-brass underline-offset-4 transition hover:text-mint"
            >
              {CLINIC.agency.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
