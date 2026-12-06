import type { Person } from "../../lib/height-steps";

const ink = "#292c29";
const muted = "#6b6b6b";
const faint = "#8a8a8a";
const border = "#d8d8d8";

function chip(person: Person, x: number, y: number, on: boolean) {
  return (
    <g>
      <rect x={x} y={y} width={64} height={46} rx={6} fill={on ? "#f8ebe7" : "#ffffff"} stroke={on ? ink : border} strokeWidth={on ? 2 : 1} />
      <text x={x + 32} y={y + 18} textAnchor="middle" fontSize={13} fill={ink}>
        {person.name}
      </text>
      <text x={x + 32} y={y + 36} textAnchor="middle" fontSize={14} fill={ink}>
        {person.h}
      </text>
    </g>
  );
}

export function PersonRows({
  rows,
}: {
  rows: { label: string; people: Person[]; mark?: number[] }[];
}) {
  const width = 720;
  const rowH = 58;
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${rows.length * rowH + 8}`} role="img" aria-label="身長の列">
      {rows.map((row, rowIndex) => (
        <g key={row.label}>
          <text x={0} y={rowIndex * rowH + 28} fontSize={13} fill={muted}>
            {row.label}
          </text>
          {row.people.map((person, index) => chip(person, 78 + index * 72, rowIndex * rowH + 6, !!row.mark?.includes(index)))}
        </g>
      ))}
    </svg>
  );
}

export function PersonHeap({ people, highlight, heapN }: { people: Person[]; highlight: number[]; heapN: number }) {
  const pos = (index: number) => {
    const depth = Math.floor(Math.log2(index + 1));
    const width = 2 ** depth;
    return { x: ((index - (width - 1) + 0.5) * 720) / width, y: 36 + depth * 78 };
  };
  return (
    <svg width="100%" viewBox="0 0 720 250" role="img" aria-label="身長のヒープ">
      {people.map((_, index) => {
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
            stroke="#8d8d8d"
            strokeWidth={1.5}
            strokeDasharray={index >= heapN ? "4 4" : undefined}
          />
        );
      })}
      {people.map((person, index) => {
        const point = pos(index);
        const on = highlight.includes(index);
        return (
          <g key={index} opacity={index >= heapN ? 0.45 : 1}>
            <rect x={point.x - 32} y={point.y - 22} width={64} height={46} rx={6} fill={on ? "#f8ebe7" : "#ffffff"} stroke={on ? ink : border} strokeWidth={on ? 2 : 1} />
            <text x={point.x} y={point.y - 2} textAnchor="middle" fontSize={13} fill={ink}>
              {person.name}
            </text>
            <text x={point.x} y={point.y + 16} textAnchor="middle" fontSize={14} fill={ink}>
              {person.h}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function BucketBoxes({
  incoming,
  buckets,
  out,
}: {
  incoming?: Person;
  buckets: Person[][];
  out?: Person[];
}) {
  const labels = ["140台", "150台", "160台", "170台", "180台"];
  return (
    <div className="bucket-board">
      {incoming ? (
        <p className="note">
          いま入れる人: {incoming.name}（{incoming.h}cm）
        </p>
      ) : null}
      <div className="bucket-row">
        {buckets.map((bucket, index) => (
          <div key={labels[index]} className="bucket">
            <p>{labels[index]}</p>
            <ul>
              {bucket.length === 0 ? <li className="empty">空</li> : null}
              {bucket.map((person) => (
                <li key={person.name}>
                  {person.name} {person.h}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {out ? (
        <p className="note">
          つなぎ終えた列: {out.map((person) => `${person.name}${person.h}`).join(" → ")}
        </p>
      ) : (
        <p className="note" style={{ color: faint }}>
          まだつないでいません
        </p>
      )}
    </div>
  );
}
