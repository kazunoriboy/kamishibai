import { json, knownSlug, overLimit, voterHash, writeLike, type Env } from "../../likes";

interface Context {
  request: Request;
  env: Env;
  params: { slug?: string };
}

export async function onRequest(context: Context): Promise<Response> {
  const method = context.request.method;
  if (method !== "POST" && method !== "DELETE") {
    return new Response(null, { status: 405, headers: { allow: "POST, DELETE" } });
  }
  const slug = context.params.slug ?? "";
  if (!knownSlug(slug)) return json({ error: "unknown" }, 404);

  const now = Math.floor(Date.now() / 1000);
  const voter = await voterHash(context.request, context.env);
  if (await overLimit(context.env, voter, now)) return json({ error: "rate" }, 429);

  const count = await writeLike(context.env, slug, voter, now, method === "POST");
  return json({ slug, count, liked: method === "POST" });
}
