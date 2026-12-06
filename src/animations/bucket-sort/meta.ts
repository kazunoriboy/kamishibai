import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "bucket-sort",
  title: "バケットソートの仕組みをステップ実行で理解する",
  description: "値ごとの個数を数え、累積した位置へ書き戻します。値が0からある範囲に収まる整数なら、1つずつ比べずに並べられます。",
  category: "アルゴリズム",
  tags: ["ソート", "バケットソート", "計算量"],
  keywords: ["バケット", "計数", "分布数え"],
  date: "2026-11-25",
} satisfies AnimationMeta;
