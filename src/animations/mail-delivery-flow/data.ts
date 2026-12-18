export const NODE_ORDER = ["alice", "msa", "dns", "mx", "bob"] as const;
export type NodeId = (typeof NODE_ORDER)[number];
export type Guard = "plain" | "tls" | "handshake";
export type MailProto = "imap" | "pop3";

export const VIEW = { w: 1040, h: 120 } as const;
export const BOX = { y: 36, w: 136, h: 76, header: 18 } as const;

export const NODES: Record<NodeId, { x: number; name: string; addr: string; role: string }> = {
  alice: { x: 16, name: "送信者PC", addr: "alice@example.com", role: "MUA" },
  msa: { x: 234, name: "送信側サーバ", addr: "mail.example.com", role: "MSA・MTA" },
  dns: { x: 452, name: "DNSサーバ", addr: "MXレコード解決", role: "DNS" },
  mx: { x: 670, name: "受信側サーバ", addr: "mx.sample.jp", role: "MTA・Box" },
  bob: { x: 888, name: "受信者PC", addr: "bob@sample.jp", role: "MUA" },
};

export const GUARD_LABEL: Record<Guard, string> = {
  plain: "平文",
  tls: "TLS",
  handshake: "TLS開始",
};

export const PHASES = [
  { id: "submit", label: "送信投稿", mark: "①", proto: "SMTP 587", from: 0, to: 18 },
  { id: "dns", label: "宛先検索", mark: "②", proto: "DNS MX", from: 18, to: 20 },
  { id: "relay", label: "サーバ間転送", mark: "③", proto: "SMTP 25", from: 20, to: 36 },
  { id: "fetch", label: "受信取得", mark: "④", proto: "IMAP 993 / POP3 995", from: 36, to: 38 },
] as const;

type Copy = {
  port: string;
  tag: string;
  title: string;
  command: string;
  summary: string;
  meaning: string;
  point: string;
};

type Step = Copy & {
  from: NodeId;
  to: NodeId;
  guard: Guard;
  pop3?: Copy;
};

export type ResolvedStep = Copy & {
  index: number;
  from: NodeId;
  to: NodeId;
  guard: Guard;
};

const SMTP = "SMTP 587";
const DNS = "DNS 53";
const MX = "SMTP 25";

