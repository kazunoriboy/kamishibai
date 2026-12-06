
export type Mark = "cmp" | "move" | "pivot" | "done";
export type Marks = Record<number, Mark>;
export type Ptr = { label: string; idx: number };
export type Snap = {
  a: (number | null)[];
  marks: Marks;
  line: number;
  note: string;
  ptrs?: Ptr[];
  held?: string;
  range?: [number, number];
  buf?: number[];
  bufMarks?: Marks;
  cur?: string;
  done?: string[];
  heapN?: number;
  num?: number[];
  sum?: number[];
  a2?: (number | null)[];
  numHl?: number;
  sumHl?: number;
  a2Hl?: number;
};
export type SortKey = "insertion" | "merge" | "quick" | "heap" | "bucket";
type TabKey = SortKey | "stable";

export const INIT: number[] = [4, 1, 7, 3, 6, 1, 8, 5];
export const N = INIT.length;
const A = 10;
const sw = (a: (number | null)[], x: number, y: number) => { const t = a[x]; a[x] = a[y]; a[y] = t; };
const allDone = (): Marks => { const m: Marks = {}; for (let k = 0; k < N; k++) m[k] = "done"; return m; };
const arrStr = (v: (number | null)[]) => `[${v.join(", ")}]`;
export const key = (l: number, r: number) => `${l}-${r}`;

// ---------- 挿入ソート ----------
export function insertion(): Snap[] {
  const a: (number | null)[] = INIT.slice();
  const out: Snap[] = [];
  const base = (upto: number): Marks => { const m: Marks = {}; for (let t = 0; t <= upto; t++) if (a[t] !== null) m[t] = "done"; return m; };
  out.push({ a: a.slice(), marks: base(0), line: 2, note: "スタート。左端の1個だけなら整列済みとみなせます（灰色）。i = 1 から順に、左の整列済み部分へ差し込みます。" });
  for (let i = 1; i < N; i++) {
    const v = a[i] as number;
    a[i] = null;
    out.push({ a: a.slice(), marks: base(i - 1), line: 3, held: `v = ${v}`, ptrs: [{ label: "i", idx: i }], note: `i = ${i}：a[${i}] = ${v} を v に取り出します。` });
    let j = i;
    for (; j > 0; --j) {
      const w = a[j - 1] as number;
      const m = base(i); m[j - 1] = "cmp";
      if (w > v) {
        out.push({ a: a.slice(), marks: m, line: 6, held: `v = ${v}`, ptrs: [{ label: "j", idx: j }], note: `a[${j - 1}] = ${w} > v = ${v}。${w} のほうが大きいので右へずらします。` });
        a[j] = w; a[j - 1] = null;
        const m2 = base(i); m2[j] = "move";
        out.push({ a: a.slice(), marks: m2, line: 7, held: `v = ${v}`, ptrs: [{ label: "j", idx: j - 1 }], note: `a[${j}] = a[${j - 1}]：${w} を1つ右へ。空きが左へ移ります。` });
      } else {
        out.push({ a: a.slice(), marks: m, line: 9, held: `v = ${v}`, ptrs: [{ label: "j", idx: j }], note: w === v ? `a[${j - 1}] = ${w} は v と同じ。追い越さずに止まるので、同じ値の順番が保たれます（安定）。` : `a[${j - 1}] = ${w} ≤ v = ${v}。ここで止めます。` });
        break;
      }
    }
    a[j] = v;
    const m3 = base(i); m3[j] = "move";
    out.push({ a: a.slice(), marks: m3, line: 11, note: `空いた a[${j}] に v = ${v} を入れます。先頭 ${i + 1} 個が整列済みです。` });
  }
  out.push({ a: a.slice(), marks: allDone(), line: 13, note: `完成：${arrStr(a)}` });
  return out;
}

// ---------- マージソート ----------
export type Rng = { l: number; r: number; d: number; p: number };
export const RANGES: Rng[] = (() => {
  const out: Rng[] = [];
  const rec = (l: number, r: number, d: number, p: number) => {
    const me = out.length;
    out.push({ l, r, d, p });
    if (r - l === 1) return;
    const mid = l + Math.floor((r - l) / 2);
    rec(l, mid, d + 1, me); rec(mid, r, d + 1, me);
  };
  rec(0, N, 0, -1);
  return out;
})();

