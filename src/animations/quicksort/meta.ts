import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "quicksort",
  title: "クイックソートをステップ実行",
  description: "pivot を決め、未満を左、以上を右に分けて再帰で整列します。共通入力 [4, 1, 7, 3, 6, 1, 8, 5] を1手ずつ実行します。",
  category: "アルゴリズム",
  tags: ["ソート", "クイックソート", "分割統治", "計算量"],
  keywords: ["クイック", "ピボット", "pivot"],
  date: "2026-11-25",
} satisfies AnimationMeta;
