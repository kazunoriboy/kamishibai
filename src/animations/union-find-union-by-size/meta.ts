import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "union-find-union-by-size",
  title: "Union-Find：union by size をステップ実行",
  description: "合併のたびに頂点 x（黄色）の深さと、x を含む木のサイズがどう変わるかを追い、深さが log N 以下になる理由を見ます。",
  category: "データ構造",
  tags: ["Union-Find", "union by size", "根付き木", "高さ", "対数"],
  keywords: ["ユニオンファインド", "サイズ", "log"],
  date: "2026-11-25",
} satisfies AnimationMeta;
