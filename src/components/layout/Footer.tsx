import Image from "next/image";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { CLINIC, NAV_LINKS } from "@/config/clinic";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-teal-deep text-ivory">
      {/* Subtle top mint hairline */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-transparent via-mint/55 to-transparent"
      />

      <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-10 sm:px-8 lg:px-10">
        <div className="grid gap-12 border-b border-ivory/15 pb-14 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-5">
            <Image
              src={CLINIC.logo.full}
              alt={CLINIC.logo.alt}
              width={985}
              height={600}
              className="h-auto w-56 max-w-full sm:w-64"
            />
            <p className="mt-5 max-w-sm text-sm leading-[1.7] text-ivory/75">
              {CLINIC.doctor.name}, {CLINIC.doctor.qualifications}. {CLINIC.doctor.specialization} in {CLINIC.city}, {CLINIC.state}.
            </p>
            <p className="mt-3 text-xs font-medium tracking-[0.12em] text-mint/85 uppercase">
              {CLINIC.motto}
            </p>
          </div>

          {/* Navigation column */}
          <div className="lg:col-span-2 lg:col-start-7">
            <p className="text-xs font-semibold tracking-[0.12em] text-mint uppercase">
              Clinic
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition hover:text-mint"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Location, Phone & Social Pills */}
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.12em] text-mint uppercase">
              Location & Contact
            </p>
            <p className="mt-4 text-sm leading-[1.68] text-ivory/80">
              {CLINIC.address}
            </p>
            <p className="mt-3">
              <a
                href={CLINIC.phoneHref}
                className="inline-flex items-center gap-2 text-sm font-medium text-ivory transition hover:text-mint"
              >
                <Phone className="h-4 w-4 text-mint" aria-hidden="true" />
                {CLINIC.phoneDisplay}
              </a>
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-mint px-4 text-xs font-medium text-teal transition hover:bg-ivory"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                WhatsApp
              </a>
              <a
                href={CLINIC.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-mint/30 bg-ivory/[0.05] px-4 text-xs font-medium text-ivory transition hover:border-mint hover:bg-ivory/[0.12]"
              >
                <InstagramIcon className="h-3.5 w-3.5 shrink-0" />
                {CLINIC.instagramHandle}
              </a>
              <a
                href={CLINIC.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-mint/30 bg-ivory/[0.05] px-4 text-xs font-medium text-ivory transition hover:border-mint hover:bg-ivory/[0.12]"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-mint" aria-hidden="true" />
                Maps
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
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
              className="text-ivory underline decoration-mint/60 underline-offset-4 transition hover:text-mint"
            >
              {CLINIC.agency.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
