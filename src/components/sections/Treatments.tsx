"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Plus } from "lucide-react";
import { TREATMENTS, type AppointmentTreatmentOption } from "@/config/clinic";

const TreatmentTooth3D = dynamic(
  () => import("./TreatmentTooth3D").then((m) => m.TreatmentTooth3D),
  { ssr: false }
);

interface TreatmentsProps {
  onSelectTreatment: (bookingOption: AppointmentTreatmentOption) => void;
}

export function Treatments({ onSelectTreatment }: TreatmentsProps) {
  const runwayRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const stepProgressRef = useRef(0.5);
  const prefersReduced = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileOpenId, setMobileOpenId] = useState<string>(TREATMENTS[0].id);
  const [isDesktop, setIsDesktop] = useState(false);
  const [stageLabel, setStageLabel] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const usePinnedScroll = isDesktop && !prefersReduced;

  useEffect(() => {
    if (!usePinnedScroll) return;

    const handleScroll = () => {
      const el = runwayRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return;

      const raw = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${raw})`;
      }

      const scaled = raw * TREATMENTS.length;
      const nextIndex = Math.min(
        TREATMENTS.length - 1,
        Math.max(0, Math.floor(scaled))
      );
      const localSlice = Math.min(1, Math.max(0, scaled - nextIndex));
      stepProgressRef.current = localSlice;
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [usePinnedScroll]);

  const selectTreatment = (idx: number) => {
    setActiveIndex(idx);
    stepProgressRef.current = 0.0;
    if (!usePinnedScroll) return;
    const el = runwayRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    // Land cleanly inside the settled viewing window of that treatment
    const targetY = top + ((idx + 0.35) / TREATMENTS.length) * Math.max(scrollable, 0);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const handleTabKey = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (index + (e.key === "ArrowDown" ? 1 : -1) + TREATMENTS.length) % TREATMENTS.length;
      selectTreatment(next);
      document.getElementById(`treatment-tab-${TREATMENTS[next].id}`)?.focus();
    }
  };

  const active = TREATMENTS[activeIndex] ?? TREATMENTS[0];

  return (
    <section
      id="treatments"
      ref={runwayRef}
      aria-labelledby="treatments-heading"
      className={`relative scroll-mt-[var(--nav-h)] bg-ivory ${
        usePinnedScroll ? "lg:h-[720svh]" : "py-14 sm:py-16"
      }`}
    >
      <div
        className={`${
          usePinnedScroll
            ? "lg:sticky lg:top-[var(--nav-h)] lg:flex lg:h-[calc(100svh-var(--nav-h))] lg:flex-col lg:justify-center"
            : ""
        }`}
      >
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-3 pb-6 lg:grid-cols-12 lg:items-end lg:pb-8">
            <h2
              id="treatments-heading"
              className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1.02] font-normal tracking-[-0.02em] text-teal-deep lg:col-span-6"
            >
              Treatments offered
            </h2>
            <p className="text-[15px] leading-relaxed text-ink-muted lg:col-span-5 lg:col-start-8">
              Scroll to explore each dental treatment directly in 3D—what problem it solves, what it is, and how it works.
            </p>
          </div>

          {/* Desktop: borderless open layout with one large 3D tooth floating directly on the ivory background */}
          <div className="hidden lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Compact selector rail */}
            <div className="lg:col-span-3">
              <div role="tablist" aria-label="Dental treatments" className="divide-y divide-line">
                {TREATMENTS.map((treatment, idx) => {
                  const isSelected = treatment.id === active.id;
                  return (
                    <button
                      key={treatment.id}
                      id={`treatment-tab-${treatment.id}`}
                      type="button"
                      role="tab"
                      tabIndex={isSelected ? 0 : -1}
                      aria-selected={isSelected}
                      aria-controls={`treatment-panel-${treatment.id}`}
                      onClick={() => selectTreatment(idx)}
                      onKeyDown={(e) => handleTabKey(e, idx)}
                      className={`flex w-full items-center gap-3 py-2.5 text-left transition-colors duration-200 ${
                        isSelected
                          ? "font-semibold text-teal-deep"
                          : "text-ink-muted/80 hover:text-teal-deep"
                      }`}
                    >
                      <span
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          isSelected ? "w-5 bg-teal" : "w-1.5 bg-line"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="font-display text-lg leading-tight">
                        {treatment.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 h-[2px] w-full bg-line" aria-hidden="true">
                <div
                  ref={progressBarRef}
                  className="h-full origin-left bg-teal will-change-transform"
                  style={{
                    transform: usePinnedScroll
                      ? "scaleX(0)"
                      : `scaleX(${(activeIndex + 1) / TREATMENTS.length})`,
                  }}
                />
              </div>
            </div>

            {/* Clear structured explanation (no card, no border) */}
            <div
              id={`treatment-panel-${active.id}`}
              role="tabpanel"
              aria-labelledby={`treatment-tab-${active.id}`}
              tabIndex={0}
              className="lg:col-span-4"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -14 }}
                  transition={{ duration: prefersReduced ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 className="font-display text-[clamp(2.3rem,3.6vw,3.3rem)] leading-[1.02] font-normal text-teal-deep">
                    {active.title}
                  </h3>

                  <dl className="mt-5 space-y-3.5 text-sm leading-[1.6]">
                    <div>
                      <dt className="text-[11px] font-semibold tracking-[0.1em] text-teal uppercase">
                        Problem it solves
                      </dt>
                      <dd className="mt-0.5 text-ink">{active.problemSolved}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold tracking-[0.1em] text-teal uppercase">
                        What it is
                      </dt>
                      <dd className="mt-0.5 text-ink-muted">{active.whatItIs}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold tracking-[0.1em] text-teal uppercase">
                        How it works
                      </dt>
                      <dd className="mt-0.5 text-ink-muted">{active.howItWorks}</dd>
                    </div>
                  </dl>

                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => onSelectTreatment(active.bookingOption)}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-teal px-7 text-sm font-medium text-ivory transition hover:bg-teal-deep"
                    >
                      Book {active.title}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* One large 3D tooth floating directly on the ivory background (zero box/border) */}
            <div className="lg:col-span-5">
              <TreatmentTooth3D
                treatmentId={active.id}
                onStageChange={setStageLabel}
                scrollProgressRef={usePinnedScroll ? stepProgressRef : undefined}
              />
              <div className="mt-1 flex h-5 items-center justify-center">
                <AnimatePresence mode="wait">
                  {stageLabel ? (
                    <motion.p
                      key={stageLabel}
                      aria-live="polite"
                      initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: prefersReduced ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
                      className="text-center text-xs font-medium tracking-[0.06em] text-teal/80"
                    >
                      {stageLabel}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Mobile & tablet: clean exclusive accordion with one open 3D tooth & full breakdown */}
          <div className="ruled-accordion border-t border-line lg:hidden">
            {TREATMENTS.map((treatment) => {
              const isOpen = mobileOpenId === treatment.id;
              return (
                <details
                  key={treatment.id}
                  name="clinic-treatment"
                  open={isOpen}
                  onToggle={(e) => {
                    if ((e.currentTarget as HTMLDetailsElement).open) {
                      setMobileOpenId(treatment.id);
                    }
                  }}
                >
                  <summary className="grid grid-cols-[1fr_1.5rem] items-center gap-3 px-1 py-4 text-left">
                    <span className="min-w-0">
                      <span className="block font-display text-[1.45rem] leading-[1.12] text-teal-deep">
                        {treatment.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-ink-muted">
                        {treatment.summary}
                      </span>
                    </span>
                    <Plus
                      className="acc-icon h-5 w-5 justify-self-end text-teal"
                      aria-hidden="true"
                    />
                  </summary>

                  <div className="px-1 pt-1 pb-6">
                    {isOpen ? (
                      <div className="mb-3">
                        <TreatmentTooth3D
                          treatmentId={treatment.id}
                          compact
                          onStageChange={setStageLabel}
                        />
                        {stageLabel ? (
                          <p
                            aria-live="polite"
                            className="mt-1 text-center text-xs font-medium tracking-[0.06em] text-teal/80"
                          >
                            {stageLabel}
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    <dl className="space-y-3 text-sm leading-[1.6]">
                      <div>
                        <dt className="text-[11px] font-semibold tracking-[0.1em] text-teal uppercase">
                          Problem it solves
                        </dt>
                        <dd className="mt-0.5 text-ink">{treatment.problemSolved}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-semibold tracking-[0.1em] text-teal uppercase">
                          What it is
                        </dt>
                        <dd className="mt-0.5 text-ink-muted">{treatment.whatItIs}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-semibold tracking-[0.1em] text-teal uppercase">
                          How it works
                        </dt>
                        <dd className="mt-0.5 text-ink-muted">{treatment.howItWorks}</dd>
                      </div>
                    </dl>

                    <button
                      type="button"
                      onClick={() => onSelectTreatment(treatment.bookingOption)}
                      className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-teal px-5 text-xs font-medium text-ivory transition hover:bg-teal-deep"
                    >
                      Book {treatment.title}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
