export const NODE_ORDER = ["web", "dns", "ra", "ica", "rca"] as const;
export type NodeId = (typeof NODE_ORDER)[number];
export type PhaseId = "key" | "dcv" | "sign" | "install";
export type Via = "self" | "line" | "top" | "diag";
export type Pt = { x: number; y: number };

export const VIEW = { w: 1060, h: 416 } as const;

export const NODES: Record<NodeId, { x: number; y: number; w: number; h: number; label: string; sub: string }> = {
  web: { x: 16, y: 48, w: 250, h: 212, label: "Webサーバー", sub: "運用者 / example.com" },
  dns: { x: 16, y: 292, w: 250, h: 112, label: "DNS", sub: "ドメイン管理（権威DNS）" },
  ra: { x: 344, y: 48, w: 196, h: 212, label: "RA（登録局）", sub: "受付・審査" },
  ica: { x: 594, y: 48, w: 210, h: 212, label: "中間CA（認証局）", sub: "発行・署名" },
  rca: { x: 858, y: 48, w: 186, h: 212, label: "ルートCA（認証局）", sub: "信頼の起点" },
};

export const PHASES: ReadonlyArray<{ id: PhaseId; label: string; mark: string; from: number; to: number }> = [
  { id: "key", label: "鍵生成・申請", mark: "①", from: 0, to: 3 },
  { id: "dcv", label: "ドメイン確認", mark: "②", from: 3, to: 7 },
  { id: "sign", label: "署名・発行", mark: "③", from: 7, to: 10 },
  { id: "install", label: "受領・配置", mark: "④", from: 10, to: 12 },
];

export type CertStep = {
  phase: PhaseId;
  phaseLabel: string;
  title: string;
  from: NodeId;
  to: NodeId;
  via: Via;
  packet: string;
  summary: string;
  sent: string;
  stays: string;
  point: string;
};

