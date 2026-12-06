import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "union-find-union-by-size",
  title: "Union-Findのunion by sizeをステップ実行で理解する",
  description: "小さい木を大きい木の下へつなぐ合併を追います。深さが増えるときは木のサイズが少なくとも倍になるので、高さは頂点数の対数で収まります。",
  category: "データ構造",
  tags: ["Union-Find", "union by size", "根付き木", "高さ", "対数"],
  keywords: ["ユニオンファインド", "サイズ", "log"],
  date: "2026-11-25",
} satisfies AnimationMeta;
