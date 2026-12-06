import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "stable-sort",
  title: "安定ソートとは。挿入とヒープで比べる",
  description:
    "同じ値のカード3A・3B・3Cが、挿入ソートでは元の順のまま、ヒープソートでは入れ替わる様子を並べて見ます。同点の中の元の順番を残したいときに効きます。",
  category: "アルゴリズム",
  tags: ["ソート", "安定ソート", "挿入ソート", "ヒープソート"],
  keywords: ["安定性", "追い越し", "同値"],
  date: "2026-12-02",
} satisfies AnimationMeta;
