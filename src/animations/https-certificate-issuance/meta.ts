import type { AnimationMeta } from "../../lib/types";

export const meta = {
  slug: "https-certificate-issuance",
  title: "HTTPSの準備：サーバー証明書ができるまで",
  description:
    "Webサーバーが鍵ペアとCSRを作り、認証局がドメインを確認して署名し、証明書をサーバーに置くまでを、1手ずつ追います。",
  category: "セキュリティ",
  tags: ["HTTPS", "PKI", "証明書", "公開鍵暗号", "デジタル署名", "DNS"],
  keywords: [
    "CSR",
    "認証局",
    "CA",
    "RA",
    "中間CA",
    "ルートCA",
    "証明書チェーン",
    "信頼の連鎖",
    "DNS-01",
    "HTTP-01",
    "DCV",
    "Let's Encrypt",
    "秘密鍵",
  ],
  date: "2026-12-24",
} satisfies AnimationMeta;
