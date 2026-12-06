export type LayerKey = "L7" | "L4" | "L3" | "L2" | "L1";
export type Pair = readonly [string, string];
export type Flow = { path: readonly string[]; label: string; fields: readonly Pair[] };
export type Step = {
  title: string;
  summary: string;
  proto: string;
  layers: Partial<Record<LayerKey, string>>;
  focus: readonly string[];
  sees: readonly Pair[];
  exam: string;
  flows: readonly Flow[];
  fields: readonly Pair[];
};

export type NodeDef = { x: number; y: number; name: string; sub: string; w: number; h: number };

export const NODES: Record<string, NodeDef> = {
  pc: { x: 75, y: 305, name: "PC（ブラウザ）", sub: "L1〜L7", w: 120, h: 64 },
  sw: { x: 215, y: 305, name: "L2スイッチ", sub: "L2 / MAC", w: 120, h: 64 },
  hr: { x: 365, y: 305, name: "家庭用ルータ", sub: "L3 / NAT・DHCP", w: 120, h: 64 },
  isp: { x: 535, y: 305, name: "ISPルータ群", sub: "L3 / IP経路制御", w: 120, h: 64 },
  fw: { x: 715, y: 305, name: "企業FW", sub: "L3〜L4 / 状態検査", w: 120, h: 64 },
  lb: { x: 860, y: 305, name: "ロードバランサ", sub: "任意 / L4〜L7", w: 120, h: 64 },
  web: { x: 1010, y: 305, name: "Webサーバ", sub: "L1〜L7", w: 120, h: 64 },
  res: { x: 400, y: 135, name: "フルリゾルバ", sub: "キャッシュDNS", w: 120, h: 64 },
  auth: { x: 690, y: 135, name: "権威DNSサーバ", sub: "ルート/.jp/権威", w: 120, h: 64 },
};

export const EDGES: readonly (readonly [string, string])[] = [
  ["pc", "sw"],
  ["sw", "hr"],
  ["hr", "isp"],
  ["isp", "fw"],
  ["fw", "lb"],
  ["lb", "web"],
  ["isp", "res"],
  ["isp", "auth"],
];

const P_WEB = ["pc", "sw", "hr", "isp", "fw", "lb", "web"] as const;
const P_WEB_R = [...P_WEB].reverse();
const P_DNS = ["pc", "sw", "hr", "isp", "res"] as const;
const P_DNS_R = [...P_DNS].reverse();
const P_LAN = ["pc", "sw", "hr"] as const;
const P_LAN_R = ["hr", "sw", "pc"] as const;

const L_ADDR = "198.51.100.5";
const W_ADDR = "203.0.113.80";

export const FLOW_MS = 2400;

export const LAYERS: readonly { k: LayerKey; name: string; ex: string }[] = [
  { k: "L7", name: "アプリケーション（L5〜L7）", ex: "HTTP・DNS・DHCP・TLS" },
  { k: "L4", name: "トランスポート", ex: "TCP・UDP（ポート番号）" },
  { k: "L3", name: "ネットワーク", ex: "IP（IPアドレス）" },
  { k: "L2", name: "データリンク", ex: "Ethernet・ARP（MAC）" },
  { k: "L1", name: "物理", ex: "ケーブル・光・無線" },
];

