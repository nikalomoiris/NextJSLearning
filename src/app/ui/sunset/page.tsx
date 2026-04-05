import Link from "next/link";
import { ConceptCard } from "@/components/concept-card";
import { UiShowcase } from "@/components/ui-showcase";

export default function SunsetUiPatternsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
        <Link href="/" className="text-sky-700 hover:text-sky-900">
          Back home
        </Link>
        <Link href="/ui" className="text-orange-700 hover:text-orange-900">
          Open sky theme
        </Link>
      </div>

      <header className="mt-4 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-100 p-6 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">
          UI Patterns Lab - Sunset Theme
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          Same interactions, different visual language
        </h1>
        <p className="mt-4 max-w-3xl text-base text-stone-700 sm:text-lg">
          This alternate theme proves the patterns are reusable and styleable without
          rewriting behavior.
        </p>
      </header>

      <div className="mt-8 grid gap-6">
        <ConceptCard
          title="Why keep a second theme"
          description="A second theme helps you separate behavior from styling and makes design experimentation safer."
        >
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
            <li>Interaction code stays unchanged.</li>
            <li>Design tokens swap visual tone only.</li>
            <li>You can validate readability and contrast quickly.</li>
          </ul>
        </ConceptCard>

        <ConceptCard
          title="Interactive showcase (sunset)"
          description="All patterns below are rendered from the same reusable components."
        >
          <UiShowcase theme="sunset" />
        </ConceptCard>
      </div>
    </main>
  );
}