export const STEPS: readonly Step[] = [
  {
    from: "alice",
    to: "msa",
    guard: "plain",
    port: SMTP,
    tag: "SYN",
    title: "投稿用ポートへ接続する",
    command: "TCP 587 接続",
    summary: "送信者のメールソフトが、587番へTCP接続を始めます。",
    meaning: "587番は、利用者がメールを預けるためのポートです。",
    point: "手紙の中身もパスワードも、この時点ではまだ送りません。",
  },
  {
    from: "msa",
    to: "alice",
    guard: "plain",
    port: SMTP,
    tag: "220",
    title: "サーバが準備完了を告げる",
    command: "220 mail.example.com ESMTP Ready",
    summary: "送信側サーバが、接続を受け付けたことを220で返します。",
    meaning: "220は準備ができたという挨拶です。ESMTP対応も分かります。",
    point: "挨拶のホスト名は、接続先を目で確かめる手がかりです。",
  },
  {
    from: "alice",
    to: "msa",
    guard: "plain",
    port: SMTP,
    tag: "EHLO",
    title: "クライアントが名乗る",
    command: "EHLO pc.example.com",
    summary: "EHLOで自分の名前を名乗り、使える機能の一覧を求めます。",
    meaning: "EHLOは、拡張されたSMTPで会話を始めるコマンドです。",
    point: "ここで名乗る名前は自己申告です。本人確認は次の認証です。",
  },
  {
    from: "msa",
    to: "alice",
    guard: "plain",
    port: SMTP,
    tag: "250",
    title: "使える機能の一覧が返る",
    command: "250-STARTTLS / 250-AUTH PLAIN LOGIN / 250 SIZE ...",
    summary: "暗号化、認証、サイズ上限を250の行で列挙します。",
    meaning: "250- は続きがある行です。最後の行だけ250のあとに空白が付きます。",
    point: "STARTTLSとAUTHが並んでいれば、暗号化してから認証できます。",
  },
  {
    from: "alice",
    to: "msa",
    guard: "plain",
    port: SMTP,
    tag: "TLS",
    title: "暗号化の開始を頼む",
    command: "STARTTLS",
    summary: "STARTTLSで、このTCP接続をTLSで包むよう求めます。",
    meaning: "ポートは587のままです。同じ接続の上で暗号化を始めます。",
    point: "暗号化に同意されないときは、パスワードを送らずに切ります。",
  },
  {
    from: "msa",
    to: "alice",
    guard: "handshake",
    port: SMTP,
    tag: "220",
    title: "TLSを始める準備ができた",
    command: "220 Ready to start TLS",
    summary: "サーバが220で同意し、続けてTLSのハンドシェイクが成立します。",
    meaning: "この220は、暗号化を始めてよいという返事です。",
    point: "この応答のあと、コマンドはTLSで暗号化されます。",
  },
  {
    from: "alice",
    to: "msa",
    guard: "tls",
    port: SMTP,
    tag: "AUTH",
    title: "利用者としてログインする",
    command: "AUTH LOGIN",
    summary: "AUTH LOGINで利用者IDとパスワードを送ります。",
    meaning: "IDとパスワードはこのコマンドの中で渡します。通信はTLSで保護されています。",
    point: "Base64は並びを変えるだけです。秘密を守るのは外側のTLSです。",
  },
  {
    from: "msa",
    to: "alice",
    guard: "tls",
    port: SMTP,
    tag: "235",
    title: "認証に成功した",
    command: "235 Authentication successful",
    summary: "サーバが235で、認証できたことを返します。",
    meaning: "235は認証の成功です。この接続ではaliceとして預けられます。",
    point: "失敗が何度も続く接続は、パスワードの試し打ちとして扱われます。",
  },
  {
    from: "alice",
    to: "msa",
    guard: "tls",
    port: SMTP,
    tag: "MAIL",
    title: "封筒の差出人を渡す",
    command: "MAIL FROM:<alice@example.com>",
    summary: "MAIL FROMで、配送に使う差出人を伝えます。",
    meaning: "画面に見えるFromとは別の、封筒の差出人（エンベロープFrom）です。",
    point: "届かなかったメールの戻り先にも、このアドレスを使います。",
  },
  {
    from: "msa",
    to: "alice",
    guard: "tls",
    port: SMTP,
    tag: "250",
    title: "差出人を受け付けた",
    command: "250 2.1.0 Ok",
    summary: "サーバが250で、その差出人を受け付けたと返します。",
    meaning: "250は成功です。2.1.0は差出人アドレスについての成功です。",
    point: "宛先と本文の検査は、まだこれからです。",
  },
  {
    from: "alice",
    to: "msa",
    guard: "tls",
    port: SMTP,
    tag: "RCPT",
    title: "封筒の宛先を渡す",
    command: "RCPT TO:<bob@sample.jp>",
    summary: "RCPT TOで、実際に届ける宛先を一つ伝えます。",
    meaning: "画面のToとは別の、封筒の宛先（エンベロープTo）です。",
    point: "複数人へ出すときは、このコマンドを人数ぶん繰り返します。",
  },
  {
    from: "msa",
    to: "alice",
    guard: "tls",
    port: SMTP,
    tag: "250",
    title: "宛先を受け付けた",
    command: "250 2.1.5 Ok",
    summary: "サーバが250で、その宛先への配送を引き受けます。",
    meaning: "2.1.5は宛先アドレスについての成功です。相手の箱はまだ未確認です。",
    point: "届かなければ、このあと差出人へエラーメールが戻ります。",
  },
  {
    from: "alice",
    to: "msa",
    guard: "tls",
    port: SMTP,
    tag: "DATA",
    title: "本文を送ると宣言する",
    command: "DATA",
    summary: "DATAと送り、手紙の中身に進むことを宣言します。",
    meaning: "サーバが許可するまで、ヘッダーや本文は送りません。",
    point: "宛先が先に確定するので、サイズの上限をここで判断できます。",
  },
  {
    from: "msa",
    to: "alice",
    guard: "tls",
    port: SMTP,
    tag: "354",
    title: "本文の入力を促す",
    command: "354 End data with <CR><LF>.<CR><LF>",
    summary: "354で、終わりは行頭にピリオドだけの行だと指示します。",
    meaning: "354は続きを待っている返事です。成功を表す250とは役割が違います。",
    point: "本文の行頭がピリオドのときは、送る側が一時的にピリオドを重ねます。",
  },
  {
    from: "alice",
    to: "msa",
    guard: "tls",
    port: SMTP,
    tag: "本文",
    title: "ヘッダーと本文を送る",
    command: "From / To / Subject / 空行 / 本文 / .",
    summary: "見える差出人、宛先、件名、空行、本文を送り、ピリオドで終えます。",
    meaning: "空行の前がヘッダー、後ろが本文です。ここのFromとToは表示用です。",
    point: "表示用のFromは書き換えやすいので、受信側は封筒や署名と照らします。",
  },
  {
    from: "msa",
    to: "alice",
    guard: "tls",
    port: SMTP,
    tag: "250",
    title: "配送待ちの列に入った",
    command: "250 2.0.0 Ok: queued",
    summary: "サーバが受け取り、配送の待ち行列へ載せます。",
    meaning: "queuedは、このサーバが預かった印です。相手への配送はここからです。",
    point: "このときDKIM署名を付けると、受信側が改ざんの有無を確認できます。",
  },
  {
    from: "alice",
    to: "msa",
    guard: "tls",
    port: SMTP,
    tag: "QUIT",
    title: "会話の終了を告げる",
    command: "QUIT",
    summary: "QUITで、もう送るものはないと伝えます。",
    meaning: "サーバは、列に入ったメールを自分のペースで次へ送ります。",
    point: "認証が有効なのはこの接続だけです。次のメールは接続からやり直します。",
  },
  {
    from: "msa",
    to: "alice",
    guard: "tls",
    port: SMTP,
    tag: "221",
    title: "サーバが切断に応じる",
    command: "221 2.0.0 Bye",
    summary: "サーバが221で別れを告げ、TCP接続を閉じます。",
    meaning: "221はサービスを閉じる返事です。利用者から自分のサーバへの投稿はここまでです。",
    point: "待ち行列に入ったメールは、接続を切ったあとも配送が続きます。",
  },
  {
    from: "msa",
    to: "dns",
    guard: "plain",
    port: DNS,
    tag: "MX?",
    title: "宛先ドメインのMXを聞く",
    command: "sample.jp IN MX",
    summary: "送信側サーバがDNSへ、sample.jpのメールの受け取り先を聞きます。",
    meaning: "MXはメールの受け皿になるホスト名です。数字が小さいほど優先します。",
    point: "問い合わせは通常、平文のUDP 53です。答えの署名確認にはDNSSECを使います。",
  },
  {
    from: "dns",
    to: "msa",
    guard: "plain",
    port: DNS,
    tag: "MX",
    title: "受け皿の名前と住所が返る",
    command: "MX 10 mx.sample.jp / A 203.0.113.25",
    summary: "優先度10のmx.sample.jpと、そのIPv4アドレスが返ります。",
    meaning: "MXのホスト名を知り、AレコードでIPアドレス203.0.113.25を得ます。",
    point: "次の区間では、この住所へTCPの25番で接続します。",
  },
  {
    from: "msa",
    to: "mx",
    guard: "plain",
    port: MX,
    tag: "SYN",
    title: "受信側サーバへ接続する",
    command: "TCP 25 接続",
    summary: "送信側サーバが、MXのIPアドレスへTCPの25番で接続します。",
    meaning: "25番はメールサーバ同士の転送に使うポートです。",
    point: "利用者の投稿口である587番とは役割が違うので、口を分けて運用します。",
  },
  {
    from: "mx",
    to: "msa",
    guard: "plain",
    port: MX,
    tag: "220",
    title: "受信側が挨拶する",
    command: "220 mx.sample.jp ESMTP Ready",
    summary: "受信側サーバが220で、転送を受け付ける用意があると返します。",
    meaning: "挨拶にはホスト名mx.sample.jpが入ります。DNSで得た名前と照らします。",
    point: "この挨拶だけでは、相手が本物の受け皿である証明にはなりません。",
  },
  {
    from: "msa",
    to: "mx",
    guard: "plain",
    port: MX,
    tag: "EHLO",
    title: "送信側サーバが名乗る",
    command: "EHLO mail.example.com",
    summary: "EHLOで自分のホスト名を名乗り、相手の機能を尋ねます。",
    meaning: "サーバ間でも、暗号化や本文の形式を返事で確認してから進めます。",
    point: "名乗るホスト名は自己申告です。送信元の判定には、このあとSPFを使います。",
  },
  {
    from: "mx",
    to: "msa",
    guard: "plain",
    port: MX,
    tag: "250",
    title: "転送で使える機能が返る",
    command: "250-STARTTLS / 250 8BITMIME",
    summary: "STARTTLSと8BITMIMEが返ります。サーバ間では通常AUTHを出しません。",
    meaning: "250-の行は続きがあり、最後の250の行で一覧が終わります。",
    point: "転送相手は自社の利用者ではないので、宛先の検査で受け取りを決めます。",
  },
  {
    from: "msa",
    to: "mx",
    guard: "plain",
    port: MX,
    tag: "TLS",
    title: "転送路の暗号化を頼む",
    command: "STARTTLS",
    summary: "STARTTLSで、サーバ間の通信もTLSで包むよう求めます。",
    meaning: "相手が対応していれば暗号化します。これを日和見暗号化と呼びます。",
    point: "MTA-STSを使うと、受信ドメインがTLS必須と証明書の名前を公開できます。",
  },
  {
    from: "mx",
    to: "msa",
    guard: "handshake",
    port: MX,
    tag: "220",
    title: "サーバ間のTLSが成立する",
    command: "220 Ready to start TLS",
    summary: "受信側が220で同意し、TLSのハンドシェイクが終わります。",
    meaning: "ポートは25のまま、同じTCP接続の中身が暗号文になります。",
    point: "この応答のあと、SMTPコマンドは暗号化されます。",
  },
  {
    from: "msa",
    to: "mx",
    guard: "tls",
    port: MX,
    tag: "MAIL",
    title: "封筒の差出人を渡す",
    command: "MAIL FROM:<alice@example.com>",
    summary: "預かった封筒の差出人を、MAIL FROMで伝えます。",
    meaning: "受信側はこのアドレスと接続元IPを、SPFの確認に使います。",
    point: "example.comが許可したIPから来ているかを、DNSの宣言と照合します。",
  },
  {
    from: "mx",
    to: "msa",
    guard: "tls",
    port: MX,
    tag: "250",
    title: "差出人を受け取った",
    command: "250 2.1.0 Ok",
    summary: "受信側が250で、その差出人を一旦受け付けたと返します。",
    meaning: "2.1.0は差出人アドレスの成功です。信頼できると決めたわけではありません。",
    point: "SPFの結果をここで返すサーバと、本文のあとで判断するサーバがあります。",
  },
  {
    from: "msa",
    to: "mx",
    guard: "tls",
    port: MX,
    tag: "RCPT",
    title: "封筒の宛先を渡す",
    command: "RCPT TO:<bob@sample.jp>",
    summary: "RCPT TOで、bob@sample.jpへ届けてほしいと伝えます。",
    meaning: "受信側は宛先が自ドメインかを見ます。他人宛の転送は第三者中継です。",
    point: "自ドメイン以外は拒否します。誰のメールでも転送するサーバは踏み台になります。",
  },
  {
    from: "mx",
    to: "msa",
    guard: "tls",
    port: MX,
    tag: "250",
    title: "宛先のアカウントを確認した",
    command: "250 2.1.5 Ok",
    summary: "250で、bobのメールボックスがあり受け取れると返します。",
    meaning: "2.1.5は宛先アドレスの成功です。無いアカウントには550が返ります。",
    point: "アカウントの存在を探られないよう、受け取ってから静かに捨てる運用もあります。",
  },
  {
    from: "msa",
    to: "mx",
    guard: "tls",
    port: MX,
    tag: "DATA",
    title: "本文の転送を宣言する",
    command: "DATA",
    summary: "DATAと送り、預かった手紙の中身を渡す準備をします。",
    meaning: "利用者が預けたときと同じコマンドです。許可まで本文は送りません。",
    point: "サイズ上限を超えるメールは、本文を受け取らずにここで拒否できます。",
  },
  {
    from: "mx",
    to: "msa",
    guard: "tls",
    port: MX,
    tag: "354",
    title: "本文を待つ",
    command: "354 End data with <CR><LF>.<CR><LF>",
    summary: "354で、終わりは行頭のピリオドだけだと指示します。",
    meaning: "ヘッダーと本文のあと、ピリオドだけの行を置いて終えます。",
    point: "行頭のピリオドは二重にして送り、受け取った側が一つに戻します。",
  },
  {
    from: "msa",
    to: "mx",
    guard: "tls",
    port: MX,
    tag: "本文",
    title: "署名付きの手紙を渡す",
    command: "DKIM-Signature / ヘッダー / 本文 / .",
    summary: "DKIM署名の付いたヘッダー、空行、本文、終わりのピリオドを送ります。",
    meaning: "受信側はexample.comの公開鍵をDNSから取り、改ざんがないかを計算します。",
    point: "署名が示すのは、主要なヘッダーと本文が途中で変わっていないことです。",
  },
  {
    from: "mx",
    to: "msa",
    guard: "tls",
    port: MX,
    tag: "250",
    title: "検査してメールボックスへ保存した",
    command: "250 2.0.0 Ok: delivered",
    summary: "検査のあと、bobのメールボックスへ保存したと250で返します。",
    meaning: "deliveredは、受信側のサーバが自分の管理下に保存した印です。",
    point: "SPF、DKIM、DMARCとウイルス検査を経ます。画面に出るのは取得のあとです。",
  },
  {
    from: "msa",
    to: "mx",
    guard: "tls",
    port: MX,
    tag: "QUIT",
    title: "転送を終える",
    command: "QUIT",
    summary: "QUITで、このサーバ間の転送を終えます。",
    meaning: "本文はすでに受信側のサーバへ渡っています。",
    point: "途中で切れたときは、再送と重複を送信側が判断します。",
  },
  {
    from: "mx",
    to: "msa",
    guard: "tls",
    port: MX,
    tag: "221",
    title: "受信側が切断する",
    command: "221 2.0.0 Bye",
    summary: "受信側が221で応答し、サーバ間のTCP接続を閉じます。",
    meaning: "メールは受信側のメールボックスにあります。パソコンはまだ取りに来ていません。",
    point: "取り出しは、IMAPSの993番かPOP3Sの995番を使います。",
  },
  {
    from: "bob",
    to: "mx",
    guard: "tls",
    port: "IMAPS 993",
    tag: "IMAP",
    title: "受信箱のメールを取りに行く",
    command: "IMAPS 993 LOGIN / SELECT INBOX / FETCH",
    summary: "993番のIMAPSでログインし、受信箱を選んで本文を取得します。",
    meaning: "LOGINで本人を確認し、SELECTで受信箱を開き、FETCHで手紙を読みます。",
    point: "993番は接続の最初からTLSです。パスワードは暗号化された中で送ります。",
    pop3: {
      port: "POP3S 995",
      tag: "POP3",
      title: "受信箱のメールを取りに行く",
      command: "POP3S 995 USER / PASS / LIST / RETR",
      summary: "995番のPOP3Sで利用者名とパスワードを送り、一覧から本文を取得します。",
      meaning: "USERとPASSで本人を確認し、LISTで番号を見て、RETRでその手紙を取ります。",
      point: "995番は接続の最初からTLSです。パスワードは暗号化された中で送ります。",
    },
  },
  {
    from: "mx",
    to: "bob",
    guard: "tls",
    port: "IMAPS 993",
    tag: "配信",
    title: "本文が届き、サーバにも残る",
    command: "メール本文（サーバに残す）",
    summary: "サーバが本文を渡し、メールはサーバの受信箱に残ります。",
    meaning: "IMAPではサーバ上のフォルダが正本です。複数の端末で既読やフォルダを揃えられます。",
    point: "削除するまでサーバに残るので、別の端末からも同じメールを読めます。",
    pop3: {
      port: "POP3S 995",
      tag: "配信",
      title: "本文を受け取り、手元に置く",
      command: "メール本文（取得してDELE）",
      summary: "サーバが本文を渡し、メールソフトが手元に保存します。",
      meaning: "POP3は手紙をダウンロードします。DELEを送ると、サーバ側のコピーを消せます。",
      point: "サーバから消すと、他の端末では同じメールを読めません。残す設定にもできます。",
    },
  },
];

