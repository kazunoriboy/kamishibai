import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "quicksort",
  title: "クイックソートの仕組みをステップ実行で理解する",
  description: "基準の値（ピボット）より小さいものを左、小さくないものを右に分けてから、左右を再帰で整えます。平均では速く、偏ると遅くなる理由を追えます。",
  category: "アルゴリズム",
  tags: ["ソート", "クイックソート", "分割統治", "計算量"],
  keywords: ["クイック", "ピボット", "pivot"],
  date: "2026-11-25",
} satisfies AnimationMeta;