export function merge(): Snap[] {
  const a: number[] = INIT.slice();
  const out: Snap[] = [];
  const done: string[] = [];
  const rec = (l: number, r: number) => {
    if (r - l === 1) { done.push(key(l, r)); return; }
    const mid = l + Math.floor((r - l) / 2);
    out.push({ a: a.slice(), marks: {}, line: 2, range: [l, r], cur: key(l, r), done: done.slice(), note: `[${l}, ${r}) を mid = ${mid} で半分に分けます。先に左 [${l}, ${mid})、次に右 [${mid}, ${r}) を再帰で整列します。` });
    rec(l, mid); rec(mid, r);
    const buf: number[] = [];
    for (let i = l; i < mid; i++) buf.push(a[i]);
    for (let i = r - 1; i >= mid; i--) buf.push(a[i]);
    out.push({ a: a.slice(), marks: {}, line: 7, range: [l, r], cur: key(l, r), done: done.slice(), buf: buf.slice(), bufMarks: {}, note: `左 ${arrStr(a.slice(l, mid))} と右 ${arrStr(a.slice(mid, r))} はもう整列済み。buf に左はそのまま、右は逆順で並べます。あとは buf の両端から小さいほうを取るだけです。` });
    let il = 0, ir = buf.length - 1;
    for (let i = l; i < r; i++) {
      const left = buf[il] <= buf[ir];
      const from = left ? il : ir;
      const bm: Marks = {};
      for (let t = 0; t < buf.length; t++) if (t < il || t > ir) bm[t] = "done";
      bm[il] = "cmp"; bm[ir] = "cmp"; bm[from] = "move";
      a[i] = buf[from];
      const m: Marks = {}; m[i] = "move";
      out.push({ a: a.slice(), marks: m, line: left ? 12 : 15, range: [l, r], cur: key(l, r), done: done.slice(), buf: buf.slice(), bufMarks: bm, ptrs: [{ label: "i", idx: i }], note: il === ir ? `残り1個の ${buf[from]} を a[${i}] へ。` : `buf の左端 ${buf[il]} と右端 ${buf[ir]} を比べ、小さいほう（同じなら左）の ${buf[from]} を a[${i}] へ。` });
      if (left) il++; else ir--;
    }
    done.push(key(l, r));
  };
  rec(0, N);
  out.push({ a: a.slice(), marks: allDone(), line: 18, done: done.slice(), note: `完成：${arrStr(a)}` });
  return out;
}

// ---------- クイックソート ----------
export function quick(): Snap[] {
  const a: number[] = INIT.slice();
  const out: Snap[] = [];
  const fixed: number[] = [];
  const fm = (): Marks => { const m: Marks = {}; fixed.forEach((k: number) => { m[k] = "done"; }); return m; };
  const rec = (l: number, r: number) => {
    if (r - l <= 1) { if (r - l === 1) fixed.push(l); return; }
    const pi = Math.floor((l + r) / 2);
    const pivot = a[pi];
    let m = fm(); m[pi] = "pivot";
    out.push({ a: a.slice(), marks: m, line: 3, range: [l, r], note: `範囲 [${l}, ${r})。真ん中の a[${pi}] = ${pivot} を pivot にします。` });
    sw(a, pi, r - 1);
    m = fm(); m[r - 1] = "pivot";
    out.push({ a: a.slice(), marks: m, line: 4, range: [l, r], note: `pivot を右端 a[${r - 1}] に退避します。` });
    let i = l;
    for (let j = l; j < r - 1; j++) {
      m = fm(); m[r - 1] = "pivot"; m[j] = "cmp";
      const ptrs: Ptr[] = [{ label: "i", idx: i }, { label: "j", idx: j }];
      if (a[j] < pivot) {
        out.push({ a: a.slice(), marks: m, line: 7, range: [l, r], ptrs, note: `a[${j}] = ${a[j]} < pivot ${pivot}。左に詰めます。` });
        sw(a, i, j);
        m = fm(); m[r - 1] = "pivot"; m[i] = "move"; m[j] = "move";
        out.push({ a: a.slice(), marks: m, line: 8, range: [l, r], ptrs, note: i === j ? `a[${i}] は自分自身と交換（そのまま）。i を1つ進めます。` : `a[${i}] と a[${j}] を交換。i を1つ進めます。` });
        i++;
      } else {
        out.push({ a: a.slice(), marks: m, line: 7, range: [l, r], ptrs, note: `a[${j}] = ${a[j]} は pivot ${pivot} 以上。そのままにします。` });
      }
    }
    sw(a, i, r - 1);
    fixed.push(i);
    m = fm(); m[i] = "pivot";
    out.push({ a: a.slice(), marks: m, line: 11, range: [l, r], ptrs: [{ label: "i", idx: i }], note: `a[${i}] と右端の pivot を交換。${pivot} の位置 ${i} が確定。左は ${pivot} 未満、右は以上です。次は左 [${l}, ${i})、そのあと右 [${i + 1}, ${r})。` });
    rec(l, i); rec(i + 1, r);
  };
  out.push({ a: a.slice(), marks: {}, line: 0, note: "スタート。QuickSort(a, 0, 8) を呼びます。" });
  rec(0, N);
  out.push({ a: a.slice(), marks: allDone(), line: 14, note: `完成：${arrStr(a)}（長さ1の範囲はそのまま確定）` });
  return out;
}

