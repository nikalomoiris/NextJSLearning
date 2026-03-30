import "server-only";

import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

// server-only prevents this module from accidentally being imported into client code.
export type DatabaseNote = {
  id: number;
  title: string;
  detail: string;
  done: boolean;
  createdAt: string;
  latitude: number;
  longitude: number;
};

type DatabaseRow = {
  // This type matches the raw database row shape before we convert it for app use.
  id: number;
  title: string;
  detail: string;
  done: number;
  created_at: string;
  latitude: number;
  longitude: number;
};

const dataDirectory = join(process.cwd(), "data");
const databasePath = join(dataDirectory, "learning.sqlite");

mkdirSync(dataDirectory, { recursive: true });

// This opens a real SQLite file on disk, so data survives page refreshes and rebuilds.
const database = new Database(databasePath);

database.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    detail TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    latitude REAL NOT NULL DEFAULT 0,
    longitude REAL NOT NULL DEFAULT 0
  )
`);

function ensureColumnExists(columnName: string, definition: string) {
  const columns = database
    .prepare("PRAGMA table_info(notes)")
    .all() as Array<{ name: string }>;

  if (!columns.some((column) => column.name === columnName)) {
    database.exec(`ALTER TABLE notes ADD COLUMN ${columnName} ${definition}`);
  }
}

ensureColumnExists("latitude", "REAL NOT NULL DEFAULT 0");
ensureColumnExists("longitude", "REAL NOT NULL DEFAULT 0");

const countRow = database
  .prepare("SELECT COUNT(*) as count FROM notes")
  .get() as { count: number };

if (countRow.count === 0) {
  // Seed a couple of rows so the database lesson is useful on first run.
  const seed = database.prepare(
    "INSERT INTO notes (title, detail, done, latitude, longitude) VALUES (?, ?, ?, ?, ?)",
  );

  seed.run(
    "Inspect the database route",
    "Open src/app/database/page.tsx and see how the page reads data on the server.",
    0,
    37.7749,
    -122.4194,
  );
  seed.run(
    "Try the API route",
    "The client component uses fetch to create, toggle, and delete rows.",
    1,
    40.7128,
    -74.006,
  );
}

function mapRow(row: DatabaseRow): DatabaseNote {
  // SQLite stores booleans as 0/1, so we convert them into normal TypeScript booleans here.
  return {
    id: row.id,
    title: row.title,
    detail: row.detail,
    done: row.done === 1,
    createdAt: row.created_at,
    latitude: row.latitude,
    longitude: row.longitude,
  };
}

export function getAllNotes(): DatabaseNote[] {
  // Server Components and Route Handlers can call this directly without exposing SQL to the browser.
  const rows = database
    .prepare(
      "SELECT id, title, detail, done, created_at, latitude, longitude FROM notes ORDER BY id DESC",
    )
    .all() as DatabaseRow[];

  return rows.map(mapRow);
}

export function createNote(
  title: string,
  detail: string,
  latitude: number,
  longitude: number,
): DatabaseNote {
  // A simple insert followed by a read keeps the returned object in one consistent shape.
  const result = database
    .prepare(
      "INSERT INTO notes (title, detail, done, latitude, longitude) VALUES (?, ?, 0, ?, ?)",
    )
    .run(title, detail, latitude, longitude);

  const row = database
    .prepare(
      "SELECT id, title, detail, done, created_at, latitude, longitude FROM notes WHERE id = ?",
    )
    .get(result.lastInsertRowid) as DatabaseRow;

  return mapRow(row);
}

export function toggleNote(id: number): DatabaseNote | null {
  const current = database
    .prepare(
      "SELECT id, title, detail, done, created_at, latitude, longitude FROM notes WHERE id = ?",
    )
    .get(id) as DatabaseRow | undefined;

  if (!current) {
    return null;
  }

  database.prepare("UPDATE notes SET done = ? WHERE id = ?").run(current.done ? 0 : 1, id);

  const updated = database
    .prepare(
      "SELECT id, title, detail, done, created_at, latitude, longitude FROM notes WHERE id = ?",
    )
    .get(id) as DatabaseRow;

  return mapRow(updated);
}

export function deleteNote(id: number): boolean {
  const result = database.prepare("DELETE FROM notes WHERE id = ?").run(id);
  return result.changes > 0;
}
