export type Mac = { src: string; dst: string } | null;
export type Ask = { from: number; to: number; text: string } | null;
export type Owner = "PC" | "ルータ1" | "ルータ2" | "全部";

export type Step = {
  title: string;
  body: string;
  why: string;
  pkt: number;
  mac: Mac;
  macNote: string;
  active: number;
  ask: Ask;
  owner: Owner;
};

export type Row = { dest: string; next: string; iface: string };
export type Table = { owner: string; place: string; rows: Row[]; hit: number };

export const NODE_X = [110, 370, 630, 890];
export const NODE_Y = 190;

export const NODES = [
  { name: "PC", l1: "IP 192.168.1.10", l2: "MAC AA", loc1: "家の中のPC", loc2: "" },
  { name: "ルータ1", l1: "左LAN 192.168.1.1 / B1", l2: "右WAN 198.51.100.1 / B2", loc1: "自宅・会社の出口", loc2: "（Wi-Fiルータなど）" },
  { name: "ルータ2", l1: "左 198.51.100.2 / C1", l2: "右 203.0.113.1 / C2", loc1: "プロバイダ（ISP）側", loc2: "実際はこの先に多数のルータ" },
  { name: "Webサーバ", l1: "IP 203.0.113.5", l2: "MAC DD", loc1: "目的のサーバ", loc2: "" },
];

export const SEGMENTS = [
  { name: "区間① 自宅LAN", net: "192.168.1.0/24" },
  { name: "区間② プロバイダ網", net: "198.51.100.0/24" },
  { name: "区間③ サーバ側LAN", net: "203.0.113.0/24" },
];

export const TABLES: Record<string, Table> = {
  PC: {
    owner: "PC",
    place: "自宅のPC",
    hit: 1,
    rows: [
      { dest: "192.168.1.0/24", next: "直結", iface: "LAN" },
      { dest: "0.0.0.0/0（デフォルトルート）", next: "192.168.1.1（ルータ1）", iface: "LAN" },
    ],
  },
  ルータ1: {
    owner: "ルータ1",
    place: "自宅・会社の出口",
    hit: 2,
    rows: [
      { dest: "192.168.1.0/24", next: "直結", iface: "左（LAN）" },
      { dest: "198.51.100.0/24", next: "直結", iface: "右（WAN）" },
      { dest: "203.0.113.0/24", next: "198.51.100.2（ルータ2）", iface: "右（WAN）" },
      { dest: "0.0.0.0/0（デフォルトルート）", next: "198.51.100.2（ルータ2）", iface: "右（WAN）" },
    ],
  },
  ルータ2: {
    owner: "ルータ2",
    place: "プロバイダ側",
    hit: 1,
    rows: [
      { dest: "198.51.100.0/24", next: "直結", iface: "左（ルータ1側）" },
      { dest: "203.0.113.0/24", next: "直結", iface: "右（サーバ側）" },
    ],
  },
};

