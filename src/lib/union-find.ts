export const CC_N = 13;
export const CC_POINTS: [number, number][] = [
  [60, 60], [150, 30], [230, 40], [300, 70], [140, 95], [215, 95], [310, 130], [230, 150], [130, 155],
  [400, 60], [500, 55], [510, 110], [430, 130],
];
export const CC_EDGES: [number, number][] = [
  [0, 1], [0, 4], [0, 8], [1, 2], [1, 5], [2, 5], [2, 3], [4, 5], [5, 7], [3, 6], [6, 7], [7, 8], [10, 11], [11, 12],
];

export type CcSnap = {
  edge: number;
  par: number[];
  merged: boolean;
  ru: number;
  rv: number;
  groups: number;
};

export function connectedSnaps(): CcSnap[] {
  const par: number[] = Array(CC_N).fill(-1);
  const siz: number[] = Array(CC_N).fill(1);
  const root = (x: number): number => {
    if (par[x] === -1) return x;
    par[x] = root(par[x]!);
    return par[x]!;
  };
  const count = () => par.filter((parent) => parent === -1).length;
  const out: CcSnap[] = [{ edge: -1, par: par.slice(), merged: false, ru: -1, rv: -1, groups: count() }];
  CC_EDGES.forEach(([u, v], k) => {
    let x = root(u);
    let y = root(v);
    const ru = x;
    const rv = y;
    let merged = false;
    if (x !== y) {
      if (siz[x]! < siz[y]!) {
        const t = x;
        x = y;
        y = t;
      }
      par[y] = x;
      siz[x] = siz[x]! + siz[y]!;
      merged = true;
    }
    out.push({ edge: k, par: par.slice(), merged, ru, rv, groups: count() });
  });
  return out;
}

export function connectedNote(snaps: CcSnap[], index: number): string {
  const snap = snaps[index]!;
  const cur = snap.edge >= 0 ? CC_EDGES[snap.edge] : null;
  let note = "まだどの辺も見ていません。Union-Find 側では13頂点が全部バラバラ、グループ数は13です。";
  if (cur) {
    const [u, v] = cur;
    note = snap.merged
      ? `辺 (${u}, ${v}) を見て unite(${u}, ${v})。root(${u}) = ${snap.ru}、root(${v}) = ${snap.rv} で根が違うので、別グループです。小さいほうの木を大きいほうの根の下につなぎ、グループ数が1減って ${snap.groups} になりました。`
      : `辺 (${u}, ${v}) を見て unite(${u}, ${v})。root(${u}) = ${snap.ru}、root(${v}) = ${snap.rv} で根が同じなので、すでに別の道でつながっています。何もせずに終わります（サイクルを作る辺）。グループ数は ${snap.groups} のままです。`;
  }
  if (index === snaps.length - 1) note += " 全部の辺を見終わりました。根（par = -1）の頂点の数 = 連結成分の個数 = 3 です。";
  return note;
}

export type PathStep = { op: string; par: number[]; visit: number[]; note: string };

export const PATH_STEPS: PathStep[] = [
  { op: "スタート", par: [-1, 0, 1, 2, 3, 0], visit: [], note: "根は0です。4 → 3 → 2 → 1 → 0 と一直線に長くつながっています。ここで root(4) を呼びます。" },
  { op: "root(4)：4の親は3", par: [-1, 0, 1, 2, 3, 0], visit: [4], note: "4は根ではないので、親の3へ登ります。通った頂点を黄色にしていきます。" },
  { op: "root(3)：3の親は2", par: [-1, 0, 1, 2, 3, 0], visit: [4, 3], note: "3も根ではないので、親の2へ登ります。" },
  { op: "root(2)：2の親は1", par: [-1, 0, 1, 2, 3, 0], visit: [4, 3, 2], note: "2も根ではないので、親の1へ登ります。" },
  { op: "root(1)：1の親は0", par: [-1, 0, 1, 2, 3, 0], visit: [4, 3, 2, 1], note: "1の親の0は根です。根は0だと分かりました。ここから再帰を戻りながら付け替えます。" },
  { op: "戻り：par[2] = 0", par: [-1, 0, 0, 2, 3, 0], visit: [4, 3, 2, 1], note: "root(2) の結果は0なので、2の親を直接0に付け替えます（par[x] = root(par[x]) の部分）。" },
  { op: "戻り：par[3] = 0", par: [-1, 0, 0, 0, 3, 0], visit: [4, 3, 2, 1], note: "3の親も直接0に付け替えます。" },
  { op: "戻り：par[4] = 0", par: [-1, 0, 0, 0, 0, 0], visit: [4, 3, 2, 1], note: "4の親も直接0に。通った頂点が全部、根の直下にぶら下がりました。" },
  { op: "もう一度 root(4)", par: [-1, 0, 0, 0, 0, 0], visit: [4], note: "次に root(4) や root(3) を呼ぶと、親をたどるのは1回だけで根に着きます。1回目は4回登りましたが、2回目からは1回です。" },
];

export type SizeStep = { op: string; par: number[]; note: string };

export const SIZE_STEPS: SizeStep[] = [
  { op: "初期状態", par: [-1, -1, -1, -1, -1, -1, -1, -1], note: "8個の頂点がそれぞれ1頂点の木です。x（頂点0）の深さは0、x の木のサイズは1。" },
  { op: "unite(0, 1)", par: [1, -1, -1, -1, -1, -1, -1, -1], note: "サイズ1と1で同じ（s ≤ s'）なので、x 側の根0が1の子になります。x の深さが1増え、x の木のサイズは1から2へ、2倍になりました。" },
  { op: "unite(2, 3)", par: [1, -1, 3, -1, -1, -1, -1, -1], note: "x とは関係ない合併です。2が3の子になり、サイズ2の木ができます。" },
  { op: "unite(0, 2)", par: [1, 3, 3, -1, -1, -1, -1, -1], note: "x の木（サイズ2）と相手の木（サイズ2）。s ≤ s' なので x 側の根1が3の子になります。x の深さは2へ、木のサイズは2から4へ、また2倍以上です。" },
  { op: "unite(4, 5)", par: [1, 3, 3, -1, 5, -1, -1, -1], note: "x とは関係ない合併です。4が5の子になります。" },
  { op: "unite(5, 6)", par: [1, 3, 3, -1, 5, -1, 5, -1], note: "サイズ2とサイズ1。小さいほう（6）が大きいほう（5）の子になります。" },
  { op: "unite(0, 4)", par: [1, 3, 3, -1, 5, 3, 5, -1], note: "x の木（サイズ4）が相手（サイズ3）より大きい（s > s'）。相手の根5が3の子になるので、x の深さは2のまま変わりません。" },
  { op: "unite(0, 7)", par: [1, 3, 3, -1, 5, 3, 5, 3], note: "x の木（サイズ7）と頂点7（サイズ1）。x 側が大きいので深さは2のまま。全8頂点が1つの木になり、x の深さ2 ≤ log₂8 = 3 です。" },
];

export function ufRoot(par: number[], v: number): number {
  while (par[v] !== -1) v = par[v]!;
  return v;
}

export function ufDepth(par: number[], v: number): number {
  let depth = 0;
  while (par[v] !== -1) {
    v = par[v]!;
    depth += 1;
  }
  return depth;
}

export function ufSize(par: number[], root: number): number {
  let count = 0;
  for (let i = 0; i < par.length; i += 1) if (ufRoot(par, i) === root) count += 1;
  return count;
}
