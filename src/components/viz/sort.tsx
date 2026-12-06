import type { Card, Jump, Mark, Marks, Ptr, Rng, Snap } from "../../lib/sort-snaps";
import { N, RANGES, key } from "../../lib/sort-snaps";

const ink = "#292c29";
const muted = "#6b6b6b";
const faint = "#8a8a8a";
const border = "#d8d8d8";
const strong = "#8d8d8d";

function markStyle(mark?: Mark): { fill: string; stroke: string } {
  if (mark === "cmp") return { fill: "#f8efd4", stroke: "#e0b54d" };
  if (mark === "move") return { fill: "#e7eef3", stroke: "#577c99" };
  if (mark === "pivot") return { fill: "#f8ebe7", stroke: "#d15a40" };
  if (mark === "done") return { fill: "#e7f0e8", stroke: "#769578" };
  return { fill: "#ffffff", stroke: border };
}

export function ArrayRow({
  label,
  values,
  marks,
  ptrs,
  range,
  held,
}: {
  label: string;
  values: (number | null)[];
  marks?: Marks;
  ptrs?: Ptr[];
  range?: [number, number];
  held?: string;
}) {
  const cw = 52;
  const step = 60;
  const x0 = 64;
  const top = 6;
  const byIdx: Record<number, string[]> = {};
  for (const ptr of ptrs ?? []) (byIdx[ptr.idx] ??= []).push(ptr.label);
  const hasPtr = Object.keys(byIdx).length > 0;
  const height = top + cw + 22 + (hasPtr ? 22 : 0);
  return (
    <svg width="100%" viewBox={`0 0 700 ${height}`} role="img" aria-label={label}>
      <text x={0} y={top + cw / 2 + 5} fontSize={14} fontFamily="JetBrains Mono, ui-monospace, monospace" fill={muted}>
        {label}
      </text>
      {values.map((value, index) => {
        const x = x0 + index * step;
        const outside = !!range && (index < range[0] || index >= range[1]);
        const style = markStyle(marks?.[index]);
        return (
          <g key={index} opacity={outside ? 0.35 : 1}>
            <rect
              x={x}
              y={top}
              width={cw}
              height={cw}
              rx={6}
              fill={value === null ? "none" : style.fill}
              stroke={style.stroke}
              strokeWidth={marks?.[index] ? 2 : 1}
              strokeDasharray={value === null ? "4 4" : undefined}
            />
            {value !== null ? (
              <text x={x + cw / 2} y={top + cw / 2 + 7} textAnchor="middle" fontSize={20} fill={ink}>
                {value}
              </text>
            ) : null}
            <text x={x + cw / 2} y={top + cw + 16} textAnchor="middle" fontSize={12} fill={faint}>
              {index}
            </text>
          </g>
        );
      })}
      {Object.entries(byIdx).map(([index, labels]) => (
        <text key={index} x={x0 + Number(index) * step + cw / 2} y={top + cw + 34} textAnchor="middle" fontSize={13} fill={ink}>
          {`↑${labels.join(",")}`}
        </text>
      ))}
      {held ? (
        <text x={x0 + values.length * step + 8} y={top + cw / 2 + 6} fontSize={15} fontFamily="JetBrains Mono, ui-monospace, monospace" fill={ink}>
          {held}
        </text>
      ) : null}
    </svg>
  );
}