export const HISTORY_ROWS = 5;

export function phaseOf(index: number): number {
  const found = PHASES.findIndex((phase) => index >= phase.from && index < phase.to);
  if (found < 0) throw new Error(`区間がありません: ${index}`);
  return found;
}

export function resolveStep(index: number, proto: MailProto): ResolvedStep {
  const step = STEPS[index];
  if (!step) throw new Error(`手順がありません: ${index}`);
  const copy = proto === "pop3" && step.pop3 ? step.pop3 : step;
  return {
    index,
    from: step.from,
    to: step.to,
    guard: step.guard,
    port: copy.port,
    tag: copy.tag,
    title: copy.title,
    command: copy.command,
    summary: copy.summary,
    meaning: copy.meaning,
    point: copy.point,
  };
}

export function hopArrow(from: NodeId, to: NodeId): "→" | "←" {
  return NODES[from].x < NODES[to].x ? "→" : "←";
}

export function linkSecure(index: number, id: NodeId): boolean {
  if (index >= 5 && index <= 17 && (id === "alice" || id === "msa")) return true;
  if (index >= 25 && index <= 35 && (id === "msa" || id === "mx")) return true;
  if (index >= 36 && (id === "bob" || id === "mx")) return true;
  return false;
}

type Point = { x: number; y: number; angle: number };