export const STEPS: readonly Step[] = [
  {
    title: "URLを入力する",
    summary: "ブラウザがURLからホスト名とポート番号（httpsなら443）を決める。まだ何も送っていない。",
    proto: "URL解析",
    layers: { L7: "URL解析（https → ポート443）" },
    focus: ["pc"],
    flows: [],
    fields: [
      ["URL", "https://www.example.jp/"],
      ["スキーム", "https → 既定ポート 443"],
      ["ホスト名", "www.example.jp（IPアドレスはまだ不明）"],
    ],
    sees: [["PC（ブラウザ）", "ホスト名しか分からない。相手のIPアドレスを知るために、次はDNSを使う。"]],
    exam: "URLの偽装（タイポスクワッティング：似た綴りのドメイン名）は人が見抜くしかない。HSTS（常にHTTPSで接続させる仕組み）があれば、http で入力されても https に強制できる。",
  },
  {
    title: "DHCPでIPアドレスを取得（接続時に済）",
    summary: "PCはネットワークにつないだ時に、IPアドレス・GW・DNSを自動で受け取る。普通はページを開く前に済んでいる。",
    proto: "DHCP（UDP 67/68）",
    layers: { L7: "DHCP", L4: "UDP 68 → 67", L3: "IP 0.0.0.0 → 255.255.255.255", L2: "Ethernet（ブロードキャスト）", L1: "ケーブル・Wi-Fi" },
    focus: P_LAN,
    fields: [],
    flows: [
      {
        path: P_LAN,
        label: "① DISCOVER：PC → 家庭用ルータ（ブロードキャスト）",
        fields: [
          ["L2", "送信元 MAC(PC) → 宛先 ff:ff:ff:ff:ff:ff"],
          ["L3", "0.0.0.0 → 255.255.255.255"],
          ["L4", "UDP 68 → 67"],
          ["DHCP", "DISCOVER「IPアドレスをください」"],
        ],
      },
      {
        path: P_LAN_R,
        label: "② OFFER：家庭用ルータ → PC",
        fields: [
          ["L2", "送信元 MAC(GW) → 宛先 MAC(PC) またはブロードキャスト"],
          ["L3", "192.168.1.1 → 255.255.255.255"],
          ["L4", "UDP 67 → 68"],
          ["DHCP", "OFFER：192.168.1.10、GW 192.168.1.1、DNS 等を提案"],
        ],
      },
      {
        path: P_LAN,
        label: "③ REQUEST：PC → 家庭用ルータ",
        fields: [
          ["L2", "送信元 MAC(PC) → 宛先 ff:ff:ff:ff:ff:ff"],
          ["L4", "UDP 68 → 67"],
          ["DHCP", "REQUEST「そのアドレスを使います」"],
        ],
      },
      {
        path: P_LAN_R,
        label: "④ ACK：家庭用ルータ → PC",
        fields: [
          ["L4", "UDP 67 → 68"],
          ["DHCP", "ACK：確定（リース時間つき）"],
          ["結果", "PCは 192.168.1.10 / GW 192.168.1.1 を設定"],
        ],
      },
    ],
    sees: [
      ["PC", "まだIPがないので 0.0.0.0 で送る。宛先はブロードキャスト。"],
      ["L2スイッチ", "宛先MACがブロードキャストなので全ポートへ転送する。IPやUDPは見ない。"],
      ["家庭用ルータ", "DHCPサーバとして、IPアドレス・GW・DNSを配る。"],
    ],
    exam: "不正なDHCPサーバ（IPアドレスを自動で配るサーバ）に、偽のゲートウェイやDNSを配られる攻撃がある。対策はスイッチのDHCPスヌーピング（信頼できるポート以外からの割り当て回答を破棄する機能）。",
  },
  {
    title: "ARPでゲートウェイのMACを調べる",
    summary: "宛先は別ネットワークなので、まず出口（GW）のMACアドレスを知る必要がある。同じLAN内の話。",
    proto: "ARP",
    layers: { L3: "調べたいIP：192.168.1.1（GW）", L2: "ARP / Ethernet（MAC）", L1: "ケーブル・Wi-Fi" },
    focus: P_LAN,
    fields: [],
    flows: [
      {
        path: P_LAN,
        label: "① ARP要求：「192.168.1.1のMACは誰？」",
        fields: [
          ["L2", "送信元 MAC(PC) → 宛先 ff:ff:ff:ff:ff:ff"],
          ["ARP", "192.168.1.1 の MAC を教えて（送信元 192.168.1.10）"],
          ["注意", "ブロードキャストなので同じLANの全機器に届く"],
        ],
      },
      {
        path: P_LAN_R,
        label: "② ARP応答：「それは私、MAC(GW)です」",
        fields: [
          ["L2", "送信元 MAC(GW) → 宛先 MAC(PC)（ユニキャスト）"],
          ["ARP", "192.168.1.1 は MAC(GW)"],
          ["結果", "PCのARPキャッシュに保存される"],
        ],
      },
    ],
    sees: [
      ["PC", "宛先IPが自分のネットワーク外なので、MACは「GWのMAC」を使う。"],
      ["L2スイッチ", "送信元MACを見てMAC表に学習。ブロードキャストは全ポートへ。"],
      ["家庭用ルータ", "自分のIPへの問い合わせにだけ応答する。"],
    ],
    exam: "ARPスプーフィング：偽のARP応答（IPアドレスとMACアドレスの対応）で、ゲートウェイのMACアドレスを攻撃者のものに差し替え、通信の途中に入る。対策はDAI（動的ARP検査）や、対応を固定する静的ARP。ARPはルータを越えて届かない。",
  },
  {
    title: "DNS問い合わせ：PC → フルリゾルバ",
    summary: "www.example.jp のIPアドレスを、キャッシュDNS（フルリゾルバ）に聞く。UDP 53が基本。",
    proto: "DNS（UDP 53）",
    layers: { L7: "DNS 問い合わせ（A）", L4: "UDP 50001 → 53", L3: "IP 192.168.1.10 → 192.0.2.53", L2: "Ethernet（区間ごと）", L1: "ケーブル・光" },
    focus: P_DNS,
    fields: [],
    flows: [
      {
        path: P_DNS,
        label: "DNS問い合わせ：www.example.jp の A は？",
        fields: [
          ["L2", "送信元 MAC(PC) → 宛先 MAC(GW)（区間ごとに付替）"],
          ["L3", "192.168.1.10 → 192.0.2.53（フルリゾルバ）"],
          ["L4", "UDP 送信元 50001（ランダム）→ 宛先 53"],
          ["DNS", "ID=0x1a2b、QNAME=www.example.jp、TYPE=A"],
        ],
      },
    ],
    sees: [
      ["L2スイッチ", "宛先MAC（GW）だけ見て転送。"],
      ["家庭用ルータ", "宛先IPを見て外へ転送。送信元はNATで書換（手順7）。"],
      ["ISPルータ群", "宛先IPだけ見て次のルータへ。DNSの中身は見ない。"],
      ["フルリゾルバ", "UDP 53宛てをDNSの処理に渡す。キャッシュにあればすぐ返す。"],
    ],
    exam: "カミンスキー攻撃：DNSの問い合わせ番号だけだと、偽の応答を当てられてしまう。対策は送信元ポートのランダム化とDNSSEC（応答に署名を付けて改ざんを見つける仕組み）。UDPは送信元を偽装しやすく、DNSリフレクション（問い合わせを増幅して別の相手へぶつける攻撃）に使われる。",
  },
  {
    title: "フルリゾルバが権威DNSを順にたどる",
    summary: "キャッシュに無いので、ルート → .jp → example.jp の順に聞く（反復問い合わせ）。紹介されながら答えに近づく。",
    proto: "DNS（反復問い合わせ）",
    layers: { L7: "DNS 反復問い合わせ", L4: "UDP ランダム → 53", L3: "IP リゾルバ → 各DNSサーバ", L2: "Ethernet（区間ごと）", L1: "ケーブル・光" },
    focus: ["res", "auth"],
    fields: [],
    flows: [
      {
        path: ["res", "auth"],
        label: "① リゾルバ → ルートDNS：www.example.jp は？",
        fields: [
          ["問い合わせ", "www.example.jp の A（宛先 ルートDNS）"],
          ["L4", "UDP 送信元 ランダム → 宛先 53"],
          ["応答", "「.jp のNSはここ」と紹介される"],
        ],
      },
      {
        path: ["res", "auth"],
        label: "② リゾルバ → .jp DNS：www.example.jp は？",
        fields: [
          ["問い合わせ", "www.example.jp の A（宛先 .jp DNS）"],
          ["L4", "UDP 送信元 ランダム → 宛先 53"],
          ["応答", "「example.jp のNSはここ」と紹介される"],
        ],
      },
      {
        path: ["res", "auth"],
        label: "③ リゾルバ → example.jp 権威DNS：www.example.jp は？",
        fields: [
          ["問い合わせ", "www.example.jp の A（宛先 example.jp 権威）"],
          ["L4", "UDP 送信元 ランダム → 宛先 53"],
          ["応答", `www.example.jp = ${W_ADDR}（TTL 300）`],
        ],
      },
    ],
    sees: [
      ["フルリゾルバ", "自分が問い合わせの主役。毎回ランダムな送信元ポートで聞く。"],
      ["権威DNSサーバ", "自分のゾーンの正式な答え（または次の紹介先）だけを返す。"],
    ],
    exam: "DNSSECでは各応答にRRSIG（そのレコードへの署名）が付く。名前を調べる側は、DSからDNSKEYへと続く信頼の連鎖をたどって検証する。通信そのものは暗号化しないので盗聴は防げない。盗聴を防ぐのはDoH（HTTPSでDNSを運ぶ）やDoT（TLSでDNSを運ぶ）の役割。",
  },
  {
    title: "応答を受け取りキャッシュする",
    summary: "リゾルバはTTLの間、答えをキャッシュする。PCにも同じ答えを返す。",
    proto: "DNS（応答）",
    layers: { L7: "DNS 応答（A レコード）", L4: "UDP 53 → 50001", L3: "IP 192.0.2.53 → 192.168.1.10", L2: "Ethernet（区間ごと）", L1: "ケーブル・光" },
    focus: P_DNS,
    fields: [],
    flows: [
      {
        path: ["auth", "res"],
        label: "① 権威DNS → リゾルバ：A 203.0.113.80",
        fields: [
          ["DNS", `A ${W_ADDR}、TTL 300`],
          ["DNSSEC", "署名（RRSIG）を検証して、改ざんが無いか確認"],
          ["キャッシュ", "300秒のあいだ保存"],
        ],
      },
      {
        path: P_DNS_R,
        label: "② リゾルバ → PC：A 203.0.113.80",
        fields: [
          ["L3", "192.0.2.53 → 192.168.1.10（NATで戻される）"],
          ["L4", "UDP 53 → 宛先 50001（問い合わせの送信元ポート）"],
          ["DNS", `ID=0x1a2b（一致）、A ${W_ADDR}`],
        ],
      },
    ],
    sees: [
      ["フルリゾルバ", "答えをキャッシュ。次の利用者は権威DNSに聞かずに済む。"],
      ["家庭用ルータ", "NAT表で戻り先のPCを判断して転送。"],
      ["PC", "問い合わせIDとポートが一致した応答だけ受け取る。"],
    ],
    exam: "キャッシュポイズニング：偽の応答がキャッシュに入ると、TTL（その情報を覚えておく時間）のあいだ、利用者は偽のサイトへ誘導される。対策はDNSSECと、問い合わせポートのランダム化。誰でも使えるオープンリゾルバは、DDoS（大量の通信でサービスを止める攻撃）の踏み台になる。",
  },
  {
    title: "NATで送信元IP・ポートを書き換える",
    summary: "家庭用ルータが、プライベートIPをグローバルIPに変換する。以降の外向き通信すべてに当てはまる。",
    proto: "NAT（NAPT）",
    layers: { L4: "送信元ポートも書換", L3: "送信元IPを書換", L2: "Ethernet（付替）", L1: "ケーブル・光" },
    focus: ["pc", "sw", "hr", "isp"],
    fields: [],
    flows: [
      {
        path: P_LAN,
        label: "① 変換前：LAN内のパケット",
        fields: [
          ["L3", `192.168.1.10 → ${W_ADDR}`],
          ["L4", "送信元 50001 → 宛先 443"],
          ["状態", "まだプライベートIP"],
        ],
      },
      {
        path: ["hr", "isp"],
        label: "② 変換後：インターネットへ",
        fields: [
          ["L3", `${L_ADDR}（グローバル）→ ${W_ADDR}`],
          ["L4", "送信元 40001 → 宛先 443"],
          ["NAT表", `192.168.1.10:50001 ⇄ ${L_ADDR}:40001`],
        ],
      },
    ],
    sees: [
      ["家庭用ルータ", "送信元IPとポートを書き換え、対応をNAT表に記録。戻りはこの表で判断する。"],
      ["ISPルータ群", "グローバルIPしか見えない。内側の192.168.1.10は分からない。"],
    ],
    exam: "NAT（正確にはNAPT：内側の複数の端末で、外側のIPアドレスとポートを共有する変換）は、外から内側への新しい接続を通さないので簡易的な防壁になる。ただしセキュリティ機能そのものではない。特定のポートを内側へ転送すると、そのポートは外から届く。",
  },
  {
    title: "TCP 3ウェイハンドシェイク",
    summary: "PCとWebサーバのOS同士が、接続の合意をとる。途中のルータやスイッチは運ぶだけで、TCPは処理しない。",
    proto: "TCP（ポート443）",
    layers: { L4: "TCP 40001 → 443（SYN / SYN+ACK / ACK）", L3: `IP ${L_ADDR} → ${W_ADDR}`, L2: "Ethernet（区間ごとに付替）", L1: "ケーブル・光" },
    focus: P_WEB,
    fields: [],
    flows: [
      {
        path: P_WEB,
        label: "① SYN：PC → Webサーバ",
        fields: [
          ["L2", "区間ごとに付替：送信元＝直前の機器、宛先＝次のホップのMAC"],
          ["L3", `${L_ADDR} → ${W_ADDR}（TTLだけ−1。IPは変わらない）`],
          ["L4 TCP", "送信元 40001（エフェメラル）→ 宛先 443"],
          ["フラグ", "SYN、seq=x"],
        ],
      },
      {
        path: P_WEB_R,
        label: "② SYN+ACK：Webサーバ → PC",
        fields: [
          ["L2", "区間ごとに付替（行きと逆向き）"],
          ["L3", `${W_ADDR} → ${L_ADDR}`],
          ["L4 TCP", "送信元 443 → 宛先 40001"],
          ["フラグ", "SYN+ACK、seq=y、ack=x+1"],
        ],
      },
      {
        path: P_WEB,
        label: "③ ACK：PC → Webサーバ（接続確立）",
        fields: [
          ["L3", `${L_ADDR} → ${W_ADDR}`],
          ["L4 TCP", "送信元 40001 → 宛先 443"],
          ["フラグ", "ACK、seq=x+1、ack=y+1"],
          ["結果", "両端のOSが接続の状態（ESTABLISHED）を持つ"],
        ],
      },
    ],
    sees: [
      ["PC・Webサーバ（OS）", "TCPを処理するのは両端のOSだけ。再送・順序・フロー制御もここ。"],
      ["L2スイッチ", "宛先MACだけ。TCPは見ない。"],
      ["家庭用ルータ・ISPルータ", "宛先IPだけ見て次ホップへ。MACを付け替え、TTL−1。"],
      ["企業FW", "宛先ポート443と接続状態を確認（次の手順）。"],
      ["ロードバランサ", "ポートや負荷で振り分け先を決める（L4の場合）。"],
    ],
    exam: "SYNフラッド：TCPの接続開始（SYN）だけを大量に送り、返事待ちの接続で待ち行列を使い切る。対策はSYNクッキー、待ち行列を広げること、待ち時間を短くすること、ファイアウォールやロードバランサでの制限。",
  },
  {
    title: "FWが443を許可する（ステートフル）",
    summary: "FWは手順8のSYNの時点で判定している。ここでは、その判断を拡大して見る。",
    proto: "ステートフルパケットインスペクション",
    layers: { L4: "宛先ポート 443 / TCPの状態", L3: "宛先IP・送信元IP", L1: "ケーブル・光" },
    focus: ["isp", "fw", "lb", "web"],
    fields: [],
    flows: [
      {
        path: ["isp", "fw"],
        label: "① 外から届いたSYNをルールで照合",
        fields: [
          ["ルール", `許可：任意 → ${W_ADDR} の TCP/443。それ以外は拒否`],
          ["判定", "一致 → 許可して、状態表に登録"],
        ],
      },
      {
        path: ["fw", "lb", "web"],
        label: "② 許可して内側へ転送",
        fields: [
          ["状態表", `${L_ADDR}:40001 ⇄ ${W_ADDR}:443  SYN_RECV`],
          ["転送", "DMZのLB・Webサーバへ"],
        ],
      },
      {
        path: ["web", "lb", "fw", "isp"],
        label: "③ 戻りの通信は状態表で自動的に許可",
        fields: [
          ["状態表", "ESTABLISHED に更新"],
          ["戻り", "SYN+ACK以降は、戻りのルールを書かなくても通る"],
        ],
      },
    ],
    sees: [
      ["企業FW", "IP・ポート・接続の状態を見る。登録されていない戻り通信は破棄。"],
      ["ロードバランサ・Webサーバ", "FWを通ったものだけが届く。"],
    ],
    exam: "接続の状態を覚えないACL（通信の許可リスト）は、行きと戻りの両方を書く必要がある。通常のファイアウォールは、暗号化された中身（SQLインジェクションなど）を見られない。中身を見るならWAF（ウェブの内容を検査する仕組み）や、アプリケーションまで見るファイアウォールで補う。",
  },
  {
    title: "TLSハンドシェイク",
    summary: "通信を暗号化するための準備。サーバの証明書を検証して、本物か確かめる。",
    proto: "TLS（ポート443）",
    layers: { L7: "TLS（ClientHello〜Finished）", L4: "TCP 40001 ⇄ 443", L3: "IP（そのまま）", L2: "Ethernet（区間ごと）", L1: "ケーブル・光" },
    focus: P_WEB,
    fields: [],
    flows: [
      {
        path: P_WEB,
        label: "① ClientHello：PC → Webサーバ",
        fields: [
          ["TLS", "対応するバージョン・暗号スイート、乱数、鍵共有の材料"],
          ["SNI", "www.example.jp（接続したいホスト名）"],
          ["L4", "TCP 40001 → 443"],
        ],
      },
      {
        path: P_WEB_R,
        label: "② ServerHello＋証明書：Webサーバ → PC",
        fields: [
          ["TLS", "選んだ暗号スイート、サーバの鍵共有の材料"],
          ["証明書", "Subject=www.example.jp、発行者=中間CA → ルートCA"],
          ["L4", "TCP 443 → 40001"],
        ],
      },
      {
        path: P_WEB,
        label: "③ 証明書を検証 → 鍵交換・Finished：PC → Webサーバ",
        fields: [
          ["検証①", "署名が正しく、チェーンが信頼するルートCAにたどり着く"],
          ["検証②", "有効期限内・ホスト名（SAN）が一致・失効していない"],
          ["鍵", "ECDHEで共通鍵を作る（鍵そのものは送らない）"],
        ],
      },
      {
        path: P_WEB_R,
        label: "④ Finished：Webサーバ → PC（暗号化開始）",
        fields: [
          ["TLS", "Finished：ここから先は共通鍵で暗号化"],
          ["見えるもの", "経路上の機器にはIP・ポート・SNIまで。中身は見えない"],
        ],
      },
    ],
    sees: [
      ["PC（ブラウザ）", "証明書チェーン・有効期限・ホスト名・失効（OCSP/CRL）を検証する。"],
      ["Webサーバ（またはLB）", "秘密鍵で署名し、TLSを終端する（LBで終端する構成もある）。"],
      ["途中のルータ・FW", "TLSの中身は見えない。ただ運ぶだけ。"],
    ],
    exam: "通信の途中に割り込む攻撃は、サーバ証明書の検証で防ぐ。認証局（CA）が信頼の起点になる。ECDHE（通信のたびに鍵を作る方式）なら、秘密鍵が後から漏れても過去の通信は解読されない。これを前方秘匿性という。TLS 1.3は、往復1回で接続の準備が終わる。",
  },
  {
    title: "HTTPリクエスト（GET）",
    summary: "暗号化された状態で、ページを要求する。ヘッダやCookieも暗号化されている。",
    proto: "HTTP over TLS",
    layers: { L7: "HTTP GET（TLSで暗号化）", L4: "TCP 40001 → 443", L3: `IP ${L_ADDR} → ${W_ADDR}`, L2: "Ethernet（区間ごと）", L1: "ケーブル・光" },
    focus: P_WEB,
    fields: [],
    flows: [
      {
        path: P_WEB,
        label: "GET / HTTP/1.1：PC → Webサーバ（暗号化）",
        fields: [
          ["HTTP（暗号化）", "GET / ・ Host: www.example.jp ・ Cookie ・ User-Agent"],
          ["L4", "TCP 40001 → 443（データ＋ACK）"],
          ["L3", `${L_ADDR} → ${W_ADDR}`],
          ["経路上", "HTTPの中身は暗号文として見える"],
        ],
      },
    ],
    sees: [
      ["PC（ブラウザ）", "HTTPの要求を作り、TLSで暗号化して送る。"],
      ["途中の機器", "IP・ポートしか見えない。URLのパスやCookieは見えない。"],
      ["Webサーバ", "復号してHTTPとして処理。"],
    ],
    exam: "通信が暗号化されていると、ファイアウォールやIPS（不正な通信を検知する装置）は中身を検査できない。検査したいなら、TLSを終える場所（ロードバランサやリバースプロキシ）にWAFを置く。",
  },
  {
    title: "HTTPレスポンス（200 OK）",
    summary: "HTMLが返ってくる。大きいデータはMSSごとに分割され、ACKで確認しながら届く。",
    proto: "HTTP over TLS",
    layers: { L7: "HTTP 200 OK（HTML）", L4: "TCP 443 → 40001（分割・ACK）", L3: `IP ${W_ADDR} → ${L_ADDR}`, L2: "Ethernet（区間ごと）", L1: "ケーブル・光" },
    focus: P_WEB,
    fields: [],
    flows: [
      {
        path: P_WEB_R,
        label: "HTTP/1.1 200 OK：Webサーバ → PC（暗号化）",
        fields: [
          ["HTTP（暗号化）", "200 OK ・ Content-Type: text/html ・ Set-Cookie"],
          ["L4", "TCP 443 → 40001（MSSごとに分割、ACKで確認）"],
          ["L3", `${W_ADDR} → ${L_ADDR}（NAT表でPCへ戻される）`],
          ["セキュリティ", "CSP・HSTS・X-Frame-Options などのヘッダ"],
        ],
      },
    ],
    sees: [
      ["Webサーバ", "HTMLを返す。長いデータはTCPが分割して送る。"],
      ["家庭用ルータ", "NAT表で戻り先を引き、宛先を 192.168.1.10 に戻す。"],
      ["PC（OS）", "TCPで順番を並べ直して、ブラウザへ渡す。"],
    ],
    exam: "Cookieには Secure（HTTPSのときだけ送る）、HttpOnly（JavaScriptから読めない）、SameSite（ほかのサイトからの送信を制限する）を付ける。CSP（読めるスクリプトを制限するヘッダ）、HSTS（常にHTTPSで接続させる仕組み）、X-Frame-Options（ほかのサイトの枠への埋め込みを拒む）で、XSS（ページにスクリプトを注入する攻撃）やクリックジャッキング（見えないボタンを押させる攻撃）を軽減する。",
  },
  {
    title: "描画と追加リソースの取得",
    summary: "HTMLを解析すると、CSS・JS・画像・外部ドメインのリソースが見つかり、追加で取得する。",
    proto: "DNS / HTTP over TLS",
    layers: { L7: "DNS（別ドメイン）/ HTTP（同じTLS接続）", L4: "UDP 53 / TCP 443", L3: "IP", L2: "Ethernet", L1: "ケーブル・光" },
    focus: P_WEB,
    fields: [],
    flows: [
      {
        path: P_DNS,
        label: "① 別ドメイン（cdn.example.net）をDNSで引く",
        fields: [
          ["DNS", "cdn.example.net の A は？（手順4〜6を再び実行）"],
          ["L4", "UDP ランダム → 53"],
        ],
      },
      {
        path: P_WEB,
        label: "② CSS・JS・画像を取得（同じTLS接続）",
        fields: [
          ["HTTP", "GET /style.css、/app.js、/logo.png（HTTP/2で多重化）"],
          ["L4", "接続を使い回す。新たな3ウェイは不要"],
        ],
      },
    ],
    sees: [
      ["PC（ブラウザ）", "HTMLを解析して描画。必要なリソースを追加で要求する。"],
      ["フルリゾルバ", "別ドメインなら再びDNS検索。"],
    ],
    exam: "外部のスクリプトを読むと、その配布元が乗っ取られたときに巻き込まれます。対策はSRI（サブリソース完全性：ファイルのハッシュが一致するときだけ実行する）とCSP。HTTPSのページからHTTPの資源を読む混在コンテンツも避ける。",
  },
  {
    title: "TCP切断（FIN）",
    summary: "通信が終わると、両端が FIN で接続を閉じる。TLSも close_notify で閉じる。",
    proto: "TCP（FIN）",
    layers: { L4: "TCP FIN / ACK（ポート 443）", L3: "IP", L2: "Ethernet", L1: "ケーブル・光" },
    focus: P_WEB,
    fields: [],
    flows: [
      {
        path: P_WEB,
        label: "① FIN：PC → Webサーバ",
        fields: [
          ["フラグ", "FIN+ACK"],
          ["意味", "「もう送るものはありません」"],
        ],
      },
      {
        path: P_WEB_R,
        label: "② ACK、続けて FIN：Webサーバ → PC",
        fields: [
          ["フラグ", "ACK、そして FIN+ACK"],
          ["意味", "「了解、こちらも終わります」"],
        ],
      },
      {
        path: P_WEB,
        label: "③ 最後の ACK：PC → Webサーバ",
        fields: [
          ["フラグ", "ACK"],
          ["後始末", "PCは一定時間 TIME_WAIT で待つ。FWやNATの表も、そのうち消える"],
        ],
      },
    ],
    sees: [
      ["PC・Webサーバ（OS）", "FINでそれぞれの向きを閉じる（4ウェイ）。"],
      ["企業FW・家庭用ルータ", "FINを見て状態表・NAT表のエントリを終了に向かわせる。"],
    ],
    exam: "FINやRSTという終了用の印だけを送る、見つかりにくいポート調査（FINスキャンなど）がある。RSTは接続の強制切断に使う。接続状態を覚えるファイアウォールは、覚えている状態と合わない異常な印の組み合わせを破棄できる。",
  },
];

