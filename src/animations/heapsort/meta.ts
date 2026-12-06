import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "heapsort",
  title: "ヒープソートをステップ実行",
  description: "配列をヒープ（親 ≥ 子）にして、最大値を末尾へ送ることを繰り返します。共通入力 [4, 1, 7, 3, 6, 1, 8, 5] を1手ずつ実行します。",
  category: "アルゴリズム",
  tags: ["ソート", "ヒープソート", "計算量"],
  keywords: ["ヒープ", "二分木"],
  date: "2026-11-25",
} satisfies AnimationMeta;
