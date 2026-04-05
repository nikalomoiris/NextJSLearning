"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FilterControls } from "./filter-controls";
import { TaskComposer } from "./task-composer";
import { TaskList } from "./task-list";

// This file is a Client Component, so it can use hooks, events, and browser APIs.
// These type aliases describe the shapes of values used by the component.
type Filter = "all" | "open" | "done";

type Task = {
  id: number;
  title: string;
  done: boolean;
};

type ApiState = {
  loading: boolean;
  error: string | null;
  payload: string;
};

type EffectDebugState = {
  loadEffectRuns: number;
  saveEffectRuns: number;
  lastSaveReason: string;
};

const initialTasks: Task[] = [
  { id: 1, title: "Read page.tsx", done: false },
  { id: 2, title: "Add one task", done: false },
  { id: 3, title: "Toggle a task", done: true },
];

const storageKey = "nextjs-learning.tasks";

function isStoredTask(value: unknown): value is Task {
  // `unknown` means "we have data, but we do not trust its shape yet".
  // `value is Task` is a type guard: if this function returns true, TypeScript
  // will treat the value as a Task afterward.
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Partial<Task>;

  return (
    typeof candidate.id === "number" &&
    typeof candidate.title === "string" &&
    typeof candidate.done === "boolean"
  );
}

