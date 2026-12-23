import { Reveal } from "@/components/ui/Reveal";

export function About() {
  return (
    <section id="about" className="section-screen bg-surface py-14 sm:py-16 lg:py-14">
      <Reveal className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[clamp(2.8rem,5.2vw,4.6rem)] leading-[0.98] font-normal tracking-[-0.025em] text-ink-muted/65">
              About
              <span className="mt-1 block text-teal-deep">Dr. Sasi&apos;s Dental</span>
            </h2>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <p className="text-lg leading-[1.68] text-ink">
              Most dental visits start with worry. At Dr. Sasi&apos;s Multispeciality Dental Clinic, every consultation starts with a clear examination and a plain explanation of what genuinely needs care and what can simply be monitored.
            </p>
            <div className="mt-5 flex items-center gap-2" aria-hidden="true">
              <span className="h-1.5 w-8 rounded-full bg-teal" />
              <span className="h-1.5 w-1.5 rounded-full bg-brass" />
              <span className="h-1.5 w-1.5 rounded-full bg-line" />
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-6 border-t border-line pt-10 md:grid-cols-3 md:gap-8">
          <div className="rounded-2xl bg-mint-tint/70 p-7">
            <p className="font-display text-3xl text-teal-deep">Conservative care</p>
            <p className="mt-2.5 text-sm leading-[1.7] text-ink-muted">
              Preserving natural tooth structure comes before unnecessary procedures or replacements.
            </p>
          </div>
          <div className="rounded-2xl bg-ivory p-7">
            <p className="font-display text-3xl text-teal-deep">Honest treatment plans</p>
            <p className="mt-2.5 text-sm leading-[1.7] text-ink-muted">
              You see your options, expected steps, and aftercare clearly before agreeing to any work.
            </p>
          </div>
          <div className="rounded-2xl bg-mint-tint/70 p-7">
            <p className="font-display text-3xl text-teal-deep">Clean clinical setting</p>
            <p className="mt-2.5 text-sm leading-[1.7] text-ink-muted">
              Built for families across Venkatagiri looking for careful, hygienic dental care. [Add verified facility details]
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
