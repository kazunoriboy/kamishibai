import { LessonFrame } from "../LessonFrame";
import { CODES, INFO, ORDER, type Snap, type SortKey } from "../../lib/sort-snaps";
import { ArrayRow, CodeView, HeapTree, MergeTree } from "./sort";

export function SortLesson({ kind, snaps }: { kind: SortKey; snaps: Snap[] }) {
  const info = INFO[kind];
  const one = (index?: number) => {
    const marks: Record<number, "move"> = {};
    if (index !== undefined) marks[index] = "move";
    return marks;
  };
  return (
    <LessonFrame notes={snaps.map((snap) => snap.note)}>
      {(step) => {
        const snap = snaps[step]!;
        return (
          <div className="lesson-grid">
            <section className="block">
              <h2>配列の様子</h2>
              <p className="note">{info.idea}</p>
              <ul className="legend-list">
                <li><i className="chip-swatch is-move" /> 書込・交換</li>
                <li><i className="chip-swatch is-cmp" /> 比較中</li>
                <li><i className="chip-swatch is-pivot" /> pivot・注目</li>
                <li><i className="chip-swatch is-done" /> 確定</li>
              </ul>
              {kind === "merge" ? <MergeTree values={snap.a} cur={snap.cur} done={snap.done ?? []} /> : null}
              <ArrayRow label="a" values={snap.a} marks={snap.marks} ptrs={snap.ptrs} range={snap.range} held={snap.held} />
              {snap.buf ? <ArrayRow label="buf" values={snap.buf} marks={snap.bufMarks} /> : null}
              {kind === "merge" ? <p className="note">上の木は分割の様子です。太枠がいま処理中の範囲、点線はまだ手を付けていない範囲です。</p> : null}
              {kind === "quick" ? <p className="note">薄くなっている部分は、いまの再帰の範囲外です。</p> : null}
              {kind === "heap" ? <HeapTree values={snap.a} marks={snap.marks} heapN={snap.heapN ?? snap.a.length} /> : null}
              {kind === "heap" ? <p className="note">点線の先の灰色は確定済みで、もうヒープには含めません。</p> : null}
              {kind === "bucket" ? <p className="note">num と sum の下の番号は「値」です。</p> : null}
              {snap.num ? <ArrayRow label="num" values={snap.num} marks={one(snap.numHl)} /> : null}
              {snap.sum ? <ArrayRow label="sum" values={snap.sum} marks={one(snap.sumHl)} /> : null}
              {snap.a2 ? <ArrayRow label="a2" values={snap.a2} marks={one(snap.a2Hl)} /> : null}
            </section>
            <section className="block">
              <h2>{kind === "insertion" ? "コード（code 12.1）" : "コード（本の実装と同じ流れ）"}</h2>
              <CodeView lines={CODES[kind]} hl={snap.line} />
              <div className="table-wrap">
                <table className="table">
                  <caption>表12.1 計算量と安定性</caption>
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
                      <tr key={key} className={key === kind ? "row-current" : undefined}>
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
          </div>
        );
      }}
    </LessonFrame>
  );
}
