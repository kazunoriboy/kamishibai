export type NodeId = "S" | "A" | "B" | "C" | "D" | "E" | "G";

export interface HeapItem {
  d: number;
  v: NodeId;
  state: "normal" | "new" | "stale";
}

export interface PoppedItem {
  d: number;
  v: NodeId;
  ignored: boolean;
}

export interface StepData {
  phase: "init" | "pop" | "push" | "skip" | "done";
  phaseLabel: string;
  caption: string;
  dist: Record<NodeId, number | null>;
  confirmed: NodeId[];
  current: NodeId | null;
  activeEdges: string[];
  heap: HeapItem[];
  popped: PoppedItem | null;
  changed: Array<"graph" | "heap">;
}

export const ALL_NODES: NodeId[] = ["S", "A", "B", "C", "D", "E", "G"];

export const STEPS: StepData[] = [
  {
    phase: "init",
    phaseLabel: "0. スタート",
    caption: "最初は S だけ距離 0 でヒープに入れます（他の6頂点はまだ ∞）。",
    dist: { S: 0, A: null, B: null, C: null, D: null, E: null, G: null },
    confirmed: [],
    current: null,
    activeEdges: [],
    heap: [{ d: 0, v: "S", state: "new" }],
    popped: null,
    changed: ["heap"],
  },
  {
    phase: "pop",
    phaseLabel: "1. 根を取り出す",
    caption: "根の (0, S) を取り出し、S=0 が確定。",
    dist: { S: 0, A: null, B: null, C: null, D: null, E: null, G: null },
    confirmed: ["S"],
    current: "S",
    activeEdges: [],
    heap: [],
    popped: { d: 0, v: "S", ignored: false },
    changed: ["graph", "heap"],
  },
  {
    phase: "push",
    phaseLabel: "2. 隣を追加する",
    caption: "S から行ける A(4), B(2), C(8) をヒープに追加。一番小さい (2, B) が根に上がります。",
    dist: { S: 0, A: 4, B: 2, C: 8, D: null, E: null, G: null },
    confirmed: ["S"],
    current: "S",
    activeEdges: ["S-A", "S-B", "S-C"],
    heap: [
      { d: 2, v: "B", state: "new" },
      { d: 4, v: "A", state: "new" },
      { d: 8, v: "C", state: "new" },
    ],
    popped: null,
    changed: ["graph", "heap"],
  },
  {
    phase: "pop",
    phaseLabel: "3. 根を取り出す",
    caption: "根の (2, B) を取り出し、B=2 が確定。次に小さい (4, A) が根に上がります。",
    dist: { S: 0, A: 4, B: 2, C: 8, D: null, E: null, G: null },
    confirmed: ["S", "B"],
    current: "B",
    activeEdges: [],
    heap: [
      { d: 4, v: "A", state: "normal" },
      { d: 8, v: "C", state: "normal" },
    ],
    popped: { d: 2, v: "B", ignored: false },
    changed: ["graph", "heap"],
  },
  {
    phase: "push",
    phaseLabel: "4. 隣を追加する",
    caption: "B(2) から A(3), D(7), E(5) を追加！ヒープは3段の木になり、新しい (3, A) が根に上がります。",
    dist: { S: 0, A: 3, B: 2, C: 8, D: 7, E: 5, G: null },
    confirmed: ["S", "B"],
    current: "B",
    activeEdges: ["B-A", "B-D", "B-E"],
    heap: [
      { d: 3, v: "A", state: "new" },
      { d: 5, v: "E", state: "new" },
      { d: 4, v: "A", state: "stale" },
      { d: 8, v: "C", state: "normal" },
      { d: 7, v: "D", state: "new" },
    ],
    popped: null,
    changed: ["graph", "heap"],
  },
  {
    phase: "pop",
    phaseLabel: "5. 根を取り出す",
    caption: "根の (3, A) を取り出し、A=3 が確定。古い (4, A) が次の根に上がってきます。",
    dist: { S: 0, A: 3, B: 2, C: 8, D: 7, E: 5, G: null },
    confirmed: ["S", "B", "A"],
    current: "A",
    activeEdges: [],
    heap: [
      { d: 4, v: "A", state: "stale" },
      { d: 5, v: "E", state: "normal" },
      { d: 7, v: "D", state: "normal" },
      { d: 8, v: "C", state: "normal" },
    ],
    popped: { d: 3, v: "A", ignored: false },
    changed: ["graph", "heap"],
  },
  {
    phase: "push",
    phaseLabel: "6. 隣を追加する",
    caption: "A(3)→D(1) で D は 7→4 に更新！新しい (4, D) をヒープに追加します（古い (7, D) は残る）。",
    dist: { S: 0, A: 3, B: 2, C: 8, D: 4, E: 5, G: null },
    confirmed: ["S", "B", "A"],
    current: "A",
    activeEdges: ["A-D"],
    heap: [
      { d: 4, v: "A", state: "stale" },
      { d: 4, v: "D", state: "new" },
      { d: 7, v: "D", state: "stale" },
      { d: 8, v: "C", state: "normal" },
      { d: 5, v: "E", state: "normal" },
    ],
    popped: null,
    changed: ["graph", "heap"],
  },
  {
    phase: "skip",
    phaseLabel: "7. 古いデータを無視",
    caption: "根の (4, A) を取り出しますが、A はもう 3 で確定済みなので捨てます。次は (4, D) が根へ。",
    dist: { S: 0, A: 3, B: 2, C: 8, D: 4, E: 5, G: null },
    confirmed: ["S", "B", "A"],
    current: null,
    activeEdges: [],
    heap: [
      { d: 4, v: "D", state: "normal" },
      { d: 5, v: "E", state: "normal" },
      { d: 7, v: "D", state: "stale" },
      { d: 8, v: "C", state: "normal" },
    ],
    popped: { d: 4, v: "A", ignored: true },
    changed: ["heap"],
  },
  {
    phase: "pop",
    phaseLabel: "8. 根を取り出す",
    caption: "根の (4, D) を取り出し、D=4 が確定。次は (5, E) が根に上がります。",
    dist: { S: 0, A: 3, B: 2, C: 8, D: 4, E: 5, G: null },
    confirmed: ["S", "B", "A", "D"],
    current: "D",
    activeEdges: [],
    heap: [
      { d: 5, v: "E", state: "normal" },
      { d: 8, v: "C", state: "normal" },
      { d: 7, v: "D", state: "stale" },
    ],
    popped: { d: 4, v: "D", ignored: false },
    changed: ["graph", "heap"],
  },
  {
    phase: "push",
    phaseLabel: "9. 隣を追加する",
    caption: "D(4)→G(4) でゴール G の暫定距離 8 を発見。(8, G) をヒープに追加します。",
    dist: { S: 0, A: 3, B: 2, C: 8, D: 4, E: 5, G: 8 },
    confirmed: ["S", "B", "A", "D"],
    current: "D",
    activeEdges: ["D-G"],
    heap: [
      { d: 5, v: "E", state: "normal" },
      { d: 8, v: "C", state: "normal" },
      { d: 7, v: "D", state: "stale" },
      { d: 8, v: "G", state: "new" },
    ],
    popped: null,
    changed: ["graph", "heap"],
  },
  {
    phase: "pop",
    phaseLabel: "10. 根を取り出す",
    caption: "根の (5, E) を取り出し、E=5 が確定。ゴール G より先に E が処理されます。",
    dist: { S: 0, A: 3, B: 2, C: 8, D: 4, E: 5, G: 8 },
    confirmed: ["S", "B", "A", "D", "E"],
    current: "E",
    activeEdges: [],
    heap: [
      { d: 7, v: "D", state: "stale" },
      { d: 8, v: "C", state: "normal" },
      { d: 8, v: "G", state: "normal" },
    ],
    popped: { d: 5, v: "E", ignored: false },
    changed: ["graph", "heap"],
  },
  {
    phase: "push",
    phaseLabel: "11. 隣を追加する",
    caption: "E(5) から C が 8→6、G が 8→7 に短縮！(6, C) と (7, G) を追加し、(6, C) が根に上がります。",
    dist: { S: 0, A: 3, B: 2, C: 6, D: 4, E: 5, G: 7 },
    confirmed: ["S", "B", "A", "D", "E"],
    current: "E",
    activeEdges: ["E-C", "E-G"],
    heap: [
      { d: 6, v: "C", state: "new" },
      { d: 7, v: "D", state: "stale" },
      { d: 8, v: "G", state: "stale" },
      { d: 8, v: "C", state: "stale" },
      { d: 7, v: "G", state: "new" },
    ],
    popped: null,
    changed: ["graph", "heap"],
  },
  {
    phase: "pop",
    phaseLabel: "12. 根を取り出す",
    caption: "根の (6, C) を取り出し、C=6 が確定。C→G は 6+3=9 で 7 より長いので追加しません。",
    dist: { S: 0, A: 3, B: 2, C: 6, D: 4, E: 5, G: 7 },
    confirmed: ["S", "B", "A", "D", "E", "C"],
    current: "C",
    activeEdges: ["C-G"],
    heap: [
      { d: 7, v: "G", state: "normal" },
      { d: 7, v: "D", state: "stale" },
      { d: 8, v: "G", state: "stale" },
      { d: 8, v: "C", state: "stale" },
    ],
    popped: { d: 6, v: "C", ignored: false },
    changed: ["graph", "heap"],
  },
  {
    phase: "pop",
    phaseLabel: "13. 根を取り出す",
    caption: "根の (7, G) を取り出し、ゴール G=7 が確定！ヒープに残っているのは古い候補だけです。",
    dist: { S: 0, A: 3, B: 2, C: 6, D: 4, E: 5, G: 7 },
    confirmed: ["S", "B", "A", "D", "E", "C", "G"],
    current: "G",
    activeEdges: [],
    heap: [
      { d: 7, v: "D", state: "stale" },
      { d: 8, v: "C", state: "stale" },
      { d: 8, v: "G", state: "stale" },
    ],
    popped: { d: 7, v: "G", ignored: false },
    changed: ["graph", "heap"],
  },
  {
    phase: "done",
    phaseLabel: "14. 完了",
    caption: "残りの古い候補 (7, D), (8, C), (8, G) をすべて取り出して捨て、ヒープが空になって完了！",
    dist: { S: 0, A: 3, B: 2, C: 6, D: 4, E: 5, G: 7 },
    confirmed: ["S", "B", "A", "D", "E", "C", "G"],
    current: null,
    activeEdges: [],
    heap: [],
    popped: null,
    changed: ["heap"],
  },
];

