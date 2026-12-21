import { createClient } from "@libsql/client";
import { createHash } from "node:crypto";

async function connect() {
  const url = process.env.TURSO_DATABASE_URL;
  if (process.env.VERCEL && !url) throw new Error("Shared game database unavailable");
  const db = createClient({ url: url || "file:mobic-games.db", authToken: process.env.TURSO_AUTH_TOKEN });
  await db.batch([
    `CREATE TABLE IF NOT EXISTS blitz (
       player TEXT, scene TEXT, mode TEXT, name TEXT, score INTEGER, streak INTEGER,
       PRIMARY KEY (player,scene,mode))`,
    "CREATE INDEX IF NOT EXISTS ranking ON blitz(scene, mode, score DESC, streak DESC)",
    `CREATE TABLE IF NOT EXISTS chess (
       id TEXT PRIMARY KEY, white TEXT, black TEXT, state TEXT, version INTEGER, expires INTEGER)`,
    "CREATE INDEX IF NOT EXISTS expiry ON chess(expires)",
  ], "write");
  return db;
}

let connection: ReturnType<typeof connect> | undefined;
export function gameDB() {
  return connection ??= connect().catch(error => {
    connection = undefined;
    throw error;
  });
}

// Random browser keys identify players. Neither the keys nor their hashes appear on public boards.
export function identity(key: unknown) {
  return typeof key === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(key)
    ? createHash("sha256").update(key).digest("hex") : null;
}

export function gameReply(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function gameRequest(req: Request) {
  return req.headers.get("content-type")?.split(";")[0] === "application/json"
    && req.headers.get("sec-fetch-site") !== "cross-site";
}