export function HeapTree({ values, marks, heapN }: { values: (number | null)[]; marks: Marks; heapN: number }) {
  const pos = (index: number) => {
    const depth = Math.floor(Math.log2(index + 1));
    const width = 2 ** depth;
    return { x: ((index - (width - 1) + 0.5) * 700) / width, y: 32 + depth * 66 };
  };
  return (
    <svg width="100%" viewBox="0 0 700 262" role="img" aria-label="ヒープの木">
      {values.map((_, index) => {
        if (index === 0) return null;
        const child = pos(index);
        const parent = pos((index - 1) >> 1);
        return (
          <line
            key={index}
            x1={child.x}
            y1={child.y}
            x2={parent.x}
            y2={parent.y}
            stroke={strong}
            strokeWidth={1.5}
            strokeDasharray={index >= heapN ? "4 4" : undefined}
          />
        );
      })}
      {values.map((value, index) => {
        const point = pos(index);
        const style = markStyle(marks[index]);
        return (
          <g key={index} opacity={index >= heapN && marks[index] === "done" ? 0.6 : 1}>
            <circle cx={point.x} cy={point.y} r={22} fill={style.fill} stroke={style.stroke} strokeWidth={marks[index] ? 2 : 1} />
            <text x={point.x} y={point.y + 6} textAnchor="middle" fontSize={18} fill={ink}>
              {value}
            </text>
            <text x={point.x + 28} y={point.y - 12} fontSize={11} fill={faint}>
              {`a[${index}]`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function MergeTree({ values, cur, done }: { values: (number | null)[]; cur?: string; done: string[] }) {
  const cell = 640 / N;
  const x0 = 30;
  const rowH = 54;
  const boxH = 34;
  const box = (range: Rng) => ({ x: x0 + range.l * cell + 3, y: 6 + range.d * rowH, w: (range.r - range.l) * cell - 6 });
  return (
    <svg width="100%" viewBox={`0 0 700 ${6 + 4 * rowH}`} role="img" aria-label="マージソートの分割の木">
      {RANGES.map((range, index) => {
        if (range.p < 0) return null;
        const child = box(range);
        const parent = box(RANGES[range.p]!);
        return (
          <line
            key={index}
            x1={parent.x + parent.w / 2}
            y1={parent.y + boxH}
            x2={child.x + child.w / 2}
            y2={child.y}
            stroke={border}
            strokeWidth={1}
          />
        );
      })}
      {RANGES.map((range, index) => {
        const item = box(range);
        const id = key(range.l, range.r);
        const current = id === cur;
        const finished = done.includes(id);
        return (
          <g key={id}>
            <rect
              x={item.x}
              y={item.y}
              width={item.w}
              height={boxH}
              rx={6}
              fill={current ? "#f8ebe7" : finished ? "#f7f7f5" : "none"}
              stroke={current ? ink : border}
              strokeWidth={current ? 2 : 1}
              strokeDasharray={current || finished ? undefined : "4 4"}
            />
            <text x={item.x + item.w / 2} y={item.y + boxH / 2 + 6} textAnchor="middle" fontSize={15} fill={current || finished ? ink : faint}>
              {values.slice(range.l, range.r).join("  ")}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function CodeView({ lines, hl }: { lines: string[]; hl: number }) {
  return (
    <div className="code-view" role="region" aria-label="疑似コード">
      {lines.map((line, index) => (
        <div key={index} className={index === hl ? "code-line on" : "code-line"}>
          <span>{index + 1}</span>
          <code>{line}</code>
        </div>
      ))}
    </div>
  );
}

function cardFill(tag: string): { fill: string; stroke: string } {
  if (tag === "A") return { fill: "#e7eef3", stroke: "#577c99" };
  if (tag === "B") return { fill: "#f8efd4", stroke: "#e0b54d" };
  if (tag === "C") return { fill: "#f8ebe7", stroke: "#d15a40" };
  return { fill: "#ffffff", stroke: border };
}

export function CardRow({ values, held, hl, jump }: { values: (Card | null)[]; held?: Card; hl: number[]; jump?: Jump }) {
  const cw = 56;
  const ch = 62;
  const step = 68;
  const x0 = 8;
  const top = jump ? 36 : 8;
  const height = top + ch + 22;
  const cx = (index: number) => x0 + index * step + cw / 2;
  return (
    <svg width="100%" viewBox={`0 0 560 ${height + (held ? 8 : 0)}`} role="img" aria-label="カードの配列">
      {jump ? (
        <g>
          <path
            d={`M ${cx(jump.from)} ${top - 2} C ${cx(jump.from)} 8, ${cx(jump.to)} 8, ${cx(jump.to)} ${top - 2}`}
            fill="none"
            stroke={ink}
            strokeWidth={2}
          />
          <text x={(cx(jump.from) + cx(jump.to)) / 2} y={14} textAnchor="middle" fontSize={12} fill={ink}>
            追い越し
          </text>
        </g>
      ) : null}
      {values.map((card, index) => {
        const x = x0 + index * step;
        const on = hl.includes(index) || (jump && (index === jump.to || index === jump.over));
        const thick = jump && (index === jump.to || index === jump.over);
        const style = card ? cardFill(card.tag) : { fill: "none", stroke: border };
        return (
          <g key={index}>
            <rect
              x={x}
              y={top}
              width={cw}
              height={ch}
              rx={6}
              fill={card ? style.fill : "none"}
              stroke={thick || on ? ink : style.stroke}
              strokeWidth={thick ? 3 : on ? 2 : 1}
              strokeDasharray={card ? undefined : "4 4"}
            />
            {card ? (
              <text x={x + cw / 2} y={top + (card.tag ? 28 : 38)} textAnchor="middle" fontSize={22} fill={ink}>
                {card.v}
              </text>
            ) : null}
            {card?.tag ? (
              <text x={x + cw / 2} y={top + 50} textAnchor="middle" fontSize={14} fill={ink}>
                {card.tag}
              </text>
            ) : null}
            <text x={x + cw / 2} y={top + ch + 14} textAnchor="middle" fontSize={11} fill={faint}>
              {index}
            </text>
          </g>
        );
      })}
      {held ? (
        <g>
          <rect x={x0 + values.length * step + 8} y={top} width={cw} height={ch} rx={6} fill={cardFill(held.tag).fill} stroke={ink} strokeWidth={2} />
          <text x={x0 + values.length * step + 8 + cw / 2} y={top + (held.tag ? 28 : 38)} textAnchor="middle" fontSize={22} fill={ink}>
            {held.v}
          </text>
          {held.tag ? (
            <text x={x0 + values.length * step + 8 + cw / 2} y={top + 50} textAnchor="middle" fontSize={14} fill={ink}>
              {held.tag}
            </text>
          ) : null}
          <text x={x0 + values.length * step + 8 + cw / 2} y={top + ch + 14} textAnchor="middle" fontSize={11} fill={muted}>
            v
          </text>
        </g>
      ) : null}
    </svg>
  );
}

export function StabHeapTree({ values, hl, heapN, jump }: { values: (Card | null)[]; hl: number[]; heapN: number; jump?: Jump }) {
  const pos = (index: number) => {
    const depth = Math.floor(Math.log2(index + 1));
    const width = 2 ** depth;
    return { x: ((index - (width - 1) + 0.5) * 560) / width, y: 28 + depth * 62 };
  };
  return (
    <svg width="100%" viewBox="0 0 560 200" role="img" aria-label="ヒープの木">
      {values.map((_, index) => {
        if (index === 0) return null;
        const child = pos(index);
        const parent = pos((index - 1) >> 1);
        return (
          <line
            key={index}
            x1={child.x}
            y1={child.y}
            x2={parent.x}
            y2={parent.y}
            stroke={strongBorder()}
            strokeWidth={1.5}
            strokeDasharray={index >= heapN ? "4 4" : undefined}
          />
        );
      })}
      {values.map((card, index) => {
        const point = pos(index);
        const on = hl.includes(index) || (jump && (index === jump.to || index === jump.over));
        const thick = !!(jump && (index === jump.to || index === jump.over));
        const style = card ? cardFill(card.tag) : { fill: "#ffffff", stroke: border };
        return (
          <g key={index} opacity={index >= heapN ? 0.55 : 1}>
            <circle cx={point.x} cy={point.y} r={22} fill={style.fill} stroke={thick || on ? ink : style.stroke} strokeWidth={thick ? 3 : on ? 2 : 1} />
            {card ? (
              <text x={point.x} y={point.y + (card.tag ? 5 : 6)} textAnchor="middle" fontSize={15} fill={ink}>
                {card.v}
                {card.tag}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function strongBorder(): string {
  return strong;
}

export function tagsOf(values: (Card | null)[], held?: Card): string {
  const out: string[] = [];
  for (const card of values) {
    if (card?.tag) out.push(card.tag);
    else if (!card && held?.tag) out.push(held.tag);
  }
  return out.join("·");
}
