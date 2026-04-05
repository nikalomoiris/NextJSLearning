import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserFromRequest } from "@/lib/auth-server";
import { lessons } from "@/lib/lessons";

export default async function LessonsPage() {
  // Same pattern as /database: authenticate first, render content second.
  const user = await getCurrentUserFromRequest();
  if (!user) {
    redirect("/auth?redirect=/lessons");
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-3xl border border-sky-100 bg-gradient-to-br from-white via-sky-50 to-cyan-100 p-6 shadow-sm sm:p-10">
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
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Link
          href="/typescript"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
            /typescript
          </p>
          <h2 className="mt-2 text-xl font-semibold text-slate-900">TypeScript fundamentals</h2>
          <p className="mt-2 text-sm text-slate-600">
            A dedicated page explaining the TypeScript syntax already used across this app.
          </p>
        </Link>

        {lessons.map((lesson) => (
          <Link
            key={lesson.slug}
            href={`/lessons/${lesson.slug}`}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
              /lessons/{lesson.slug}
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">{lesson.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{lesson.summary}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
