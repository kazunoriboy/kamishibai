import { LessonFrame } from "../../components/LessonFrame";
import { CardRow, StabHeapTree, tagsOf } from "../../components/viz/sort";
import { INFO, ORDER, STAB_HEAP, STAB_INS, STAB_LAST } from "../../lib/sort-snaps";

const count = STAB_LAST + 1;

export default function Animation() {
  const titles = Array.from({ length: count }, (_, index) => {
    const ins = STAB_INS[Math.min(index, STAB_INS.length - 1)]!;
    const heap = STAB_HEAP[Math.min(index, STAB_HEAP.length - 1)]!;
    return `挿入: ${ins.note} ヒープ: ${heap.note}`;
  });
  return (
    <>
      <p>同じ値 3 でも、A・B・C が違うカードは別のものです。安定な挿入ソートと、不安定なヒープソートで、同じ入力を並べます。</p>
      <p className="note">同じ3 のカードの並び方に注目して、両方を同じステップで進めます。挿入のほうが先に終わったら、その結果を残してヒープを見続けます。</p>
      <ul className="legend-list">
        <li><i className="chip-swatch is-move" /> 3A（最初の3）</li>
        <li><i className="chip-swatch is-cmp" /> 3B</li>
        <li><i className="chip-swatch is-pivot" /> 3C</li>
      </ul>
      <LessonFrame notes={titles}>
        {(step) => {
          const ins = STAB_INS[Math.min(step, STAB_INS.length - 1)]!;
          const heap = STAB_HEAP[Math.min(step, STAB_HEAP.length - 1)]!;
          return (
            <div className="pair">
              <section className="block">
                <h2>挿入ソート（安定）</h2>
                <div className="diagram-scroll">
                  <CardRow values={ins.a} held={ins.held} hl={ins.hl} />
                </div>
                <p>{ins.note}</p>
                <p className="note">同じ3 の順：{tagsOf(ins.a, ins.held) || "（なし）"}</p>
                {ins.finished ? <p className="callout">安定 ○　結果は A·B·C のまま</p> : null}
              </section>
              <section className="block">
                <h2>ヒープソート（不安定）</h2>
                <div className="diagram-scroll">
                  <CardRow values={heap.a} hl={heap.hl} jump={heap.jump} />
                  <StabHeapTree values={heap.a} hl={heap.hl} heapN={heap.heapN ?? 5} jump={heap.jump} />
                </div>
                <p>{heap.note}</p>
                <p className="note">同じ3 の順：{tagsOf(heap.a) || "（なし）"}</p>
                {heap.finished ? <p className="callout">不安定 ×　結果は B·C·A に入れ替わった</p> : null}
              </section>
            </div>
          );
        }}
      </LessonFrame>
      <aside className="callout">
        <p className="callout-lead">いつ効くか</p>
        <p>名前順に並べたあとで点数順に並べ直すとき、安定ソートなら同じ点数の中では名前順が残ります。不安定だと、同じ点数のあいだで名前の順番が崩れることがあります。</p>
      </aside>
      <section className="block">
        <h2>表12.1 計算量と安定性</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ソート</th>
                <th>平均</th>
                <th>最悪</th>
                <th>追加メモリ</th>
                <th>安定</th>
              </tr>
            </thead>
            <tbody>
              {ORDER.map((key) => (
                <tr key={key}>
                  <td>{INFO[key].name}</td>
                  {INFO[key].row.map((cell, index) => (
                    <td key={index}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">バケットソートは値が 0〜A−1 の整数のときだけ使えます（ここでは A = 10）。</p>
      </section>
    </>
  );
}
