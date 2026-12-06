type Pos = { x: number; y: number };

function layout(par: number[], gap: number): { pos: Pos[]; width: number; depth: number } {
  const children: number[][] = par.map(() => []);
  for (let index = 0; index < par.length; index += 1) {
    const parent = par[index]!;
    if (parent !== -1) children[parent]!.push(index);
  }
  const pos: Pos[] = par.map(() => ({ x: 0, y: 0 }));
  let cursor = 0;
  let depth = 0;
  const place = (node: number, level: number): number => {
    depth = Math.max(depth, level);
    const kids = children[node]!;
    if (kids.length === 0) {
      pos[node] = { x: cursor, y: level };
      cursor += 1;
      return pos[node]!.x;
    }
    const xs = kids.map((child) => place(child, level + 1));
    pos[node] = { x: (xs[0]! + xs[xs.length - 1]!) / 2, y: level };
    return pos[node]!.x;
  };
  for (let index = 0; index < par.length; index += 1) {
    if (par[index] === -1) {
      place(index, 0);
      cursor += gap;
    }
  }
  return { pos, width: cursor, depth };
}

const ink = "#292c29";
const border = "#d8d8d8";
const line = "#8d8d8d";

export function ParentForest({
  par,
  visit = [],
  focus,
  gap = 0.5,
  rootCaption,
}: {
  par: number[];
  visit?: number[];
  focus?: number;
  gap?: number;
  rootCaption?: (index: number) => string | null;
}) {
  const tree = layout(par, gap);
  const width = 700;
  const padX = 36;
  const top = 36;
  const gapY = 68;
  const height = top + tree.depth * gapY + 36;
  const unit = (width - padX * 2) / Math.max(tree.width - gap, 1);
  const px = (point: Pos) => padX + point.x * unit;
  const py = (point: Pos) => top + point.y * gapY;
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Union-Find の森">
      {par.map((parent, index) =>
        parent === -1 ? null : (
          <line key={index} x1={px(tree.pos[index]!)} y1={py(tree.pos[index]!)} x2={px(tree.pos[parent]!)} y2={py(tree.pos[parent]!)} stroke={line} strokeWidth={1.5} />
        ),
      )}
      {tree.pos.map((point, index) => {
        const on = visit.includes(index);
        const marked = focus === index;
        const root = par[index] === -1;
        const caption = rootCaption?.(index) ?? (root ? "根" : null);
        return (
          <g key={index}>
            {caption ? (
              <text x={px(point)} y={py(point) - 24} textAnchor="middle" fontSize={12} fill="#6b6b6b">
                {caption}
              </text>
            ) : null}
            <circle
              cx={px(point)}
              cy={py(point)}
              r={16}
              fill={marked || on ? "#f8efd4" : "#ffffff"}
              stroke={marked || on || root ? ink : border}
              strokeWidth={marked || on || root ? 2 : 1}
            />
            <text x={px(point)} y={py(point) + 5} textAnchor="middle" fontSize={14} fill={ink}>
              {index}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
