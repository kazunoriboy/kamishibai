import { LessonFrame } from "../../components/LessonFrame";
import { ParentForest } from "../../components/viz/forest";
import { CC_EDGES, CC_POINTS, connectedNote, connectedSnaps } from "../../lib/union-find";

const snaps = connectedSnaps();
const notes = snaps.map((_, index) => connectedNote(snaps, index));

export default function Animation() {
  return (
    <>
      <p>グラフの辺を1本ずつ見て、両端が別のグループなら木をつなぎます（unite）。上が元のグラフ、下が裏で作られる Union-Find（同じ仲間を木で管理する構造）の森です。最後に残った根の数が、つながった塊（連結成分）の個数になります。</p>
      <LessonFrame notes={notes}>
        {(step) => {
          const snap = snaps[step]!;
          const cur = snap.edge >= 0 ? CC_EDGES[snap.edge] : null;
          const rows = snaps.slice(1, step + 1);
          return (
            <>
              <section className="block">
                <h2>元のグラフ（辺の情報）</h2>
                <ul className="legend-list">
                  <li><i className="chip-swatch is-cmp" /> いま見ている辺の両端</li>
                  <li><i className="chip-swatch" /> その他の頂点</li>
                </ul>
                <div className="diagram-scroll">
                  <svg width="100%" viewBox="0 0 580 190" role="img" aria-label="元のグラフ">
                    {CC_EDGES.map(([u, v], index) => {
                      const done = snap.edge >= 0 && index < snap.edge;
                      const now = index === snap.edge;
                      return (
                        <line
                          key={index}
                          x1={CC_POINTS[u]![0]}
                          y1={CC_POINTS[u]![1]}
                          x2={CC_POINTS[v]![0]}
                          y2={CC_POINTS[v]![1]}
                          stroke={now ? "#292c29" : done ? "#6b6b6b" : "#b9b9b9"}
                          strokeWidth={now ? 3 : 1.5}
                          strokeDasharray={done || now ? undefined : "4 4"}
                        />
                      );
                    })}
                    {CC_POINTS.map((point, index) => {
                      const hot = !!cur && (cur[0] === index || cur[1] === index);
                      return (
                        <g key={index}>
                          <circle cx={point[0]} cy={point[1]} r={14} fill={hot ? "#f8efd4" : "#ffffff"} stroke={hot ? "#292c29" : "#d8d8d8"} strokeWidth={hot ? 2 : 1} />
                          <text x={point[0]} y={point[1] + 4} textAnchor="middle" fontSize={12} fill="#292c29">
                            {index}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
                <p className="note">点線はまだ見ていない辺、実線は見終わった辺、太線がいま見ている辺です。</p>
              </section>
              <section className="block">
                <h2>Union-Find の中身（グループ数 {snap.groups}）</h2>
                <div className="diagram-scroll">
                  <ParentForest par={snap.par} visit={cur ? [cur[0], cur[1]] : []} gap={0.4} />
                </div>
                <p className="note">縁取りの頂点が根で、根1つが1グループです。グラフのサイクルは持ち込まれず、ここは常に木の集まりです。</p>
              </section>
              {rows.length > 0 ? (
                <section className="block">
                  <h2>これまでの記録</h2>
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>辺</th>
                          <th>結果</th>
                          <th>グループ数</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row) => {
                          const [u, v] = CC_EDGES[row.edge]!;
                          return (
                            <tr key={row.edge} className={row.edge === snap.edge ? "row-current" : undefined}>
                              <td>{`(${u}, ${v})`}</td>
                              <td>{row.merged ? "合併した" : "何もしない"}</td>
                              <td>{row.groups}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              ) : null}
            </>
          );
        }}
      </LessonFrame>
      <aside className="callout">
        <p className="callout-lead">ポイント</p>
        <p>グラフの辺は「この2頂点はつながっている」という情報です。それを unite で Union-Find に教えていきます。すでに同じグループなら無視するので、何本辺があっても、最後の根の数がそのまま連結成分の数になります。</p>
      </aside>
    </>
  );
}
