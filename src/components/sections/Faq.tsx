import { ArrowRight, Plus } from "lucide-react";
import { CLINIC, FAQS } from "@/config/clinic";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Reveal } from "@/components/ui/Reveal";

export function Faq() {
  return (
    <section
      id="faqs"
      aria-labelledby="faq-heading"
      className="section-screen bg-ivory py-16 sm:py-20 lg:py-16"
    >
      <Reveal className="mx-auto grid w-full max-w-[1320px] items-start gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10">
        <div className="lg:sticky lg:top-[calc(var(--nav-h)+2.5rem)] lg:col-span-4">
          <p className="text-xs font-medium tracking-[0.14em] text-teal/75 uppercase">
            Before you visit
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-display text-[clamp(2.5rem,4.6vw,4.2rem)] leading-[1.0] font-normal tracking-[-0.025em] text-teal-deep"
          >
            Common questions
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-[1.68] text-ink-muted sm:text-[15px]">
            Quick answers before you book your visit in {CLINIC.city}.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-teal px-5 text-sm font-medium text-ivory shadow-[0_10px_24px_-10px_rgba(10,63,63,0.4)] transition hover:bg-teal-deep"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              Ask on WhatsApp
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-teal/25 bg-ivory px-5 text-sm font-medium text-teal-deep transition hover:border-teal hover:bg-mint-tint/55"
            >
              Book visit
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="ruled-accordion border-t border-line lg:col-span-8">
          {FAQS.map((faq, idx) => (
            <details key={faq.question} name="clinic-faq" open={idx === 0} className="group">
              <summary className="flex items-center justify-between gap-6 rounded-xl px-3 py-5 text-left transition hover:bg-mint-tint/45 sm:px-4">
                <span className="font-display text-[1.4rem] leading-[1.18] font-normal text-teal-deep transition-colors group-open:text-teal sm:text-[1.65rem]">
                  {faq.question}
                </span>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-teal/20 bg-ivory text-teal transition-colors group-open:border-teal group-open:bg-teal group-open:text-ivory">
                  <Plus className="acc-icon h-4 w-4" aria-hidden="true" />
                </span>
              </summary>
              <div className="max-w-2xl px-3 pt-0 pb-6 text-sm leading-[1.72] text-ink-muted sm:px-4 sm:text-[15px]">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
