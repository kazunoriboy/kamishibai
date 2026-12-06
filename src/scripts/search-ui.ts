function typingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)
  );
}

export function setupSearchPanel(): void {
  const button = document.querySelector<HTMLButtonElement>("#search-open");
  const panel = document.querySelector<HTMLElement>("#search-panel");
  const form = document.querySelector<HTMLFormElement>("#search-form");
  const input = document.querySelector<HTMLInputElement>("#catalog-q");
  const tagToggle = document.querySelector<HTMLButtonElement>("#tag-toggle");
  const tagBox = document.querySelector<HTMLElement>("#tag-chips");
  if (!button || !panel || !input) return;

  const onCatalog = Boolean(document.querySelector("[data-catalog]"));

  function setOpen(open: boolean): void {
    panel.hidden = !open;
    button.setAttribute("aria-expanded", open ? "true" : "false");
    document.dispatchEvent(new CustomEvent("search-panel", { detail: { open } }));
    if (!open) return;
    input.focus();
    input.select();
    panel.scrollIntoView({ block: "start" });
  }

  button.addEventListener("click", () => setOpen(panel.hidden));

  tagToggle?.addEventListener("click", () => {
    if (!tagBox) return;
    const open = tagBox.hidden;
    tagBox.hidden = !open;
    tagToggle.setAttribute("aria-expanded", open ? "true" : "false");
    const caret = tagToggle.querySelector(".tag-caret");
    if (caret) caret.textContent = open ? "▴" : "▾";
  });

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "/" && !typingTarget(event.target)) {
      event.preventDefault();
      setOpen(true);
    }
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      setOpen(false);
      button.focus();
    }
  });

  form?.addEventListener("submit", (event) => {
    if (!onCatalog) return;
    event.preventDefault();
    setOpen(false);
  });

  if (onCatalog) return;

  panel.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const cat = target.closest<HTMLElement>("[data-cat]");
    const sort = target.closest<HTMLElement>("[data-sort]");
    if (!cat && !sort) return;
    event.preventDefault();
    const params = new URLSearchParams();
    const query = input.value.trim();
    if (query) params.set("q", query);
    if (cat?.dataset.cat) params.set("cat", cat.dataset.cat);
    if (sort?.dataset.sort === "popular") params.set("sort", "popular");
    const queryText = params.toString();
    window.location.href = `/${queryText ? `?${queryText}` : ""}#list`;
  });
}
