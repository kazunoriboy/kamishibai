export type PhaseId = "tcp" | "hello" | "server" | "verify" | "http";
export type Actor = "browser" | "server";
export type Dir = "right" | "left" | "local";
export type Enc = "plain" | "handshake" | "app";

export type TlsStep = {
  id: number;
  phase: PhaseId;
  title: string;
  dir: Dir;
  at?: Actor;
  message: string;
  enc: Enc;
  summary: string;
  point: string;
  visible: readonly string[];
  hidden: readonly string[];
};

export type KeyItem = {
  label: string;
  since: number;
  color: string;
};

export const BLUE = "#577C99";
export const CLAY = "#D15A40";
export const SAGE = "#769578";
export const MUSTARD = "#E0B54D";

export const VIEW = { w: 1000, h: 318 } as const;

export const PHASES: ReadonlyArray<{ id: PhaseId; label: string; mark: string; from: number; to: number }> = [
  { id: "tcp", label: "TCP接続", mark: "①", from: 0, to: 3 },
  { id: "hello", label: "Helloと鍵共有", mark: "②", from: 3, to: 7 },
  { id: "server", label: "サーバーの証明", mark: "③", from: 7, to: 10 },
  { id: "verify", label: "検証と完了", mark: "④", from: 10, to: 13 },
  { id: "http", label: "HTTP通信", mark: "⑤", from: 13, to: 19 },
];