export const STEPS: readonly CertStep[] = [
  {
    phase: "key",
    phaseLabel: "① 鍵生成・申請",
    title: "Webサーバーで秘密鍵と公開鍵のペアを生成",
    from: "web",
    to: "web",
    via: "self",
    packet: "鍵ペア生成",
    summary:
      "HTTPSを始める準備として、Webサーバーの中で公開鍵暗号の鍵ペア（秘密鍵と公開鍵）を作ります。2つの鍵は数学的に対になっていて、片方で処理したことはもう片方で確かめられます。",
    sent: "なし（サーバー内部の処理）",
    stays: "秘密鍵・公開鍵の両方（秘密鍵はこの先も一度も外に出ません）",
    point: "秘密鍵はサーバーだけが持つ「本人である証拠」です。漏れると第三者がサーバーになりすませてしまいます。",
  },
  {
    phase: "key",
    phaseLabel: "① 鍵生成・申請",
    title: "CSR（証明書署名要求）を作成",
    from: "web",
    to: "web",
    via: "self",
    packet: "CSR作成",
    summary:
      "公開鍵と、ドメイン名（example.com）などの申請情報をまとめた申請書「CSR」を作ります。CSR全体にサーバーの秘密鍵で署名し、「この公開鍵に対応する秘密鍵を私が持っている」ことを証明します。",
    sent: "なし（サーバー内部の処理）",
    stays: "秘密鍵（CSRには含まれません）",
    point: "CSRに入るのは公開鍵です。秘密鍵は署名を作るために使うだけで、CSRの中身には入りません。",
  },
  {
    phase: "key",
    phaseLabel: "① 鍵生成・申請",
    title: "CSRをRAへ送って発行を申請",
    from: "web",
    to: "ra",
    via: "line",
    packet: "CSR",
    summary:
      "作ったCSRを認証局の受付窓口であるRA（登録局）へ送り、証明書の発行を申請します。送るのはCSRだけで、秘密鍵はサーバーの中に残したままです。",
    sent: "CSR（サーバー公開鍵＋ドメイン名などの申請情報＋サーバー秘密鍵による署名）",
    stays: "秘密鍵",
    point: "認証局は秘密鍵を受け取りません。証明書の発行に必要なのは公開鍵だけです。",
  },
  {
    phase: "dcv",
    phaseLabel: "② ドメイン確認（DNS-01の例）",
    title: "RAがドメイン所有確認（DCV）のチャレンジ値を通知",
    from: "ra",
    to: "web",
    via: "line",
    packet: "チャレンジ値",
    summary:
      "RAは、申請者が本当にそのドメインを管理しているかを確かめる必要があります（DCV：ドメイン所有確認）。そのために、使い捨ての確認用の値（チャレンジ値）を申請者へ伝えます。",
    sent: "チャレンジ値（確認用のランダムな値）",
    stays: "秘密鍵・CSR",
    point: "確認方法には、DNSにTXTレコードを置くDNS-01や、Webサーバーの決まったパスにファイルを置くHTTP-01などがあります。ここではDNS-01を追います。",
  },
  {
    phase: "dcv",
    phaseLabel: "② ドメイン確認（DNS-01の例）",
    title: "DNSに確認用トークンをTXTレコードとして登録",
    from: "web",
    to: "dns",
    via: "line",
    packet: "トークン登録",
    summary:
      "Webサーバーの運用者は、チャレンジ値から作った確認用トークンを、自分のドメインのDNSにTXTレコード（_acme-challenge.example.com）として登録します。",
    sent: "確認用トークン（TXTレコード）",
    stays: "秘密鍵・CSR",
    point: "DNSのレコードを書き換えられるのはドメインの管理者だけです。だから、レコードを置けたことが「ドメインを管理している」証拠になります。",
  },
  {
    phase: "dcv",
    phaseLabel: "② ドメイン確認（DNS-01の例）",
    title: "RAがDNSへ確認用トークンを問い合わせ",
    from: "ra",
    to: "dns",
    via: "diag",
    packet: "トークン照会",
    summary: "RAは、申請されたドメインのDNSに対して、_acme-challenge.example.com のTXTレコードを問い合わせます。",
    sent: "TXTレコードの問い合わせ",
    stays: "秘密鍵（Webサーバー内）",
    point: "RAは申請者の言うことを信じるのではなく、第三者でも確認できるDNSの情報を自分で見に行きます。",
  },
  {
    phase: "dcv",
    phaseLabel: "② ドメイン確認（DNS-01の例）",
    title: "DNSがトークンを返答し、ドメイン所有の確認が完了",
    from: "dns",
    to: "ra",
    via: "diag",
    packet: "トークン返答",
    summary:
      "DNSがTXTレコードの確認用トークンをRAへ返します。RAは、それが通知したチャレンジ値から期待される値と一致するかを確かめます。一致すれば、申請者がドメインを管理していることが確認できます。",
    sent: "確認用トークン（TXTレコードの値）",
    stays: "秘密鍵（Webサーバー内）",
    point: "確認が済んだTXTレコードは、あとで削除して構いません。",
  },
  {
    phase: "sign",
    phaseLabel: "③ 署名・発行",
    title: "RAが中間CAへ「審査OK・発行してよい」と伝える",
    from: "ra",
    to: "ica",
    via: "line",
    packet: "発行指示",
    summary:
      "ドメイン所有の確認とCSRの署名の検証が済むと、RAは中間CAへ審査結果と発行の指示を渡します。受付と審査はRA、発行と署名はCA、という役割分担です。",
    sent: "審査結果（OK）とCSRの内容",
    stays: "秘密鍵（Webサーバー内）",
    point: "組織の実在確認などを行う証明書では、RAの審査がより詳しくなります。無料のドメイン認証型では、ここまでの確認が自動で行われることがほとんどです。",
  },
  {
    phase: "sign",
    phaseLabel: "③ 署名・発行",
    title: "中間CAが申請者の公開鍵に、中間CAの秘密鍵で署名",
    from: "ica",
    to: "ica",
    via: "self",
    packet: "CA秘密鍵で署名",
    summary:
      "中間CAは、CSRに入っていた申請者の公開鍵と、ドメイン名・発行者・有効期限などの情報をまとめて証明書の本体にし、中間CA自身の秘密鍵でデジタル署名します。こうしてX.509形式のサーバー証明書ができます。",
    sent: "なし（中間CA内部の処理）",
    stays: "申請者の秘密鍵（Webサーバー内）／中間CAの秘密鍵（中間CA内）",
    point: "署名されるのは申請者の「公開鍵」、署名に使うのは中間CAの「秘密鍵」です。この2点は取り違えやすいところです。",
  },
  {
    phase: "sign",
    phaseLabel: "③ 署名・発行（信頼の連鎖）",
    title: "ルートCAは事前に、中間CAの公開鍵へルートCAの秘密鍵で署名済み",
    from: "rca",
    to: "ica",
    via: "line",
    packet: "中間CA証明書",
    summary:
      "中間CAの公開鍵が本物だと示すために、ルートCAは今回の申請より前に、中間CAの公開鍵と中間CAの情報にルートCAの秘密鍵で署名した「中間CA証明書」を発行しています。この手順は、その事前の関係を振り返るものです。",
    sent: "中間CA証明書（中間CAの公開鍵＋情報＋ルートCAの秘密鍵による署名）",
    stays: "ルートCAの秘密鍵（厳重にオフラインで保管）",
    point: "ここでも「署名されるのは公開鍵」「署名するのは秘密鍵」です。ルートCA → 中間CA → サーバー証明書、と署名がつながることを証明書チェーン（信頼の連鎖）と呼びます。",
  },
  {
    phase: "install",
    phaseLabel: "④ 受領・配置",
    title: "中間CAがサーバー証明書と中間CA証明書を返す",
    from: "ica",
    to: "web",
    via: "top",
    packet: "証明書チェーン",
    summary: "中間CAは、発行したサーバー証明書と、証明書チェーンを組み立てるための中間CA証明書を申請者へ返します。",
    sent: "サーバー証明書＋中間CA証明書（チェーン）",
    stays: "秘密鍵（Webサーバー内で保管したまま）",
    point: "証明書は公開してよい情報です。中身は公開鍵と情報、そしてCAの署名なので、誰に見られても問題ありません。",
  },
  {
    phase: "install",
    phaseLabel: "④ 受領・配置",
    title: "証明書チェーンと秘密鍵をWebサーバーに設定",
    from: "web",
    to: "web",
    via: "self",
    packet: "配置",
    summary:
      "Webサーバーに、受け取ったサーバー証明書と中間CA証明書、そして最初から保管していた秘密鍵を設定します。これでHTTPSの待ち受け準備が整います。",
    sent: "なし（サーバー内部の設定）",
    stays: "秘密鍵・サーバー証明書・中間CA証明書",
    point: "接続してきたブラウザには証明書チェーンを送り、ブラウザはルートCAまで署名をたどって本物かどうかを確かめます。秘密鍵は通信の中で自分がサーバー本人だと証明するために使います。",
  },
];

