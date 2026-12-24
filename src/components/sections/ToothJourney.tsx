"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const ToothJourneyScene = dynamic(
  () => import("./ToothJourneyScene").then((m) => m.ToothJourneyScene),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading 3D tooth preview"
        className="flex h-full w-full items-center justify-center"
      >
        <div className="flex flex-col items-center gap-3 text-mint/80">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-mint/25 border-t-mint" />
          <span className="text-xs tracking-[0.14em] uppercase">Loading 3D model</span>
        </div>
      </div>
    ),
  }
);

interface JourneyStep {
  num: string;
  word: string;
  title: string;
  description: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    num: "01",
    word: "LOOK",
    title: "Check-up",
    description:
      "The dentist examines your teeth and gums, and may take an X-ray to see what the eye can't.",
  },
  {
    num: "02",
    word: "CLEAN",
    title: "Cleaning",
    description:
      "Scaling removes hardened deposits that brushing can't, and polishing smooths the surface.",
  },
  {
    num: "03",
    word: "FILL",
    title: "Filling",
    description:
      "Decayed material is removed and the hole is filled to restore the tooth.",
  },
  {
    num: "04",
    word: "SAVE",
    title: "Root canal",
    description:
      "Infected tissue inside the tooth is removed, then the canals are cleaned and sealed.",
  },
  {
    num: "05",
    word: "CROWN",
    title: "Crown",
    description:
      "A crown covers a weak or damaged tooth to protect it and restore its shape.",
  },
  {
    num: "06",
    word: "ALIGN",
    title: "Braces and aligners",
    description:
      "Gentle, steady pressure moves teeth into better positions over time.",
  },
];

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function JourneyFallbackCards() {
  return (
    <section
      id="care-journey"
      aria-labelledby="care-journey-heading"
      className="section-screen bg-teal py-16 text-ivory sm:py-20"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-4 pb-10 lg:grid-cols-12 lg:items-end">
          <h2
            id="care-journey-heading"
            className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1.02] font-normal tracking-[-0.02em] text-ivory lg:col-span-6"
          >
            How dental care works
          </h2>
          <p className="text-[15px] leading-relaxed text-ivory/75 lg:col-span-5 lg:col-start-8">
            Six calm, straightforward steps from a routine check-up to long-term alignment.
          </p>
        </div>

        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {JOURNEY_STEPS.map((step) => (
            <li
              key={step.num}
              className="flex flex-col rounded-2xl border border-mint/20 bg-ivory/[0.06] p-7"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-mint font-display text-xl text-teal">
                  {step.num}
                </span>
                <span className="font-display text-2xl tracking-[0.04em] text-mint/35">
                  {step.word}
                </span>
              </div>
              <h3 className="mt-5 font-display text-3xl leading-[1.08] font-normal text-ivory">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.68] text-ivory/75">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex justify-start">
          <a
            href="#contact"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-mint px-7 text-sm font-medium text-teal transition hover:bg-ivory"
          >
            Book Appointment
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function ToothJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const prefersReduced = useReducedMotion();

  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (prefersReduced || webglReady !== true) return;

    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight;
      if (totalScrollable <= 0) return;

      const raw = Math.min(Math.max(-rect.top / totalScrollable, 0), 1);
      const stepProgress = raw * (JOURNEY_STEPS.length - 1);
      progressRef.current = stepProgress;

      const nextIndex = Math.min(
        JOURNEY_STEPS.length - 1,
        Math.max(0, Math.round(stepProgress))
      );
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [prefersReduced, webglReady]);

  const jumpToStep = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const totalScrollable = el.offsetHeight - window.innerHeight;
    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    const targetY =
      sectionTop + (idx / (JOURNEY_STEPS.length - 1)) * Math.max(totalScrollable, 0);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  if (prefersReduced || webglReady === false) {
    return <JourneyFallbackCards />;
  }

  const active = JOURNEY_STEPS[activeIndex];
  const isFinalStep = activeIndex === JOURNEY_STEPS.length - 1;

  return (
    <section
      ref={sectionRef}
      id="care-journey"
      aria-labelledby="care-journey-heading"
      className="relative h-[540svh] scroll-mt-[var(--nav-h)] bg-[#041A1A] text-ivory"
    >
      <div
        className="sticky top-[var(--nav-h)] h-[calc(100svh-var(--nav-h))] w-full overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 68% 66% at 62% 48%, #0E5454 0%, #073030 48%, #041A1A 100%)",
        }}
      >
        {/* Giant background word behind the 3D tooth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-start justify-center pt-[10svh] select-none lg:items-center lg:pt-0"
        >
          <span
            key={active.word}
            className="font-display text-[clamp(5.2rem,24vw,19rem)] leading-[0.85] font-normal tracking-[0.04em] text-mint/[0.11] transition-opacity duration-500"
          >
            {active.word}
          </span>
        </div>

        {/* Full-screen pinned 3D canvas (top half on phones, full stage on desktop) */}
        <div className="absolute inset-x-0 top-0 z-10 h-[44svh] sm:h-[48svh] lg:inset-0 lg:h-full">
          <SceneErrorBoundary fallback={<JourneyFallbackCards />}>
            {webglReady ? (
              <ToothJourneyScene
                progressRef={progressRef}
                isMobile={isMobile}
                onContextLost={() => setWebglReady(false)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-mint/25 border-t-mint" />
              </div>
            )}
          </SceneErrorBoundary>
        </div>

        {/* Foreground editorial copy (below tooth on phones, left-aligned on desktop) */}
        <div className="pointer-events-none relative z-20 mx-auto flex h-full w-full max-w-[1360px] flex-col justify-end px-5 pb-6 sm:px-8 sm:pb-10 lg:justify-center lg:px-12 lg:pb-0">
          <div className="pointer-events-auto max-w-md rounded-2xl bg-[#041A1A]/55 p-5 backdrop-blur-md lg:max-w-[440px] lg:rounded-none lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-mint font-display text-lg text-teal sm:h-10 sm:w-10 sm:text-xl">
                {active.num}
              </span>
              <span
                id="care-journey-heading"
                className="text-[11px] font-medium tracking-[0.16em] text-mint/80 uppercase sm:text-xs"
              >
                Step {activeIndex + 1} of {JOURNEY_STEPS.length} · How care works
              </span>
            </div>

            <div aria-live="polite" className="mt-3 sm:mt-5">
              <h2 className="font-display text-[clamp(2.2rem,5vw,4.4rem)] leading-[0.98] font-normal tracking-[-0.02em] text-ivory">
                {active.title}
              </h2>
              <p className="mt-2.5 text-[14px] leading-[1.62] text-ivory/80 sm:mt-4 sm:text-[17px] sm:leading-[1.68]">
                {active.description}
              </p>
            </div>

            {/* Clickable step rail */}
            <nav
              aria-label="Dental care steps"
              className="mt-5 flex items-center gap-2 sm:mt-7"
            >
              {JOURNEY_STEPS.map((step, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => jumpToStep(idx)}
                    aria-current={isCurrent ? "step" : undefined}
                    aria-label={`Jump to step ${idx + 1}: ${step.title}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isCurrent
                        ? "w-10 bg-mint"
                        : idx < activeIndex
                          ? "w-4 bg-mint/45 hover:bg-mint/75"
                          : "w-4 bg-ivory/25 hover:bg-ivory/50"
                    }`}
                  />
                );
              })}
            </nav>

            <div className="mt-5 flex flex-wrap items-center gap-4 sm:mt-8">
              <a
                href="#contact"
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm font-medium transition sm:min-h-12 sm:px-7 ${
                  isFinalStep
                    ? "bg-mint text-teal shadow-[0_12px_28px_-10px_rgba(201,231,220,0.55)] hover:bg-ivory"
                    : "border border-mint/40 bg-transparent text-ivory hover:border-mint hover:bg-mint/15"
                }`}
              >
                Book Appointment
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
