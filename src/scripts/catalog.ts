import { CATEGORIES } from "../lib/types";
import { fold, highlight, searchTerms } from "../lib/search";
import { track } from "./analytics";

declare global {
  interface Window {
    __kamishibaiLikes?: Record<string, number>;
  }
}

type Item = {
  el: HTMLElement;
  slug: string;
  order: number;
  title: string;
  description: string;
  category: string;
  tags: string[];
  keywords: string[];
  foldedTags: string[];
  foldedKeywords: string[];
  visibleBlob: string;
  search: string;
  titleNode: HTMLElement;
  descriptionNode: HTMLElement;
  categoryNode: HTMLElement;
  keywordNode: HTMLElement;
  tagNodes: { tag: string; folded: string; node: HTMLElement }[];
};

type Sort = "new" | "popular";

type State = {
  q: string;
  cat: string;
  tags: string[];
  sort: Sort;
};

type Counts = Record<string, number>;

const categorySet = new Set<string>(CATEGORIES);

function readState(): State {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get("cat") ?? "";
  const sort: Sort = params.get("sort") === "popular" ? "popular" : "new";
  return {
    q: params.get("q") ?? "",
    cat: categorySet.has(cat) ? cat : "",
    tags: params.getAll("tag").filter(Boolean),
    sort,
  };
}

function writeUrl(state: State, mode: "push" | "replace"): void {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat) params.set("cat", state.cat);
  for (const tag of state.tags) params.append("tag", tag);
  if (state.sort === "popular") params.set("sort", "popular");
  const query = params.toString();
  const hash = window.location.hash || "#list";
  const url = `${window.location.pathname}${query ? `?${query}` : ""}${hash}`;
  const historyMode = mode === "push" ? "pushState" : "replaceState";
  window.history[historyMode](null, "", url);
}

function itemMatchesTags(item: Item, selected: readonly string[]): boolean {
  return selected.every((tag) => item.foldedTags.includes(fold(tag)));
}

function itemMatchesQuery(item: Item, terms: readonly string[]): boolean {
  return terms.every((term) => item.search.includes(term));
}

function visibleHit(item: Item, terms: readonly string[]): boolean {
  return terms.every((term) => item.visibleBlob.includes(term));
}

