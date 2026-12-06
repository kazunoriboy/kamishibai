import { EDGES, NODES, nodeOf } from "./data";

export function Diagram({
  activeIds,
  pathD,
  dot,
  headline,
  subline,
}: {
  activeIds: readonly string[];
  pathD: string;
  dot: { x: number; y: number } | null;
  headline: string;
  subline: string;
}) {
  const active = new Set(activeIds);
  return (
    <div className="diagram-scroll">
      <svg viewBox="0 0 1085 400" role="img" aria-label="Webサイト表示までの通信経路の図">
        <rect x={5} y={228} width={430} height={152} rx={12} fill="none" stroke="var(--border)" strokeDasharray="6 5" />
        <text x={18} y={248} fontSize={12} fill="var(--text-tertiary)">
          自宅LAN（ブロードキャストが届く範囲）
        </text>
        <rect x={640} y={228} width={440} height={152} rx={12} fill="none" stroke="var(--border)" strokeDasharray="6 5" />
        <text x={653} y={248} fontSize={12} fill="var(--text-tertiary)">
          企業ネットワーク（DMZ）
        </text>
        <text x={535} y={362} fontSize={12} fill="var(--text-tertiary)" textAnchor="middle">
          インターネット
        </text>
        <text x={545} y={126} fontSize={11} fill="var(--text-tertiary)" textAnchor="middle">
          （実際はインターネット経由）
        </text>

        {EDGES.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={nodeOf(a).x}
            y1={nodeOf(a).y}
            x2={nodeOf(b).x}
            y2={nodeOf(b).y}
            stroke="var(--line)"
            strokeWidth={2}
          />
        ))}
        <line
          x1={nodeOf("res").x}
          y1={nodeOf("res").y}
          x2={nodeOf("auth").x}
          y2={nodeOf("auth").y}
          stroke="var(--line)"
          strokeWidth={2}
          strokeDasharray="6 5"
        />

        {pathD ? <path d={pathD} fill="none" stroke="var(--accent)" strokeWidth={3} strokeLinejoin="round" /> : null}

        {Object.entries(NODES).map(([id, node]) => {
          const on = active.has(id);
          const radius = id === "isp" ? 30 : 10;
          return (
            <g key={id} data-node={id} data-active={on ? "true" : "false"}>
              <rect
                x={node.x - node.w / 2}
                y={node.y - node.h / 2}
                width={node.w}
                height={node.h}
                rx={radius}
                fill={on ? "var(--accent-subtle)" : "#ffffff"}
                stroke={on ? "var(--accent)" : "var(--line)"}
                strokeWidth={on ? 3 : 1.5}
              />
              {on ? (
                <text x={node.x} y={node.y - node.h / 2 - 8} fontSize={11} fontWeight={700} textAnchor="middle" fill="var(--accent)">
                  対象
                </text>
              ) : null}
              <text x={node.x} y={node.y - 4} fontSize={14} fontWeight={700} textAnchor="middle" fill="var(--text)">
                {node.name}
              </text>
              <text x={node.x} y={node.y + 16} fontSize={11} textAnchor="middle" fill="var(--text-secondary)">
                {node.sub}
              </text>
            </g>
          );
        })}

        {dot ? <circle data-packet="true" cx={dot.x} cy={dot.y} r={10} fill="var(--dot)" stroke="var(--text)" strokeWidth={2} /> : null}

        <text x={542} y={30} fontSize={15} fontWeight={700} textAnchor="middle" fill="var(--text)">
          {headline}
        </text>
        <text x={542} y={52} fontSize={12} textAnchor="middle" fill="var(--text-secondary)">
          {subline}
        </text>
      </svg>
    </div>
  );
}