export function hopGeometry(from: NodeId, to: NodeId): { d: string; at: (t: number) => Point } {
  const a = NODES[from];
  const b = NODES[to];
  const arc = (from === "msa" && to === "mx") || (from === "mx" && to === "msa");
  if (!arc) {
    const y = BOX.y + BOX.h / 2;
    const leftToRight = a.x < b.x;
    const start = { x: leftToRight ? a.x + BOX.w + 2 : a.x - 2, y };
    const end = { x: leftToRight ? b.x - 2 : b.x + BOX.w + 2, y };
    const angle = leftToRight ? 0 : 180;
    return {
      d: `M${start.x} ${start.y} L${end.x} ${end.y}`,
      at: (t) => ({ x: start.x + (end.x - start.x) * t, y, angle }),
    };
  }
  const start = { x: a.x + BOX.w / 2, y: BOX.y };
  const end = { x: b.x + BOX.w / 2, y: BOX.y };
  const c = { x: (start.x + end.x) / 2, y: 6 };
  return {
    d: `M${start.x} ${start.y} Q${c.x} ${c.y} ${end.x} ${end.y}`,
    at: (t) => {
      const u = 1 - t;
      const x = u * u * start.x + 2 * u * t * c.x + t * t * end.x;
      const y = u * u * start.y + 2 * u * t * c.y + t * t * end.y;
      const dx = 2 * u * (c.x - start.x) + 2 * t * (end.x - c.x);
      const dy = 2 * u * (c.y - start.y) + 2 * t * (end.y - c.y);
      return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
    },
  };
}

