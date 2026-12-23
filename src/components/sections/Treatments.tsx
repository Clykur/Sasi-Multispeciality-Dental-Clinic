"use client";

import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { TREATMENTS } from "@/config/clinic";
import { Reveal } from "@/components/ui/Reveal";

interface TreatmentsProps {
  onSelectTreatment: (treatmentTitle: string) => void;
}

export function Treatments({ onSelectTreatment }: TreatmentsProps) {
  const [activeId, setActiveId] = useState(TREATMENTS[0].id);
  const active = TREATMENTS.find((t) => t.id === activeId) ?? TREATMENTS[0];

  const handleTabKey = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (index + (e.key === "ArrowDown" ? 1 : -1) + TREATMENTS.length) % TREATMENTS.length;
      setActiveId(TREATMENTS[next].id);
      document.getElementById(`treatment-tab-${TREATMENTS[next].id}`)?.focus();
    }
  };

  return (
    <section
      id="treatments"
      aria-labelledby="treatments-heading"
      className="section-screen bg-ivory py-14 sm:py-16 lg:py-14"
    >
      <Reveal className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-4 pb-8 lg:grid-cols-12 lg:items-end lg:pb-10">
          <h2
            id="treatments-heading"
            className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1.02] font-normal tracking-[-0.02em] text-teal-deep lg:col-span-6"
          >
            Treatments offered
          </h2>
          <p className="text-[15px] leading-relaxed text-ink-muted lg:col-span-5 lg:col-start-8">
            Routine care, root canal therapy, cosmetic restorations, alignment, and tooth replacement. Choose a service to see what to expect.
          </p>
        </div>

        {/* Desktop: fixed-height editorial master-detail (zero row stretching) */}
        <div className="hidden border-t border-line lg:grid lg:grid-cols-12 lg:items-stretch">
          <div
            role="tablist"
            aria-label="Dental treatments"
            className="divide-y divide-line border-b border-line lg:col-span-5 lg:border-r"
          >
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
                  onClick={() => setActiveId(treatment.id)}
                  onKeyDown={(e) => handleTabKey(e, idx)}
                  className={`flex w-full items-center justify-between gap-4 border-l-[3px] px-4 py-3.5 text-left transition ${
                    isSelected
                      ? "border-teal bg-mint-tint text-teal-deep"
                      : "border-transparent text-ink hover:bg-surface/80"
                  }`}
                >
                  <span className="flex items-baseline gap-4">
                    <span className="w-7 shrink-0 font-display text-xl text-brass">
                      {treatment.num}
                    </span>
                    <span className="font-display text-[1.5rem] leading-tight">
                      {treatment.title}
                    </span>
                  </span>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition ${
                      isSelected ? "translate-x-0 text-teal opacity-100" : "-translate-x-1 opacity-0"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div
            id={`treatment-panel-${active.id}`}
            role="tabpanel"
            className="flex flex-col justify-between border-b border-line bg-surface p-10 lg:col-span-7 xl:p-12"
          >
            <div>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-mint font-display text-2xl text-teal">
                {active.num}
              </span>
              <h3 className="mt-4 font-display text-4xl leading-[1.06] font-normal text-teal-deep xl:text-5xl">
                {active.title}
              </h3>
              <p className="mt-3 text-base font-medium text-teal-soft">
                {active.summary}
              </p>
              <p className="mt-6 max-w-xl text-[16px] leading-[1.72] text-ink">
                {active.details}
              </p>

              <ul className="mt-7 divide-y divide-line border-y border-line">
                {active.points.map((pt) => (
                  <li key={pt} className="flex items-center gap-3 py-3 text-sm text-ink-muted">
                    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex items-center gap-6">
              <button
                type="button"
                onClick={() => onSelectTreatment(active.title)}
                className="inline-flex min-h-12 items-center bg-teal px-7 text-sm font-medium text-ivory transition hover:bg-teal-deep"
              >
                Book {active.title}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile & tablet: exclusive single-column accordion */}
        <div className="ruled-accordion border-t border-line lg:hidden">
          {TREATMENTS.map((treatment, idx) => (
            <details key={treatment.id} name="clinic-treatment" open={idx === 0}>
              <summary className="grid grid-cols-[2.25rem_1fr_1.5rem] items-center gap-3 rounded-sm px-2 py-4 text-left transition hover:bg-mint-tint/50">
                <span className="font-display text-xl text-brass">
                  {treatment.num}
                </span>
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

              <div className="px-2 pt-1 pb-5 pl-[3.1rem]">
                <p className="text-sm leading-[1.66] text-ink">
                  {treatment.details}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-ink-muted">
                  {treatment.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />
                      {pt}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => onSelectTreatment(treatment.title)}
                  className="mt-4 inline-flex min-h-11 items-center rounded-full bg-teal px-5 text-xs font-medium text-ivory transition hover:bg-teal-deep"
                >
                  Book {treatment.title}
                </button>
              </div>
            </details>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