export function setupCatalog(): void {
  const root = document.querySelector<HTMLElement>("[data-catalog]");
  if (!root) return;
  const input = document.querySelector<HTMLInputElement>("#catalog-q");
  const cards = root.querySelector<HTMLElement>("#cards");
  const count = root.querySelector<HTMLElement>("#result-count");
  const empty = root.querySelector<HTMLElement>("#catalog-empty");
  const summary = document.querySelector<HTMLElement>("#filter-summary");
  const clearButtons = [...document.querySelectorAll<HTMLButtonElement>("[data-clear]")];
  const categoryButtons = [...document.querySelectorAll<HTMLElement>("#search-panel [data-cat]")];
  const sortButtons = [...document.querySelectorAll<HTMLElement>("#search-panel [data-sort]")];
  const tagBox = document.querySelector<HTMLElement>("#tag-chips");
  const tagSelected = document.querySelector<HTMLElement>("#tag-selected");
  const tagToggle = document.querySelector<HTMLButtonElement>("#tag-toggle");
  const popular = document.querySelector<HTMLElement>("#popular");
  const popularList = document.querySelector<HTMLElement>("#popular-list");
  if (!input || !cards || !count || !empty || !tagBox || !tagSelected || !tagToggle) return;

  const items: Item[] = [...cards.querySelectorAll<HTMLElement>(".card-item")].map((el, order) => {
    const tags = (el.dataset.tags ?? "").split("\u001f").filter(Boolean);
    const keywords = (el.dataset.keywords ?? "").split("\u001f").filter(Boolean);
    const title = el.dataset.title ?? "";
    const description = el.dataset.description ?? "";
    const category = el.dataset.category ?? "";
    const tagNodes = [...el.querySelectorAll<HTMLElement>("[data-tag-text]")].map((node) => ({
      tag: node.dataset.tagText ?? node.textContent ?? "",
      folded: fold(node.dataset.tagText ?? node.textContent ?? ""),
      node,
    }));
    return {
      el,
      slug: el.dataset.slug ?? "",
      order,
      title,
      description,
      category,
      tags,
      keywords,
      foldedTags: tags.map(fold),
      foldedKeywords: keywords.map(fold),
      visibleBlob: el.dataset.visible ?? "",
      search: el.dataset.search ?? "",
      titleNode: el.querySelector<HTMLElement>("[data-field='title']") ?? el,
      descriptionNode: el.querySelector<HTMLElement>("[data-field='description']") ?? el,
      categoryNode: el.querySelector<HTMLElement>("[data-field='category']") ?? el,
      keywordNode: el.querySelector<HTMLElement>("[data-field='keywords']") ?? el,
      tagNodes,
    };
  });

  const tagNames: string[] = [];
  const seenTags = new Set<string>();
  for (const item of items) {
    for (const tag of item.tags) {
      const key = fold(tag);
      if (seenTags.has(key)) continue;
      seenTags.add(key);
      tagNames.push(tag);
    }
  }

  let state = readState();
  let likeCounts: Counts = window.__kamishibaiLikes ?? {};
  let searchTimer = 0;

  function paintText(node: HTMLElement, value: string, terms: readonly string[]): void {
    node.innerHTML = highlight(value, terms);
  }

  function scheduleSearch(): void {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      track("catalog_search", {
        query_length: state.q.length,
        category: state.cat,
        tags: state.tags.join(","),
      });
    }, 700);
  }

  function countOf(slug: string): number {
    return likeCounts[slug] ?? 0;
  }

  function topSlugs(): string[] {
    return items
      .map((item) => ({ slug: item.slug, count: countOf(item.slug), order: item.order }))
      .filter((item) => item.count >= 1)
      .sort((a, b) => b.count - a.count || a.order - b.order)
      .slice(0, 3)
      .map((item) => item.slug);
  }

  function renderPopular(): void {
    const top = topSlugs();
    const topSet = new Set(top);
    for (const item of items) {
      const badge = item.el.querySelector<HTMLElement>("[data-pop]");
      if (badge) badge.hidden = !topSet.has(item.slug);
    }
    if (!popular || !popularList) return;
    popular.hidden = top.length === 0;
    popularList.replaceChildren();
    for (const slug of top) {
      const item = items.find((entry) => entry.slug === slug);
      if (!item) continue;
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = `/a/${slug}/`;
      link.textContent = item.title;
      const meta = document.createElement("span");
      meta.textContent = `${countOf(slug)} いいね`;
      li.append(link, meta);
      popularList.append(li);
    }
  }

  function orderCards(): void {
    const sorted = [...items].sort((a, b) => {
      if (state.sort === "popular") {
        const diff = countOf(b.slug) - countOf(a.slug);
        if (diff !== 0) return diff;
      }
      return a.order - b.order;
    });
    for (const item of sorted) cards.append(item.el);
  }

  function renderSummary(): void {
    if (!summary) return;
    const open = document.querySelector<HTMLElement>("#search-panel")?.hidden === false;
    const dirty = Boolean(state.q || state.cat || state.tags.length || state.sort === "popular");
    summary.hidden = !dirty || open;
    summary.replaceChildren();
    if (!dirty) return;
    const add = (label: string, onRemove: () => void) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip chip-picked";
      button.textContent = `${label} ×`;
      button.addEventListener("click", onRemove);
      summary.append(button);
    };
    if (state.q) {
      add(`「${state.q}」`, () => {
        state = { ...state, q: "" };
        writeUrl(state, "push");
        apply();
        scheduleSearch();
      });
    }
    if (state.cat) {
      add(state.cat, () => {
        state = { ...state, cat: "" };
        writeUrl(state, "push");
        apply();
        scheduleSearch();
      });
    }
    for (const tag of state.tags) {
      add(tag, () => {
        state = { ...state, tags: state.tags.filter((chosen) => fold(chosen) !== fold(tag)) };
        writeUrl(state, "push");
        apply();
        scheduleSearch();
      });
    }
    if (state.sort === "popular") {
      add("人気順", () => {
        state = { ...state, sort: "new" };
        writeUrl(state, "push");
        apply();
        scheduleSearch();
      });
    }
    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "btn";
    clear.textContent = "条件をクリア";
    clear.addEventListener("click", reset);
    summary.append(clear);
  }

  function renderSelected(): void {
    tagSelected.replaceChildren();
    for (const tag of state.tags) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip chip-picked";
      button.textContent = `${tag} ×`;
      button.setAttribute("aria-label", `${tag} を外す`);
      button.addEventListener("click", () => {
        state = { ...state, tags: state.tags.filter((chosen) => fold(chosen) !== fold(tag)) };
        writeUrl(state, "push");
        apply();
        scheduleSearch();
      });
      tagSelected.append(button);
    }
  }

  function renderTags(terms: readonly string[], pool: Item[]): void {
    const selected = new Set(state.tags.map(fold));
    const ranked = tagNames
      .map((tag) => {
        const folded = fold(tag);
        const others = state.tags.filter((chosen) => fold(chosen) !== folded);
        const amount = pool.filter((item) => itemMatchesTags(item, others) && item.foldedTags.includes(folded)).length;
        return { tag, folded, amount };
      })
      .sort((a, b) => b.amount - a.amount || a.tag.localeCompare(b.tag, "ja"));

    const label = tagToggle.querySelector(".tag-label");
    if (label) label.textContent = `タグで絞り込む（${ranked.length}）`;
    tagBox.replaceChildren();
    for (const entry of ranked) {
      const pressed = selected.has(entry.folded);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      button.setAttribute("aria-pressed", pressed ? "true" : "false");
      button.disabled = entry.amount === 0 && !pressed;
      const name = document.createElement("span");
      name.innerHTML = highlight(entry.tag, terms);
      const amount = document.createElement("span");
      amount.className = "chip-count";
      amount.textContent = String(entry.amount);
      button.append(name, amount);
      if (pressed) {
        const mark = document.createElement("span");
        mark.className = "chip-state";
        mark.textContent = "選択中";
        button.append(mark);
      }
      button.addEventListener("click", () => {
        const next = pressed ? state.tags.filter((tag) => fold(tag) !== entry.folded) : [...state.tags, entry.tag];
        state = { ...state, tags: next };
        writeUrl(state, "push");
        apply();
        scheduleSearch();
      });
      tagBox.append(button);
    }
    renderSelected();
  }

  function apply(): void {
    const terms = searchTerms(state.q);
    const queryMatched = items.filter((item) => itemMatchesQuery(item, terms));
    const tagPool = queryMatched.filter((item) => !state.cat || item.category === state.cat);
    const categoryPool = queryMatched.filter((item) => itemMatchesTags(item, state.tags));

    for (const button of categoryButtons) {
      const cat = button.dataset.cat ?? "";
      const amount = cat ? categoryPool.filter((item) => item.category === cat).length : categoryPool.length;
      const checked = cat === state.cat;
      button.setAttribute("aria-checked", checked ? "true" : "false");
      button.disabled = amount === 0 && !checked;
      const countNode = button.querySelector<HTMLElement>(".seg-count");
      const stateNode = button.querySelector<HTMLElement>(".seg-state");
      if (countNode) countNode.textContent = String(amount);
      if (stateNode) stateNode.textContent = checked ? "表示中" : "";
    }

    for (const button of sortButtons) {
      button.setAttribute("aria-checked", button.dataset.sort === state.sort ? "true" : "false");
    }

    renderTags(terms, tagPool);
    renderSummary();
    orderCards();
    renderPopular();

    let shown = 0;
    for (const item of items) {
      const matched =
        itemMatchesQuery(item, terms) &&
        (!state.cat || item.category === state.cat) &&
        itemMatchesTags(item, state.tags);
      item.el.hidden = !matched;
      if (!matched) continue;
      shown += 1;
      paintText(item.titleNode, item.title, terms);
      paintText(item.descriptionNode, item.description, terms);
      paintText(item.categoryNode, item.category, terms);
      for (const tag of item.tagNodes) paintText(tag.node, tag.tag, terms);
      const keywordHits = item.keywords.filter((word, index) => {
        const folded = item.foldedKeywords[index] ?? fold(word);
        return terms.some((term) => folded.includes(term));
      });
      const onlyKeywords = terms.length > 0 && !visibleHit(item, terms) && keywordHits.length > 0;
      item.keywordNode.hidden = !onlyKeywords;
      if (onlyKeywords) paintText(item.keywordNode, `関連: ${keywordHits.join("、")}`, terms);
    }

    count.textContent = `${shown} 件`;
    empty.hidden = shown !== 0;
    const dirty = Boolean(state.q || state.cat || state.tags.length || state.sort === "popular");
    for (const button of clearButtons) button.hidden = !dirty;
    if (input.value !== state.q) input.value = state.q;
    document.documentElement.classList.remove("is-filtering");
  }

  function reset(): void {
    state = { q: "", cat: "", tags: [], sort: "new" };
    writeUrl(state, "push");
    apply();
    scheduleSearch();
    if (document.querySelector<HTMLElement>("#search-panel")?.hidden === false) input.focus();
  }

  input.addEventListener("input", () => {
    state = { ...state, q: input.value };
    writeUrl(state, "replace");
    apply();
    scheduleSearch();
  });

  function selectCategory(cat: string): void {
    state = { ...state, cat };
    writeUrl(state, "push");
    apply();
    scheduleSearch();
  }

  for (const button of categoryButtons) {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const cat = button.dataset.cat ?? "";
      selectCategory(cat !== "" && state.cat === cat ? "" : cat);
    });
  }

  for (const button of sortButtons) {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const sort: Sort = button.dataset.sort === "popular" ? "popular" : "new";
      state = { ...state, sort };
      writeUrl(state, "push");
      apply();
      scheduleSearch();
    });
  }

  const categoryRow = document.querySelector<HTMLElement>("#search-panel .cat-row");
  categoryRow?.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const buttons = [...categoryRow.querySelectorAll<HTMLElement>("[data-cat]")];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    let next = index;
    for (let i = 0; i < buttons.length; i += 1) {
      next = (next + step + buttons.length) % buttons.length;
      if (!buttons[next]?.disabled) break;
    }
    const target = buttons[next];
    if (!target || target.disabled) return;
    target.focus();
    selectCategory(target.dataset.cat ?? "");
  });

  document.querySelector("#search-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
  });

  for (const button of clearButtons) button.addEventListener("click", reset);

  window.addEventListener("popstate", () => {
    state = readState();
    apply();
    scheduleSearch();
  });

  document.addEventListener("likes-updated", ((event: CustomEvent<Counts>) => {
    likeCounts = event.detail ?? {};
    apply();
  }) as EventListener);

  document.addEventListener("search-panel", () => {
    renderSummary();
  });

  apply();
}
