import { emptyCounts, json, type Env } from "../likes";

export async function onRequestGet(context: { env: Env }): Promise<Response> {
  const counts = emptyCounts();
  try {
    const rows = await context.env.LIKES_DB.prepare("SELECT slug, count FROM likes").all<{ slug: string; count: number }>();
    for (const row of rows.results ?? []) {
      if (row.slug in counts) counts[row.slug] = row.count;
    }
  } catch {
    return json({ error: "unavailable" }, 503);
  }
  return json(counts, 200, "public, max-age=30");
}
