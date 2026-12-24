import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "https-tls13-encryption",
  title: "HTTPSの通信が暗号化されるまで（TLS 1.3）",
  description:
    "TCP接続からTLS 1.3のハンドシェイク、暗号化されたHTTPまでを片道1ホップずつ追い、盗聴者に見えるものも確認します。",
  category: "ネットワーク",
  tags: ["HTTPS", "TLS", "暗号化", "公開鍵暗号", "デジタル署名", "TCP", "HTTP"],
  keywords: [
    "TLS 1.3",
    "ハンドシェイク",
    "ClientHello",
    "ServerHello",
    "ECDH",
    "前方秘匿性",
    "PFS",
    "AES-GCM",
    "共通鍵暗号",
    "SNI",
    "証明書",
    "盗聴",
  ],
  date: "2026-12-24",
} satisfies AnimationMeta;