export const KEY_ROWS: readonly (readonly string[])[] = [
  ["サーバーの秘密鍵", "Webサーバー", "CSRへの署名（公開鍵の所有証明）、HTTPS通信でサーバー本人であることの証明", "サーバー内のみ。決して外に出さない"],
  ["サーバーの公開鍵", "Webサーバー", "サーバー証明書に載せられ、ブラウザがサーバーの署名を確かめるのに使う", "CSRと証明書に含まれ、公開される"],
  ["中間CAの秘密鍵", "中間CA", "サーバー証明書へのデジタル署名", "中間CA内で厳重に管理"],
  ["中間CAの公開鍵", "中間CA", "中間CA証明書に載せられ、ブラウザがサーバー証明書の署名を確かめるのに使う", "中間CA証明書に含まれ、公開される"],
  ["ルートCAの秘密鍵", "ルートCA", "中間CA証明書へのデジタル署名", "オフラインで厳重に保管"],
  ["ルートCAの公開鍵", "ルートCA", "ブラウザやOSに事前登録され、中間CA証明書の署名を確かめる信頼の起点", "ルートCA証明書として配布"],
];

export const ROLE_ROWS: ReadonlyArray<{ lead: string; title: string; detail: string }> = [
  {
    lead: "RA",
    title: "登録局（Registration Authority）",
    detail: "申請の受付、CSRの確認、ドメイン所有確認（DCV）などの審査を担当します。審査に通ったらCAへ発行を依頼します。自分では署名しません。",
  },
  {
    lead: "中間CA",
    title: "中間認証局（Intermediate CA）",
    detail: "審査を通った申請について、申請者の公開鍵と情報に自分の秘密鍵で署名し、サーバー証明書を発行します。実際の発行はルートCAではなく中間CAが行うのが一般的です。",
  },
  {
    lead: "ルートCA",
    title: "ルート認証局（Root CA）",
    detail: "信頼の起点です。事前に中間CAの公開鍵へ自分の秘密鍵で署名して中間CA証明書を発行します。ルートCA自身の証明書はブラウザやOSにあらかじめ登録されています。",
  },
];

