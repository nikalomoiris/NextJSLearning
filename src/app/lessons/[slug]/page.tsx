import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ConceptCard } from "@/components/concept-card";
import { getCurrentUserFromRequest } from "@/lib/auth-server";
import { getLessonBySlug, lessons } from "@/lib/lessons";

// Next.js can prerender known dynamic routes at build time with generateStaticParams.
export async function generateStaticParams() {
  return lessons.map((lesson) => ({ slug: lesson.slug }));
}

// PageProps<'/lessons/[slug]'> gives route-aware typing for the params shape.
export default async function LessonPage(props: PageProps<'/lessons/[slug]'>) {
  // That generic string is not just text for humans. Next.js uses it to infer the
  // params type for this exact route pattern.
  // In this Next.js version, params are a promise, so we await them.
  const { slug } = await props.params;
  // For this page we read params first so we can redirect back to the exact slug.
  const lessonPath = `/lessons/${slug}`;
  const user = await getCurrentUserFromRequest();
  if (!user) {
    redirect(`/auth?redirect=${encodeURIComponent(lessonPath)}`);
  }

  // Protected page logic continues only after auth passes.
  const lesson = getLessonBySlug(slug);

  if (!lesson) {
    // notFound() tells Next.js to render the built-in 404 page.
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/lessons" className="text-sm font-medium text-sky-700 hover:text-sky-900">
        Back to lessons
      </Link>

      <header className="mt-4 rounded-3xl border border-(--hero-border) bg-linear-to-br from-(--hero-from) via-(--hero-via) to-(--hero-to) p-6 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-(--hero-label)">
          Dynamic route example
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-(--ui-title) sm:text-5xl">
          {lesson.title}
        </h1>
        <p className="mt-4 text-base text-(--ui-text) sm:text-lg">{lesson.summary}</p>
        <p className="mt-4 rounded-xl border border-(--ui-border) bg-(--ui-code-bg) px-4 py-3 font-mono text-sm text-(--ui-code-text)">
          Current slug param: {slug}
        </p>
      </header>

      <div className="mt-8 grid gap-6">
        <ConceptCard
          title="What the URL is doing"
          description="The folder name [slug] tells Next.js to capture part of the URL and pass it into this page."
        >
          <p className="text-sm text-slate-700">
            When you visit /lessons/{slug}, the value {slug} becomes the slug route
            param. In App Router, page params are promises, so this page awaits them.
          </p>
        </ConceptCard>

        <ConceptCard title="Core ideas" description={lesson.whyItMatters}>
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
            {lesson.concepts.map((concept) => (
              <li key={concept}>{concept}</li>
            ))}
          </ul>
        </ConceptCard>

        <ConceptCard
          title="Practice experiments"
          description="Make one change at a time and refresh to connect the code with the page output."
        >
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
            {lesson.experiments.map((experiment) => (
              <li key={experiment}>{experiment}</li>
            ))}
          </ol>
        </ConceptCard>
      </div>
    </main>
  );
}
