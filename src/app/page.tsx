import Link from "next/link";
import { ConceptCard } from "@/components/concept-card";
import { LearningPlayground } from "@/components/learning-playground";
import { getAdviceFromInternet } from "@/lib/advice";

// This page is a Server Component by default because it does not use "use client".
// That means it can fetch data on the server before sending HTML to the browser.
export default async function Home() {
  // TypeScript knows advice matches the return type of getAdviceFromInternet().
  const advice = await getAdviceFromInternet();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="rounded-3xl border border-(--hero-border) bg-linear-to-br from-(--hero-from) via-(--hero-via) to-(--hero-to) p-6 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-(--hero-label)">
          Next.js Learning Lab
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-(--ui-title) sm:text-5xl">
          Build and learn by touching real features
        </h1>
        <p className="mt-4 max-w-3xl text-base text-(--ui-text) sm:text-lg">
          This page demonstrates important Next.js concepts in one place: component
          composition, client-side state, parent/child communication, server
          rendering, API routes, browser persistence, dynamic routing, and
          database-backed CRUD.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm font-medium">
          <Link
            href="/ui"
            className="rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-2 text-indigo-900 hover:border-indigo-500"
          >
            UI patterns lab
          </Link>
          <Link
            href="/auth"
            className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-emerald-900 hover:border-emerald-500"
          >
            Auth lesson
          </Link>
          <Link
            href="/typescript"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-900 hover:border-sky-400 hover:text-sky-700"
          >
            TypeScript lesson
          </Link>
          <Link
            href="/lessons"
            className="rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800"
          >
            Dynamic route lesson
          </Link>
          <Link
            href="/database"
            className="rounded-xl bg-sky-600 px-4 py-2 text-white hover:bg-sky-700"
          >
            SQLite CRUD lesson
          </Link>
        </div>
      </header>

      <div className="mt-8 grid gap-6">
        <ConceptCard
          title="Server Component + external data"
          description="This page is rendered on the server by default. The advice below is fetched on the server before HTML is sent to your browser."
        >
          {/* This data was fetched on the server inside the page function above. */}
          <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-4">
            <p className="text-sm font-medium text-slate-700">Advice of the moment:</p>
            <p className="mt-1 text-lg text-slate-900">“{advice.advice}”</p>
            <p className="mt-2 text-xs text-slate-500">
              source: {advice.source} | fetched at: {advice.fetchedAt}
            </p>
            {advice.error ? (
              <p className="mt-2 text-xs text-amber-700">
                API fallback used: {advice.error}
              </p>
            ) : null}
          </div>
        </ConceptCard>

        <ConceptCard
          title="Client Component + state + communication"
          description="The interactive section below uses useState and props callbacks. Child components trigger updates in the parent component."
        >
          {/* This child is interactive because the component file declares "use client". */}
          <LearningPlayground />
        </ConceptCard>

        <ConceptCard
          title="What to inspect in code"
          description="Reading these files in order helps connect each concept to real code."
        >
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li>src/app/page.tsx (Server Component by default)</li>
            <li>src/components/learning-playground.tsx (Client Component with useState)</li>
            <li>src/components/task-composer.tsx (child to parent callback)</li>
            <li>src/components/filter-controls.tsx + src/components/task-list.tsx (sibling communication via parent state)</li>
            <li>src/app/api/learning/route.ts (Route Handler for GET/POST)</li>
            <li>src/app/typescript/page.tsx (TypeScript syntax and patterns used here)</li>
            <li>src/app/auth/page.tsx + src/lib/auth.ts (cookie-based auth demo)</li>
            <li>src/app/lessons/[slug]/page.tsx (dynamic route params)</li>
            <li>src/app/database/page.tsx + src/lib/database.ts (server-side SQLite)</li>
          </ol>
        </ConceptCard>
      </div>
    </main>
  );
}