export const DEVICE_ROWS: readonly (readonly string[])[] = [
  ["PC（ブラウザ）", "L1〜L7", "全部（URL・ドメイン名・IP・ポート・MAC）", "通信の始点。TCPやTLSは自分のOSとブラウザが処理"],
  ["L2スイッチ", "L2", "宛先MACだけ", "MAC表で出力ポートを決める。IPやTCPは見ない"],
  ["家庭用ルータ", "L3（NAT・DHCPはL3〜L7）", "宛先IP（NATは送信元IP・ポートも）", "GW。NATとDHCPサーバ"],
  ["ISPルータ群", "L3", "宛先IPだけ", "ホップごとにTTL−1、MACを付け替えて転送"],
  ["フルリゾルバ", "L7（DNS）", "ドメイン名", "再帰的に問い合わせ、キャッシュ、DNSSEC検証"],
  ["権威DNSサーバ", "L7（DNS）", "自分のゾーン", "ドメインの正式な答えを返す"],
  ["企業FW", "L3〜L4（次世代FWはL7も）", "IP・ポート・接続状態", "443だけ許可。戻りは状態表で自動許可"],
  ["ロードバランサ", "L4〜L7", "ポート（L4）、HTTP内容（L7）", "負荷分散。TLSを終端する構成もある"],
  ["Webサーバ", "L1〜L7", "全部", "要求を処理して応答を返す"],
];