// ---------- ヒープソート ----------
export function heap(): Snap[] {
  const a: number[] = INIT.slice();
  const out: Snap[] = [];
  let n = N;
  const fm = (): Marks => { const m: Marks = {}; for (let k = n; k < N; k++) m[k] = "done"; return m; };
  const heapify = (i: number, size: number) => {
    let c = i * 2 + 1;
    if (c >= size) return;
    if (c + 1 < size && a[c + 1] > a[c]) c++;
    let m = fm(); m[i] = "cmp"; m[c] = "cmp";
    if (a[c] <= a[i]) {
      out.push({ a: a.slice(), marks: m, line: 4, heapN: n, note: `親 a[${i}] = ${a[i]} ≥ 大きいほうの子 a[${c}] = ${a[c]}。親 ≥ 子 を満たすので終わり。` });
      return;
    }
    out.push({ a: a.slice(), marks: m, line: 4, heapN: n, note: `大きいほうの子 a[${c}] = ${a[c]} が親 a[${i}] = ${a[i]} より大きい。` });
    sw(a, i, c);
    m = fm(); m[i] = "move"; m[c] = "move";
    out.push({ a: a.slice(), marks: m, line: 5, heapN: n, note: `交換して ${a[i]} を上へ。下がった ${a[c]} について続けます。` });
    heapify(c, size);
  };
  out.push({ a: a.slice(), marks: {}, line: 9, heapN: n, note: "配列をそのまま二分木として見ます。a[i] の子は a[2i+1] と a[2i+2] です。" });
  for (let i = Math.floor(N / 2) - 1; i >= 0; i--) {
    const m = fm(); m[i] = "pivot";
    out.push({ a: a.slice(), marks: m, line: 11, heapN: n, note: `ヒープ作り：子を持つ頂点のうち後ろから。頂点 ${i}（値 ${a[i]}）を下へ整えます。` });
    heapify(i, N);
  }
  out.push({ a: a.slice(), marks: { 0: "pivot" }, line: 13, heapN: n, note: `ヒープ完成：${arrStr(a)}。根 a[0] = ${a[0]} が最大値です。` });
  for (let i = N - 1; i > 0; i--) {
    sw(a, 0, i);
    n = i;
    const m = fm(); m[0] = "move"; m[i] = "move";
    out.push({ a: a.slice(), marks: m, line: 14, heapN: n, note: `最大値 ${a[i]} を末尾 a[${i}] と交換して確定。ヒープは ${i} 個に縮み、根の ${a[0]} を下へ整えます。` });
    heapify(0, i);
  }
  n = 0;
  out.push({ a: a.slice(), marks: allDone(), line: 17, heapN: 0, note: `完成：${arrStr(a)}` });
  return out;
}

