import "server-only";

import Database from "better-sqlite3";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { SESSION_MAX_AGE_SECONDS } from "@/lib/auth-shared";

export { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS } from "@/lib/auth-shared";

type UserRow = {
  id: number;
  username: string;
  password_hash: string;
  password_salt: string;
};

type SessionRow = {
  username: string;
  expires_at: number;
};

export type AuthUser = {
  username: string;
};

const dataDirectory = join(process.cwd(), "data");
const databasePath = join(dataDirectory, "learning.sqlite");

mkdirSync(dataDirectory, { recursive: true });

const database = new Database(databasePath);

database.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
  CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
`);

const defaultDemoUsername = "student";
const defaultDemoPassword = process.env.AUTH_DEMO_PASSWORD ?? `${defaultDemoUsername}-demo`;

function hashPassword(password: string, salt: Buffer) {
  const hash = scryptSync(password, salt, 64);
  return hash.toString("hex");
}

function createPasswordRecord(password: string) {
  const salt = randomBytes(16);
  return {
    hash: hashPassword(password, salt),
    salt: salt.toString("hex"),
  };
}

function ensureSeedUser() {
  const existingUser = database
    .prepare("SELECT id FROM users WHERE username = ?")
    .get(defaultDemoUsername) as { id: number } | undefined;

  if (existingUser) {
    return;
  }

  const passwordRecord = createPasswordRecord(defaultDemoPassword);
  database
    .prepare("INSERT INTO users (username, password_hash, password_salt) VALUES (?, ?, ?)")
    .run(defaultDemoUsername, passwordRecord.hash, passwordRecord.salt);
}

ensureSeedUser();

function cleanupExpiredSessions() {
  const now = Math.floor(Date.now() / 1000);
  database.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now);
}

export async function authenticateCredentials(username: string, password: string) {
  const normalizedUsername = username.trim();
  if (!normalizedUsername || !password) {
    return null;
  }

  const row = database
    .prepare("SELECT id, username, password_hash, password_salt FROM users WHERE username = ?")
    .get(normalizedUsername) as UserRow | undefined;

  if (!row) {
    return null;
  }

  const expectedHash = Buffer.from(row.password_hash, "hex");
  const actualHash = Buffer.from(hashPassword(password, Buffer.from(row.password_salt, "hex")), "hex");

  if (!timingSafeEqual(expectedHash, actualHash)) {
    return null;
  }

  return { id: row.id, username: row.username };
}

export async function findOrCreateSsoUser(preferredUsername: string) {
  const normalizedUsername = preferredUsername.trim().toLowerCase();
  if (!normalizedUsername) {
    throw new Error("SSO user is missing a valid username.");
  }

  const existingUser = database
    .prepare("SELECT id, username FROM users WHERE username = ?")
    .get(normalizedUsername) as { id: number; username: string } | undefined;

  if (existingUser) {
    return existingUser;
  }

  const passwordRecord = createPasswordRecord(randomBytes(24).toString("hex"));
  database
    .prepare("INSERT OR IGNORE INTO users (username, password_hash, password_salt) VALUES (?, ?, ?)")
    .run(normalizedUsername, passwordRecord.hash, passwordRecord.salt);

  const createdOrExistingUser = database
    .prepare("SELECT id, username FROM users WHERE username = ?")
    .get(normalizedUsername) as { id: number; username: string } | undefined;

  if (!createdOrExistingUser) {
    throw new Error("Unable to create SSO user account.");
  }

  return createdOrExistingUser;
}

export async function createSessionToken(userId: number) {
  cleanupExpiredSessions();

  const sessionId = randomBytes(32).toString("hex");
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;

  database
    .prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)")
    .run(sessionId, userId, expiresAt);

  return sessionId;
}

export async function verifySessionToken(token: string | undefined): Promise<AuthUser | null> {
  if (!token) {
    return null;
  }

  cleanupExpiredSessions();

  const row = database
    .prepare(
      `
      SELECT users.username, sessions.expires_at
      FROM sessions
      INNER JOIN users ON users.id = sessions.user_id
      WHERE sessions.id = ?
    `,
    )
    .get(token) as SessionRow | undefined;

  if (!row) {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  if (row.expires_at <= now) {
    database.prepare("DELETE FROM sessions WHERE id = ?").run(token);
    return null;
  }

  return { username: row.username };
}

export async function revokeSessionToken(token: string | undefined) {
  if (!token) {
    return;
  }

  database.prepare("DELETE FROM sessions WHERE id = ?").run(token);
}
