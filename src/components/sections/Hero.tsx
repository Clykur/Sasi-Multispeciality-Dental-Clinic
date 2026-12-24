"use client";

import Image from "next/image";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowRight, Phone } from "lucide-react";
import {
  BracesIcon,
  CheckupIcon,
  CleaningIcon,
  CosmeticIcon,
  CrownCapIcon,
  ImplantIcon,
  RootCanalIcon,
  WhiteningIcon,
} from "@/components/ui/DentalIcons";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { CLINIC, TREATMENTS } from "@/config/clinic";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const MARQUEE_ITEMS = [
  { label: "Root Canal", Icon: RootCanalIcon },
  { label: "Cosmetic Dentistry", Icon: CosmeticIcon },
  { label: "Teeth Whitening", Icon: WhiteningIcon },
  { label: "Dental Implants", Icon: ImplantIcon },
  { label: "Braces & Orthodontics", Icon: BracesIcon },
  { label: "Teeth Cleaning", Icon: CleaningIcon },
  { label: "Crowns & Bridges", Icon: CrownCapIcon },
  { label: "Family Check-ups", Icon: CheckupIcon },
] as const;

export function Hero() {
  const runwayRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  // Smooth fade-out and natural downward drop on the hero tooth
  const toothY = useTransform(scrollYProgress, [0, 0.65], [0, 185]);
  const toothScale = useTransform(scrollYProgress, [0, 0.65], [1, 0.9]);
  const toothOpacity = useTransform(scrollYProgress, [0, 0.22, 0.62], [1, 0.88, 0]);

  // Synchronized gentle exit on headline and side rails
  const headlineY = useTransform(scrollYProgress, [0.08, 0.56], [0, -48]);
  const headlineOpacity = useTransform(scrollYProgress, [0.08, 0.5], [1, 0]);
  const sideOpacity = useTransform(scrollYProgress, [0.08, 0.46], [1, 0]);
  const sideY = useTransform(scrollYProgress, [0.08, 0.46], [0, 32]);

  // Seamless reveal of the first treatment slide as the hero fades away
  const nextSlideOpacity = useTransform(scrollYProgress, [0.38, 0.60, 1], [0, 1, 1]);
  const nextSlideY = useTransform(scrollYProgress, [0.38, 0.66], [42, 0]);
  const posterScale = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.99, 0.985]);
  const marqueeOpacity = useTransform(scrollYProgress, [0, 0.48], [1, 0.25]);

  // Thunderstorm drop: same hero tooth slams down onto the treatment slide with impact squash, shockwave & subtle flash
  const landToothOpacity = useTransform(scrollYProgress, [0.48, 0.54, 1], [0, 1, 1]);
  const landToothY = useTransform(scrollYProgress, [0.48, 0.70, 0.76, 0.82], [-340, 6, -18, 0]);
  const landToothScaleX = useTransform(scrollYProgress, [0.48, 0.66, 0.71, 0.76, 0.82], [0.88, 0.90, 1.16, 0.96, 1]);
  const landToothScaleY = useTransform(scrollYProgress, [0.48, 0.66, 0.71, 0.76, 0.82], [1.14, 1.16, 0.84, 1.05, 1]);
  const lightningOpacity = useTransform(scrollYProgress, [0.68, 0.71, 0.78, 0.84], [0, 0.28, 0.08, 0]);
  const impactShakeX = useTransform(scrollYProgress, [0.69, 0.715, 0.735, 0.755, 0.775, 0.80], [0, -7, 7, -4, 3, 0]);
  const impactShakeY = useTransform(scrollYProgress, [0.69, 0.715, 0.735, 0.76], [0, 5, -3, 0]);

  const firstTreatment = TREATMENTS[0];

  return (
    <section
      id="home"
      ref={runwayRef}
      className={`relative scroll-mt-[var(--nav-h)] bg-ivory ${
        prefersReduced ? "min-h-[calc(100svh-var(--nav-h))]" : "h-[175svh] sm:h-[190svh]"
      }`}
      aria-label="Welcome to Dr. Sasi's Multispeciality Dental Clinic"
    >
      <div
        className={`${
          prefersReduced
            ? "flex min-h-[calc(100svh-var(--nav-h))] flex-col justify-between pt-2.5 sm:pt-4"
            : "sticky top-[var(--nav-h)] flex h-[calc(100svh-var(--nav-h))] flex-col justify-between overflow-hidden pt-2.5 sm:pt-4"
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col px-3 sm:px-6 lg:px-8">
          <motion.div
            style={
              prefersReduced
                ? undefined
                : { scale: posterScale, x: impactShakeX, y: impactShakeY }
            }
            className="bg-hero-poster relative flex flex-1 flex-col justify-center overflow-hidden rounded-[1.5rem] px-4 pt-5 pb-5 will-change-transform sm:justify-between sm:rounded-[2.25rem] sm:px-10 sm:pt-9 sm:pb-8 lg:px-14 lg:pt-10 lg:pb-8"
          >
            {/* Subtle thunderstorm flash on impact */}
            {!prefersReduced ? (
              <motion.div
                aria-hidden="true"
                style={{ opacity: lightningOpacity }}
                className="pointer-events-none absolute inset-0 z-30 bg-gradient-to-b from-ivory via-mint/60 to-transparent"
              />
            ) : null}
            {/* Oversized display poster headline behind the tooth crown */}
            <motion.h1
              style={prefersReduced ? undefined : { y: headlineY, opacity: headlineOpacity }}
              className="relative z-0 mx-auto max-w-full bg-gradient-to-r from-teal/45 via-teal to-teal bg-clip-text text-center font-sans text-[clamp(1.45rem,6.8vw,6rem)] leading-[0.94] font-bold tracking-[-0.04em] text-transparent uppercase select-none whitespace-nowrap"
            >
              Your Smile Matters
            </motion.h1>

            {/* Desktop: facts left | tooth center | intro & CTAs right */}
            <div className="relative z-10 mt-2 grid items-center gap-4 sm:mt-5 sm:flex-1 sm:gap-7 lg:-mt-6 lg:grid-cols-12 lg:gap-6">
              {/* Left facts */}
              <motion.div
                style={prefersReduced ? undefined : { opacity: sideOpacity, y: sideY }}
                className="order-3 border-t border-teal/15 pt-4 sm:pt-6 lg:order-1 lg:col-span-3 lg:border-t-0 lg:pt-0"
              >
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
              </motion.div>

              {/* Center: glossy porcelain tooth with smooth fade-out & drop-down on scroll */}
              <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-6">
                <motion.div
                  style={
                    prefersReduced
                      ? undefined
                      : { y: toothY, scale: toothScale, opacity: toothOpacity }
                  }
                  className="relative mx-auto aspect-[793/751] max-h-[30svh] w-full max-w-[260px] will-change-transform sm:max-h-[42svh] sm:max-w-[380px] lg:max-h-none lg:max-w-[470px]"
                >
                  <motion.div
                    animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
                    transition={
                      prefersReduced
                        ? undefined
                        : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
                    }
                    className="h-full w-full"
                  >
                    <Image
                      src="/images/hero-tooth-splash.webp"
                      alt="Glossy porcelain molar tooth wrapped in a translucent teal and mint glass splash"
                      width={793}
                      height={751}
                      priority
                      className="mx-auto block h-full w-full object-contain drop-shadow-[0_26px_38px_rgba(10,63,63,0.18)]"
                    />
                  </motion.div>
                </motion.div>
              </div>

              {/* Right intro & CTAs */}
              <motion.div
                style={prefersReduced ? undefined : { opacity: sideOpacity, y: sideY }}
                className="order-2 flex flex-col items-center text-center lg:order-3 lg:col-span-3 lg:items-end lg:text-right"
              >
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
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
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
              </motion.div>
            </div>

            {/* Incoming treatment slide with the same hero tooth slamming down like a thunderstorm */}
            {!prefersReduced ? (
              <motion.div
                style={{ opacity: nextSlideOpacity, y: nextSlideY }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center will-change-transform"
              >
                {/* Impact landing tooth */}
                <div className="relative mb-2.5 flex h-[145px] w-[145px] items-center justify-center sm:mb-4 sm:h-[210px] sm:w-[210px] lg:h-[250px] lg:w-[250px]">
                  <motion.div
                    style={{
                      opacity: landToothOpacity,
                      y: landToothY,
                      scaleX: landToothScaleX,
                      scaleY: landToothScaleY,
                    }}
                    className="relative h-full w-full origin-bottom will-change-transform"
                  >
                    <Image
                      src="/images/hero-tooth-splash.webp"
                      alt=""
                      width={793}
                      height={751}
                      className="h-full w-full object-contain drop-shadow-[0_24px_34px_rgba(10,63,63,0.28)]"
                    />
                  </motion.div>
                </div>

                <p className="text-xs font-medium tracking-[0.16em] text-teal/75 uppercase sm:text-sm">
                  Treatments Offered
                </p>
                <h2 className="mt-2 max-w-2xl font-display text-[clamp(2.2rem,5.4vw,4.3rem)] leading-[0.98] font-normal tracking-[-0.025em] text-teal-deep">
                  {firstTreatment.title}
                </h2>
                <p className="mt-2.5 max-w-lg text-sm leading-[1.64] text-ink-muted sm:text-base">
                  {firstTreatment.whatItIs}
                </p>
                <a
                  href="#treatments"
                  tabIndex={-1}
                  className="pointer-events-auto mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-teal px-6 text-sm font-medium text-ivory shadow-[0_10px_24px_-10px_rgba(10,63,63,0.4)] transition hover:bg-teal-deep"
                >
                  Explore treatments
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </motion.div>
            ) : null}
          </motion.div>
        </div>

        {/* Seamless full-width services ticker ribbon */}
        <motion.div
          style={prefersReduced ? undefined : { opacity: marqueeOpacity }}
          className="marquee-shell mt-3 overflow-hidden bg-mint py-3 text-teal-deep sm:mt-5 sm:py-3.5"
          aria-label="Dental services offered"
        >
          <div className="marquee-track items-center gap-10 pr-10 text-[15px] font-medium tracking-[-0.01em] sm:gap-12 sm:pr-12 sm:text-lg">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(({ label, Icon }, idx) => (
              <span
                key={`${label}-${idx}`}
                aria-hidden={idx >= MARQUEE_ITEMS.length}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap transition-colors duration-200 hover:text-teal"
              >
                <Icon className="h-4 w-4 shrink-0 text-teal/70" aria-hidden="true" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
