type Params = Record<string, string | number | boolean>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(name: string, params: Params = {}): void {
  if (typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

const memory = new Set<string>();

export function trackOnce(key: string, name: string, params: Params = {}): void {
  if (memory.has(key)) return;
  memory.add(key);
  try {
    const raw = sessionStorage.getItem("kamishibai-ga") ?? "";
    const seen = new Set(raw.split("\n").filter(Boolean));
    if (seen.has(key)) return;
    seen.add(key);
    sessionStorage.setItem("kamishibai-ga", [...seen].join("\n"));
  } catch {
    /* storage can be blocked */
  }
  track(name, params);
}
