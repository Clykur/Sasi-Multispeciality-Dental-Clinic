import {
  CalendarCheck,
  ClipboardList,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { CLINIC_PROCEDURES } from "@/config/clinic";
import { Reveal } from "@/components/ui/Reveal";

const STEP_ICONS = [
  CalendarCheck,
  Stethoscope,
  ClipboardList,
  ShieldCheck,
  Sparkles,
  HeartHandshake,
] as const;

export function Procedures() {
  return (
    <section
      id="procedures"
      aria-labelledby="procedures-heading"
      className="section-screen bg-surface py-16 sm:py-20 lg:py-16"
    >
      <Reveal className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-4 pb-10 lg:grid-cols-12 lg:items-end lg:pb-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.14em] text-teal/75 uppercase">
              Patient Journey
            </p>
            <h2
              id="procedures-heading"
              className="mt-2 font-display text-[clamp(2.5rem,4.6vw,4.2rem)] leading-[1.0] font-normal tracking-[-0.025em] text-teal-deep"
            >
              Standard procedures at the clinic
            </h2>
          </div>
          <p className="max-w-md text-sm leading-[1.68] text-ink-muted sm:text-[15px] lg:col-span-5 lg:col-start-8">
            From your first call to follow-up recovery, every visit follows a clear, calm sequence so you always know what happens next.
          </p>
        </div>

        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {CLINIC_PROCEDURES.map((step, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length];
            return (
              <li
                key={step.step}
                className="group flex flex-col rounded-2xl bg-mint-tint/35 p-6 transition-colors duration-200 hover:bg-mint-tint/65 sm:p-7"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ivory text-teal shadow-[0_8px_20px_-12px_rgba(10,63,63,0.3)] transition-colors duration-200 group-hover:bg-teal group-hover:text-ivory">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>

                <h3 className="mt-5 font-display text-[1.65rem] leading-[1.12] font-normal text-teal-deep sm:text-[1.8rem]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.68] text-ink-muted sm:text-[15px]">
                  {step.description}
                </p>

                <p className="mt-auto pt-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory/85 px-3 py-1 text-xs font-medium text-teal-deep">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-teal" />
                    {step.outcome}
                  </span>
                </p>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </section>
  );
}
