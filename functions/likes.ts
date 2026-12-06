import { SLUGS } from "./slugs";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KNOWN = new Set<string>(SLUGS);
const WINDOW_SEC = 10 * 60;
const MAX_EVENTS = 30;

interface D1Result<T = unknown> {
  results?: T[];
  success: boolean;
  meta?: { changes?: number };
}

interface D1Prepared {
  bind(...values: unknown[]): D1Prepared;
  first<T = unknown>(column?: string): Promise<T | null>;
  all<T = unknown>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}

export interface D1Database {
  prepare(query: string): D1Prepared;
  batch<T = unknown>(statements: D1Prepared[]): Promise<D1Result<T>[]>;
}

export interface Env {
  LIKES_DB: D1Database;
  LIKE_SALT?: string;
}

export function knownSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug) && KNOWN.has(slug);
}

export function emptyCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const slug of SLUGS) counts[slug] = 0;
  return counts;
}

export function json(body: unknown, status = 200, cache = "no-store"): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cache,
    },
  });
}

export async function voterHash(request: Request, env: Env): Promise<string> {
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  const ua = request.headers.get("User-Agent") ?? "";
  const salt = env.LIKE_SALT || "kamishibai-likes";
  const bytes = new TextEncoder().encode(`${salt}\n${ip}\n${ua}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((part) => part.toString(16).padStart(2, "0")).join("");
}

export async function overLimit(env: Env, voter: string, now: number): Promise<boolean> {
  const count = await env.LIKES_DB.prepare(
    "SELECT COUNT(*) AS n FROM like_events WHERE voter = ? AND created_at > ?",
  )
    .bind(voter, now - WINDOW_SEC)
    .first<number>("n");
  return (count ?? 0) > MAX_EVENTS;
}

export async function writeLike(env: Env, slug: string, voter: string, now: number, add: boolean): Promise<number> {
  const change = add
    ? env.LIKES_DB.prepare(
        "INSERT INTO like_events (slug, voter, created_at) VALUES (?, ?, ?) ON CONFLICT(slug, voter) DO NOTHING",
      ).bind(slug, voter, now)
    : env.LIKES_DB.prepare("DELETE FROM like_events WHERE slug = ? AND voter = ?").bind(slug, voter);
  const recount = env.LIKES_DB.prepare(
    `INSERT INTO likes (slug, count)
     SELECT ?, COUNT(*) FROM like_events WHERE slug = ?
     ON CONFLICT(slug) DO UPDATE SET count = excluded.count`,
  ).bind(slug, slug);
  const read = env.LIKES_DB.prepare("SELECT count FROM likes WHERE slug = ?").bind(slug);
  const results = await env.LIKES_DB.batch<{ count: number }>([change, recount, read]);
  const row = results[2]?.results?.[0];
  return row?.count ?? 0;
}
