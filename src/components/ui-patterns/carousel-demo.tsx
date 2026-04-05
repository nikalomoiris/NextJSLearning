"use client";

import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { useEffect, useState } from "react";
import { getThemeTokens, type UiTheme } from "./theme";

export type CarouselSlide = {
  id: string;
  title: string;
  description: string;
  accent?: string;
  badge?: string;
  href?: string;
  hrefLabel?: string;
};

type CarouselDemoProps = {
  theme?: UiTheme;
  title?: string;
  subtitle?: string;
  ariaLabel?: string;
  autoRotateMs?: number;
  slides?: CarouselSlide[];
};

const carouselSlides: CarouselSlide[] = [
  {
    id: "usage-analytics",
    title: "Usage Analytics",
    description:
      "A compact card-style slide that works well in dashboards with limited space.",
    accent: "from-cyan-500 to-sky-600",
  },
  {
    id: "team-activity",
    title: "Team Activity",
    description:
      "Great for sequencing related highlights without forcing users to open new pages.",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    id: "upcoming-work",
    title: "Upcoming Work",
    description:
      "Combines progress cues and actions to keep users moving through tasks.",
    accent: "from-amber-500 to-orange-600",
  },
];

export function CarouselDemo({
  theme,
  title = "Carousel",
  subtitle = "Pattern: rotating highlights (auto + manual controls)",
  ariaLabel = "Feature highlight carousel",
  autoRotateMs = 4000,
  slides = carouselSlides,
}: Readonly<CarouselDemoProps>) {
  const { theme: globalTheme } = useTheme();
  const resolvedTheme = theme ?? globalTheme;
  const [activeSlide, setActiveSlide] = useState(0);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const t = getThemeTokens(resolvedTheme);
  const hasSlides = slides.length > 0;
  const safeActiveSlide = hasSlides ? activeSlide % slides.length : 0;
  const isPaused = isManuallyPaused || isHoverPaused;

  useEffect(() => {
    if (isPaused || !hasSlides) {
      return;
    }

    const timer = globalThis.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, autoRotateMs);

    return () => globalThis.clearInterval(timer);
  }, [autoRotateMs, hasSlides, isPaused, slides.length]);

  function goToSlide(direction: "prev" | "next") {
    if (!hasSlides) {
      return;
    }

    setActiveSlide((current) => {
      if (direction === "prev") {
        return (current - 1 + slides.length) % slides.length;
      }

      return (current + 1) % slides.length;
    });
  }

  const currentSlide = hasSlides ? slides[safeActiveSlide] : null;

  return (
    <section
      className={`rounded-2xl border p-5 shadow-sm ${t.sectionBorder} ${t.sectionBg}`}
      onMouseEnter={() => setIsHoverPaused(true)}
      onMouseLeave={() => setIsHoverPaused(false)}
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className={`text-lg font-semibold ${t.title}`}>{title}</h3>
        <span className={`text-xs ${t.subtle}`}>{subtitle}</span>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
        {currentSlide ? (
          <section
            className={`bg-linear-to-r p-6 text-white ${currentSlide.accent ?? "from-cyan-500 to-sky-600"}`}
            aria-roledescription="slide"
            aria-label={`Slide ${safeActiveSlide + 1} of ${slides.length}`}
            aria-live="polite"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-white/80">
              Slide {safeActiveSlide + 1}
            </p>
            {currentSlide.badge ? (
              <p className="mt-2 inline-flex rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold tracking-wide text-white">
                {currentSlide.badge}
              </p>
            ) : null}
            <h4 className="mt-2 text-2xl font-semibold">{currentSlide.title}</h4>
            <p className="mt-2 max-w-2xl text-sm text-white/90">{currentSlide.description}</p>
            {currentSlide.href ? (
              <Link
                href={currentSlide.href}
                className="mt-4 inline-flex items-center rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-sky-800 transition hover:bg-sky-50"
              >
                {currentSlide.hrefLabel ?? "Open"}
              </Link>
            ) : null}
          </section>
        ) : (
          <div className="bg-linear-to-r from-slate-500 to-slate-600 p-6 text-white">
            <p className="text-sm text-white/90">No slides available.</p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goToSlide("prev")}
            className={`rounded-lg border px-3 py-2 text-sm font-medium ${t.buttonSecondary}`}
            aria-label="Go to previous slide"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => goToSlide("next")}
            className={`rounded-lg border px-3 py-2 text-sm font-medium ${t.buttonSecondary}`}
            aria-label="Go to next slide"
          >
            Next
          </button>
          <button
            type="button"
            onClick={() => setIsManuallyPaused((current) => !current)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium ${t.buttonSecondary}`}
            aria-pressed={isManuallyPaused}
          >
            {isManuallyPaused ? "Resume" : "Pause"}
          </button>
        </div>
        <div className="flex items-center gap-1" role="tablist" aria-label="Carousel slide selector">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveSlide(index)}
              className={`h-2.5 w-8 rounded-full ${
                index === safeActiveSlide ? t.dotActive : t.dotIdle
              }`}
              aria-label={`Go to slide ${index + 1}`}
              aria-selected={index === safeActiveSlide}
              role="tab"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
