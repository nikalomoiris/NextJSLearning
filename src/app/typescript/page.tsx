import Link from "next/link";
import { ConceptCard } from "@/components/concept-card";

const taskTypeExample = `type Task = {
  id: number;
  title: string;
  done: boolean;
};`;

const propsExample = `type TaskListProps = {
  tasks: Task[];
  onToggle: (id: number) => void;
};`;

const unionExample = `type Filter = "all" | "open" | "done";`;

const routeTypeExample = `export default async function LessonPage(
  props: PageProps<'/lessons/[slug]'>,
) {
  const { slug } = await props.params;
}`;

const guardExample = `function isStoredTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Partial<Task>;

  return (
    typeof candidate.id === "number" &&
    typeof candidate.title === "string" &&
    typeof candidate.done === "boolean"
  );
}`;

export default function TypeScriptPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/" className="text-sm font-medium text-sky-700 hover:text-sky-900">
        Back home
      </Link>

      <header className="mt-4 rounded-3xl border border-(--hero-border) bg-linear-to-br from-(--hero-from) via-(--hero-via) to-(--hero-to) p-6 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-(--hero-label)">
          TypeScript Lesson
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-(--ui-title) sm:text-5xl">
          Learn the TypeScript you are already using in this app
        </h1>
        <p className="mt-4 max-w-3xl text-base text-(--ui-text) sm:text-lg">
          This page explains the most important TypeScript concepts used in the codebase:
          object types, props typing, union types, function signatures, route-aware
          Next.js types, and type guards.
        </p>
      </header>

      <div className="mt-8 grid gap-6">
        <ConceptCard
          title="1. Object types"
          description="A type alias gives a name to the shape of an object so the same shape can be reused in many places."
        >
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-sky-100">
            <code>{taskTypeExample}</code>
          </pre>
          <p className="mt-3 text-sm text-slate-700">
            Here, a Task must always have an id, title, and done value with the exact
            types shown. If you forget one field or use the wrong type, TypeScript warns
            you before the app runs.
          </p>
        </ConceptCard>

        <ConceptCard
          title="2. Typed props"
          description="Props are just function inputs for React components, and TypeScript can describe exactly what a component expects."
        >
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-sky-100">
            <code>{propsExample}</code>
          </pre>
          <p className="mt-3 text-sm text-slate-700">
            This says the component needs a tasks array and an onToggle function.
            Because the function is typed as (id: number) =&gt; void, callers must pass a
            function that accepts a number.
          </p>
        </ConceptCard>

        <ConceptCard
          title="3. Union types"
          description="A union lets a value be one of a small set of allowed choices."
        >
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-sky-100">
            <code>{unionExample}</code>
          </pre>
          <p className="mt-3 text-sm text-slate-700">
            This is stronger than plain string because random values like &quot;finished&quot; are
            rejected. The filter state can only be one of the three valid options.
          </p>
        </ConceptCard>

        <ConceptCard
          title="4. Route-aware Next.js types"
          description="Next.js can type route params from the route pattern itself."
        >
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-sky-100">
            <code>{routeTypeExample}</code>
          </pre>
          <p className="mt-3 text-sm text-slate-700">
            The generic PageProps&lt;&apos;/lessons/[slug]&apos;&gt; tells Next.js and TypeScript that
            this page belongs to a route with a slug param. In this Next.js version,
            params are awaited because they are passed as a promise.
          </p>
        </ConceptCard>

        <ConceptCard
          title="5. unknown and type guards"
          description="Data from localStorage, fetch, and other outside sources should be treated as untrusted until checked."
        >
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-sky-100">
            <code>{guardExample}</code>
          </pre>
          <p className="mt-3 text-sm text-slate-700">
            unknown means “we have a value, but we do not trust its shape yet.” A type
            guard checks that shape at runtime and then helps TypeScript narrow the type.
          </p>
        </ConceptCard>

        <ConceptCard
          title="Where to see each concept in this app"
          description="These files contain the real examples used by the lesson above."
        >
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li>src/components/learning-playground.tsx for union types, useState generics, unknown, and type guards</li>
            <li>src/components/task-composer.tsx and src/components/task-list.tsx for typed props and function signatures</li>
            <li>src/app/lessons/[slug]/page.tsx for PageProps and typed route params</li>
            <li>src/lib/database.ts for object types that model app data and raw database rows</li>
          </ol>
        </ConceptCard>
      </div>
    </main>
  );
}
