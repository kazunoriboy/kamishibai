import type { HeapItem, PoppedItem } from "./data";

const WIDTH = 360;
const HEIGHT = 214;
const NODE_W = 58;
const NODE_H = 32;

function heapPos(index: number): { x: number; y: number } {
  const level = Math.floor(Math.log2(index + 1));
  const start = 2 ** level - 1;
  const slot = index - start;
  const count = 2 ** level;
  return {
    x: ((slot + 0.5) / count) * WIDTH,
    y: 36 + level * 70,
  };
}

export function Heap({
  heap,
  popped,
  banner,
}: {
  heap: HeapItem[];
  popped: PoppedItem | null;
  banner: { kind: "idle" | "confirmed" | "ignored"; text: string };
}) {
  const kind = popped ? (popped.ignored ? "ignored" : "confirmed") : banner.kind;
  return (
    <div className="dijkstra-heap-wrap">
      <p className={`dijkstra-pop ${kind}`}>{banner.text}</p>
      <div className="figure">
        <svg className="dijkstra-heap" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="3段の二分最小ヒープ">
          <text className="dijkstra-root-label" x={WIDTH / 2} y={14} textAnchor="middle">
            根（次に取り出す最小値）
          </text>
          {heap.map((_, index) => {
            if (index === 0) return null;
            const parent = Math.floor((index - 1) / 2);
            const from = heapPos(parent);
            const to = heapPos(index);
            return <line key={`e${index}`} className="dijkstra-heap-edge" x1={from.x} y1={from.y + NODE_H / 2} x2={to.x} y2={to.y - NODE_H / 2} />;
          })}
          {heap.length === 0 ? (
            <text className="dijkstra-heap-empty" x={WIDTH / 2} y={HEIGHT / 2 + 8} textAnchor="middle">
              ヒープは空です
            </text>
          ) : (
            heap.map((item, index) => {
              const pos = heapPos(index);
              const kind = item.state === "new" ? "new" : item.state === "stale" ? "stale" : "normal";
              return (
                <g key={`${item.v}-${item.d}-${index}`} className={`dijkstra-hnode ${kind}`}>
                  <rect x={pos.x - NODE_W / 2} y={pos.y - NODE_H / 2} width={NODE_W} height={NODE_H} rx={6} />
                  <text x={pos.x} y={pos.y + 4} textAnchor="middle">
                    {`(${item.d}, ${item.v})`}
                  </text>
                  {item.state === "stale" ? (
                    <text className="dijkstra-stale-tag" x={pos.x} y={pos.y + NODE_H / 2 + 12} textAnchor="middle">
                      古い
                    </text>
                  ) : null}
                  {item.state === "new" ? (
                    <text className="dijkstra-new-tag" x={pos.x} y={pos.y + NODE_H / 2 + 12} textAnchor="middle">
                      新規
                    </text>
                  ) : null}
                </g>
              );
            })
          )}
        </svg>
      </div>
    </div>
  );
}
