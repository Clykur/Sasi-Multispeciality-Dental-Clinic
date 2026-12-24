"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CLINIC, CLINIC_PHOTOS } from "@/config/clinic";
import { Reveal } from "@/components/ui/Reveal";

const SLIDE_COUNT = CLINIC_PHOTOS.length;
// Append a clone of the first slide so autoplay loops seamlessly forward
const LOOP_SLIDES = [...CLINIC_PHOTOS, CLINIC_PHOTOS[0]];

export function ClinicGallery() {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startScrollLeft: number }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
  });
  const resetTimerRef = useRef<number | null>(null);

  const [displayIndex, setDisplayIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const activeIndex = displayIndex % SLIDE_COUNT;

  const jumpWithoutAnimation = useCallback((slideIdx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const prevBehavior = track.style.scrollBehavior;
    track.style.scrollBehavior = "auto";
    track.scrollLeft = slideIdx * track.clientWidth;
    track.style.scrollBehavior = prevBehavior;
    setDisplayIndex(slideIdx);
  }, []);

  const goToSlide = useCallback((slideIdx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: slideIdx * track.clientWidth,
      behavior: prefersReduced ? "auto" : "smooth",
    });
    setDisplayIndex(slideIdx);

    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    if (slideIdx === SLIDE_COUNT) {
      resetTimerRef.current = window.setTimeout(() => {
        jumpWithoutAnimation(0);
      }, prefersReduced ? 0 : 620);
    }
  }, [jumpWithoutAnimation]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  // Track active slide from native swipe / scroll
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const handleScroll = () => {
      if (!track.clientWidth) return;
      const idx = Math.round(track.scrollLeft / track.clientWidth);
      if (idx >= SLIDE_COUNT) {
        if (Math.abs(track.scrollLeft - SLIDE_COUNT * track.clientWidth) < 2) {
          jumpWithoutAnimation(0);
          return;
        }
      }
      setDisplayIndex((prev) => (prev === idx ? prev : Math.min(idx, SLIDE_COUNT)));
    };

    track.addEventListener("scroll", handleScroll, { passive: true });
    return () => track.removeEventListener("scroll", handleScroll);
  }, [jumpWithoutAnimation]);

  // Seamless autoplay (pauses on hover, focus, drag, touch, or reduced motion)
  useEffect(() => {
    if (isPaused || isDragging) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      goToSlide(displayIndex + 1);
    }, 3600);

    return () => window.clearInterval(timer);
  }, [displayIndex, isPaused, isDragging, goToSlide]);

  // Desktop mouse/pointer drag support
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") {
      setIsPaused(true);
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
    };
    setIsDragging(true);
    setIsPaused(true);
    track.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const track = trackRef.current;
    if (!track) return;
    const dx = e.clientX - dragRef.current.startX;
    track.scrollLeft = dragRef.current.startScrollLeft - dx;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") {
      setIsPaused(false);
      return;
    }
    const track = trackRef.current;
    if (!dragRef.current.active || !track) return;
    dragRef.current.active = false;
    setIsDragging(false);
    setIsPaused(false);
    if (track.hasPointerCapture(e.pointerId)) {
      track.releasePointerCapture(e.pointerId);
    }
    const nearest = Math.round(track.scrollLeft / track.clientWidth);
    goToSlide(Math.max(0, Math.min(nearest, SLIDE_COUNT)));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide(activeIndex === 0 ? SLIDE_COUNT - 1 : activeIndex - 1);
    }
  };

  const activePhoto = CLINIC_PHOTOS[activeIndex];

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="section-screen bg-surface py-14 sm:py-16 lg:py-14"
    >
      <Reveal className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end lg:pb-8">
          <div>
            <h2
              id="gallery-heading"
              className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1.02] font-normal tracking-[-0.02em] text-teal-deep"
            >
              Clinic photos
            </h2>
          </div>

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

        {/* Continuous horizontal swipe/drag carousel (1 focused image per view) */}
        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Clinic photo gallery"
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            if (!dragRef.current.active) setIsPaused(false);
          }}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`flex w-full snap-x snap-mandatory overflow-x-auto rounded-3xl border border-line bg-ivory shadow-[0_24px_56px_-28px_rgba(10,63,63,0.3)] select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
        >
          {LOOP_SLIDES.map((photo, idx) => {
            const isLandscape = photo.orientation === "landscape";
            const logicalIdx = idx % SLIDE_COUNT;
            return (
              <figure
                key={`${photo.id}-${idx}`}
                aria-hidden={idx === SLIDE_COUNT}
                className="relative w-full shrink-0 snap-center overflow-hidden bg-teal sm:grid sm:h-[clamp(400px,64svh,560px)] sm:grid-cols-12 sm:items-stretch"
              >
                {/* Edge-to-edge photo matched to its native orientation (zero side gaps, zero blur bars) */}
                <div
                  className={`relative w-full overflow-hidden bg-teal-deep ${isLandscape
                      ? "aspect-[4/3] sm:col-span-8 sm:aspect-auto sm:h-full"
                      : "aspect-[3/4] sm:col-span-5 sm:aspect-auto sm:h-full"
                    }`}
                >
                  <Image
                    src={photo.src}
                    alt={idx === SLIDE_COUNT ? "" : photo.alt}
                    width={isLandscape ? 1360 : 765}
                    height={1020}
                    draggable={false}
                    priority={idx === 0}
                    className={`pointer-events-none h-full w-full object-cover ${isLandscape ? "object-center" : "object-top"
                      }`}
                  />
                </div>

                {/* Solid deep-teal editorial panel (clean, legible, zero sidebars) */}
                <figcaption
                  className={`flex flex-col justify-center bg-teal px-6 py-6 text-ivory sm:px-8 sm:py-10 lg:px-12 ${isLandscape ? "sm:col-span-4" : "sm:col-span-7"
                    }`}
                >
                  <p className="text-xs font-medium tracking-[0.14em] text-mint uppercase">
                    0{logicalIdx + 1} / 0{SLIDE_COUNT} · {CLINIC.city}
                  </p>
                  <span className="mt-3 block font-display text-2xl leading-[1.08] sm:text-3xl lg:text-[2.6rem]">
                    {photo.title}
                  </span>
                  <p className="mt-3 max-w-md text-sm leading-[1.7] text-ivory/80 sm:text-[15px]">
                    {photo.alt}
                  </p>
                </figcaption>
              </figure>
            );
          })}
        </div>

        {/* Centered clickable dot indicators */}
        <div className="mt-6 flex items-center justify-center gap-2" aria-label="Slide indicators">
          {CLINIC_PHOTOS.map((photo, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-current={isCurrent ? "true" : undefined}
                aria-label={`Show ${photo.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${isCurrent ? "w-10 bg-teal" : "w-4 bg-line hover:bg-teal/45"
                  }`}
              />
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
