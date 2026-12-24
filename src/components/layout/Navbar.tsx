"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { CLINIC, NAV_LINKS } from "@/config/clinic";

const NAV_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 24,
  mass: 0.9,
};

type NavSurface = "top" | "on-light" | "on-dark";

export function Navbar() {
  const [surface, setSurface] = useState<NavSurface>("top");
  const [activeHref, setActiveHref] = useState<string>("");
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!menuOpen) return;

    const close = () => setMenuOpen(false);
    const handlePointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        close();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    window.addEventListener("scroll", close, { passive: true });
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("scroll", close);
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const updateOnScroll = () => {
      if (window.scrollY <= 40) {
        setSurface("top");
      } else {
        const footer = document.querySelector("footer");
        if (footer && footer.getBoundingClientRect().top <= 88) {
          setSurface("on-dark");
        } else {
          setSurface("on-light");
        }
      }

      // Highlight the nav link whose section sits near the upper-middle viewport
      const probeY = window.innerHeight * 0.35;
      let current = "";
      for (const link of NAV_LINKS) {
        const el = document.querySelector(link.href);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          current = link.href;
          break;
        }
      }
      setActiveHref(current);
    };

    updateOnScroll();
    window.addEventListener("scroll", updateOnScroll, { passive: true });
    window.addEventListener("resize", updateOnScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateOnScroll);
      window.removeEventListener("resize", updateOnScroll);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = navRef.current;
    if (!el || prefersReduced) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    el.style.setProperty("--spot-opacity", "1");
  };

  const handlePointerLeave = () => {
    const el = navRef.current;
    if (el) el.style.setProperty("--spot-opacity", "0");
    setHoveredHref(null);
  };

  const scrolled = surface !== "top";
  const onLight = surface === "on-light";

  // Strict 3-color frosted glass system (#FAF8F3, #0A3F3F, #C9E7DC)
  const pillClasses = onLight
    ? "h-[64px] max-w-[1180px] border border-mint/25 bg-teal/82 px-3.5 text-ivory backdrop-blur-xl backdrop-saturate-150 sm:h-[70px] sm:px-5"
    : surface === "on-dark"
      ? "h-[64px] max-w-[1180px] border border-teal/20 bg-mint/85 px-3.5 text-teal backdrop-blur-xl backdrop-saturate-150 sm:h-[70px] sm:px-5"
      : "h-[var(--nav-h)] max-w-[1360px] border-0 bg-ivory/85 px-4 text-teal backdrop-blur-md sm:px-6 lg:px-8";

  const shadowValue = onLight
    ? "inset 0 1px 0 rgba(250, 248, 243, 0.24), inset 0 -1px 0 rgba(10, 63, 63, 0.35), 0 18px 44px -14px rgba(10, 63, 63, 0.45)"
    : surface === "on-dark"
      ? "inset 0 1px 0 rgba(250, 248, 243, 0.6), 0 18px 44px -14px rgba(10, 63, 63, 0.55)"
      : "0 0 0 0 rgba(10, 63, 63, 0)";

  const sheenColor = onLight
    ? "rgba(201, 231, 220, 0.22)"
    : surface === "on-dark"
      ? "rgba(250, 248, 243, 0.45)"
      : "rgba(201, 231, 220, 0.38)";

  const emphasizedHref = hoveredHref ?? activeHref;

  return (
    <header ref={headerRef} className="pointer-events-none sticky top-0 z-40 h-[var(--nav-h)]">
      <div
        className={`pointer-events-auto transition-[padding] duration-300 ${
          scrolled ? "px-3 pt-2.5 sm:px-6 sm:pt-3" : "px-0 pt-0"
        }`}
      >
        <motion.nav
          ref={navRef}
          layout={!prefersReduced}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          aria-label="Primary"
          initial={false}
          animate={{
            scale: scrolled ? 0.985 : 1,
            borderRadius: scrolled ? 9999 : 0,
            boxShadow: shadowValue,
          }}
          transition={prefersReduced ? { duration: 0 } : NAV_SPRING}
          style={
            {
              "--mx": "50%",
              "--my": "50%",
              "--spot-opacity": "0",
            } as React.CSSProperties
          }
          className={`relative mx-auto flex items-center justify-between gap-4 overflow-hidden transition-colors duration-300 sm:gap-6 ${pillClasses}`}
        >
          {/* Fluid cursor-tracking glass highlight */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: "var(--spot-opacity)",
              background: `radial-gradient(220px circle at var(--mx) var(--my), ${sheenColor}, transparent 70%)`,
            }}
          />

          <a
            href="#home"
            className="relative z-10 flex shrink-0 items-center gap-2.5 leading-none sm:gap-3"
          >
            <motion.span
              layout={!prefersReduced}
              transition={prefersReduced ? { duration: 0 } : NAV_SPRING}
              className={`flex shrink-0 items-center px-2.5 py-1.5 transition-colors duration-300 ${
                onLight
                  ? "rounded-full bg-transparent px-1"
                  : scrolled
                    ? "rounded-full bg-teal"
                    : "rounded-lg bg-teal"
              }`}
            >
              <Image
                src={CLINIC.logo.full}
                alt={CLINIC.logo.alt}
                width={985}
                height={600}
                priority
                className={`w-auto object-contain transition-[height] duration-300 ${
                  scrolled ? "h-9 sm:h-11" : "h-12 sm:h-14"
                }`}
              />
            </motion.span>
            <span>
              <span
                className={`block font-display tracking-[-0.015em] transition-all duration-300 ${
                  scrolled ? "text-[1.15rem] sm:text-[1.3rem]" : "text-[1.25rem] sm:text-[1.45rem]"
                } ${onLight ? "text-ivory" : "text-teal"}`}
              >
                {CLINIC.shortName}
              </span>
              {!scrolled ? (
                <span className="mt-0.5 block text-[10px] font-medium tracking-[0.04em] text-ink-muted sm:text-[11px]">
                  {CLINIC.motto}
                </span>
              ) : null}
            </span>
          </a>

          {/* Desktop links: vertical roll color swap on hover & scroll (no underline, no chip) */}
          <ul
            className="relative z-10 hidden items-center gap-6 lg:flex xl:gap-8"
            onPointerLeave={() => setHoveredHref(null)}
          >
            {NAV_LINKS.map((link) => {
              const isHighlighted = emphasizedHref === link.href;
              const isActive = activeHref === link.href;
              return (
                <li key={link.href} className="relative">
                  <a
                    href={link.href}
                    aria-current={isActive ? "location" : undefined}
                    onPointerEnter={() => setHoveredHref(link.href)}
                    onFocus={() => setHoveredHref(link.href)}
                    onBlur={() => setHoveredHref(null)}
                    className="group relative inline-flex py-1 text-[14px] leading-[1.35]"
                  >
                    <span className="relative block overflow-hidden">
                      <span
                        className={`block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isHighlighted ? "-translate-y-full" : "translate-y-0"
                        } ${onLight ? "font-medium text-ivory/75" : "font-medium text-teal/65"} ${
                          prefersReduced ? "transition-none" : ""
                        }`}
                      >
                        {link.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`absolute inset-0 block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isHighlighted ? "translate-y-0" : "translate-y-full"
                        } ${onLight ? "font-semibold text-mint" : "font-semibold text-teal"} ${
                          prefersReduced ? "transition-none" : ""
                        }`}
                      >
                        {link.label}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="relative z-10 hidden items-center md:flex">
            <a
              href="#contact"
              className={`inline-flex shrink-0 items-center rounded-full text-[13px] font-medium tracking-[0.02em] whitespace-nowrap transition duration-200 hover:scale-[1.03] active:scale-[0.98] ${
                scrolled ? "min-h-9 px-5" : "min-h-10 px-6"
              } ${
                onLight
                  ? "bg-mint text-teal shadow-[0_6px_18px_-8px_rgba(201,231,220,0.6)] hover:bg-ivory"
                  : "bg-teal text-ivory shadow-[0_6px_18px_-8px_rgba(10,63,63,0.45)] hover:opacity-90"
              }`}
            >
              Book Appointment
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className={`relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center border backdrop-blur-md transition-colors duration-300 lg:hidden ${
              scrolled ? "rounded-full" : "rounded-lg"
            } ${
              onLight
                ? "border-mint/35 bg-mint/10 text-ivory"
                : "border-line bg-mint/25 text-teal"
            }`}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </motion.nav>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              id="mobile-menu"
              initial={prefersReduced ? false : { opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
              transition={prefersReduced ? { duration: 0 } : NAV_SPRING}
              className={`mx-auto px-5 py-5 backdrop-blur-xl backdrop-saturate-150 lg:hidden ${
                onLight
                  ? "mt-2 max-w-[1180px] rounded-2xl border border-mint/25 bg-teal/88 text-ivory shadow-[0_18px_42px_-14px_rgba(10,63,63,0.48)]"
                  : surface === "on-dark"
                    ? "mt-2 max-w-[1180px] rounded-2xl border border-teal/20 bg-mint/88 text-teal shadow-[0_18px_42px_-14px_rgba(10,63,63,0.48)]"
                    : "border-b border-line bg-ivory/92 text-teal"
              }`}
            >
              <ul className={`divide-y ${onLight ? "divide-mint/20" : "divide-line"}`}>
                {NAV_LINKS.map((link) => {
                  const isActive = activeHref === link.href;
                  return (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        aria-current={isActive ? "location" : undefined}
                        onClick={() => setMenuOpen(false)}
                        className={`block py-3 font-display text-2xl transition-colors ${
                          onLight
                            ? isActive
                              ? "text-mint"
                              : "text-ivory/80"
                            : isActive
                              ? "font-semibold text-teal"
                              : "text-teal/75"
                        }`}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-5 flex flex-col gap-3">
                <a
                  href="#contact"
                  onClick={() => setMenuOpen(false)}
                  className={`inline-flex min-h-12 items-center justify-center rounded-full px-5 text-sm font-medium ${
                    onLight ? "bg-mint text-teal" : "bg-teal text-ivory"
                  }`}
                >
                  Book Appointment
                </a>
                <a
                  href={CLINIC.phoneHref}
                  className={`inline-flex min-h-12 items-center justify-center rounded-full border px-5 text-sm font-medium ${
                    onLight
                      ? "border-mint/40 text-ivory"
                      : "border-teal text-teal"
                  }`}
                >
                  Call {CLINIC.phoneDisplay}
                </a>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
