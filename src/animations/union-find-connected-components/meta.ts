import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "union-find-connected-components",
  title: "Union-Find：連結成分の個数をステップ実行",
  description: "図11.5と同じ形のグラフの辺を1本ずつ unite し、最後に残った根の数が連結成分の個数になる様子を見ます。",
  category: "データ構造",
  tags: ["Union-Find", "連結成分", "グラフ", "サイクル", "素集合"],
  keywords: ["ユニオンファインド", "連結", "グループ"],
  date: "2026-11-25",
} satisfies AnimationMeta;
