import Link from "next/link";
import { ConceptCard } from "@/components/concept-card";
import { UiShowcase } from "@/components/ui-showcase";

export default function UiPatternsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
        <Link href="/" className="text-sky-700 hover:text-sky-900">
          Back home
        </Link>
        <p className="text-(--ui-muted)">Use the top-right theme toggle to switch styles globally.</p>
      </div>

      <header className="mt-4 rounded-3xl border border-(--hero-border) bg-linear-to-br from-(--hero-from) via-(--hero-via) to-(--hero-to) p-6 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-(--hero-label)">
          UI Patterns Lab
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-(--ui-title) sm:text-5xl">
          Modern UI elements you can reuse immediately
        </h1>
        <p className="mt-4 max-w-3xl text-base text-(--ui-text) sm:text-lg">
          This page demonstrates practical interactive UI patterns: tabs, carousel,
          accordion, modal, toast, and a keyboard-friendly command palette.
        </p>
      </header>

      <div className="mt-8 grid gap-6">
        <ConceptCard
          title="When these patterns are useful"
          description="Use these as building blocks for dashboards, internal tools, and product interfaces."
        >
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
            <li>Tabs keep dense content organized without extra routes.</li>
            <li>Carousels rotate key highlights in compact spaces.</li>
            <li>Accordions reveal details only when needed.</li>
            <li>Modals focus users on one decision at a time.</li>
            <li>Toasts confirm quick actions without interrupting flow.</li>
            <li>Command palettes speed up navigation for power users.</li>
          </ul>
          <p className="mt-3 text-sm text-slate-700">
            Reusable pattern components are stored in src/components/ui-patterns so
            you can import them one-by-one in any page.
          </p>
        </ConceptCard>

        <ConceptCard
          title="Interactive showcase"
          description="Try each section directly. Interactions are implemented in a Client Component."
        >
          <UiShowcase />
        </ConceptCard>
      </div>
    </main>
  );
}
