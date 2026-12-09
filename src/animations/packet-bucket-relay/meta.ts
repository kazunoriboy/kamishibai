import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "packet-bucket-relay",
  title: "パケットのバケツリレー：IPアドレスとMACアドレスの変わり方",
  description:
    "PCからWebサーバまで、パケットが隣の機器へ順に渡される様子を追います。IPアドレスは終端まで同じで、MACアドレスだけ区間ごとに付け替わります。",
  category: "ネットワーク",
  tags: ["IP", "MAC", "ARP", "ルーティング", "ルーティングテーブル"],
  keywords: ["ホップ", "デフォルトゲートウェイ", "最長一致", "ネクストホップ", "バケツリレー"],
  date: "2026-12-09",
} satisfies AnimationMeta;
