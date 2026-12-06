export const CATEGORIES = [
  "アルゴリズム",
  "データ構造",
  "ネットワーク",
  "OS",
  "データベース",
  "コンピュータアーキテクチャ",
  "AI・機械学習",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type AnimationMeta = {
  slug: string;
  title: string;
  description: string;
  category: Category;
  date: string;
};
