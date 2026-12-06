import { LessonFrame } from "../../components/LessonFrame";
import { ParentForest } from "../../components/viz/forest";
import { SIZE_STEPS, ufDepth, ufRoot, ufSize } from "../../lib/union-find";

const X = 0;

export default function Animation() {
  return (
    <>
      <p>合併のたびに頂点 x（黄色）の深さと、x を含む木のサイズがどう変わるかを1ステップずつ追います。深さが1増えるときは、必ずサイズが2倍以上になります。</p>
      <ul className="legend-list">
        <li><i className="chip-swatch is-cmp" /> 頂点 x（頂点0）</li>
        <li><i className="chip-swatch" /> その他の頂点</li>
      </ul>
      <LessonFrame notes={SIZE_STEPS.map((step) => `${step.op}。${step.note}`)}>
        {(index) => {
          const step = SIZE_STEPS[index]!;
          const root = ufRoot(step.par, X);
          const depth = ufDepth(step.par, X);
          const size = ufSize(step.par, root);
          const history = SIZE_STEPS.slice(0, index + 1).map((item) => {
            const itemRoot = ufRoot(item.par, X);
            return [item.op, String(ufDepth(item.par, X)), String(ufSize(item.par, itemRoot))] as const;
          });
          return (
            <>
              <section className="block">
                <h2>
                  ステップ {index} / {SIZE_STEPS.length - 1}：{step.op}
                </h2>
                <div className="diagram-scroll">
                  <ParentForest
                    par={step.par}
                    focus={X}
                    gap={0.6}
                    rootCaption={(vertex) => (step.par[vertex] === -1 ? `根・サイズ${ufSize(step.par, vertex)}` : null)}
                  />
                </div>
                <p>
                  いま：深さ {depth}、サイズ {size}。深さ d になるまでに少なくとも 2^d 頂点が必要なので、N ≥ 2^d、つまり d ≤ log N です。
                </p>
              </section>
              <section className="block">
                <h2>x の深さと木のサイズの記録</h2>
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>操作</th>
                        <th>x の深さ</th>
                        <th>x の木のサイズ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((row, rowIndex) => (
                        <tr key={row[0]} className={rowIndex === history.length - 1 ? "row-current" : undefined}>
                          {row.map((cell) => (
                            <td key={cell}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          );
        }}
      </LessonFrame>
      <aside className="callout">
        <p className="callout-lead">ポイント</p>
        <p>x が深くなるのは、x の木が相手以下のサイズで、相手の下にぶら下がるときだけです。そのとき合併後のサイズは s + s&apos; ≥ 2s なので、深さが1増えるたびにサイズは2倍以上になります。8頂点なら、2倍にできるのは高々3回です。</p>
      </aside>
    </>
  );
}
