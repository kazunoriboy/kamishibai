import { ALL_NODES, GRAPH_EDGES, GRAPH_POS, distLabel, type NodeId, type StepData } from "./data";

const R = 20;

function arrow(from: NodeId, to: NodeId) {
  const a = GRAPH_POS[from];
  const b = GRAPH_POS[to];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const gap = 3;
  const sx = a.x + ux * (R + gap);
  const sy = a.y + uy * (R + gap);
  const ex = b.x - ux * (R + gap);
  const ey = b.y - uy * (R + gap);
  const head = 10;
  const bx = ex - ux * head;
  const by = ey - uy * head;
  const px = -uy * 4.5;
  const py = ux * 4.5;
  return {
    sx,
    sy,
    lx: bx,
    ly: by,
    head: `${ex},${ey} ${bx + px},${by + py} ${bx - px},${by - py}`,
  };
}

export function Graph({ step }: { step: StepData }) {
  const confirmed = new Set(step.confirmed);
  const active = new Set(step.activeEdges);

  return (
    <div className="figure">
      <svg className="dijkstra-graph" viewBox="0 0 460 268" role="img" aria-label="重み付き有向グラフと各頂点の距離">
        {GRAPH_EDGES.map((edge) => {
          const path = arrow(edge.from, edge.to);
          const hot = active.has(edge.id);
          return (
            <g key={edge.id} className={hot ? "dijkstra-edge hot" : "dijkstra-edge"}>
              <line x1={path.sx} y1={path.sy} x2={path.lx} y2={path.ly} />
              <polygon points={path.head} />
              <text className="dijkstra-weight" x={edge.lx} y={edge.ly} textAnchor="middle">
                {edge.w}
              </text>
            </g>
          );
        })}
        {ALL_NODES.map((id) => {
          const pos = GRAPH_POS[id];
          const done = confirmed.has(id);
          const focus = step.current === id;
          const known = step.dist[id] !== null;
          const kind = done ? "done" : focus ? "now" : known ? "seen" : "idle";
          return (
            <g key={id} className={focus ? `dijkstra-node ${kind} focus` : `dijkstra-node ${kind}`}>
              <circle cx={pos.x} cy={pos.y} r={R} />
              <text className="dijkstra-name" x={pos.x} y={pos.y - 3} textAnchor="middle">
                {id}
              </text>
              <text className="dijkstra-dist" x={pos.x} y={pos.y + 12} textAnchor="middle">
                {distLabel(step.dist[id])}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
