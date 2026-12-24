import { useEffect, useState } from "react";
import {
  NODES,
  NODE_ORDER,
  STEPS,
  VIEW,
  hopPoints,
  pathD,
  pointOn,
  type NodeId,
  type PhaseId,
  type Pt,
} from "./data";

const INK = "#292C29";
const MUTED = "#6B6B6B";
const FAINT = "#8A8A8A";
const LINE = "#D8D8D8";
const STRONG = "#B9B9B9";
const PAPER = "#FFFFFF";
const SUBTLE = "#F7F7F5";
const ACCENT = "#D15A40";
const INFO = "#577C99";
const OK = "#769578";
const WARN = "#E0B54D";

const PHASE_COLOR: Record<PhaseId, string> = {
  key: INFO,
  dcv: WARN,
  sign: OK,
  install: ACCENT,
};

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
    const duration = 900 / Math.max(speed, 0.5);
    setProgress(0);
    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      setProgress(1 - (1 - raw) ** 3);
      if (raw < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [key, reduced, speed]);

  return progress;
}

function Chip({
  x,
  y,
  w,
  label,
  visible,
  highlight,
  color,
  locked,
}: {
  x: number;
  y: number;
  w: number;
  label: string;
  visible: boolean;
  highlight: boolean;
  color: string;
  locked?: boolean;
}) {
  if (!visible) return null;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={22}
        rx={4}
        fill={highlight ? "#F8EBE7" : SUBTLE}
        stroke={highlight ? color : LINE}
        strokeWidth={highlight ? 2 : 1}
      />
      {locked ? (
        <g transform={`translate(${x + 8} ${y + 5})`}>
          <rect x={0} y={5} width={11} height={8} rx={1.5} fill={MUTED} />
          <path d="M2.5 5 V3.5 a3 3 0 0 1 6 0 V5" fill="none" stroke={MUTED} strokeWidth={1.5} />
        </g>
      ) : null}
      <text x={x + (locked ? 24 : 8)} y={y + 15} fontSize={11} fill={INK}>
        {label}
      </text>
    </g>
  );
}

function PacketLabel({
  hop,
  label,
  color,
  top,
  diag,
}: {
  hop: { a: Pt; b: Pt; c?: Pt };
  label: string;
  color: string;
  top: boolean;
  diag: boolean;
}) {
  const mid = pointOn(hop, 0.5);
  const w = Math.max(56, label.length * 12 + 16);
  const vertical = Math.abs(hop.a.x - hop.b.x) < 4;
  const cx = top ? mid.x : diag ? Math.min(hop.a.x, hop.b.x) + 36 : vertical ? mid.x + w / 2 + 12 : mid.x;
  const cy = top ? 22 : diag ? Math.min(hop.a.y, hop.b.y) + 16 : vertical ? mid.y : mid.y - 16;
  return (
    <g>
      <rect x={cx - w / 2} y={cy - 11} width={w} height={21} rx={4} fill={PAPER} stroke={color} strokeWidth={1.4} />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={INK}>
        {label}
      </text>
    </g>
  );
}