export const DCV_ROWS: readonly (readonly string[])[] = [
  ["DNS-01（この図の例）", "ドメインのDNSのTXTレコード（_acme-challenge.example.com）", "TXTレコードに期待どおりのトークンがあるか"],
  ["HTTP-01", "Webサーバーの決まったパス（http://example.com/.well-known/…）のファイル", "そのURLから期待どおりのトークンが取得できるか"],
];

export function phaseOf(index: number): number {
  const found = PHASES.findIndex((phase) => index >= phase.from && index < phase.to);
  if (found < 0) throw new Error(`区間がありません: ${index}`);
  return found;
}

export function hopPoints(step: CertStep): { a: Pt; b: Pt; c?: Pt } {
  const W = NODES.web;
  const D = NODES.dns;
  const R = NODES.ra;
  const I = NODES.ica;
  const O = NODES.rca;
  if (step.from === "web" && step.to === "ra") return { a: { x: W.x + W.w, y: 128 }, b: { x: R.x, y: 128 } };
  if (step.from === "ra" && step.to === "web") return { a: { x: R.x, y: 184 }, b: { x: W.x + W.w, y: 184 } };
  if (step.from === "web" && step.to === "dns") return { a: { x: 96, y: W.y + W.h }, b: { x: 96, y: D.y } };
  if (step.from === "ra" && step.to === "dns") return { a: { x: R.x + 20, y: R.y + R.h }, b: { x: D.x + D.w, y: D.y + 40 } };
  if (step.from === "dns" && step.to === "ra") return { a: { x: D.x + D.w, y: D.y + D.h - 22 }, b: { x: R.x + 96, y: R.y + R.h } };
  if (step.from === "ra" && step.to === "ica") return { a: { x: R.x + R.w, y: 154 }, b: { x: I.x, y: 154 } };
  if (step.from === "rca" && step.to === "ica") return { a: { x: O.x, y: 154 }, b: { x: I.x + I.w, y: 154 } };
  if (step.from === "ica" && step.to === "web") {
    return { a: { x: (I.x + I.x + I.w) / 2, y: I.y }, b: { x: (W.x + W.x + W.w) / 2, y: W.y }, c: { x: 420, y: 6 } };
  }
  return { a: { x: 0, y: 0 }, b: { x: 0, y: 0 } };
}

export function pointOn(path: { a: Pt; b: Pt; c?: Pt }, t: number): Pt {
  if (!path.c) return { x: path.a.x + (path.b.x - path.a.x) * t, y: path.a.y + (path.b.y - path.a.y) * t };
  const u = 1 - t;
  return {
    x: u * u * path.a.x + 2 * u * t * path.c.x + t * t * path.b.x,
    y: u * u * path.a.y + 2 * u * t * path.c.y + t * t * path.b.y,
  };
}

export function pathD(path: { a: Pt; b: Pt; c?: Pt }): string {
  if (!path.c) return `M ${path.a.x} ${path.a.y} L ${path.b.x} ${path.b.y}`;
  return `M ${path.a.x} ${path.a.y} Q ${path.c.x} ${path.c.y} ${path.b.x} ${path.b.y}`;
}

function validateContent(): void {
  if (STEPS.length !== 12) throw new Error(`手順は12である必要があります（実際: ${STEPS.length}）`);
  const counts = PHASES.map(() => 0);
  STEPS.forEach((step, index) => {
    counts[phaseOf(index)] += 1;
    if (PHASES[phaseOf(index)]?.id !== step.phase) throw new Error(`区間と手順が一致しません: ${index + 1}`);
    if (!step.title || !step.summary || !step.sent || !step.stays || !step.point || !step.packet) {
      throw new Error(`手順の文章が空です: ${index + 1}`);
    }
    if (step.via === "self") {
      if (step.from !== step.to) throw new Error(`内部処理なのに相手がいます: ${index + 1}`);
      return;
    }
    if (step.from === step.to) throw new Error(`通信なのに同一ノードです: ${index + 1}`);
    const path = hopPoints(step);
    for (const t of [0, 0.5, 1]) {
      const point = pointOn(path, t);
      if (point.x < 0 || point.x > VIEW.w || point.y < 0 || point.y > VIEW.h) {
        throw new Error(`矢印が図の外です: ${index + 1}`);
      }
    }
  });
  if (counts.join(",") !== "3,4,3,2") throw new Error(`区間の手数は3,4,3,2です（実際: ${counts.join(",")}）`);
}

validateContent();
