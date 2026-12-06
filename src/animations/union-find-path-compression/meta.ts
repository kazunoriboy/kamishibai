import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "union-find-path-compression",
  title: "Union-Find：経路圧縮をステップ実行",
  description: "root(x) で根まで登ったついでに、通った頂点を全部根に直接つなぎ直す経路圧縮を、1回目と2回目で見比べます。",
  category: "データ構造",
  tags: ["Union-Find", "経路圧縮", "根付き木", "親ポインタ", "ならし計算量"],
  keywords: ["ユニオンファインド", "root", "α"],
  date: "2026-11-25",
} satisfies AnimationMeta;
