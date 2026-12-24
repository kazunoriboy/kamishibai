import { useEffect, useState } from "react";
import {
  BROWSER_KEYS,
  CLAY,
  SAGE,
  SERVER_KEYS,
  STEPS,
  VIEW,
  encColor,
  type Actor,
  type KeyItem,
} from "./data";

const INK = "#292C29";
const MUTED = "#6B6B6B";
const FAINT = "#8A8A8A";
const LINE = "#D8D8D8";
const PAPER = "#FFFFFF";
const SUBTLE = "#F7F7F5";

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

function Keys({ x, items, title, stepNo }: { x: number; items: readonly KeyItem[]; title: string; stepNo: number }) {
  return (
    <g>
      <text x={x + 14} y={80} fontSize={11} fill={FAINT}>
        {title}
      </text>
      {items.map((item, index) => {
        const on = stepNo >= item.since;
        const y = 98 + index * 20;
        return (
          <g key={item.label} opacity={on ? 1 : 0.28}>
            <rect x={x + 14} y={y - 10} width={12} height={12} rx={2} fill={on ? item.color : "none"} stroke={item.color} strokeWidth={1.2} />
            <text x={x + 34} y={y} fontSize={12} fill={INK}>
              {item.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function Diagram({ index, speed }: { index: number; speed: number }) {
  const progress = useHopProgress(index, speed);
  const step = STEPS[index];
  if (!step) return null;
  const stepNo = index + 1;
  const active = encColor(step.enc);

  const BX = 16;
  const BW = 250;
  const SX = 734;
  const SW = 250;
  const bRight = BX + BW;
  const sLeft = SX;
  const yRight = 62;
  const yLeft = 112;
  const arrowX1 = step.dir === "right" ? bRight + 8 : sLeft - 8;
  const arrowX2 = step.dir === "right" ? sLeft - 8 : bRight + 8;
  const arrowY = step.dir === "right" ? yRight : yLeft;
  const pillX = (bRight + sLeft) / 2;
  const dotX = arrowX1 + (arrowX2 - arrowX1) * progress;

  const nodeStroke = (actor: Actor): string => (step.dir === "local" && step.at === actor ? active : LINE);
  const nodeWidth = (actor: Actor): number => (step.dir === "local" && step.at === actor ? 3 : 1.2);

  return (
    <svg className="https-svg" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="img" aria-label={`手順${stepNo}：${step.title}`}>
      <defs>
        <marker id="tlsArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill={active} />
        </marker>
      </defs>

      <rect x={BX} y={10} width={BW} height={298} rx={4} fill={SUBTLE} stroke={nodeStroke("browser")} strokeWidth={nodeWidth("browser")} />
      <text x={BX + 14} y={36} fontSize={15} fontWeight={700} fill={INK}>
        ブラウザ（クライアント）
      </text>
      <Keys x={BX} items={BROWSER_KEYS} title="手元にあるもの" stepNo={stepNo} />
      <rect
        x={BX + 14}
        y={228}
        width={BW - 28}
        height={66}
        rx={4}
        fill={PAPER}
        stroke={stepNo === 11 ? "#577C99" : LINE}
        strokeWidth={stepNo === 11 ? 2.4 : 1}
      />
      <text x={BX + 24} y={248} fontSize={12} fontWeight={700} fill={INK}>
        内蔵ルート証明書ストア
      </text>
      <text x={BX + 24} y={267} fontSize={11.5} fill={MUTED}>
        信頼するルート CA の
      </text>
      <text x={BX + 24} y={283} fontSize={11.5} fill={MUTED}>
        証明書（公開鍵）を保持
      </text>

      <rect x={SX} y={10} width={SW} height={298} rx={4} fill={SUBTLE} stroke={nodeStroke("server")} strokeWidth={nodeWidth("server")} />
      <text x={SX + 14} y={36} fontSize={15} fontWeight={700} fill={INK}>
        Webサーバー
      </text>
      <Keys x={SX} items={SERVER_KEYS} title="手元にあるもの" stepNo={stepNo} />
      <rect
        x={SX + 14}
        y={228}
        width={SW - 28}
        height={66}
        rx={4}
        fill={PAPER}
        stroke={stepNo === 9 ? CLAY : LINE}
        strokeWidth={stepNo === 9 ? 2.4 : 1}
      />
      <text x={SX + 24} y={248} fontSize={12} fontWeight={700} fill={INK}>
        証明書チェーン
      </text>
      <text x={SX + 24} y={267} fontSize={11.5} fill={MUTED}>
        サーバー証明書 ← 中間 CA
      </text>
      <text x={SX + 24} y={283} fontSize={11.5} fill={MUTED}>
        ← ルート CA の署名
      </text>

      <text x={BX + 14} y={222} fontSize={11} fill={stepNo >= 19 ? SAGE : FAINT}>
        {stepNo >= 19 ? "ページを表示" : stepNo >= 12 ? "本物のサーバーと確認" : stepNo >= 11 ? "証明書チェーン検証済み" : ""}
      </text>
      <text x={SX + 14} y={222} fontSize={11} fill={stepNo >= 17 ? SAGE : FAINT}>
        {stepNo >= 17 ? "リクエストを復号・処理" : ""}
      </text>

      <text x={292} y={24} fontSize={11.5} fill={FAINT}>
        ネットワーク経路
      </text>
      {step.dir !== "local" ? (
        <g>
          <line
            x1={arrowX1}
            y1={arrowY}
            x2={arrowX2}
            y2={arrowY}
            stroke={active}
            strokeWidth={2.6}
            strokeDasharray={step.enc === "plain" ? "6 4" : undefined}
            markerEnd="url(#tlsArrow)"
          />
          <circle cx={dotX} cy={arrowY} r={6} fill={active} stroke={PAPER} strokeWidth={2} />
          <g transform={`translate(${pillX}, ${arrowY - 26})`}>
            <rect x={-92} y={-13} width={184} height={26} rx={4} fill={active} />
            <text x={0} y={4.5} textAnchor="middle" fontSize={12} fontWeight={700} fill={step.enc === "handshake" ? INK : PAPER}>
              {step.enc === "plain" ? step.message : `${step.message}（暗号）`}
            </text>
          </g>
        </g>
      ) : (
        <g opacity={0.4 + 0.6 * progress}>
          <rect x={392} y={25} width={216} height={28} rx={4} fill="none" stroke={active} strokeWidth={1.6} strokeDasharray="4 3" />
          <text x={500} y={44} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={INK}>
            {`${step.message}（通信なし）`}
          </text>
        </g>
      )}

      <rect x={290} y={146} width={420} height={162} rx={4} fill={PAPER} stroke={CLAY} strokeWidth={1.4} />
      <text x={306} y={168} fontSize={13} fontWeight={700} fill={INK}>
        盗聴者の視点（この手順）
      </text>
      <text x={306} y={190} fontSize={11.5} fontWeight={700} fill={CLAY}>
        見えるもの
      </text>
      {step.visible.slice(0, 4).map((item, itemIndex) => (
        <text key={`v-${item}`} x={306} y={207 + itemIndex * 16} fontSize={11} fill={INK}>
          ・{item}
        </text>
      ))}
      <text x={506} y={190} fontSize={11.5} fontWeight={700} fill={SAGE}>
        見えないもの
      </text>
      {step.hidden.length === 0 ? (
        <text x={506} y={207} fontSize={11.5} fill={FAINT}>
          （まだ秘密の情報なし）
        </text>
      ) : (
        step.hidden.slice(0, 4).map((item, itemIndex) => (
          <text key={`h-${item}`} x={506} y={207 + itemIndex * 16} fontSize={11} fill={INK}>
            ・{item}
          </text>
        ))
      )}
    </svg>
  );
}
