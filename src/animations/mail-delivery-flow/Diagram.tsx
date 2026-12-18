import { useEffect, useMemo, useState } from "react";
import {
  BOX,
  GUARD_LABEL,
  NODES,
  NODE_ORDER,
  VIEW,
  hopGeometry,
  linkSecure,
  pointBehind,
  type Guard,
  type NodeId,
} from "./data";

const INK = "#292C29";
const MUTED = "#6B6B6B";
const LINE = "#D8D8D8";
const PAPER = "#FFFFFF";
const SUBTLE = "#F7F7F5";
const ACCENT = "#D15A40";
const INFO = "#577C99";
const GUARD_COLOR: Record<Guard, string> = {
  plain: "#E0B54D",
  tls: "#769578",
  handshake: "#577C99",
};

function grownPath(at: (t: number) => { x: number; y: number }, t: number): string {
  const steps = Math.max(1, Math.ceil(28 * Math.max(t, 0.001)));
  let d = "";
  for (let i = 0; i <= steps; i += 1) {
    const point = at((t * i) / steps);
    d += `${i === 0 ? "M" : "L"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }
  return d;
}

function useHopProgress(key: number, speed: number): number {
  const [reduced, setReduced] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const duration = 1100 / Math.max(speed, 0.5);
    setProgress(0);
    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      const eased = raw < 0.5 ? 2 * raw * raw : 1 - ((-2 * raw + 2) ** 2) / 2;
      setProgress(eased);
      if (raw < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [key, reduced, speed]);

  return progress;
}

function NodeBox({
  id,
  role,
  secure,
}: {
  id: NodeId;
  role: "from" | "to" | "idle";
  secure: boolean;
}) {
  const node = NODES[id];
  const header = role === "from" ? ACCENT : role === "to" ? INFO : SUBTLE;
  const label = role === "from" ? "送る側" : role === "to" ? "受ける側" : node.role;
  const labelInk = role === "idle" ? MUTED : PAPER;
  const stroke = role === "from" ? ACCENT : role === "to" ? INFO : LINE;
  return (
    <g>
      <rect x={node.x} y={BOX.y} width={BOX.w} height={BOX.h} fill={PAPER} stroke={stroke} strokeWidth={role === "idle" ? 1.5 : 2.5} />
      <rect x={node.x} y={BOX.y} width={BOX.w} height={BOX.header} fill={header} />
      {role === "idle" ? null : (
        <text x={node.x + 8} y={BOX.y + 13} fill={labelInk} fontSize={12} fontWeight={700}>
          {label}
        </text>
      )}
      {secure ? (
        <text x={node.x + BOX.w - 8} y={BOX.y + 13} textAnchor="end" fill={labelInk} fontSize={10} fontWeight={700}>
          TLS
        </text>
      ) : null}
      <text x={node.x + BOX.w / 2} y={BOX.y + 36} textAnchor="middle" fill={INK} fontSize={13} fontWeight={700}>
        {node.name}
      </text>
      <text className="mail-addr" x={node.x + BOX.w / 2} y={BOX.y + 52} textAnchor="middle" fill={MUTED} fontSize={10}>
        {node.addr}
      </text>
      <text x={node.x + BOX.w / 2} y={BOX.y + 68} textAnchor="middle" fill={MUTED} fontSize={11}>
        {node.role}
      </text>
    </g>
  );
}

export function Diagram({
  stepIndex,
  from,
  to,
  tag,
  guard,
  command,
  speed,
}: {
  stepIndex: number;
  from: NodeId;
  to: NodeId;
  tag: string;
  guard: Guard;
  command: string;
  speed: number;
}) {
  const progress = useHopProgress(stepIndex, speed);
  const geom = useMemo(() => hopGeometry(from, to), [from, to]);
  const tip = geom.at(progress);
  const arc = (from === "msa" && to === "mx") || (from === "mx" && to === "msa");
  const packet = pointBehind(geom.at, progress, arc ? 108 : 40);
  const color = GUARD_COLOR[guard];
  const label = `${NODES[from].name}から${NODES[to].name}へ、${command}。${GUARD_LABEL[guard]}`;
  const grown = grownPath(geom.at, progress);

  return (
    <svg className="mail-svg" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="img" aria-label={label}>
      {NODE_ORDER.map((id) => (
        <NodeBox
          key={id}
          id={id}
          role={id === from ? "from" : id === to ? "to" : "idle"}
          secure={linkSecure(stepIndex, id)}
        />
      ))}
      <path d={grown} fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
      {progress > 0.02 ? (
        <polygon points="-12,-6 0,0 -12,6" fill={color} transform={`translate(${tip.x} ${tip.y}) rotate(${tip.angle})`} />
      ) : null}
      <g transform={`translate(${packet.x} ${packet.y})`}>
        <rect x={-18} y={-11} width={36} height={22} rx={3} fill={PAPER} stroke={color} strokeWidth={2} />
        <text y={4} textAnchor="middle" fill={INK} fontSize={11} fontWeight={700} fontFamily="JetBrains Mono, ui-monospace, monospace">
          {tag}
        </text>
      </g>
    </svg>
  );
}
