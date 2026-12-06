import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "merge-sort",
  title: "マージソートをステップ実行",
  description: "半分に分けてそれぞれ整列し、2つの整列済みの列を合わせます。共通入力 [4, 1, 7, 3, 6, 1, 8, 5] を1手ずつ実行します。",
  category: "アルゴリズム",
  tags: ["ソート", "マージソート", "分割統治", "計算量"],
  keywords: ["マージ", "分割"],
  date: "2026-11-25",
} satisfies AnimationMeta;
