import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "web-request-flow",
  title: "Webサイト表示までの通信をステップ実行（機器×層×プロトコル）",
  description:
    "URL入力からTCP切断まで14手順。パケットが動くのに合わせて、どの機器がどの層でどのヘッダを見ているかを確かめられます。",
  category: "ネットワーク",
  tags: ["TCP", "DNS", "TLS", "ARP", "DHCP", "NAT", "HTTP", "ルータ", "セキスペ"],
  keywords: ["ウェブ", "ブラウザ", "ポート", "ハンドシェイク", "証明書", "暗号化", "スイッチ", "名前解決", "ファイアウォール"],
  date: "2026-12-06",
} satisfies AnimationMeta;
