import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "union-find-connected-components",
  title: "Union-Findで連結成分の個数を数える",
  description: "辺を1本ずつ足し、すでに同じグループなら何もしない操作で、グラフがいくつの塊に分かれているかを数えます。輪があっても、最後に残る根の数が答えです。",
  category: "データ構造",
  tags: ["Union-Find", "連結成分", "グラフ", "サイクル", "素集合"],
  keywords: ["ユニオンファインド", "連結", "グループ"],
  date: "2026-11-25",
} satisfies AnimationMeta;
