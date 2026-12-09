import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "topological-sort-clothes",
  title: "トポロジカルソートを、服を着る順番で理解する",
  description:
    "服の「先に着る→後で着る」を矢印にして DFS でたどり、終わった順を逆にすると正しい着替えの順になる様子を追います。",
  category: "アルゴリズム",
  tags: ["トポロジカルソート", "深さ優先探索", "グラフ", "たとえ話"],
  keywords: ["DFS", "依存関係", "着替え", "位相的ソート"],
  date: "2026-12-09",
} satisfies AnimationMeta;
