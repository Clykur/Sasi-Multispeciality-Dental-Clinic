import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { CLINIC } from "@/config/clinic";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { Reveal } from "@/components/ui/Reveal";

const CARE_FOCUS = [
  "Accurate diagnosis",
  "Saving natural teeth",
  "Clear treatment options",
] as const;

export function Doctor() {
  const { doctor } = CLINIC;

  return (
    <section
      id="doctor"
      aria-labelledby="doctor-heading"
      className="section-screen bg-ivory py-16 sm:py-20 lg:py-16"
    >
      <Reveal className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Elevated portrait frame with closer focus on Dr. Sasidhar */}
          <div className="relative lg:col-span-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 -z-10 rounded-[3rem] bg-[radial-gradient(ellipse_at_40%_60%,var(--accent)_0%,transparent_70%)] opacity-55"
            />
            <figure className="relative">
              <div className="relative overflow-hidden rounded-[2rem] border border-teal/10 bg-mint-tint/35 shadow-[0_28px_64px_-28px_rgba(10,63,63,0.32)]">
                <Image
                  src={doctor.profilePhotoSrc}
                  alt={`${doctor.name}, ${doctor.qualifications}, seated at his consultation desk at ${CLINIC.name}`}
                  width={1360}
                  height={1020}
                  className="aspect-[4/3] max-h-[58svh] w-full scale-[1.18] object-cover object-[50%_72%] transition duration-700 ease-out hover:scale-[1.22]"
                />
                {/* Soft bottom vignette for legible frosted badge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-teal/70 via-teal/25 to-transparent"
                />
                <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-center justify-between gap-2 text-ivory">
                  <div>
                    <p className="font-display text-xl leading-none sm:text-2xl">
                      {doctor.name}
                    </p>
                    <p className="mt-1 text-[11px] font-medium tracking-[0.06em] text-mint uppercase">
                      {doctor.qualifications} · {CLINIC.city}
                    </p>
                  </div>
                  <span className="rounded-full border border-mint/35 bg-teal/55 px-3 py-1 text-[11px] font-medium text-ivory backdrop-blur-md">
                    Endodontics
                  </span>
                </div>
              </div>
              <figcaption className="mt-3 px-1 text-xs text-ink-muted">
                {doctor.name} at the consultation desk, {CLINIC.city}
              </figcaption>
            </figure>
          </div>

          {/* Editorial bio, care focus & pill CTAs */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.14em] text-teal/75 uppercase">
              Lead Specialist
            </p>
            <h2
              id="doctor-heading"
              className="mt-2 font-display text-[clamp(2.6rem,4.8vw,4.4rem)] leading-[1.0] font-normal tracking-[-0.025em] text-teal-deep"
            >
              {doctor.name}
            </h2>
            <p className="mt-2.5 text-base font-medium text-teal-soft">
              {doctor.qualifications} · {doctor.specialization}
            </p>

            <p className="mt-5 max-w-xl text-[15px] leading-[1.72] text-ink sm:text-[16px]">
              {doctor.bio}
            </p>

            {/* Concise focus tags derived strictly from the existing bio */}
            <ul className="mt-5 flex flex-wrap gap-2">
              {CARE_FOCUS.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full bg-mint-tint/85 px-3.5 py-1.5 text-xs font-medium text-teal-deep"
                >
                  {/* <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-teal" /> */}
                  {item}
                </li>
              ))}
            </ul>

            <dl className="mt-7 divide-y divide-line border-y border-line">
              {doctor.details.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-4"
                >
                  <dt className="text-xs font-medium tracking-[0.06em] text-ink-muted uppercase sm:self-center">
                    {item.label}
                  </dt>
                  <dd className="text-sm font-medium text-teal-deep sm:col-span-2">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#contact"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-teal px-7 text-sm font-medium text-ivory shadow-[0_12px_28px_-12px_rgba(10,63,63,0.45)] transition hover:bg-teal-deep"
              >
                Schedule a Consultation
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={CLINIC.phoneHref}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-teal/25 bg-ivory px-5 text-sm font-medium text-teal-deep transition hover:border-teal hover:bg-mint-tint/60"
              >
                <Phone className="h-4 w-4 text-teal" aria-hidden="true" />
                {CLINIC.phoneDisplay}
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message Dr. Sasi's clinic on WhatsApp"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-teal/25 bg-ivory text-teal transition hover:border-teal hover:bg-mint-tint/60"
              >
                <WhatsAppIcon className="h-[18px] w-[18px]" />
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
