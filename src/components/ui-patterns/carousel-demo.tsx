"use client";

import { useEffect, useState } from "react";
import { getThemeTokens, type UiTheme } from "./theme";

type CarouselDemoProps = {
  theme: UiTheme;
};

const carouselSlides = [
  {
    title: "Usage Analytics",
    description:
      "A compact card-style slide that works well in dashboards with limited space.",
    accent: "from-cyan-500 to-sky-600",
  },
  {
    title: "Team Activity",
    description:
      "Great for sequencing related highlights without forcing users to open new pages.",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    title: "Upcoming Work",
    description:
      "Combines progress cues and actions to keep users moving through tasks.",
    accent: "from-amber-500 to-orange-600",
  },
];

export function CarouselDemo({ theme }: CarouselDemoProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const t = getThemeTokens(theme);

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % carouselSlides.length);
    }, 4000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  function goToSlide(direction: "prev" | "next") {
    setActiveSlide((current) => {
      if (direction === "prev") {
        return (current - 1 + carouselSlides.length) % carouselSlides.length;
      }

      return (current + 1) % carouselSlides.length;
    });
  }

  return (
    <section
      className={`rounded-2xl border p-5 shadow-sm ${t.sectionBorder} ${t.sectionBg}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Feature highlight carousel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className={`text-lg font-semibold ${t.title}`}>Carousel</h3>
        <span className={`text-xs ${t.subtle}`}>
          Pattern: rotating highlights (auto + manual controls)
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
        <div
          className={`bg-gradient-to-r p-6 text-white ${carouselSlides[activeSlide].accent}`}
          role="group"
          aria-roledescription="slide"
          aria-label={`Slide ${activeSlide + 1} of ${carouselSlides.length}`}
          aria-live="polite"
        >
          <p className="text-xs uppercase tracking-[0.18em] text-white/80">Slide {activeSlide + 1}</p>
          <h4 className="mt-2 text-2xl font-semibold">{carouselSlides[activeSlide].title}</h4>
          <p className="mt-2 max-w-2xl text-sm text-white/90">
            {carouselSlides[activeSlide].description}
          </p>
        </div>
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
            onClick={() => setIsPaused((current) => !current)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium ${t.buttonSecondary}`}
            aria-pressed={isPaused}
          >
            {isPaused ? "Resume" : "Pause"}
          </button>
        </div>
        <div className="flex items-center gap-1" role="tablist" aria-label="Carousel slide selector">
          {carouselSlides.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => setActiveSlide(index)}
              className={`h-2.5 w-8 rounded-full ${
                index === activeSlide ? t.dotActive : t.dotIdle
              }`}
              aria-label={`Go to slide ${index + 1}`}
              aria-selected={index === activeSlide}
              role="tab"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
