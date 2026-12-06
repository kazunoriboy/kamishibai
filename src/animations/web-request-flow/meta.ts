import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "web-request-flow",
  title: "Webサイトが表示されるまでの通信をステップ実行で理解する",
  description:
    "アドレスを入れてからページが届き、接続を切るまでを14の手順で追います。どの機器が、どの層の、どの情報を見ているかが分かります。",
  category: "ネットワーク",
  tags: ["TCP", "DNS", "TLS", "ARP", "DHCP", "NAT", "HTTP", "ルータ", "セキュリティ"],
  keywords: ["ウェブ", "ブラウザ", "ポート", "ハンドシェイク", "証明書", "暗号化", "スイッチ", "名前解決", "ファイアウォール"],
  date: "2026-12-06",
} satisfies AnimationMeta;
