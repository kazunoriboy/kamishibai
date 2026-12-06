import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "heapsort",
  title: "ヒープソートの仕組みをステップ実行で理解する",
  description: "配列を「親が子以上」の山にして、最大値を末尾へ確定する操作を繰り返します。追加の配列をほとんど使わず、最悪でも比較回数が抑えられます。",
  category: "アルゴリズム",
  tags: ["ソート", "ヒープソート", "計算量"],
  keywords: ["ヒープ", "二分木"],
  date: "2026-11-25",
} satisfies AnimationMeta;
