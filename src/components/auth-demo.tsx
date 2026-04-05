"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type SessionResponse = {
  authenticated: boolean;
  user: { username: string } | null;
};

type SecretResponse = {
  message?: string;
  protectedData?: string[];
  error?: string;
};

type LoginFormState = {
  username: string;
  password: string;
};

export function AuthDemo() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect");
  const [session, setSession] = useState<SessionResponse>({
    authenticated: false,
    user: null,
  });
  const [form, setForm] = useState<LoginFormState>({
    username: "student",
    password: "password123",
  });
  const [status, setStatus] = useState("Checking session...");
  const [protectedData, setProtectedData] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function refreshSession() {
    // Client asks the server "who am I right now?" based on cookie state.
    const response = await fetch("/api/auth/session", { method: "GET" });

    if (!response.ok) {
      throw new Error(`Session check failed with ${response.status}`);
    }

    const data = (await response.json()) as SessionResponse;
    setSession(data);
    return data;
  }

  useEffect(() => {
    // First render step: check whether a session cookie already exists.
    async function bootstrap() {
      try {
        const nextSession = await refreshSession();
        if (nextSession.authenticated) {
          setStatus(`Signed in as ${nextSession.user?.username}.`);
        } else {
          setStatus("Not logged in.");
        }
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Unknown session error");
      }
    }

    void bootstrap();
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    // Login button flow:
    // 1) send credentials -> 2) server sets cookie -> 3) re-check session -> 4) optional redirect.
    event.preventDefault();
    setLoading(true);
    setProtectedData([]);
    setStatus("Posting credentials to /api/auth/login...");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await response.json()) as { message?: string; error?: string; hint?: string };
      if (!response.ok) {
        const parts = [data.error, data.hint].filter(Boolean);
        throw new Error(parts.join(" "));
      }

      const nextSession = await refreshSession();
      setStatus(data.message ?? `Logged in as ${nextSession.user?.username ?? "unknown user"}.`);

      if (redirectPath?.startsWith("/")) {
        setStatus(`Logged in. Redirecting to ${redirectPath}...`);
        router.push(redirectPath);
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unknown login error");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    // Logout button flow:
    // 1) ask server to clear cookie -> 2) refresh session state in UI.
    setLoading(true);
    setStatus("Clearing session via /api/auth/logout...");

    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error(`Logout failed with ${response.status}`);
      }

      await refreshSession();
      setProtectedData([]);
      setStatus("Logged out.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unknown logout error");
    } finally {
      setLoading(false);
    }
  }

  async function readProtectedData() {
    // This demonstrates authorization: the same endpoint returns 401 or data
    // depending on whether the cookie contains a valid signed session.
    setLoading(true);
    setStatus("Requesting protected data from /api/auth/secret...");

    try {
      const response = await fetch("/api/auth/secret", { method: "GET" });
      const data = (await response.json()) as SecretResponse;

      if (!response.ok) {
        throw new Error(data.message ?? data.error ?? `Request failed with ${response.status}`);
      }

      setProtectedData(data.protectedData ?? []);
      setStatus(data.message ?? "Protected data loaded.");
    } catch (error) {
      setProtectedData([]);
      setStatus(error instanceof Error ? error.message : "Unknown protected endpoint error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {redirectPath?.startsWith("/") ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          You were redirected here because <span className="font-semibold">{redirectPath}</span> requires authentication.
        </div>
      ) : null}

      <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-4">
        <p className="text-sm font-medium text-slate-800">Current session state</p>
        <p className="mt-1 text-sm text-slate-700">
          authenticated: <span className="font-semibold">{String(session.authenticated)}</span>
        </p>
        <p className="text-sm text-slate-700">
          user: <span className="font-semibold">{session.user?.username ?? "none"}</span>
        </p>
      </div>

      <form onSubmit={login} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <label className="grid gap-1 text-sm text-slate-700">
          Username
          <input
            value={form.username}
            onChange={(event) =>
              setForm((current) => ({ ...current, username: event.target.value }))
            }
            className="rounded-xl border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="grid gap-1 text-sm text-slate-700">
          Password
          <input
            type="password"
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({ ...current, password: event.target.value }))
            }
            className="rounded-xl border border-slate-300 px-3 py-2"
          />
        </label>

        <p className="text-xs text-slate-500">
          Demo credentials: student / password123
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => {
              void refreshSession().then((nextSession) => {
                setStatus(
                  nextSession.authenticated
                    ? `Still logged in as ${nextSession.user?.username}.`
                    : "No active session.",
                );
              }).catch((error: unknown) => {
                setStatus(error instanceof Error ? error.message : "Unknown session refresh error");
              });
            }}
            disabled={loading}
            className="rounded-xl bg-slate-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Check session
          </button>
          <button
            type="button"
            onClick={() => {
              void readProtectedData();
            }}
            disabled={loading}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Call protected endpoint
          </button>
          <button
            type="button"
            onClick={() => {
              void logout();
            }}
            disabled={loading}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Log out
          </button>
        </div>
      </form>

      <p className="text-sm text-slate-600">{status}</p>

      {protectedData.length > 0 ? (
        <ul className="list-disc space-y-1 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 pl-9 text-sm text-slate-700">
          {protectedData.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
