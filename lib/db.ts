import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

type DB = Database.Database;

let cached: DB | null = null;
let failed = false;

function resolvePath(): string {
  if (process.env.DATABASE_PATH) return process.env.DATABASE_PATH;
  // Vercel serverless: project dir is read-only, /tmp is writable (per instance)
  const base = process.env.VERCEL ? "/tmp" : path.join(process.cwd(), ".data");
  return path.join(base, "cloudforge.db");
}

function open(): DB {
  const file = resolvePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  return db;
}

/** Never throws — returns null if the DB is unavailable so pages/API never crash. */
export function getDb(): DB | null {
  if (failed) return null;
  if (cached) return cached;
  try {
    cached = open();
    return cached;
  } catch (err) {
    console.error("[db] open failed:", err);
    failed = true;
    return null;
  }
}

/* ── settings ─────────────────────────────────────────── */

export function getSetting(key: string): string | null {
  try {
    const db = getDb();
    if (!db) return null;
    const row = db
      .prepare("SELECT value FROM settings WHERE key = ?")
      .get(key) as { value: string } | undefined;
    return row?.value ?? null;
  } catch (err) {
    console.error("[db] getSetting failed:", err);
    return null;
  }
}

export function setSetting(key: string, value: string): boolean {
  try {
    const db = getDb();
    if (!db) return false;
    db.prepare(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
    ).run(key, value);
    return true;
  } catch (err) {
    console.error("[db] setSetting failed:", err);
    return false;
  }
}

export type SubmissionLink = { url: string; label: string };

/** Returns the submission link only when its status is "on". */
export function getActiveSubmissionLink(): SubmissionLink | null {
  try {
    const status = getSetting("submission_status");
    if (status !== "on") return null;
    const url = getSetting("submission_url");
    if (!url) return null;
    const label = getSetting("submission_label") || "Submissions";
    return { url, label };
  } catch (err) {
    console.error("[db] getActiveSubmissionLink failed:", err);
    return null;
  }
}

export function getSubmissionConfig(): {
  url: string;
  label: string;
  status: "on" | "off";
  savedBy: string | null;
} {
  return {
    url: getSetting("submission_url") || "",
    label: getSetting("submission_label") || "Submissions",
    status: getSetting("submission_status") === "on" ? "on" : "off",
    savedBy: getSetting("submission_saved_by"),
  };
}

/* ── admins ───────────────────────────────────────────── */

export function findAdmin(username: string): { password_hash: string } | null {
  try {
    const db = getDb();
    if (!db) return null;
    const row = db
      .prepare("SELECT password_hash FROM admins WHERE username = ?")
      .get(username) as { password_hash: string } | undefined;
    return row ?? null;
  } catch (err) {
    console.error("[db] findAdmin failed:", err);
    return null;
  }
}

export function createAdmin(username: string, passwordHash: string): boolean {
  try {
    const db = getDb();
    if (!db) return false;
    db.prepare("INSERT INTO admins (username, password_hash) VALUES (?, ?)").run(
      username,
      passwordHash
    );
    return true;
  } catch (err) {
    console.error("[db] createAdmin failed:", err);
    return false;
  }
}

export function countAdmins(): number {
  try {
    const db = getDb();
    if (!db) return 0;
    const row = db.prepare("SELECT COUNT(*) AS n FROM admins").get() as { n: number };
    return row.n;
  } catch {
    return 0;
  }
}

type JsonAdmin = { username?: unknown; password_hash?: unknown };

function adminsJsonPath(): string {
  return path.join(process.cwd(), "admins.json");
}

/** Reads admin credentials from admins.json (no env vars). */
export function readAdminsJson(): { username: string; password_hash: string }[] {
  try {
    const raw = fs.readFileSync(adminsJsonPath(), "utf8");
    const parsed = JSON.parse(raw) as { admins?: JsonAdmin[] };
    if (!Array.isArray(parsed.admins)) return [];
    return parsed.admins
      .filter(
        (a): a is { username: string; password_hash: string } =>
          typeof a?.username === "string" &&
          typeof a?.password_hash === "string" &&
          a.username.length > 0 &&
          a.password_hash.includes(":")
      )
      .map((a) => ({ username: a.username, password_hash: a.password_hash }));
  } catch {
    return [];
  }
}

/** Writes/updates one admin credential in admins.json (password already hashed). */
export function upsertAdminJson(username: string, passwordHash: string): boolean {
  try {
    const file = adminsJsonPath();
    let admins: { username: string; password_hash: string }[] = [];
    try {
      admins = readAdminsJson();
    } catch {
      admins = [];
    }
    const idx = admins.findIndex((a) => a.username === username);
    const entry = { username, password_hash: passwordHash };
    if (idx >= 0) admins[idx] = entry;
    else admins.push(entry);
    fs.writeFileSync(file, JSON.stringify({ admins }, null, 2) + "\n", "utf8");
    return true;
  } catch (err) {
    console.error("[db] upsertAdminJson failed:", err);
    return false;
  }
}

/**
 * Deploys start with an empty database, so seed admins from admins.json
 * the first time the admin page is hit.
 * Local databases that already have users are left untouched.
 */
export function ensureAdminSeeded(): void {
  try {
    if (countAdmins() > 0) return;
    for (const admin of readAdminsJson()) {
      if (createAdmin(admin.username, admin.password_hash)) {
        console.log(`[db] seeded admin "${admin.username}" from admins.json`);
      }
    }
  } catch (err) {
    console.error("[db] ensureAdminSeeded failed:", err);
  }
}