export function LearningPlayground() {
  // The parent owns the main state and passes pieces of it down to child components.
  // `useState<Task[]>` tells TypeScript that tasks must always be an array of Task objects.
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [filter, setFilter] = useState<Filter>("all");
  const [storageStatus, setStorageStatus] = useState(
    "Starter tasks are shown first. Browser storage loads after hydration.",
  );
  const [hasHydrated, setHasHydrated] = useState(false);
  const [apiInput, setApiInput] = useState("Hello API route");
  const [apiState, setApiState] = useState<ApiState>({
    loading: false,
    error: null,
    payload: "No request made yet.",
  });
  const [effectDebug, setEffectDebug] = useState<EffectDebugState>({
    loadEffectRuns: 0,
    saveEffectRuns: 0,
    lastSaveReason: "No save effect execution yet.",
  });
  const previousHasHydratedRef = useRef(hasHydrated);
  const previousTasksSnapshotRef = useRef(JSON.stringify(initialTasks));

  const visibleTasks = useMemo(() => {
    // This is derived state: it is calculated from tasks + filter instead of stored separately.
    if (filter === "done") {
      return tasks.filter((task) => task.done);
    }
    if (filter === "open") {
      return tasks.filter((task) => !task.done);
    }
    return tasks;
  }, [tasks, filter]);

  useEffect(() => {
    setEffectDebug((current) => ({
      ...current,
      loadEffectRuns: current.loadEffectRuns + 1,
    }));

    // localStorage only exists in the browser, so this must run after hydration.
    try {
      const savedValue = window.localStorage.getItem(storageKey);

      if (!savedValue) {
        setStorageStatus("No saved browser data yet. Add a task and refresh.");
        setHasHydrated(true);
        return;
      }

      const parsed = JSON.parse(savedValue) as unknown;

      if (Array.isArray(parsed) && parsed.every(isStoredTask)) {
        setTasks(parsed);
        setStorageStatus("Loaded tasks from localStorage in your browser.");
      } else {
        setStorageStatus("Saved data had the wrong shape, so starter tasks were used.");
      }
    } catch {
      setStorageStatus("localStorage was unavailable, so tasks stay in memory only.");
    }

    setHasHydrated(true);
  }, []);

  useEffect(() => {
    const previousHasHydrated = previousHasHydratedRef.current;
    const previousTasksSnapshot = previousTasksSnapshotRef.current;
    const currentTasksSnapshot = JSON.stringify(tasks);

    const triggerReason =
      previousHasHydrated !== hasHydrated
        ? "hasHydrated changed"
        : previousTasksSnapshot !== currentTasksSnapshot
          ? "tasks changed"
          : "render check";

    setEffectDebug((current) => ({
      ...current,
      saveEffectRuns: current.saveEffectRuns + 1,
      lastSaveReason: !hasHydrated
        ? "blocked until hydration completes"
        : triggerReason,
    }));

    previousHasHydratedRef.current = hasHydrated;
    previousTasksSnapshotRef.current = currentTasksSnapshot;

    if (!hasHydrated) {
      return;
    }

    // After the first client render, keep browser storage in sync with React state.
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(tasks));
      setStorageStatus("Tasks are now saved in localStorage on this device.");
    } catch {
      setStorageStatus("Could not save to localStorage.");
    }
  }, [hasHydrated, tasks]);

  function addTask(title: string) {
    // `title: string` means this function only accepts text, not numbers or other values.
    // Child components call this function through props to update parent state.
    setTasks((current) => [
      { id: Date.now(), title, done: false },
      ...current,
    ]);
  }

  function toggleTask(id: number) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    );
  }

  async function callApi(method: "GET" | "POST") {
    // This parameter uses a union type, so only these two exact string values are allowed.
    // This is the browser talking to a Next.js Route Handler with fetch.
    setApiState((current) => ({ ...current, loading: true, error: null }));

    try {
      const response = await fetch("/api/learning", {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "POST" ? JSON.stringify({ message: apiInput }) : undefined,
      });

      if (!response.ok) {
        throw new Error(`Request failed with ${response.status}`);
      }

      const json = await response.json();

      setApiState({
        loading: false,
        error: null,
        payload: JSON.stringify(json, null, 2),
      });
    } catch (error) {
      setApiState({
        loading: false,
        error: error instanceof Error ? error.message : "Unknown error",
        payload: "Request failed.",
      });
    }
  }

  const completedCount = tasks.filter((task) => task.done).length;

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-(--ui-title)">
          State + component communication
        </h3>
        <p className="text-sm text-(--ui-muted)">
          The parent component owns the state and sends data/functions down to child
          components using props.
        </p>

        <p className="rounded-xl border border-(--ui-accent-border) bg-(--ui-accent-bg) px-3 py-2 text-sm text-(--ui-accent-text)">
          Browser-only persistence: {storageStatus}
        </p>

        <div className="rounded-xl border border-(--ui-accent-border) bg-(--ui-accent-bg)/60 p-3 text-xs text-(--ui-text)">
          <p className="font-semibold text-(--ui-title)">useEffect debug panel</p>
          <p>Load effect runs: {effectDebug.loadEffectRuns}</p>
          <p>Save effect runs: {effectDebug.saveEffectRuns}</p>
          <p>Last save effect reason: {effectDebug.lastSaveReason}</p>
          <p>Hydrated: {hasHydrated ? "yes" : "no"}</p>
        </div>

        {/* Parent -> child: pass a callback prop down so the child can report events up. */}
        <TaskComposer onCreate={addTask} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Multiple children can read and change the same parent-owned state. */}
          <FilterControls value={filter} onChange={setFilter} />
          <p className="text-sm text-(--ui-muted)">
            {completedCount} / {tasks.length} completed
          </p>
        </div>

        {/* The list only receives data + an action. It does not own the source of truth. */}
        <TaskList tasks={visibleTasks} onToggle={toggleTask} />

        <p className="text-sm text-(--ui-muted)">
          localStorage is a browser API, so Next.js code must wait until the client
          has hydrated before reading from it.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-(--ui-title)">
          App talks to the outside world
        </h3>
        <p className="text-sm text-(--ui-muted)">
          This client component calls an API route in Next.js. Try GET and POST to
          inspect real request/response data.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => callApi("GET")}
            disabled={apiState.loading}
            className="rounded-xl bg-(--ui-title) px-4 py-2 text-sm font-medium text-(--ui-surface) disabled:opacity-50"
          >
            GET /api/learning
          </button>

          <button
            type="button"
            onClick={() => callApi("POST")}
            disabled={apiState.loading}
            className="rounded-xl border border-(--ui-accent-border) bg-(--ui-accent-bg) px-4 py-2 text-sm font-medium text-(--ui-accent-text) disabled:opacity-50"
          >
            POST /api/learning
          </button>
        </div>

        <input
          value={apiInput}
          onChange={(event) => setApiInput(event.target.value)}
          className="w-full rounded-xl border border-(--ui-border) bg-(--ui-surface) px-3 py-2 text-sm text-(--ui-text)"
          placeholder="Message to send in POST request"
        />

        {apiState.error ? (
          <p className="rounded-xl border border-(--ui-danger-border) bg-(--ui-danger-bg) p-3 text-sm text-(--ui-danger-text)">
            {apiState.error}
          </p>
        ) : null}

        <pre className="max-h-72 overflow-auto rounded-xl border border-(--ui-border) bg-(--ui-code-bg) p-4 text-xs text-(--ui-code-text)">
          {apiState.payload}
        </pre>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-(--ui-title)">Next lessons</h3>
        <div className="flex flex-wrap gap-3 text-sm font-medium">
          <Link
            href="/lessons"
            className="rounded-xl border border-(--ui-border) bg-(--ui-surface) px-4 py-2 text-(--ui-text) hover:border-(--ui-accent-border) hover:text-(--ui-accent-text)"
          >
            Explore dynamic routes
          </Link>
          <Link
            href="/database"
            className="rounded-xl border border-(--ui-border) bg-(--ui-surface) px-4 py-2 text-(--ui-text) hover:border-(--ui-accent-border) hover:text-(--ui-accent-text)"
          >
            Explore SQLite CRUD
          </Link>
        </div>
      </section>
    </div>
  );
}
