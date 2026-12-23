import Image from "next/image";
import { CLINIC } from "@/config/clinic";
import { Reveal } from "@/components/ui/Reveal";

export function Doctor() {
  const { doctor } = CLINIC;

  return (
    <section id="doctor" className="section-screen bg-ivory py-14 sm:py-16 lg:py-14">
      <Reveal className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <figure>
              <div className="overflow-hidden rounded-2xl border border-line bg-ivory">
                <Image
                  src={doctor.profilePhotoSrc}
                  alt={`${doctor.name}, ${doctor.qualifications}, seated at his consultation desk at ${CLINIC.name}`}
                  width={1360}
                  height={1020}
                  className="aspect-[4/3] max-h-[54svh] w-full object-cover object-center"
                />
              </div>
              <figcaption className="mt-2.5 text-xs text-ink-muted">
                {doctor.name} at the consultation desk, Venkatagiri
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-6">
            <h2 className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1.02] font-normal tracking-[-0.02em] text-teal-deep">
              {doctor.name}
            </h2>
            <p className="mt-2 text-base font-medium text-teal-soft">
              {doctor.qualifications}, {doctor.specialization}
            </p>
            <p className="mt-4 max-w-xl text-[15px] leading-[1.68] text-ink sm:text-[16px]">
              {doctor.bio}
            </p>

            <dl className="mt-7 divide-y divide-line border-y border-line">
              {doctor.details.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4"
                >
                  <dt className="text-sm text-ink-muted">{item.label}</dt>
                  <dd className="text-sm font-medium text-teal-deep sm:col-span-2">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-7 flex flex-wrap items-center gap-6">
              <a
                href="#contact"
                className="inline-flex min-h-12 items-center bg-teal px-7 text-sm font-medium text-ivory transition hover:bg-teal-deep"
              >
                Schedule a Consultation
              </a>
              <a
                href={CLINIC.phoneHref}
                className="border-b border-line pb-1 text-sm font-medium text-ink transition hover:border-teal hover:text-teal-deep"
              >
                {CLINIC.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