export const STEPS: readonly TlsStep[] = [
  {
    id: 1,
    phase: "tcp",
    title: "TCP SYN で接続を開始",
    dir: "right",
    message: "TCP SYN",
    enc: "plain",
    summary: "ブラウザは Web サーバーの 443 番ポートへ、TCP 接続の開始を知らせる SYN パケットを送ります。",
    point: "TCP はまだ土台づくりの段階で、TLS も暗号化も始まっていません。",
    visible: ["接続の開始（SYN）", "IPアドレスとポート番号"],
    hidden: [],
  },
  {
    id: 2,
    phase: "tcp",
    title: "サーバーが SYN-ACK で応答",
    dir: "left",
    message: "TCP SYN-ACK",
    enc: "plain",
    summary: "Web サーバーが「接続要求を受け取りました」という SYN-ACK をブラウザへ返します。",
    point: "ここも TCP の手続きだけで、内容はすべて平文です。",
    visible: ["応答（SYN-ACK）", "IPアドレスとポート番号"],
    hidden: [],
  },
  {
    id: 3,
    phase: "tcp",
    title: "TCP ACK で 3ウェイハンドシェイク完了",
    dir: "right",
    message: "TCP ACK",
    enc: "plain",
    summary: "ブラウザが ACK を返し、TCP 接続が確立します。この上で TLS のハンドシェイクが始まります。",
    point: "TCP が確立した時点では、まだ何も暗号化されていません。",
    visible: ["確認応答（ACK）", "TCP 接続が確立したこと"],
    hidden: [],
  },
  {
    id: 4,
    phase: "hello",
    title: "ClientHello を送信",
    dir: "right",
    message: "ClientHello",
    enc: "plain",
    summary:
      "ブラウザは、対応している暗号スイートの一覧、乱数、使い捨ての ECDH 公開鍵、接続したいサーバー名（SNI）などを ClientHello として送ります。",
    point: "このメッセージは平文です。TLS 1.3 でも、通常は SNI（サーバー名）が経路上から見えます。",
    visible: ["SNI（サーバー名）", "暗号スイートの一覧", "乱数", "ブラウザのECDH公開鍵"],
    hidden: ["ブラウザのECDH秘密鍵"],
  },
  {
    id: 5,
    phase: "hello",
    title: "ServerHello を返信",
    dir: "left",
    message: "ServerHello",
    enc: "plain",
    summary: "サーバーは、採用する暗号スイート、乱数、自分の使い捨ての ECDH 公開鍵を ServerHello として返します。",
    point: "ServerHello も平文です。これで双方が「相手の ECDH 公開鍵」を手にしました。",
    visible: ["採用された暗号スイート", "乱数", "サーバーの ECDH 公開鍵"],
    hidden: ["サーバーの ECDH 秘密鍵", "サーバー証明書（まだ送られていない）"],
  },
  {
    id: 6,
    phase: "hello",
    title: "サーバーがハンドシェイク鍵を計算",
    dir: "local",
    at: "server",
    message: "サーバー内で計算",
    enc: "plain",
    summary:
      "サーバーは、自分の ECDH 秘密鍵とブラウザの ECDH 公開鍵を組み合わせ、共有秘密を計算します。そこからハンドシェイク用の共通鍵を導きます。",
    point: "ネットワークには何も流れません。計算はサーバーの内部だけで行われます。",
    visible: ["この手順では通信なし", "既出のECDH公開鍵"],
    hidden: ["サーバーのECDH秘密鍵", "共有秘密とハンドシェイク鍵"],
  },
  {
    id: 7,
    phase: "hello",
    title: "ブラウザが同じハンドシェイク鍵を計算",
    dir: "local",
    at: "browser",
    message: "ブラウザ内で計算",
    enc: "plain",
    summary:
      "ブラウザも、自分の ECDH 秘密鍵とサーバーの ECDH 公開鍵から同じ共有秘密を計算し、同じハンドシェイク鍵を導きます。",
    point:
      "ECDH は、公開鍵を交換するだけで双方が同じ鍵にたどり着ける仕組みです。鍵そのものは一度もネットワークを通りません。使い捨ての鍵を使うため、あとでサーバーの長期秘密鍵が漏れても過去の通信は復号できません（前方秘匿性）。",
    visible: ["この手順では通信なし"],
    hidden: ["ブラウザの ECDH 秘密鍵", "共有秘密とハンドシェイク鍵"],
  },
  {
    id: 8,
    phase: "server",
    title: "EncryptedExtensions と Certificate を送信",
    dir: "left",
    message: "EE + Certificate",
    enc: "handshake",
    summary:
      "サーバーは、拡張情報（EncryptedExtensions）と、サーバー証明書＋中間 CA 証明書のチェーンを、ハンドシェイク鍵で暗号化して送ります。",
    point: "TLS 1.3 では証明書も暗号化されます。TLS 1.2 では証明書が平文で流れていました。",
    visible: ["暗号化されたデータがあること", "おおよそのデータ量"],
    hidden: ["サーバー証明書の中身", "中間 CA 証明書", "拡張情報"],
  },
  {
    id: 9,
    phase: "server",
    title: "CertificateVerify（秘密鍵による署名）を送信",
    dir: "left",
    message: "CertificateVerify",
    enc: "handshake",
    summary:
      "サーバーは、ここまでのハンドシェイクの内容に対して、サーバー証明書に対応する秘密鍵でデジタル署名を作り、CertificateVerify として送ります。これもハンドシェイク鍵で暗号化されます。",
    point: "署名の作成には秘密鍵を使います。秘密鍵を持つ者だけが正しい署名を作れるので、「証明書の正規の持ち主」であることを示せます。",
    visible: ["暗号化されたデータがあること"],
    hidden: ["署名の中身", "サーバーの秘密鍵（送られない）"],
  },
  {
    id: 10,
    phase: "server",
    title: "サーバーの Finished を送信",
    dir: "left",
    message: "Finished（サーバー）",
    enc: "handshake",
    summary: "サーバーは、ここまでのハンドシェイク全体が改ざんされていないことを確かめるための検証データ（Finished）を送ります。",
    point: "ハンドシェイク鍵を正しく共有できたこと、途中で内容が書き換えられていないことを相手に示します。",
    visible: ["暗号化されたデータがあること"],
    hidden: ["検証データの中身"],
  },
  {
    id: 11,
    phase: "verify",
    title: "ブラウザが証明書チェーンを検証",
    dir: "local",
    at: "browser",
    message: "ブラウザ内で検証",
    enc: "plain",
    summary:
      "ブラウザは、サーバー証明書の署名を中間 CA の公開鍵で検証し、中間 CA 証明書の署名を、内蔵ルート証明書ストアにあるルート CA の公開鍵で検証します。有効期限と、アクセス先のドメイン名が証明書と一致するかも確認します。",
    point: "署名の検証には、署名した側（CA）の公開鍵を使います。公開鍵は誰でも知ってよい情報なので、ルート証明書としてあらかじめ配布されています。",
    visible: ["この手順では通信なし"],
    hidden: ["検証の成否（経路上からは分からない）"],
  },
  {
    id: 12,
    phase: "verify",
    title: "CertificateVerify の署名を検証",
    dir: "local",
    at: "browser",
    message: "ブラウザ内で検証",
    enc: "plain",
    summary:
      "ブラウザは、CertificateVerify の署名を、サーバー証明書に書かれたサーバーの公開鍵で検証します。検証に成功すれば、相手が証明書の正規の持ち主、つまり本物のサーバーだと確定します。",
    point: "証明書の検証で「この公開鍵は本物のサーバーのもの」、署名の検証で「相手はその公開鍵に対応する秘密鍵を持っている」と分かります。",
    visible: ["この手順では通信なし"],
    hidden: ["検証の成否"],
  },
  {
    id: 13,
    phase: "verify",
    title: "ブラウザの Finished を送信",
    dir: "right",
    message: "Finished（ブラウザ）",
    enc: "handshake",
    summary: "ブラウザも Finished を送り、ハンドシェイクが改ざんなく完了したことをサーバーに伝えます。",
    point: "これで TLS ハンドシェイクは完了です。",
    visible: ["暗号化されたデータがあること"],
    hidden: ["検証データの中身"],
  },
  {
    id: 14,
    phase: "http",
    title: "サーバーが HTTP 本文用の共通鍵を導出",
    dir: "local",
    at: "server",
    message: "サーバー内で導出",
    enc: "plain",
    summary: "サーバーは、共有秘密から HTTP の本文を暗号化するための共通鍵（アプリケーションデータ鍵）を導きます。",
    point: "ハンドシェイク用の鍵とは別の鍵を使います。用途ごとに鍵を分けることで安全性を高めます。",
    visible: ["この手順では通信なし"],
    hidden: ["アプリケーションデータ鍵"],
  },
  {
    id: 15,
    phase: "http",
    title: "ブラウザも同じ共通鍵を導出",
    dir: "local",
    at: "browser",
    message: "ブラウザ内で導出",
    enc: "plain",
    summary: "ブラウザも同じ手順で、同じアプリケーションデータ鍵を導きます。",
    point: "双方だけが同じ鍵を持っている状態になりました。",
    visible: ["この手順では通信なし"],
    hidden: ["アプリケーションデータ鍵"],
  },
  {
    id: 16,
    phase: "http",
    title: "HTTP リクエストを暗号化して送信",
    dir: "right",
    message: "HTTPリクエスト",
    enc: "app",
    summary:
      "ブラウザは、HTTP リクエスト（URL のパス、Cookie、ヘッダーなど）をアプリケーションデータ鍵で暗号化して送ります。AES-GCM などの共通鍵暗号（AEAD）を使い、暗号化と同時に改ざん検知も行います。",
    point: "共通鍵暗号は公開鍵暗号より高速なので、本文の暗号化に使われます。",
    visible: ["暗号化されたデータがあること", "データ量とタイミング", "接続先のIPアドレス"],
    hidden: ["URL のパスやクエリ", "Cookie・ヘッダー", "リクエスト本文"],
  },
  {
    id: 17,
    phase: "http",
    title: "サーバーが復号してリクエストを処理",
    dir: "local",
    at: "server",
    message: "サーバー内で復号",
    enc: "plain",
    summary: "サーバーは、同じアプリケーションデータ鍵でリクエストを復号し、内容を処理します。",
    point: "復号の途中で改ざんが見つかれば、その通信は破棄されます。",
    visible: ["この手順では通信なし"],
    hidden: ["復号されたリクエストの内容"],
  },
  {
    id: 18,
    phase: "http",
    title: "HTTP レスポンスを暗号化して送信",
    dir: "left",
    message: "HTTPレスポンス",
    enc: "app",
    summary: "サーバーは、HTTP レスポンス（Web ページの内容など）を同じアプリケーションデータ鍵で暗号化して返します。",
    point: "ここでも経路上には暗号文しか流れません。",
    visible: ["暗号化されたデータがあること", "データ量とタイミング"],
    hidden: ["レスポンスのヘッダー", "Web ページの内容"],
  },
  {
    id: 19,
    phase: "http",
    title: "ブラウザが復号してページを表示",
    dir: "local",
    at: "browser",
    message: "ブラウザ内で復号",
    enc: "plain",
    summary: "ブラウザは、同じアプリケーションデータ鍵でレスポンスを復号し、Web ページを表示します。以降のやり取りも同じ鍵で暗号化されます。",
    point: "接続先の IP アドレスやデータ量は見えますが、やり取りの中身は双方の共通鍵がなければ読めません。",
    visible: ["この手順では通信なし"],
    hidden: ["表示されるページの内容"],
  },
];