export const RELAY_NOTE = "スイッチはMAC、ルータはIP、FWはIP・ポート・状態まで見ます。TCPのやり取りをするのは、両端のOSだけです。";

export const CHEAT_ROWS: readonly (readonly string[])[] = [
  ["L7 アプリ（L5〜L7）", "データ", "URL・ドメイン名", "WAF・プロキシ・LB（L7）", "HTTP・DNS・DHCP・TLS・SMTP", "XSS/SQLi→WAF、DNSキャッシュポイズニング→DNSSEC、証明書→CAと検証"],
  ["L4 トランスポート", "セグメント／データグラム", "ポート番号", "FW・L4スイッチ", "TCP・UDP", "SYNフラッド→SYNクッキー、ポートスキャン→FWで遮断"],
  ["L3 ネットワーク", "パケット", "IPアドレス", "ルータ・L3スイッチ", "IP・ICMP・IPsec（NAT）", "IPスプーフィング→ingressフィルタ、uRPF"],
  ["L2 データリンク", "フレーム", "MACアドレス", "L2スイッチ・無線AP", "Ethernet・ARP・VLAN", "ARPスプーフィング→DAI、MACフラッディング→ポートセキュリティ、802.1X"],
  ["L1 物理", "ビット", "なし", "リピータ・ハブ", "電気・光・無線", "盗聴（タップ）、物理的な侵入"],
];