export function pointBehind(at: (t: number) => Point, t: number, back: number): Point {
  const tip = at(t);
  let prev = tip;
  let acc = 0;
  const steps = 24;
  for (let i = 1; i <= steps; i += 1) {
    const nextT = Math.max(0, t - (t * i) / steps);
    const point = at(nextT);
    const distance = Math.hypot(point.x - prev.x, point.y - prev.y);
    if (acc + distance >= back && distance > 0) {
      const ratio = (back - acc) / distance;
      return {
        x: prev.x + (point.x - prev.x) * ratio,
        y: prev.y + (point.y - prev.y) * ratio,
        angle: point.angle,
      };
    }
    acc += distance;
    prev = point;
    if (nextT === 0) break;
  }
  return at(0);
}

function pairKey(a: NodeId, b: NodeId): string {
  return [a, b].slice().sort().join("-");
}

function expectGuard(index: number): Guard {
  if (index <= 4 || (index >= 18 && index <= 24)) return "plain";
  if (index === 5 || index === 25) return "handshake";
  return "tls";
}

function validateContent(): void {
  if (STEPS.length !== 38) throw new Error(`手順は38である必要があります（実際: ${STEPS.length}）`);
  const counts = PHASES.map(() => 0);
  let cursor = 0;
  NODE_ORDER.forEach((id, index) => {
    const node = NODES[id];
    if (node.x < cursor) throw new Error(`ノードの左右が崩れています: ${id}`);
    if (node.x + BOX.w > VIEW.w) throw new Error(`ノードが図の外です: ${id}`);
    cursor = node.x + BOX.w;
    if (index < NODE_ORDER.length - 1) {
      const next = NODES[NODE_ORDER[index + 1]!];
      if (next.x < node.x + BOX.w) throw new Error(`ノードが重なっています: ${id}`);
    }
  });
  const allowed = ["alice-msa", "dns-msa", "msa-mx", "bob-mx"];
  STEPS.forEach((step, index) => {
    counts[phaseOf(index)] += 1;
    if (step.from === step.to) throw new Error(`同一ノードのホップです: ${index + 1}`);
    const key = pairKey(step.from, step.to);
    if (key !== allowed[phaseOf(index)]) throw new Error(`区間とホップが一致しません: ${index + 1} ${key}`);
    if (step.guard !== expectGuard(index)) throw new Error(`暗号化の区分が違います: ${index + 1}`);
    if (!step.title || !step.command || !step.summary || !step.meaning || !step.point) {
      throw new Error(`手順の文章が空です: ${index + 1}`);
    }
    if ((index >= 36) !== Boolean(step.pop3)) throw new Error(`POP3の差し替えが不正です: ${index + 1}`);
    const geom = hopGeometry(step.from, step.to);
    const start = geom.at(0);
    const end = geom.at(1);
    const from = NODES[step.from];
    const to = NODES[step.to];
    const fromMid = from.x + BOX.w / 2;
    const toMid = to.x + BOX.w / 2;
    if (Math.abs(start.x - fromMid) > Math.abs(start.x - toMid)) {
      throw new Error(`矢印の始点が送る側ではありません: ${index + 1}`);
    }
    if (Math.abs(end.x - toMid) > Math.abs(end.x - fromMid)) {
      throw new Error(`矢印の終点が受ける側ではありません: ${index + 1}`);
    }
    for (const t of [0, 0.5, 1]) {
      const point = geom.at(t);
      if (point.y < 0 || point.y > VIEW.h || point.x < 0 || point.x > VIEW.w) {
        throw new Error(`矢印が図の外です: ${index + 1}`);
      }
    }
  });
  if (counts.join(",") !== "18,2,16,2") throw new Error(`区間の手数は18,2,16,2です（実際: ${counts.join(",")}）`);
  const forward = resolveStep(36, "imap").command;
  const pop = resolveStep(36, "pop3").command;
  if (forward === pop) throw new Error("IMAPとPOP3のコマンドが同じです");
}

validateContent();
