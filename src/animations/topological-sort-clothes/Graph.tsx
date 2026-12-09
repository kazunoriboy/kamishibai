import { EDGES, HH, HW, NAMES, POS, type Step } from "./data";

function arrow(a: readonly [number, number], b: readonly [number, number]) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = Math.min(HW / Math.max(Math.abs(dx), 0.0001), HH / Math.max(Math.abs(dy), 0.0001));
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const gap = 4;
  const sx = a[0] + dx * t + ux * gap;
  const sy = a[1] + dy * t + uy * gap;
  const ex = b[0] - dx * t - ux * gap;
  const ey = b[1] - dy * t - uy * gap;
  const bx = ex - ux * 11;
  const by = ey - uy * 11;
  const px = -uy * 5.5;
  const py = ux * 5.5;
  return { sx, sy, lx: ex - ux * 9, ly: ey - uy * 9, head: `${ex},${ey} ${bx + px},${by + py} ${bx - px},${by - py}` };
}

export function Graph({ step }: { step: Step }) {
  return (
    <div className="figure">
      <svg className="graph" viewBox="0 0 480 270" role="img" aria-label="服の依存関係のグラフ">
        {EDGES.map(([a, b], index) => {
          const now = step.edge !== null && step.edge[0] === a && step.edge[1] === b;
          const path = arrow(POS[a]!, POS[b]!);
          return (
            <g key={`e${index}`} className={now ? "edge hot" : "edge"}>
              <line x1={path.sx} y1={path.sy} x2={path.lx} y2={path.ly} />
              <polygon points={path.head} />
            </g>
          );
        })}
        {POS.map((point, v) => {
          const state = step.state[v] ?? 0;
          const focus = step.cur === v;
          const kind = state === 0 ? "idle" : state === 1 ? "run" : "done";
          return (
            <g key={`n${v}`}>
              <rect
                className={focus ? `node ${kind} focus` : `node ${kind}`}
                x={point[0] - HW}
                y={point[1] - HH}
                width={HW * 2}
                height={HH * 2}
                rx={10}
              />
              <text x={point[0]} y={point[1] + 5} textAnchor="middle" fontSize={14}>
                {`${v} ${NAMES[v]}`}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