export const TLS_NOTE = "TLSはOSI参照モデルではL5〜L6相当ですが、TCP/IPではアプリケーション層として扱われます。";

export function nodeOf(id: string): NodeDef {
  const node = NODES[id];
  if (!node) throw new Error(`未知の機器: ${id}`);
  return node;
}

export function boundaryToward(fromId: string, toId: string): { x: number; y: number } {
  const from = nodeOf(fromId);
  const to = nodeOf(toId);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const kx = ax === 0 ? Number.POSITIVE_INFINITY : from.w / 2 / ax;
  const ky = ay === 0 ? Number.POSITIVE_INFINITY : from.h / 2 / ay;
  const k = Math.min(kx, ky);
  return { x: from.x + dx * k, y: from.y + dy * k };
}

export function linkSegments(ids: readonly string[]): readonly (readonly [{ x: number; y: number }, { x: number; y: number }])[] {
  const segments: (readonly [{ x: number; y: number }, { x: number; y: number }])[] = [];
  for (let i = 0; i < ids.length - 1; i++) {
    const from = ids[i];
    const to = ids[i + 1];
    if (!from || !to) continue;
    segments.push([boundaryToward(from, to), boundaryToward(to, from)]);
  }
  return segments;
}

export function pathFromIds(ids: readonly string[]): string {
  return linkSegments(ids)
    .map(([from, to]) => `M${from.x},${from.y} L${to.x},${to.y}`)
    .join(" ");
}

