import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserFromRequest } from "@/lib/auth-server";
import {
  AccordionDemo,
  CarouselDemo,
  type AccordionItem,
  type CarouselSlide,
} from "@/components/ui-patterns";
import { lessons } from "@/lib/lessons";

export default async function LessonsPage() {
  // Same pattern as /database: authenticate first, render content second.
  const user = await getCurrentUserFromRequest();
  if (!user) {
    redirect("/auth?redirect=/lessons");
  }

  const lessonAccordionItems: AccordionItem[] = [
    {
      id: "typescript",
      title: "TypeScript fundamentals",
      content:
        "A dedicated page explaining the TypeScript syntax already used across this app.",
      badge: "/typescript",
      href: "/typescript",
      hrefLabel: "Start lesson",
    },
    ...lessons.map((lesson) => ({
      id: lesson.slug,
      title: lesson.title,
      content: lesson.summary,
      badge: `/lessons/${lesson.slug}`,
      href: `/lessons/${lesson.slug}`,
      hrefLabel: "Start lesson",
    }))
];

  const slideAccents = [
    "from-cyan-500 to-sky-600",
    "from-emerald-500 to-teal-600",
    "from-amber-500 to-orange-600",
    "from-fuchsia-500 to-pink-600",
  ];

  const lessonCarouselSlides: CarouselSlide[] = [
    {
      id: "typescript",
      title: "TypeScript fundamentals",
      description:
        "A dedicated page explaining the TypeScript syntax already used across this app.",
      badge: "/typescript",
      href: "/typescript",
      hrefLabel: "Start lesson",
      accent: slideAccents[0],
    },
    ...lessons.map((lesson, index) => ({
      id: lesson.slug,
      title: lesson.title,
      description: lesson.summary,
      badge: `/lessons/${lesson.slug}`,
      href: `/lessons/${lesson.slug}`,
      hrefLabel: "Start lesson",
      accent: slideAccents[index % slideAccents.length],
    }))
  ];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/" className="text-sm font-medium text-sky-700 hover:text-sky-900">
        Back home
      </Link>
      
      <header className="mt-4 rounded-3xl border border-sky-100 bg-linear-to-br from-white via-sky-50 to-cyan-100 p-6 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
          Dynamic Routing Lesson Hub
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Each lesson card links to a dynamic route
        </h1>
        <p className="mt-4 max-w-3xl text-base text-slate-700 sm:text-lg">
          These pages are generated from data. The URL segment after /lessons/
          becomes the slug param read by the page code.
        </p>
      </header>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <AccordionDemo
            theme="sky"
            title="Lessons"
            subtitle="Click a lesson to reveal summary and route"
            items={lessonAccordionItems}
          />
        </div>

        <div className="md:col-span-2">
          <CarouselDemo
            theme="sky"
            title="Lessons Carousel"
            subtitle="Same lessons, now as rotating slides"
            ariaLabel="Lessons carousel"
            slides={lessonCarouselSlides}
          />
        </div>
      </div>
    </main>
  );
}
