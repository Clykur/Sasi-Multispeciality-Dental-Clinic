"use client";

import { CLINIC_PROCEDURES } from "@/config/clinic";
import { Reveal } from "@/components/ui/Reveal";

export function Procedures() {
  return (
    <section
      id="procedures"
      aria-labelledby="procedures-heading"
      className="section-screen bg-surface py-14 sm:py-16 lg:py-14"
    >
      <Reveal className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-4 pb-8 lg:grid-cols-12 lg:items-end lg:pb-10">
          <h2
            id="procedures-heading"
            className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1.02] font-normal tracking-[-0.02em] text-teal-deep lg:col-span-6"
          >
            Standard procedures at the clinic
          </h2>
          <p className="text-[15px] leading-relaxed text-ink-muted lg:col-span-5 lg:col-start-8">
            From your first call to follow-up recovery, every visit follows a clear, calm sequence so you always know what happens next.
          </p>
        </div>

        <ol className="grid gap-x-10 gap-y-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-9 lg:pt-10">
          {CLINIC_PROCEDURES.map((step) => (
            <li key={step.step} className="flex flex-col border-b border-line pb-6">
              <h3 className="font-display text-[1.65rem] leading-[1.12] font-normal text-teal-deep sm:text-[1.8rem]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-[1.65] text-ink-muted sm:text-[15px]">
                {step.description}
              </p>
              <p className="mt-auto pt-4 text-xs font-medium text-teal-soft">
                {step.outcome}
              </p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
