"use client";

import { FormEvent, useState } from "react";

// Props types describe what a parent component must pass into this component.
type TaskComposerProps = {
  onCreate: (title: string) => void;
};

export function TaskComposer({ onCreate }: TaskComposerProps) {
  // `FormEvent<HTMLFormElement>` gives the submit handler the correct event type.
  const [draft, setDraft] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = draft.trim();
    if (!title) {
      return;
    }

    onCreate(title);
    setDraft("");
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap gap-2">
      <input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="min-w-64 flex-1 rounded-xl border border-(--ui-border) bg-(--ui-surface) px-3 py-2 text-sm text-(--ui-text)"
        placeholder="Add a task..."
      />
      <button
        type="submit"
        className="rounded-xl bg-(--ui-title) px-4 py-2 text-sm font-medium text-(--ui-surface) hover:opacity-90"
      >
        Add task
      </button>
    </form>
  );
}
