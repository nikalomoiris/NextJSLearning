import Link from "next/link";
import { AuthDemo } from "@/components/auth-demo";
import { ConceptCard } from "@/components/concept-card";

export default function AuthPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/" className="text-sm font-medium text-sky-700 hover:text-sky-900">
        Back home
      </Link>

      <header className="mt-4 rounded-3xl border border-(--hero-border) bg-linear-to-br from-(--hero-from) via-(--hero-via) to-(--hero-to) p-6 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-(--hero-label)">
          Authentication Lesson
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-(--ui-title) sm:text-5xl">
          Credentials + SSO, session cookies, and protected data
        </h1>
        <p className="mt-4 max-w-3xl text-base text-(--ui-text) sm:text-lg">
          This lesson demonstrates two auth entry points: local credentials and
          Google SSO. Both flows end in the same server-managed session cookie that
          is verified on each protected request.
        </p>
        <p className="mt-3 max-w-3xl text-sm text-(--ui-muted)">
          Server-side guards now protect <span className="font-semibold">/database</span> and{" "}
          <span className="font-semibold">/lessons/*</span>. If you visit those while logged
          out, the page redirects here first.
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <ConceptCard
          title="How this demo works"
          description="Read these files while testing the buttons in the card on the right."
        >
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li>POST /api/auth/login checks credentials from SQLite and sets an httpOnly cookie.</li>
            <li>GET /api/auth/sso/google/start redirects to Google with a CSRF state value.</li>
            <li>GET /api/auth/sso/google/callback exchanges OAuth code and creates local session.</li>
            <li>GET /api/auth/session reads the cookie and verifies the session in SQLite.</li>
            <li>GET /api/auth/secret returns data only when session validation passes.</li>
            <li>POST /api/auth/logout revokes the session record and clears the cookie.</li>
            <li>src/lib/auth.ts is reused by server pages and route handlers as one auth source of truth.</li>
          </ol>
          <p className="mt-3 text-xs text-amber-700">
            Demo warning: this now uses hashed passwords + DB sessions, but it is still a
            learning setup. Production apps should also add rate limiting, CSRF defenses,
            email verification, password reset flows, and optional MFA.
          </p>
        </ConceptCard>

        <ConceptCard
          title="Interactive auth playground"
          description="Run the full flow and inspect network requests in your browser dev tools."
        >
          <AuthDemo />
        </ConceptCard>
      </div>
    </main>
  );
}