// ---------- バケットソート ----------
export function bucket(): Snap[] {
  const a: number[] = INIT.slice();
  const out: Snap[] = [];
  const num: number[] = Array(A).fill(0);
  out.push({ a: a.slice(), marks: {}, line: 3, num: num.slice(), note: "値は 0〜9（A = 10）。値ごとの個数を数える num を用意します。" });
  for (let i = 0; i < N; i++) {
    num[a[i]]++;
    out.push({ a: a.slice(), marks: { [i]: "cmp" }, line: 5, num: num.slice(), numHl: a[i], note: `a[${i}] = ${a[i]} なので num[${a[i]}] を1増やして ${num[a[i]]}。` });
  }
  const sum: number[] = Array(A).fill(0);
  sum[0] = num[0];
  out.push({ a: a.slice(), marks: {}, line: 8, num: num.slice(), sum: sum.slice(), numHl: 0, sumHl: 0, note: `累積和 sum を作ります。sum[0] = num[0] = ${sum[0]}。` });
  for (let v = 1; v < A; v++) {
    sum[v] = sum[v - 1] + num[v];
    out.push({ a: a.slice(), marks: {}, line: 10, num: num.slice(), sum: sum.slice(), numHl: v, sumHl: v, note: `sum[${v}] = sum[${v - 1}] + num[${v}] = ${sum[v]}。${v} 以下の値は全部で ${sum[v]} 個。` });
  }
  const a2: (number | null)[] = Array(N).fill(null);
  for (let i = N - 1; i >= 0; i--) {
    sum[a[i]]--;
    const pos = sum[a[i]];
    a2[pos] = a[i];
    out.push({ a: a.slice(), marks: { [i]: "cmp" }, line: 14, num: num.slice(), sum: sum.slice(), a2: a2.slice(), sumHl: a[i], a2Hl: pos, note: `後ろから見る。a[${i}] = ${a[i]}：sum[${a[i]}] を1減らして ${pos}、a2[${pos}] に置きます。` });
  }
  out.push({ a: a2.slice(), marks: allDone(), line: 16, num: num.slice(), sum: sum.slice(), a2: a2.slice(), note: `a = a2 で完成：${arrStr(a2)}。比較を一度もしていません。` });
  return out;
}

export const CODES: Record<SortKey, string[]> = {
  insertion: [
    "void InsertionSort(vector<int> &a) {",
    "    int N = (int)a.size();",
    "    for (int i = 1; i < N; ++i) {",
    "        int v = a[i]; // 挿入したい値",
    "        int j = i;",
    "        for (; j > 0; --j) {",
    "            if (a[j - 1] > v) { // v より大きいものは",
    "                a[j] = a[j - 1]; // 1つ後ろに移す",
    "            }",
    "            else break; // v 以下になったら止める",
    "        }",
    "        a[j] = v;",
    "    }",
    "}",
  ],
  merge: [
    "void MergeSort(vector<int> &a, int left, int right) {",
    "    if (right - left == 1) return;",
    "    int mid = left + (right - left) / 2;",
    "    MergeSort(a, left, mid);   // 左半分",
    "    MergeSort(a, mid, right);  // 右半分",
    "    vector<int> buf;",
    "    for (int i = left; i < mid; ++i) buf.push_back(a[i]);",
    "    for (int i = right - 1; i >= mid; --i) buf.push_back(a[i]); // 右は逆順",
    "    int index_left = 0;",
    "    int index_right = (int)buf.size() - 1;",
    "    for (int i = left; i < right; ++i) {",
    "        if (buf[index_left] <= buf[index_right]) {",
    "            a[i] = buf[index_left++];",
    "        }",
    "        else {",
    "            a[i] = buf[index_right--];",
    "        }",
    "    }",
    "}",
  ],
  quick: [
    "void QuickSort(vector<int> &a, int left, int right) {",
    "    if (right - left <= 1) return;",
    "    int pivot_index = (left + right) / 2;",
    "    int pivot = a[pivot_index];",
    "    swap(a[pivot_index], a[right - 1]); // pivot を右端へ",
    "    int i = left; // pivot 未満を左に詰める位置",
    "    for (int j = left; j < right - 1; ++j) {",
    "        if (a[j] < pivot) {",
    "            swap(a[i++], a[j]);",
    "        }",
    "    }",
    "    swap(a[i], a[right - 1]); // pivot を正しい位置へ",
    "    QuickSort(a, left, i);",
    "    QuickSort(a, i + 1, right);",
    "}",
  ],
  heap: [
    "void Heapify(vector<int> &a, int i, int N) {",
    "    int child1 = i * 2 + 1; // 左の子",
    "    if (child1 >= N) return; // 子がない",
    "    if (child1 + 1 < N && a[child1 + 1] > a[child1]) ++child1;",
    "    if (a[child1] <= a[i]) return; // 親 ≥ 子 なら終わり",
    "    swap(a[i], a[child1]);",
    "    Heapify(a, child1, N);",
    "}",
    "void HeapSort(vector<int> &a) {",
    "    int N = (int)a.size();",
    "    for (int i = N / 2 - 1; i >= 0; --i) {",
    "        Heapify(a, i, N); // ヒープを作る",
    "    }",
    "    for (int i = N - 1; i > 0; --i) {",
    "        swap(a[0], a[i]); // 最大値を末尾へ",
    "        Heapify(a, 0, i);",
    "    }",
    "}",
  ],
  bucket: [
    "const int MAX = 10; // 値は 0〜9",
    "void BucketSort(vector<int> &a) {",
    "    int N = (int)a.size();",
    "    vector<int> num(MAX, 0);",
    "    for (int i = 0; i < N; ++i) {",
    "        ++num[a[i]]; // a[i] の個数を数える",
    "    }",
    "    vector<int> sum(MAX, 0); // num の累積和",
    "    sum[0] = num[0];",
    "    for (int v = 1; v < MAX; ++v) {",
    "        sum[v] = sum[v - 1] + num[v];",
    "    }",
    "    vector<int> a2(N);",
    "    for (int i = N - 1; i >= 0; --i) {",
    "        a2[--sum[a[i]]] = a[i];",
    "    }",
    "    a = a2;",
    "}",
  ],
};

