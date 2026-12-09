export const N = 6;
export const NAMES = ["ズボン", "パンツ", "靴下", "靴", "シャツ", "上着"] as const;
/** 先に着る → 後で着る */
export const EDGES: readonly [number, number][] = [
  [1, 0],
  [0, 3],
  [2, 3],
  [4, 5],
];

const G: number[][] = Array.from({ length: N }, () => []);
for (const [a, b] of EDGES) G[a]!.push(b);

export const CODE: readonly string[] = [
  "void dfs(const Graph &G, int v) {",
  "  seen[v] = true;",
  "  for (int next : G[v]) {",
  "    if (!seen[next]) dfs(G, next);",
  "  }",
  "  order.push_back(v);",
  "}",
  "",
  "for (int v = 0; v < N; ++v) {",
  "  if (!seen[v]) dfs(G, v);",
  "}",
  "reverse(order.begin(), order.end());",
];

export type Phase = "start" | "dfs" | "rev" | "dress";

export type Step = {
  phase: Phase;
  title: string;
  note: string;
  line: number;
  state: number[];
  stack: number[];
  order: number[];
  edge: [number, number] | null;
  mainV: number;
  cur: number;
  dress: number;
  reversed: boolean;
};

export const STEPS: readonly Step[] = (() => {
  const out: Step[] = [];
  const state: number[] = Array(N).fill(0);
  const stack: number[] = [];
  const order: number[] = [];
  let mainV = -1;
  let isRev = false;
  const add = (
    phase: Phase,
    line: number,
    title: string,
    note: string,
    edge: [number, number] | null,
    cur: number,
    dress: number,
  ) => {
    out.push({
      phase,
      line,
      title,
      note,
      state: state.slice(),
      stack: stack.slice(),
      order: order.slice(),
      edge,
      mainV,
      cur,
      dress,
      reversed: isRev,
    });
  };
  const dfs = (v: number, from: number): void => {
    stack.push(v);
    state[v] = 1;
    add(
      "dfs",
      1,
      `dfs(${NAMES[v]}) に入る`,
      `seen[${NAMES[v]}] = true。${NAMES[v]} は探索中です。`,
      from >= 0 ? [from, v] : null,
      v,
      0,
    );
    if (G[v]!.length === 0) {
      add("dfs", 2, `dfs(${NAMES[v]})：行き先なし`, `G[${NAMES[v]}] は空です。行き先はありません。`, null, v, 0);
    }
    for (const nx of G[v]!) {
      if (state[nx] === 0) {
        add(
          "dfs",
          3,
          `dfs(${NAMES[v]})：${NAMES[v]} → ${NAMES[nx]}`,
          `${NAMES[nx]} は未訪問。dfs(${NAMES[nx]}) を呼びます。`,
          [v, nx],
          v,
          0,
        );
        dfs(nx, v);
      } else {
        add(
          "dfs",
          3,
          `dfs(${NAMES[v]})：${NAMES[v]} → ${NAMES[nx]}`,
          `${NAMES[nx]} はもう訪問済み。呼びません。`,
          [v, nx],
          v,
          0,
        );
      }
    }
    order.push(v);
    state[v] = 2;
    stack.pop();
    const back = stack.length > 0 ? `${NAMES[stack[stack.length - 1]]} に戻ります。` : "main のループに戻ります。";
    add(
      "dfs",
      5,
      `dfs(${NAMES[v]}) 終了`,
      `${NAMES[v]} の先は全部終わり。order に ${NAMES[v]} を入れます。${back}`,
      null,
      v,
      0,
    );
  };

  add("start", -1, "スタート", "6着の服を着る順番を決めます。矢印は「先に着る → 後で着る」です。", null, -1, 0);
  for (let v = 0; v < N; v++) {
    mainV = v;
    if (state[v] !== 0) {
      add("dfs", 9, `main：v = ${v}（${NAMES[v]}）`, `${NAMES[v]} は訪問済み。飛ばします。`, null, v, 0);
    } else {
      add("dfs", 9, `main：v = ${v}（${NAMES[v]}）`, `${NAMES[v]} は未訪問。dfs(${NAMES[v]}) を呼びます。`, null, v, 0);
      dfs(v, -1);
    }
  }
  mainV = -1;
  order.reverse();
  isRev = true;
  add("rev", 11, "逆順にする", "order を逆にします。これが着る順番です。", null, -1, 0);
  const finalOrder = order.slice();
  finalOrder.forEach((item, k) => {
    const reqs = EDGES.filter((edge) => edge[1] === item).map((edge) => NAMES[edge[0]]);
    let note = `${NAMES[item]} を着ます。`;
    note += reqs.length > 0 ? `先に着るはずの ${reqs.join("・")} は、もう着ています ✓` : "先に着る服は、特にありません。";
    if (k === finalOrder.length - 1) note += " 全部着られました。";
    add("dress", -1, `着替え ${k + 1} / ${N}：${NAMES[item]}`, note, null, item, k + 1);
  });
  return out;
})();

export const DRESS: readonly number[] = STEPS[STEPS.length - 1]!.order;

export const HW = 46;
export const HH = 18;
export const POS: readonly [number, number][] = [
  [230, 50],
  [70, 50],
  [230, 150],
  [410, 100],
  [70, 230],
  [230, 230],
];

export const SLIDE: readonly [number, number][] = [
  [0, -40],
  [0, -40],
  [0, 34],
  [0, 34],
  [0, -34],
  [0, -34],
];

/** 手前に描く順。うしろの服から重ねる。 */
export const LAYER = [1, 2, 4, 0, 3, 5] as const;

export function phaseLabel(phase: Phase): string {
  if (phase === "start") return "スタート";
  if (phase === "dfs") return "DFS";
  if (phase === "rev") return "逆順";
  return "着替え";
}
