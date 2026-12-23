import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CLINIC, CLINIC_PHOTOS } from "@/config/clinic";
import { Reveal } from "@/components/ui/Reveal";

export function ClinicGallery() {
  return (
    <section id="gallery" className="section-screen bg-surface py-14 sm:py-16 lg:py-14">
      <Reveal className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end lg:pb-10">
          <h2 className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1.02] font-normal tracking-[-0.02em] text-teal-deep">
            Clinic photos
          </h2>
          <a
            href={CLINIC.googlePhotosUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 border-b border-teal pb-0.5 text-sm font-medium text-teal-deep transition hover:text-teal"
          >
            More photos on Google
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Single-screen 3+3+2+2 rounded editorial row matching real photo orientations */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-10 lg:gap-4">
          {CLINIC_PHOTOS.map((photo) => {
            const isLandscape = photo.orientation === "landscape";
            return (
              <figure
                key={photo.id}
                className={`group flex flex-col ${
                  isLandscape ? "lg:col-span-3" : "lg:col-span-2"
                }`}
              >
                <div className="overflow-hidden rounded-2xl border border-line bg-ivory">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={isLandscape ? 1360 : 765}
                    height={1020}
                    loading="lazy"
                    className={`w-full object-cover transition duration-500 group-hover:scale-[1.03] ${
                      isLandscape
                        ? "aspect-[4/3] lg:aspect-auto lg:h-[clamp(280px,46svh,440px)]"
                        : "aspect-[3/4] object-top lg:aspect-auto lg:h-[clamp(280px,46svh,440px)]"
                    }`}
                  />
                </div>
                <figcaption className="mt-2.5 text-sm text-ink-muted">
                  {photo.title}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
