import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "dijkstra-heap",
  title: "ヒープを使ったダイクストラ法：最短経路の求め方",
  description: "最小ヒープで次の頂点を選び、隣の距離を更新しながら最短距離を確定する様子を追います。",
  category: "アルゴリズム",
  tags: ["ダイクストラ法", "最小ヒープ", "最短経路", "グラフ"],
  keywords: ["Dijkstra", "優先度付きキュー", "二分ヒープ", "単一始点最短路"],
  date: "2026-12-20",
} satisfies AnimationMeta;
