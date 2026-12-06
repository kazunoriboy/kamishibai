import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "union-find-path-compression",
  title: "Union-Findの経路圧縮をステップ実行で理解する",
  description: "根を探すついでに、通った頂点の親を根へ直接つなぎ直します。1回目は遠回りでも、2回目からはすぐに根へ着く理由が分かります。",
  category: "データ構造",
  tags: ["Union-Find", "経路圧縮", "根付き木", "親ポインタ", "ならし計算量"],
  keywords: ["ユニオンファインド", "root", "α"],
  date: "2026-11-25",
} satisfies AnimationMeta;
