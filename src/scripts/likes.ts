import { track } from "./analytics";

const STORAGE_KEY = "kamishibai-liked";
const FRESH_KEY = "kamishibai-like-fresh";

type Counts = Record<string, number>;

declare global {
  interface Window {
    __kamishibaiLikes?: Counts;
  }
}

function readLiked(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function writeLiked(liked: Set<string>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...liked]));
  } catch {
    /* ignore */
  }
}

function readFresh(): Counts | null {
  try {
    const raw = sessionStorage.getItem(FRESH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at?: number; counts?: Counts };
    if (!parsed.at || !parsed.counts || Date.now() - parsed.at > 45000) return null;
    return parsed.counts;
  } catch {
    return null;
  }
}

function writeFresh(counts: Counts): void {
  try {
    sessionStorage.setItem(FRESH_KEY, JSON.stringify({ at: Date.now(), counts }));
  } catch {
    /* ignore */
  }
}

function mergeCounts(server: Counts): Counts {
  const fresh = readFresh();
  return fresh ? { ...server, ...fresh } : server;
}

function publish(counts: Counts): void {
  window.__kamishibaiLikes = counts;
  document.dispatchEvent(new CustomEvent("likes-updated", { detail: counts }));
}

export function setupLikes(): void {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-like]")];
  if (buttons.length === 0) return;

  const liked = new Set(readLiked());
  let counts: Counts | null = window.__kamishibaiLikes ?? null;
  let busy = false;

  function paint(): void {
    for (const button of buttons) {
      const slug = button.dataset.like ?? "";
      const on = liked.has(slug);
      button.setAttribute("aria-pressed", on ? "true" : "false");
      button.setAttribute("aria-label", on ? "いいねを取り消す" : "いいね。この解説が役に立った");
      const count = button.querySelector<HTMLElement>("[data-like-count]");
      if (!count) continue;
      if (!counts || typeof counts[slug] !== "number") {
        count.hidden = true;
        continue;
      }
      count.hidden = false;
      count.textContent = String(counts[slug]);
    }
    document.querySelectorAll<HTMLElement>("[data-card-likes]").forEach((node) => {
      const slug = node.dataset.cardLikes ?? "";
      const value = counts?.[slug];
      if (typeof value !== "number") {
        node.hidden = true;
        return;
      }
      node.hidden = false;
      const num = node.querySelector<HTMLElement>("[data-like-count]");
      if (num) num.textContent = String(value);
    });
  }

  async function toggle(slug: string): Promise<void> {
    if (!slug || busy) return;
    busy = true;
    const was = liked.has(slug);
    const previous = counts?.[slug];
    if (was) liked.delete(slug);
    else liked.add(slug);
    if (counts && typeof previous === "number") counts[slug] = Math.max(0, previous + (was ? -1 : 1));
    writeLiked(liked);
    paint();
    if (counts) publish(counts);
    try {
      const response = await fetch(`/api/likes/${encodeURIComponent(slug)}`, { method: was ? "DELETE" : "POST" });
      if (!response.ok) throw new Error(String(response.status));
      const body = (await response.json()) as { count?: number; liked?: boolean };
      if (!counts) counts = {};
      if (typeof body.count === "number") counts[slug] = body.count;
      if (body.liked) liked.add(slug);
      else liked.delete(slug);
      track("like_click", { slug, like_action: body.liked ? "like" : "unlike" });
      writeLiked(liked);
      writeFresh(counts);
      publish(counts);
    } catch {
      if (was) liked.add(slug);
      else liked.delete(slug);
      if (counts && typeof previous === "number") counts[slug] = previous;
      writeLiked(liked);
      if (counts) publish(counts);
    } finally {
      busy = false;
      paint();
    }
  }

  for (const button of buttons) {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      void toggle(button.dataset.like ?? "");
    });
  }

  paint();

  if (counts) return;
  void fetch("/api/likes", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json() as Promise<Counts>;
    })
    .then((body) => {
      counts = mergeCounts(body);
      publish(body);
      paint();
    })
    .catch(() => {
      paint();
    });
}