export const BROWSER_KEYS: readonly KeyItem[] = [
  { label: "ECDH 秘密鍵（使い捨て）", since: 4, color: CLAY },
  { label: "ECDH 公開鍵", since: 4, color: BLUE },
  { label: "サーバーの ECDH 公開鍵", since: 5, color: BLUE },
  { label: "ハンドシェイク鍵", since: 7, color: MUSTARD },
  { label: "サーバー証明書チェーン", since: 8, color: SAGE },
  { label: "アプリデータ鍵", since: 15, color: SAGE },
];

export const SERVER_KEYS: readonly KeyItem[] = [
  { label: "サーバー証明書＋秘密鍵", since: 0, color: CLAY },
  { label: "ブラウザの ECDH 公開鍵", since: 4, color: BLUE },
  { label: "ECDH 秘密鍵（使い捨て）", since: 5, color: CLAY },
  { label: "ECDH 公開鍵", since: 5, color: BLUE },
  { label: "ハンドシェイク鍵", since: 6, color: MUSTARD },
  { label: "アプリデータ鍵", since: 14, color: SAGE },
];

export const EAVESDROP_ROWS: readonly (readonly string[])[] = [
  ["TCP 接続", "IP アドレス、ポート番号、接続の開始", "（まだアプリのデータなし）"],
  ["ClientHello / ServerHello", "SNI（サーバー名）、暗号スイート、乱数、双方の ECDH 公開鍵", "双方の ECDH 秘密鍵、導出される共通鍵"],
  ["サーバーの証明（Certificate など）", "暗号化されたデータがあること、おおよその量", "証明書の中身、署名、検証データ"],
  ["HTTP リクエスト / レスポンス", "暗号化されたデータがあること、量、タイミング", "URL のパス、Cookie、ヘッダー、本文、ページの内容"],
];