export const STEPS: Step[] = [
  {
    title: "スタート",
    body: "PC（192.168.1.10）がWebサーバ（203.0.113.5）にパケットを送りたい。最終的な宛先IPは最初から最後まで203.0.113.5。",
    why: "どの機器もサーバまでの全経路は知らない。自分の経路表を見て「次に誰へ渡すか」だけを決める。",
    pkt: 0,
    mac: null,
    macNote: "まだ決まっていない",
    active: 0,
    ask: null,
    owner: "PC",
  },
  {
    title: "PCが「次の渡し先」を決める",
    body: "PCは自分の経路表を引いて、デフォルトゲートウェイ（ルータ1）に渡すと決める。ルータ1のMACをARPで調べると「B1」。",
    why: "宛先203.0.113.5は自分のネットワーク192.168.1.0/24の外 → 経路表のデフォルトルート0.0.0.0/0がルータ1（192.168.1.1）を指す。ARPは同じ区間の中でしか使えないので、遠くのサーバのMACは調べられない。",
    pkt: 0,
    mac: { src: "AA", dst: "B1" },
    macNote: "ARPでルータ1のMAC（B1）を調べて書き込む",
    active: 0,
    ask: { from: 0, to: 1, text: "ルータ1のMACは？ → B1" },
    owner: "PC",
  },
  {
    title: "区間①（自宅LAN）を運ぶ",
    body: "MACの宛先がB1なので、自宅LANのスイッチはルータ1に届ける。IPの宛先はサーバのまま。",
    why: "MACで届けられるのは、同じケーブルやLANでつながった隣の機器まで。だから毎回「次の一歩」の相手のMACだけを付ける。",
    pkt: 1,
    mac: { src: "AA", dst: "B1" },
    macNote: "区間①のMAC：AA → B1",
    active: 1,
    ask: null,
    owner: "PC",
  },
  {
    title: "ルータ1が「次の渡し先」を決める",
    body: "ルータ1は受け取ったMACの部分を外し、IPの宛先（203.0.113.5）で自分の経路表を引く。次はルータ2だとわかり、ルータ2のMAC（C1）を調べる。",
    why: "経路表では203.0.113.0/24のネクストホップがルータ2（198.51.100.2）。0.0.0.0/0にも当てはまるが、より長い203.0.113.0/24を選ぶ（最長一致）。",
    pkt: 1,
    mac: null,
    macNote: "古いMAC（AA→B1）は外して捨てる",
    active: 1,
    ask: { from: 1, to: 2, text: "ルータ2のMACは？ → C1" },
    owner: "ルータ1",
  },
  {
    title: "区間②（プロバイダ網）を運ぶ",
    body: "送信元は自分の右ポートのB2、宛先はC1に付け替えて送る。IPは何も変わっていない。",
    why: "ルータ1の出口はプロバイダ側。図のルータ2はその代表で、実際のインターネットではこの先にルータが何十台も並ぶ。",
    pkt: 2,
    mac: { src: "B2", dst: "C1" },
    macNote: "区間②のMAC：B2 → C1（付け替えた）",
    active: 2,
    ask: null,
    owner: "ルータ1",
  },
  {
    title: "ルータ2が「次の渡し先」を決める",
    body: "ルータ2もMACの部分を外してIPの宛先を見る。宛先は自分のすぐ隣のLANにいるので、サーバ本人のMAC（DD）をARPで調べる。",
    why: "経路表で203.0.113.0/24は「直結」。サーバは同じサーバ側LANにいるので、ARPでサーバのMACを調べられる。",
    pkt: 2,
    mac: null,
    macNote: "古いMAC（B2→C1）は外して捨てる",
    active: 2,
    ask: { from: 2, to: 3, text: "203.0.113.5のMACは？ → DD" },
    owner: "ルータ2",
  },
  {
    title: "区間③（サーバ側LAN）を運ぶ",
    body: "送信元C2、宛先DDに付け替えて送る。これで最終的な宛先に手渡しできる。",
    why: "ここで初めて、MACの宛先が最終的な相手（サーバ）本人になる。",
    pkt: 3,
    mac: { src: "C2", dst: "DD" },
    macNote: "区間③のMAC：C2 → DD（付け替えた）",
    active: 3,
    ask: null,
    owner: "ルータ2",
  },
  {
    title: "到着",
    body: "IPアドレスは最初から最後まで「192.168.1.10 → 203.0.113.5」で同じ。MACアドレスは区間ごとに3回変わった。",
    why: "各機器は全体の道順を知らず、自分の経路表で「次に誰へ渡すか」だけを決めていた（ホップバイホップ）。ARPが使えるのは同一セグメント内だけ。",
    pkt: 3,
    mac: null,
    macNote: "届いたので役目を終えた",
    active: 3,
    ask: null,
    owner: "全部",
  },
];

export const HOPS: { at: number; mac: string }[] = [
  { at: 2, mac: "AA → B1" },
  { at: 4, mac: "B2 → C1" },
  { at: 6, mac: "C2 → DD" },
];
