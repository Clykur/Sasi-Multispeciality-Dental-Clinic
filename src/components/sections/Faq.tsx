import { Plus } from "lucide-react";
import { FAQS } from "@/config/clinic";
import { Reveal } from "@/components/ui/Reveal";

export function Faq() {
  return (
    <section
      id="faqs"
      aria-labelledby="faq-heading"
      className="section-screen bg-ivory py-14 sm:py-16 lg:py-14"
    >
      <Reveal className="mx-auto grid w-full max-w-[1320px] items-start gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-10">
        <div className="lg:col-span-4">
          <h2
            id="faq-heading"
            className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1.02] font-normal tracking-[-0.02em] text-teal-deep"
          >
            Common questions
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-muted">
            Quick answers before you book your visit in Venkatagiri.
          </p>
        </div>

        <div className="ruled-accordion border-t border-line lg:col-span-8">
          {FAQS.map((faq, idx) => (
            <details key={faq.question} name="clinic-faq" open={idx === 0}>
              <summary className="flex items-start justify-between gap-6 rounded-sm px-2 py-4 text-left text-[16px] font-medium text-teal-deep transition hover:bg-mint-tint/50 hover:text-teal-soft sm:text-[17px]">
                <span>{faq.question}</span>
                <Plus className="acc-icon mt-1 h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
              </summary>
              <div className="max-w-2xl px-2 pt-1 pb-5 text-sm leading-[1.68] text-ink-muted sm:text-[15px]">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
