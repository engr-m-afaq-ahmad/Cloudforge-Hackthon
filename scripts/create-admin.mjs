#!/usr/bin/env node
/* Onboard an admin user: npm run admin:create -- <username> <password> */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Database = require("better-sqlite3");

const [username, password] = process.argv.slice(2);
if (!username || !password) {
  console.error("Usage: npm run admin:create -- <username> <password>");
  process.exit(1);
}
if (password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

const base = process.env.VERCEL ? "/tmp" : path.join(process.cwd(), ".data");
fs.mkdirSync(base, { recursive: true });
const file = path.join(base, "cloudforge.db");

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

const salt = crypto.randomBytes(16).toString("hex");
const hash = crypto.scryptSync(password, salt, 64).toString("hex");
const stored = `${salt}:${hash}`;

try {
  db.prepare("INSERT INTO admins (username, password_hash) VALUES (?, ?)").run(
    username,
    stored
  );
  console.log(`Admin "${username}" created in ${file}`);
} catch (err) {
  if (String(err.message).includes("UNIQUE")) {
    db.prepare("UPDATE admins SET password_hash = ? WHERE username = ?").run(
      stored,
      username
    );
    console.log(`Admin "${username}" already existed — password updated in ${file}`);
  } else {
    console.error("Failed:", err.message);
    process.exit(1);
  }
}
db.close();

// Keep admins.json (seed source for fresh deploys) in sync — no env vars.
const jsonFile = path.join(process.cwd(), "admins.json");
let jsonAdmins = [];
try {
  const parsed = JSON.parse(fs.readFileSync(jsonFile, "utf8"));
  if (Array.isArray(parsed.admins)) jsonAdmins = parsed.admins;
} catch {
  jsonAdmins = [];
}
const idx = jsonAdmins.findIndex((a) => a.username === username);
const entry = { username, password_hash: stored };
if (idx >= 0) jsonAdmins[idx] = entry;
else jsonAdmins.push(entry);
fs.writeFileSync(jsonFile, JSON.stringify({ admins: jsonAdmins }, null, 2) + "\n");
console.log(`Admin "${username}" saved in ${jsonFile}`);
