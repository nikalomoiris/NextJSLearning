"use client";

import { FormEvent, useState } from "react";
import type { DatabaseNote } from "@/lib/database";

type DatabaseNotesDemoProps = {
  initialNotes: DatabaseNote[];
};

type FormState = {
  title: string;
  detail: string;
};

type Coordinates = {
  latitude: number;
  longitude: number;
};

function buildMapEmbedUrl(latitude: number, longitude: number) {
  const delta = 0.01;
  const left = longitude - delta;
  const right = longitude + delta;
  const top = latitude + delta;
  const bottom = latitude - delta;

  return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${latitude}%2C${longitude}`;
}

export function DatabaseNotesDemo({ initialNotes }: DatabaseNotesDemoProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [form, setForm] = useState<FormState>({ title: "", detail: "" });
  const [status, setStatus] = useState("Ready");
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [locationStatus, setLocationStatus] = useState(
    "Location is required. Click 'Use my location' before creating a note.",
  );

  function readCurrentLocation(): Promise<Coordinates> {
    return new Promise((resolve, reject) => {
      if (!("geolocation" in navigator)) {
        reject(new Error("Geolocation is not supported by this browser."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        () => {
          reject(new Error("Could not read your location. Please allow permission."));
        },
        { enableHighAccuracy: true, timeout: 10000 },
      );
    });
  }

  async function captureLocation() {
    setLocating(true);
    setLocationStatus("Reading geolocation from your browser...");

    try {
      const nextCoordinates = await readCurrentLocation();
      setCoordinates(nextCoordinates);
      setLocationStatus(
        `Location ready: ${nextCoordinates.latitude.toFixed(5)}, ${nextCoordinates.longitude.toFixed(5)}`,
      );
      return nextCoordinates;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown location error";
      setLocationStatus(message);
      return null;
    } finally {
      setLocating(false);
    }
  }

  async function createNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = form.title.trim();
    const detail = form.detail.trim();

    if (!title || !detail) {
      setStatus("Title and detail are both required.");
      return;
    }

    let currentCoordinates = coordinates;
    if (!currentCoordinates) {
      currentCoordinates = await captureLocation();
    }

    if (!currentCoordinates) {
      setStatus("Location is required to create a note.");
      return;
    }

    setLoading(true);
    setStatus("Saving note and geolocation to SQLite through /api/notes...");

    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          detail,
          latitude: currentCoordinates.latitude,
          longitude: currentCoordinates.longitude,
        }),
      });

      if (!response.ok) {
        throw new Error(`POST failed with ${response.status}`);
      }

      const created = (await response.json()) as DatabaseNote;
      setNotes((current) => [created, ...current]);
      setForm({ title: "", detail: "" });
      setStatus("Saved in the database.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  async function toggleNote(id: number) {
    setLoading(true);
    setStatus(`Toggling note ${id} in SQLite...`);

    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "PATCH",
      });

      if (!response.ok) {
        throw new Error(`PATCH failed with ${response.status}`);
      }

      const updated = (await response.json()) as DatabaseNote;
      setNotes((current) =>
        current.map((note) => (note.id === updated.id ? updated : note)),
      );
      setStatus(`Updated note ${id}.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  async function removeNote(id: number) {
    setLoading(true);
    setStatus(`Deleting note ${id} from SQLite...`);

    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`DELETE failed with ${response.status}`);
      }

      setNotes((current) => current.filter((note) => note.id !== id));
      setStatus(`Deleted note ${id}.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={createNote} className="grid gap-3 rounded-2xl border border-(--ui-border) bg-(--ui-surface) p-4">
        <input
          value={form.title}
          onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          className="rounded-xl border border-(--ui-border) bg-(--ui-surface) px-3 py-2 text-sm text-(--ui-text)"
          placeholder="Database note title"
        />
        <textarea
          value={form.detail}
          onChange={(event) => setForm((current) => ({ ...current, detail: event.target.value }))}
          className="min-h-24 rounded-xl border border-(--ui-border) bg-(--ui-surface) px-3 py-2 text-sm text-(--ui-text)"
          placeholder="Why is this concept useful?"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void captureLocation();
            }}
            disabled={loading || locating}
            className="rounded-xl border border-(--ui-border) bg-(--ui-surface-soft) px-4 py-2 text-sm font-medium text-(--ui-text) disabled:opacity-50"
          >
            {locating ? "Reading location..." : "Use my location"}
          </button>
          <p className="text-xs text-(--ui-muted)">{locationStatus}</p>
        </div>
        <button
          type="submit"
          disabled={loading || locating}
          className="w-fit rounded-xl bg-(--ui-title) px-4 py-2 text-sm font-medium text-(--ui-surface) disabled:opacity-50"
        >
          Create database note
        </button>
      </form>

      <p className="text-sm text-(--ui-muted)">{status}</p>

      <ul className="space-y-3">
        {notes.map((note) => (
          <li key={note.id} className="rounded-2xl border border-(--ui-border) bg-(--ui-surface) p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p
                  className={`text-base font-semibold ${
                    note.done ? "text-(--ui-muted) line-through" : "text-(--ui-title)"
                  }`}
                >
                  {note.title}
                </p>
                <p className="mt-1 text-sm text-(--ui-text)">{note.detail}</p>
                <p className="mt-2 text-xs text-(--ui-muted)">Created at {note.createdAt}</p>
                <p className="mt-1 text-xs text-(--ui-muted)">
                  Location: {note.latitude.toFixed(5)}, {note.longitude.toFixed(5)}
                </p>
                <div className="mt-2 overflow-hidden rounded-xl border border-(--ui-border)">
                  <iframe
                    title={`map-note-${note.id}`}
                    src={buildMapEmbedUrl(note.latitude, note.longitude)}
                    className="h-32 w-full"
                    loading="lazy"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleNote(note.id)}
                  disabled={loading}
                  className="rounded-xl bg-(--ui-title) px-3 py-2 text-xs font-medium text-(--ui-surface) disabled:opacity-50"
                >
                  {note.done ? "Mark open" : "Mark done"}
                </button>
                <button
                  type="button"
                  onClick={() => removeNote(note.id)}
                  disabled={loading}
                  className="rounded-xl border border-(--ui-danger-border) bg-(--ui-danger-bg) px-3 py-2 text-xs font-medium text-(--ui-danger-text) disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