export const GRAPH_POS: Record<NodeId, { x: number; y: number }> = {
  S: { x: 48, y: 138 },
  A: { x: 172, y: 52 },
  B: { x: 166, y: 145 },
  D: { x: 300, y: 56 },
  E: { x: 296, y: 148 },
  C: { x: 296, y: 232 },
  G: { x: 414, y: 140 },
};

export const GRAPH_EDGES = [
  { id: "S-A", from: "S" as NodeId, to: "A" as NodeId, w: 4, lx: 102, ly: 82 },
  { id: "S-B", from: "S" as NodeId, to: "B" as NodeId, w: 2, lx: 106, ly: 130 },
  { id: "S-C", from: "S" as NodeId, to: "C" as NodeId, w: 8, lx: 158, ly: 196 },
  { id: "B-A", from: "B" as NodeId, to: "A" as NodeId, w: 1, lx: 184, ly: 98 },
  { id: "B-D", from: "B" as NodeId, to: "D" as NodeId, w: 5, lx: 236, ly: 92 },
  { id: "B-E", from: "B" as NodeId, to: "E" as NodeId, w: 3, lx: 232, ly: 135 },
  { id: "A-D", from: "A" as NodeId, to: "D" as NodeId, w: 1, lx: 236, ly: 40 },
  { id: "E-C", from: "E" as NodeId, to: "C" as NodeId, w: 1, lx: 311, ly: 190 },
  { id: "D-G", from: "D" as NodeId, to: "G" as NodeId, w: 4, lx: 364, ly: 86 },
  { id: "E-G", from: "E" as NodeId, to: "G" as NodeId, w: 2, lx: 356, ly: 132 },
  { id: "C-G", from: "C" as NodeId, to: "G" as NodeId, w: 3, lx: 364, ly: 198 },
];

export function distLabel(value: number | null): string {
  return value === null ? "∞" : String(value);
}
