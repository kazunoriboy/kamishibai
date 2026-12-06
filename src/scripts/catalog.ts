import { CATEGORIES } from "../lib/types";
import { fold, highlight, searchTerms } from "../lib/search";

type Item = {
  el: HTMLElement;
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

type State = {
  q: string;
  cat: string;
  tags: string[];
};

const categorySet = new Set<string>(CATEGORIES);

function readState(): State {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get("cat") ?? "";
  return {
    q: params.get("q") ?? "",
    cat: categorySet.has(cat) ? cat : "",
    tags: params.getAll("tag").filter(Boolean),
  };
}

function writeUrl(state: State, mode: "push" | "replace"): void {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat) params.set("cat", state.cat);
  for (const tag of state.tags) params.append("tag", tag);
  const query = params.toString();
  const hash = window.location.hash || "#list";
  const url = `${window.location.pathname}${query ? `?${query}` : ""}${hash}`;
  const historyMode = mode === "push" ? "pushState" : "replaceState";
  window.history[historyMode](null, "", url);
}

function sameTags(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const folded = new Set(b.map(fold));
  return a.every((tag) => folded.has(fold(tag)));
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
  const input = root.querySelector<HTMLInputElement>("#catalog-q");
  const cards = root.querySelector<HTMLElement>("#cards");
  const count = root.querySelector<HTMLElement>("#result-count");
  const empty = root.querySelector<HTMLElement>("#catalog-empty");
  const clearButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-clear]")];
  const categoryButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-cat]")];
  const tagBox = root.querySelector<HTMLElement>("#tag-chips");
  const tagFold = root.querySelector<HTMLDetailsElement>("#tag-fold");
  const tagSummary = root.querySelector<HTMLElement>("#tag-summary");
  if (!input || !cards || !count || !empty || !tagBox) return;

  const items: Item[] = [...cards.querySelectorAll<HTMLElement>(".card-item")].map((el) => {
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

  function paintText(node: HTMLElement, value: string, terms: readonly string[]): void {
    node.innerHTML = highlight(value, terms);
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
      });
      tagBox.append(button);
    }
    if (tagSummary) {
      const chosen = state.tags.length;
      tagSummary.textContent = chosen > 0 ? `タグ ${chosen} 件選択中` : "タグ";
    }
  }

  function apply(): void {
    const terms = searchTerms(state.q);
    const selectedFolded = state.tags.map(fold);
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

    renderTags(terms, tagPool);

    let shown = 0;
    for (const item of items) {
      const matched =
        itemMatchesQuery(item, terms) &&
        (!state.cat || item.category === state.cat) &&
        itemMatchesTags(item, selectedFolded);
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
    const dirty = Boolean(state.q || state.cat || state.tags.length);
    for (const button of clearButtons) button.hidden = !dirty;
    if (input.value !== state.q) input.value = state.q;
    document.documentElement.classList.remove("is-filtering");
  }

  function reset(): void {
    state = { q: "", cat: "", tags: [] };
    writeUrl(state, "push");
    apply();
    input.focus();
  }

  input.addEventListener("input", () => {
    state = { ...state, q: input.value };
    writeUrl(state, "replace");
    apply();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    if (state.q) {
      state = { ...state, q: "" };
      writeUrl(state, "replace");
      apply();
      return;
    }
    if (state.cat || state.tags.length) reset();
  });

  function selectCategory(cat: string): void {
    state = { ...state, cat };
    writeUrl(state, "push");
    apply();
  }

  for (const button of categoryButtons) {
    button.addEventListener("click", () => {
      const cat = button.dataset.cat ?? "";
      selectCategory(cat !== "" && state.cat === cat ? "" : cat);
    });
  }

  const categoryRow = root.querySelector<HTMLElement>(".cat-row");
  categoryRow?.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const buttons = [...categoryRow.querySelectorAll<HTMLButtonElement>("button")];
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

  root.querySelector("form")?.addEventListener("submit", (event) => {
    event.preventDefault();
  });

  for (const button of clearButtons) button.addEventListener("click", reset);

  window.addEventListener("popstate", () => {
    state = readState();
    apply();
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const typing =
      target instanceof HTMLElement &&
      (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
    if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      input.focus();
      input.select();
    }
    if (event.key === "Escape" && !typing && (state.q || state.cat || state.tags.length)) {
      event.preventDefault();
      reset();
    }
  });

  if (window.matchMedia("(min-width: 800px)").matches || state.tags.length > 0) {
    tagFold?.setAttribute("open", "");
  }

  apply();
}
