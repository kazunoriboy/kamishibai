import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "mail-delivery-flow",
  title: "メールが届くまでを1ホップずつ",
  description:
    "送信者のパソコンから相手の受信箱まで、SMTPのコマンドとサーバの応答を片道ずつ追います。",
  category: "ネットワーク",
  tags: ["SMTP", "メール", "DNS", "IMAP", "POP3", "TLS"],
  keywords: [
    "EHLO",
    "STARTTLS",
    "エンベロープ",
    "MX",
    "DKIM",
    "SPF",
    "DMARC",
    "MTA",
    "MUA",
    "587",
    "993",
    "995",
  ],
  date: "2026-12-13",
} satisfies AnimationMeta;