export function pointAt(path: readonly string[], p: number): { x: number; y: number } {
  const segments = linkSegments(path);
  const lens = segments.map(([from, to]) => Math.hypot(to.x - from.x, to.y - from.y));
  const total = lens.reduce((sum, distance) => sum + distance, 0);
  let target = Math.min(1, Math.max(0, p)) * total;
  for (let i = 0; i < segments.length; i++) {
    const distance = lens[i] ?? 0;
    const segment = segments[i];
    if (!segment) break;
    const [from, to] = segment;
    if (target <= distance || i === segments.length - 1) {
      const ratio = distance === 0 ? 0 : Math.min(1, target / distance);
      return { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio };
    }
    target -= distance;
  }
  return segments[0]?.[0] ?? { x: 0, y: 0 };
}

function validateContent(): void {
  if (STEPS.length !== 14) throw new Error(`手順は14である必要があります（実際: ${STEPS.length}）`);
  if (Object.keys(NODES).length !== 9) throw new Error("機器は9である必要があります");
  const ids = new Set(Object.keys(NODES));
  const layerKeys = new Set<LayerKey>(["L7", "L4", "L3", "L2", "L1"]);
  for (const [a, b] of EDGES) {
    if (!ids.has(a) || !ids.has(b)) throw new Error(`未知の接続: ${a} - ${b}`);
  }
  for (const step of STEPS) {
    if (!step.title || !step.summary || !step.proto || !step.exam) {
      throw new Error("手順の必須項目が空です");
    }
    for (const id of step.focus) {
      if (!ids.has(id)) throw new Error(`未知の機器（focus）: ${id} / ${step.title}`);
    }
    for (const key of Object.keys(step.layers)) {
      if (!layerKeys.has(key as LayerKey)) throw new Error(`未知の層: ${key}`);
    }
    for (const flow of step.flows) {
      if (flow.path.length < 2) throw new Error(`経路が短すぎます: ${flow.label}`);
      for (const id of flow.path) {
        if (!ids.has(id)) throw new Error(`未知の機器（flow）: ${id} / ${flow.label}`);
      }
    }
  }
}

validateContent();