export const ORDER: SortKey[] = ["insertion", "merge", "quick", "heap", "bucket"];
export const INFO: Record<SortKey, { name: string; code: string; idea: string; row: string[] }> = {
  insertion: { name: "挿入ソート", code: "code 12.1", idea: "左側を整列済みに保ち、次の1個を正しい位置に差し込みます。", row: ["O(N²)", "O(N²)", "O(1)", "○"] },
  merge: { name: "マージソート", code: "C++", idea: "半分に分けてそれぞれ整列し、2つの整列済みの列を合わせます（分割統治法）。", row: ["O(N log N)", "O(N log N)", "O(N)", "○"] },
  quick: { name: "クイックソート", code: "C++", idea: "pivot を決め、pivot 未満を左、以上を右に分けて、左右を再帰で整列します。実用上いちばん速いです。", row: ["O(N log N)", "O(N²)", "O(log N)", "×"] },
  heap: { name: "ヒープソート", code: "C++", idea: "配列をヒープ（親 ≥ 子）にして、最大値を末尾へ送ることを繰り返します。", row: ["O(N log N)", "O(N log N)", "O(1)", "×"] },
  bucket: { name: "バケットソート", code: "C++", idea: "値ごとの個数を数え、累積和で置き場所を決めます。値が 0〜A−1 の整数のときに使えます。", row: ["O(N + A)", "O(N + A)", "O(N + A)", "○"] },
};
const SNAPS: Record<SortKey, Snap[]> = { insertion: insertion(), merge: merge(), quick: quick(), heap: heap(), bucket: bucket() };

export function sortSnaps(kind: SortKey): Snap[] {
  return SNAPS[kind];
}

// ---------- 安定ソートの比較 ----------
export type Card = { v: number; tag: string };
export type Jump = { from: number; to: number; over: number };
export type StabSnap = {
  a: (Card | null)[];
  held?: Card;
  hl: number[];
  note: string;
  jump?: Jump;
  heapN?: number;
  finished?: boolean;
};

const CA: Card = { v: 3, tag: "A" };
const C1: Card = { v: 1, tag: "" };
const CB: Card = { v: 3, tag: "B" };
const C2: Card = { v: 2, tag: "" };
const CC: Card = { v: 3, tag: "C" };
const STAB_N = 5;

const cp = (a: (Card | null)[]) => a.slice();
const tagsOf = (a: (Card | null)[], held?: Card): string => {
  const out: string[] = [];
  a.forEach((c: Card | null) => {
    if (c && c.tag) out.push(c.tag);
    else if (!c && held && held.tag) out.push(held.tag);
  });
  return out.join("·");
};

