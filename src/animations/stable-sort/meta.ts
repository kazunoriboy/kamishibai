import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "stable-sort",
  title: "安定ソートって何？（挿入 vs ヒープの比較）",
  description:
    "同じ値のカード 3A, 1, 3B, 2, 3C を、安定な挿入ソートと不安定なヒープソートで並べ、追い越しの瞬間を見比べます。",
  category: "アルゴリズム",
  tags: ["ソート", "安定ソート", "挿入ソート", "ヒープソート"],
  keywords: ["安定性", "追い越し", "同値"],
  date: "2026-12-02",
} satisfies AnimationMeta;