export function Diagram({ index, speed }: { index: number; speed: number }) {
  const progress = useHopProgress(index, speed);
  const step = STEPS[index];
  if (!step) return null;
  const n = index + 1;
  const color = PHASE_COLOR[step.phase];
  const hop = hopPoints(step);
  const internal = step.via === "self";
  const activeNodes: NodeId[] = internal ? [step.from] : [step.from, step.to];
  const arrived = progress >= 0.98;
  const packet = pointOn(hop, progress);

  const webHasKeys = n >= 1;
  const webHasCsr = n >= 2;
  const webHasChallenge = n >= 4;
  const dnsHasToken = n >= 5;
  const raHasCsr = n >= 3 && (n > 3 || arrived);
  const raVerified = n > 7 || (n === 7 && arrived);
  const icaInstructed = n > 8 || (n === 8 && arrived);
  const icaSigned = n >= 9;
  const icaHasInter = n > 10 || (n === 10 && arrived);
  const webHasCert = n > 11 || (n === 11 && arrived);
  const webInstalled = n >= 12;

  return (
    <svg className="https-svg" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="img" aria-label={`手順${n}：${step.title}`}>
      <defs>
        <marker id="certArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={color} />
        </marker>
        <marker id="certArrowMuted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={FAINT} />
        </marker>
      </defs>

      {NODE_ORDER.map((id) => {
        const node = NODES[id];
        const active = activeNodes.indexOf(id) >= 0;
        return (
          <g key={id}>
            <rect
              x={node.x}
              y={node.y}
              width={node.w}
              height={node.h}
              rx={4}
              fill={PAPER}
              stroke={active ? color : STRONG}
              strokeWidth={active ? 2.5 : 1.2}
            />
            <text x={node.x + 14} y={node.y + 24} fontSize={15} fontWeight={700} fill={INK}>
              {node.label}
            </text>
            <text x={node.x + 14} y={node.y + 41} fontSize={11} fill={MUTED}>
              {node.sub}
            </text>
            <line x1={node.x + 10} y1={node.y + 50} x2={node.x + node.w - 10} y2={node.y + 50} stroke={LINE} />
          </g>
        );
      })}

      <Chip x={30} y={106} w={108} label="秘密鍵" locked visible={webHasKeys} highlight={n === 1} color={color} />
      <Chip x={144} y={106} w={108} label="公開鍵" visible={webHasKeys} highlight={n === 1} color={color} />
      {webHasKeys ? (
        <text x={30} y={142} fontSize={10.5} fill={MUTED}>
          秘密鍵はサーバーの外に出しません
        </text>
      ) : null}
      <Chip x={30} y={150} w={222} label="CSR（公開鍵＋申請情報＋署名）" visible={webHasCsr} highlight={n === 2 || n === 3} color={color} />
      <Chip
        x={30}
        y={178}
        w={222}
        label={dnsHasToken ? "チャレンジ値 → トークン登録済み" : "チャレンジ値（DCV）"}
        visible={webHasChallenge}
        highlight={n === 4 || n === 5}
        color={color}
      />
      <Chip x={30} y={206} w={222} label="サーバー証明書＋中間CA証明書" visible={webHasCert} highlight={n === 11} color={color} />
      <Chip x={30} y={232} w={222} label="HTTPS待ち受け準備完了" visible={webInstalled} highlight={webInstalled} color={color} />

      {dnsHasToken ? (
        <Chip x={30} y={350} w={222} label="TXT _acme-challenge：トークン" visible highlight={n === 5 || n === 6 || n === 7} color={color} />
      ) : (
        <text x={30} y={366} fontSize={11} fill={FAINT}>
          example.com のゾーン
        </text>
      )}

      <Chip x={356} y={106} w={172} label="受け取ったCSR" visible={raHasCsr} highlight={n === 3} color={color} />
      <Chip x={356} y={134} w={172} label="チャレンジ値を発行" visible={n >= 4} highlight={n === 4} color={color} />
      <Chip
        x={356}
        y={162}
        w={172}
        label={raVerified ? "ドメイン所有：確認OK" : "ドメイン所有：確認中"}
        visible={n >= 5}
        highlight={n === 7}
        color={color}
      />
      <Chip x={356} y={190} w={172} label="審査OK → 発行を指示" visible={n >= 8} highlight={n === 8} color={color} />
      <text x={356} y={244} fontSize={10.5} fill={FAINT}>
        役割：受付・本人性やドメインの審査
      </text>

      <Chip x={606} y={106} w={90} label="秘密鍵" locked visible highlight={n === 9} color={color} />
      <Chip x={702} y={106} w={90} label="公開鍵" visible highlight={n === 10} color={color} />
      <Chip x={606} y={134} w={186} label="発行指示を受領" visible={icaInstructed} highlight={n === 8} color={color} />
      <Chip
        x={606}
        y={162}
        w={186}
        label={n >= 11 ? "サーバー証明書（送付済み）" : "サーバー証明書（署名済み）"}
        visible={icaSigned}
        highlight={n === 9}
        color={color}
      />
      <Chip x={606} y={190} w={186} label="中間CA証明書（ルートCA署名）" visible={icaHasInter || n >= 11} highlight={n === 10} color={color} />
      <text x={606} y={244} fontSize={10.5} fill={FAINT}>
        役割：サーバー証明書の発行・署名
      </text>

      <Chip x={870} y={106} w={78} label="秘密鍵" locked visible highlight={n === 10} color={color} />
      <Chip x={954} y={106} w={78} label="公開鍵" visible highlight={false} color={color} />
      <Chip x={870} y={134} w={162} label="中間CA証明書を発行済み" visible highlight={n === 10} color={color} />
      <text x={870} y={184} fontSize={10.5} fill={FAINT}>
        役割：信頼の起点
      </text>
      <text x={870} y={199} fontSize={10.5} fill={FAINT}>
        ブラウザやOSに事前登録
      </text>

      <text x={344} y={318} fontSize={12} fontWeight={700} fill={MUTED}>
        証明書チェーン（信頼の連鎖）
      </text>
      {[
        { x: 344, t1: "ルートCA証明書", t2: "ルートCAの秘密鍵で署名（自己署名）", on: n >= 10 },
        { x: 580, t1: "中間CA証明書", t2: "中間CAの公開鍵 ← ルートCAの秘密鍵で署名", on: n >= 10 },
        { x: 816, t1: "サーバー証明書", t2: "サーバーの公開鍵 ← 中間CAの秘密鍵で署名", on: n >= 9 },
      ].map((card, cardIndex) => (
        <g key={card.t1}>
          <rect
            x={card.x}
            y={330}
            width={212}
            height={58}
            rx={4}
            fill={card.on ? SUBTLE : "none"}
            stroke={card.on ? (n === 10 || (n === 9 && cardIndex === 2) ? color : STRONG) : LINE}
            strokeWidth={card.on ? 1.6 : 1}
            strokeDasharray={card.on ? undefined : "4 3"}
          />
          <text x={card.x + 12} y={353} fontSize={12.5} fontWeight={700} fill={card.on ? INK : FAINT}>
            {card.t1}
          </text>
          <text x={card.x + 12} y={373} fontSize={10.5} fill={card.on ? MUTED : FAINT}>
            {card.on ? card.t2 : "（このあと登場）"}
          </text>
          {cardIndex < 2 ? (
            <line x1={card.x + 214} y1={359} x2={card.x + 232} y2={359} stroke={FAINT} strokeWidth={1.4} markerEnd="url(#certArrowMuted)" />
          ) : null}
        </g>
      ))}
      {n >= 10 ? (
        <text x={344} y={404} fontSize={10.5} fill={MUTED}>
          矢印は「署名した側 → 署名された証明書」。確かめるときは、それぞれの発行者の公開鍵で署名を検証します。
        </text>
      ) : null}

      {!internal ? (
        <g>
          <path
            d={pathD(hop)}
            fill="none"
            stroke={color}
            strokeWidth={2.2}
            strokeDasharray={n === 10 ? "6 4" : undefined}
            markerEnd="url(#certArrow)"
            opacity={0.9}
          />
          <circle cx={packet.x} cy={packet.y} r={7} fill={color} stroke={PAPER} strokeWidth={2} />
          <PacketLabel hop={hop} label={step.packet} color={color} top={step.via === "top"} diag={step.via === "diag"} />
        </g>
      ) : (
        <g>
          <rect
            x={NODES[step.from].x + 8}
            y={NODES[step.from].y + 8}
            width={NODES[step.from].w - 16}
            height={NODES[step.from].h - 16}
            rx={4}
            fill="none"
            stroke={color}
            strokeWidth={1.5}
            strokeDasharray="5 4"
            opacity={0.35 + 0.65 * progress}
          />
          <g transform={`translate(${(NODES[step.from].x + NODES[step.from].x + NODES[step.from].w) / 2} ${NODES[step.from].y - 2})`}>
            <rect x={-70} y={-22} width={140} height={20} rx={4} fill={color} />
            <text x={0} y={-8} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={PAPER}>
              {`内部処理：${step.packet}`}
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}
