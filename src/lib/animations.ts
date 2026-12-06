import { CATEGORIES, type AnimationMeta } from "./types";

type MetaModule = { meta: AnimationMeta };

const metaModules = import.meta.glob<MetaModule>("../animations/*/meta.ts", { eager: true });

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function folderSlug(path: string, fileName: "meta.ts"): string {
  const matched = path.match(new RegExp(`(?:^|/)animations/([^/]+)/${fileName}$`));
  if (!matched?.[1]) {
    throw new Error(`アニメーションのパスを解釈できません: ${path}`);
  }
  return matched[1];
}

function assertMeta(meta: AnimationMeta, folder: string): void {
  if (!SLUG_PATTERN.test(meta.slug)) {
    throw new Error(`slug は英小文字・数字・ハイフンにしてください: ${meta.slug}`);
  }
  if (meta.slug !== folder) {
    throw new Error(`slug（${meta.slug}）とフォルダ名（${folder}）が一致しません`);
  }
  if (!meta.title.trim() || !meta.description.trim()) {
    throw new Error(`title と description は必須です: ${folder}`);
  }
  if (!DATE_PATTERN.test(meta.date)) {
    throw new Error(`date は YYYY-MM-DD にしてください: ${folder}`);
  }
  if (!CATEGORIES.includes(meta.category)) {
    throw new Error(`category は定められた分類にしてください: ${folder}`);
  }
  if (!Array.isArray(meta.tags) || meta.tags.some((tag) => typeof tag !== "string" || !tag.trim())) {
    throw new Error(`tags は文字列の配列にしてください: ${folder}`);
  }
  if (new Set(meta.tags).size !== meta.tags.length) {
    throw new Error(`tags が重複しています: ${folder}`);
  }
  if (meta.keywords && meta.keywords.some((word) => typeof word !== "string" || !word.trim())) {
    throw new Error(`keywords は文字列の配列にしてください: ${folder}`);
  }
}

export function getAnimations(): AnimationMeta[] {
  const items = Object.entries(metaModules).map(([path, mod]) => {
    const folder = folderSlug(path, "meta.ts");
    assertMeta(mod.meta, folder);
    return mod.meta;
  });
  return items.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.title.localeCompare(b.title, "ja");
  });
}