export const STAB_INS: StabSnap[] = (() => {
  const a: (Card | null)[] = [CA, C1, CB, C2, CC];
  const out: StabSnap[] = [];
  out.push({ a: cp(a), hl: [], note: "スタート。同じ値 3 のカードが3枚あります。最初の順は A·B·C です。" });
  a[1] = null;
  out.push({ a: cp(a), held: C1, hl: [1], note: "i = 1：1 を取り出し、左の整列済みへ差し込みます。" });
  a[1] = CA; a[0] = null;
  out.push({ a: cp(a), held: C1, hl: [1], note: "3A > 1 なので、3A を1つ右へずらします。" });
  a[0] = C1;
  out.push({ a: cp(a), hl: [0], note: "空きに 1 を入れます。3A·B·C の順はそのままです。" });
  a[2] = null;
  out.push({ a: cp(a), held: CB, hl: [1, 2], note: "i = 2：3B を取り出し、左隣の 3A と比べます。" });
  a[2] = CB;
  out.push({ a: cp(a), hl: [1, 2], note: "3A は 3B と同じ値なので、追い越さずに止まります（ここが安定）。3B はもとの場所へ。" });
  a[3] = null;
  out.push({ a: cp(a), held: C2, hl: [3], note: "i = 3：2 を取り出します。" });
  a[3] = CB; a[2] = CA; a[1] = null;
  out.push({ a: cp(a), held: C2, hl: [2, 3], note: "3B も 3A も 2 より大きいので、二枚いっしょに右へずらします。A と B の順はそのままです。" });
  a[1] = C2;
  out.push({ a: cp(a), hl: [1], note: "空きに 2 を入れます。[1, 2, 3A, 3B, 3C]" });
  a[4] = null;
  out.push({ a: cp(a), held: CC, hl: [3, 4], note: "i = 4：3C を取り出し、左隣の 3B と比べます。" });
  a[4] = CC;
  out.push({ a: cp(a), hl: [3, 4], finished: true, note: "3B は 3C と同じ値なので追い越しません。完成。同じ3 の順は最初どおり A·B·C です。" });
  return out;
})();

export const STAB_HEAP: StabSnap[] = (() => {
  const a: Card[] = [CA, C1, CB, C2, CC];
  const out: StabSnap[] = [];
  const snap = (hl: number[], note: string, extra?: Partial<StabSnap>): StabSnap => ({ a: a.slice(), hl, note, heapN: extra && extra.heapN !== undefined ? extra.heapN : a.length, ...extra });
  out.push(snap([], "同じ入力です。配列をヒープ（親 ≥ 子）にします。", { heapN: 5 }));
  out.push(snap([1, 3, 4], "頂点 1（値1）の子は 2 と 3C。大きい子は 3C です。", { heapN: 5 }));
  const t0 = a[1]; a[1] = a[4]; a[4] = t0;
  out.push(snap([1, 2, 4], "1 と 3C を交換。3C が、間にいた 3B を飛び越えました。", { heapN: 5, jump: { from: 4, to: 1, over: 2 } }));
  out.push(snap([0, 1, 2], "根の 3A と子の 3C·3B は全部同じ値なので交換しません。ヒープ完成です。", { heapN: 5 }));
  const t1 = a[0]; a[0] = a[4]; a[4] = t1;
  out.push(snap([0, 4], "根の最大値 3A を末尾と交換して確定します。", { heapN: 4 }));
  const t2 = a[0]; a[0] = a[1]; a[1] = t2;
  out.push(snap([0, 1], "新しい根の 1 より 3C が大きいので、交換します。", { heapN: 4 }));
  const t3 = a[1]; a[1] = a[3]; a[3] = t3;
  out.push(snap([1, 3], "さらに 2 とも交換して、ヒープを直します。", { heapN: 4 }));
  const t4 = a[0]; a[0] = a[3]; a[3] = t4;
  out.push(snap([0, 3], "根の 3C を確定位置へ。3C が 3A より前で確定します。", { heapN: 3 }));
  const t5 = a[0]; a[0] = a[2]; a[2] = t5;
  out.push(snap([0, 2], "残りの最大 3B を根へ上げます。", { heapN: 3 }));
  const t6 = a[0]; a[0] = a[2]; a[2] = t6;
  out.push(snap([0, 2], "3B を確定。同じ3 の順は、もう B·C·A です。", { heapN: 2 }));
  const t7 = a[0]; a[0] = a[1]; a[1] = t7;
  out.push(snap([0, 1], "残りの [1, 2] を直して、2 を根へ上げます。", { heapN: 2 }));
  const t8 = a[0]; a[0] = a[1]; a[1] = t8;
  out.push(snap([], "完成。同じ3 の順は B·C·A に入れ替わりました。", { heapN: 0, finished: true }));
  return out;
})();

export const STAB_LAST = Math.max(STAB_INS.length, STAB_HEAP.length) - 1;

