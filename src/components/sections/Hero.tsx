"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { CLINIC } from "@/config/clinic";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const MARQUEE_ITEMS = [
  "Root Canal",
  "Cosmetic Dentistry",
  "Teeth Whitening",
  "Dental Implants",
  "Braces & Orthodontics",
  "Teeth Cleaning",
  "Crowns & Bridges",
  "Family Check-ups",
];

export function Hero() {
  const posterRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: posterRef,
    offset: ["start start", "end start"],
  });

  const toothY = useTransform(scrollYProgress, [0, 1], [0, -22]);
  const toothScale = useTransform(scrollYProgress, [0, 1], [1, 1.03]);

  return (
    <section
      id="home"
      className="flex min-h-[calc(100svh-var(--nav-h))] scroll-mt-[var(--nav-h)] flex-col justify-between overflow-x-clip bg-ivory pt-2.5 sm:pt-4"
      aria-label="Welcome to Dr. Sasi's Multispeciality Dental Clinic"
    >
      <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col px-3 sm:px-6 lg:px-8">
        <div
          ref={posterRef}
          className="bg-hero-poster relative flex flex-1 flex-col justify-center overflow-hidden rounded-[1.5rem] px-4 pt-5 pb-5 sm:justify-between sm:rounded-[2.25rem] sm:px-10 sm:pt-9 sm:pb-8 lg:px-14 lg:pt-10 lg:pb-8"
        >
          {/* Oversized display poster headline behind the tooth crown */}
          <h1 className="relative z-0 mx-auto max-w-full bg-gradient-to-r from-teal/45 via-teal to-teal bg-clip-text text-center font-sans text-[clamp(1.85rem,6.8vw,6rem)] leading-[0.94] font-bold tracking-[-0.04em] text-transparent uppercase select-none whitespace-nowrap">
            Your Smile Matters
          </h1>

          {/* Desktop: facts left | tooth center | intro & CTAs right */}
          {/* Mobile: headline | tooth | intro + 2-col CTAs | 2-col facts */}
          <div className="relative z-10 mt-2 grid items-center gap-4 sm:mt-5 sm:flex-1 sm:gap-7 lg:-mt-6 lg:grid-cols-12 lg:gap-6">
            {/* Left on desktop: 2-column facts on mobile, vertical stack on desktop */}
            <div className="order-3 border-t border-teal/15 pt-4 sm:pt-6 lg:order-1 lg:col-span-3 lg:border-t-0 lg:pt-0">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-center sm:grid-cols-3 sm:gap-6 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-teal/15 lg:text-left">
                <div className="rounded-xl bg-ivory/80 px-2.5 py-2.5 sm:rounded-none sm:bg-transparent sm:p-0 lg:pb-4">
                  <dd className="font-sans text-lg font-bold tracking-[-0.02em] text-teal sm:text-2xl">
                    {CLINIC.doctor.qualifications}
                  </dd>
                  <dt className="mt-0.5 text-[11px] text-ink-muted sm:text-sm">
                    {CLINIC.doctor.name}
                  </dt>
                </div>
                <div className="rounded-xl bg-ivory/80 px-2.5 py-2.5 sm:rounded-none sm:bg-transparent sm:p-0 lg:py-4">
                  <dd className="font-sans text-lg font-bold tracking-[-0.02em] text-teal sm:text-2xl">
                    Endodontics
                  </dd>
                  <dt className="mt-0.5 text-[11px] text-ink-muted sm:text-sm">
                    Root Canal Specialist
                  </dt>
                </div>
                <div className="col-span-2 flex flex-col items-center justify-center border-t border-teal/10 pt-3 sm:col-span-1 sm:block sm:border-t-0 sm:pt-0 lg:pt-4">
                  <dd className="font-sans text-base font-bold tracking-[-0.02em] text-teal-deep sm:text-xl">
                    <a
                      href={CLINIC.phoneHref}
                      className="inline-flex items-center justify-center gap-1.5 transition hover:text-teal lg:justify-start"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                      {CLINIC.phoneDisplay}
                    </a>
                  </dd>
                  <dt className="mt-0.5 text-[11px] text-ink-muted sm:text-sm">
                    Anandhapuram, {CLINIC.city}
                  </dt>
                </div>
              </dl>
            </div>

            {/* Center: glossy translucent tooth overlapping the headline */}
            <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-6">
              <motion.div
                style={prefersReduced ? undefined : { y: toothY, scale: toothScale }}
                className="relative mx-auto w-full max-w-[295px] sm:max-w-[380px] lg:max-w-[470px]"
              >
                <motion.div
                  animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
                  transition={
                    prefersReduced
                      ? undefined
                      : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
                  }
                >
                  <Image
                    src="/images/hero-tooth-splash.png"
                    alt="Glossy porcelain molar tooth wrapped in a translucent teal and mint glass splash"
                    width={793}
                    height={751}
                    priority
                    className="mx-auto block h-auto max-h-[38svh] w-auto max-w-full object-contain drop-shadow-[0_26px_38px_rgba(10,63,63,0.18)] sm:max-h-[46svh] lg:max-h-[54svh]"
                  />
                </motion.div>
              </motion.div>
            </div>

            {/* Right on desktop: intro copy + 2-column pill buttons on mobile */}
            <div className="order-2 flex flex-col items-center text-center lg:order-3 lg:col-span-3 lg:items-end lg:text-right">
              <p className="max-w-[320px] text-[14px] leading-[1.6] text-ink/90 sm:text-[15px] sm:leading-[1.66] lg:max-w-[260px]">
                Gentle root canal care, preventive check-ups, and family dentistry built around saving natural teeth.
              </p>

              <div className="mt-4 grid w-full grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:w-auto sm:flex-row sm:justify-center lg:w-full lg:max-w-[240px] lg:flex-col lg:gap-3">
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-teal px-3 text-[13px] font-medium whitespace-nowrap text-ivory transition hover:opacity-90 sm:min-h-12 sm:gap-2 sm:px-5 sm:text-sm lg:w-full"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">WhatsApp</span>
                  <span className="hidden sm:inline">Chat on WhatsApp</span>
                </a>
                <a
                  href="#treatments"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-teal/30 bg-ivory/85 px-3 text-[13px] font-medium whitespace-nowrap text-teal transition hover:border-teal hover:bg-mint sm:min-h-12 sm:gap-2 sm:px-5 sm:text-sm lg:w-full"
                >
                  <span className="sm:hidden">Treatments</span>
                  <span className="hidden sm:inline">Explore treatments</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Seamless full-width services ticker ribbon */}
      <div
        className="marquee-shell mt-3 overflow-hidden bg-mint py-3 text-teal-deep sm:mt-5 sm:py-3.5"
        aria-label="Dental services offered"
      >
        <div className="marquee-track items-center gap-6 text-[15px] font-medium tracking-[-0.01em] sm:gap-8 sm:text-xl">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              aria-hidden={idx >= MARQUEE_ITEMS.length}
              className="inline-flex shrink-0 items-center gap-6 whitespace-nowrap sm:gap-8"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="font-light text-teal-soft">
                +
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
