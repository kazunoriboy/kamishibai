import { DRESS, LAYER, NAMES, SLIDE } from "./data";

const FILL = ["var(--info)", "var(--warn)", "var(--warn)", "var(--info)", "var(--ok)", "var(--info)"] as const;
const LINE = "var(--text-secondary)";

function sleeve(x1: number, y1: number, x2: number, y2: number, w: number, fill: string) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={LINE} strokeWidth={w + 2.4} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={fill} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
}

function garment(id: number, fill: string) {
  if (id === 1) {
    return (
      <g>
        <rect x={104} y={178} width={52} height={9} rx={2} fill={fill} stroke={LINE} strokeWidth={1.2} />
        <path d="M104 186 H156 V206 L134 218 L130 206 L126 218 L104 206 Z" fill={fill} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
      </g>
    );
  }
  if (id === 2) {
    return (
      <g>
        <rect x={108} y={272} width={18} height={50} rx={4} fill={fill} stroke={LINE} strokeWidth={1.2} />
        <rect x={134} y={272} width={18} height={50} rx={4} fill={fill} stroke={LINE} strokeWidth={1.2} />
      </g>
    );
  }
  if (id === 4) {
    return (
      <g>
        {sleeve(104, 90, 88, 150, 19, fill)}
        {sleeve(156, 90, 172, 150, 19, fill)}
        <rect x={98} y={78} width={64} height={112} rx={8} fill={fill} stroke={LINE} strokeWidth={1.2} />
      </g>
    );
  }
  if (id === 0) {
    return <path d="M104 186 H156 V292 H133 V228 H127 V292 H104 Z" fill={fill} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />;
  }
  if (id === 3) {
    return (
      <g>
        <rect x={90} y={318} width={38} height={21} rx={9} fill={fill} stroke={LINE} strokeWidth={1.2} />
        <rect x={132} y={318} width={38} height={21} rx={9} fill={fill} stroke={LINE} strokeWidth={1.2} />
      </g>
    );
  }
  return (
    <g>
      {sleeve(100, 92, 78, 170, 24, fill)}
      {sleeve(160, 92, 182, 170, 24, fill)}
      <path d="M92 80 H125 V198 H92 Z" fill={fill} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M135 80 H168 V198 H135 Z" fill={fill} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round" />
    </g>
  );
}

export function Person({ worn }: { worn: readonly number[] }) {
  const dressed = DRESS.slice(0, worn.length);
  return (
    <div className="figure person">
      <svg viewBox="0 0 260 350" role="img" aria-label="服を着ていく人">
        <g className="body">
          <line x1={102} y1={90} x2={80} y2={180} strokeWidth={16} strokeLinecap="round" />
          <line x1={102} y1={90} x2={80} y2={180} strokeWidth={13} strokeLinecap="round" className="limb" />
          <line x1={158} y1={90} x2={180} y2={180} strokeWidth={16} strokeLinecap="round" />
          <line x1={158} y1={90} x2={180} y2={180} strokeWidth={13} strokeLinecap="round" className="limb" />
          <circle cx={80} cy={185} r={8} />
          <circle cx={180} cy={185} r={8} />
          <rect x={108} y={186} width={18} height={136} rx={6} />
          <rect x={134} y={186} width={18} height={136} rx={6} />
          <ellipse cx={117} cy={325} rx={13} ry={6} />
          <ellipse cx={143} cy={325} rx={13} ry={6} />
          <rect x={100} y={78} width={60} height={114} rx={12} />
          <rect x={124} y={64} width={12} height={18} />
          <circle cx={130} cy={46} r={22} />
          <circle className="face" cx={122} cy={44} r={2.2} />
          <circle className="face" cx={138} cy={44} r={2.2} />
          <path className="face" d="M122 54 Q130 60 138 54" fill="none" strokeWidth={1.6} strokeLinecap="round" />
        </g>
        {LAYER.map((id) => {
          const on = dressed.includes(id);
          const slide = SLIDE[id] ?? [0, 0];
          return (
            <g
              key={id}
              className={on ? "cloth on" : "cloth"}
              data-garment={NAMES[id]}
              data-on={on ? "true" : "false"}
              style={{ transform: on ? "translate(0px, 0px)" : `translate(${slide[0]}px, ${slide[1]}px)` }}
            >
              {garment(id, FILL[id] ?? "var(--info)")}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
