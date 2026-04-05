import Link from "next/link";
import { redirect } from "next/navigation";
import { ConceptCard } from "@/components/concept-card";
import { DatabaseNotesDemo } from "@/components/database-notes-demo";
import { getCurrentUserFromRequest } from "@/lib/auth-server";
import { getAllNotes } from "@/lib/database";

export default async function DatabasePage() {
  // Page guard runs before any protected data is read.
  // If no user session, redirect to login and stop rendering this page.
  const user = await getCurrentUserFromRequest();
  if (!user) {
    redirect("/auth?redirect=/database");
  }

  // This line only runs for authenticated requests.
  const notes = getAllNotes();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/" className="text-sm font-medium text-sky-700 hover:text-sky-900">
        Back home
      </Link>

      <header className="mt-4 rounded-3xl border border-(--hero-border) bg-linear-to-br from-(--hero-from) via-(--hero-via) to-(--hero-to) p-6 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-(--hero-label)">
          SQLite CRUD Lesson
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-(--ui-title) sm:text-5xl">
          Durable server-side data with a tiny database
        </h1>
        <p className="mt-4 max-w-3xl text-base text-(--ui-text) sm:text-lg">
          This page reads notes directly from SQLite on the server, then a client
          component updates them through Route Handlers.
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <ConceptCard
          title="How the data flows"
          description="This is the full-stack version of the earlier in-memory and localStorage examples."
        >
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li>The server page calls getAllNotes() from src/lib/database.ts.</li>
            <li>The browser form sends POST, PATCH, and DELETE requests.</li>
            <li>Route Handlers change SQLite rows and return JSON.</li>
            <li>The client updates the UI from the returned data.</li>
          </ol>
        </ConceptCard>

        <ConceptCard
          title="Interactive CRUD demo"
          description="Create, update, and delete rows that persist outside the browser."
        >
          <DatabaseNotesDemo initialNotes={notes} />
        </ConceptCard>
      </div>
    </main>
  );
}