export const CRYPTO_ROWS: readonly (readonly string[])[] = [
  ["鍵共有（ECDH）", "自分の秘密鍵＋相手の公開鍵", "公開鍵だけを交換し、双方が手元で同じ共通鍵を計算する。鍵そのものは送らない"],
  ["デジタル署名の作成", "署名する側の秘密鍵", "CA が証明書に署名する。サーバーが CertificateVerify でハンドシェイク内容に署名する"],
  ["デジタル署名の検証", "署名した側の公開鍵", "CA の公開鍵で証明書を、サーバー証明書内の公開鍵で CertificateVerify を検証する"],
  ["共通鍵暗号（AES-GCM など）", "双方が共有する同じ鍵", "ハンドシェイク後半と HTTP 本文を高速に暗号化し、改ざんも検知する"],
];

export const ENC_LABEL: Record<Enc, string> = {
  plain: "平文（暗号化なし）",
  handshake: "ハンドシェイク鍵で暗号化",
  app: "アプリデータ鍵で暗号化",
};

export function phaseOf(index: number): number {
  const found = PHASES.findIndex((phase) => index >= phase.from && index < phase.to);
  if (found < 0) throw new Error(`区間がありません: ${index}`);
  return found;
}

export function encColor(enc: Enc): string {
  if (enc === "plain") return BLUE;
  if (enc === "handshake") return MUSTARD;
  return SAGE;
}

function validateContent(): void {
  if (STEPS.length !== 19) throw new Error(`手順は19である必要があります（実際: ${STEPS.length}）`);
  const counts = PHASES.map(() => 0);
  STEPS.forEach((step, index) => {
    counts[phaseOf(index)] += 1;
    if (step.id !== index + 1) throw new Error(`手順番号がずれています: ${index + 1}`);
    if (PHASES[phaseOf(index)]?.id !== step.phase) throw new Error(`区間と手順が一致しません: ${index + 1}`);
    if (!step.title || !step.summary || !step.point || !step.message) throw new Error(`手順の文章が空です: ${index + 1}`);
    if (step.dir === "local") {
      if (step.at !== "browser" && step.at !== "server") throw new Error(`内部処理の場所がありません: ${index + 1}`);
    } else if (step.at) {
      throw new Error(`通信手順に内部処理の場所があります: ${index + 1}`);
    }
    if (step.visible.length === 0) throw new Error(`見えるものが空です: ${index + 1}`);
  });
  if (counts.join(",") !== "3,4,3,3,6") throw new Error(`区間の手数は3,4,3,3,6です（実際: ${counts.join(",")}）`);
}

validateContent();
