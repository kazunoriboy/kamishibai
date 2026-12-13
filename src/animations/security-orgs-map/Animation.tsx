import { useEffect, useState } from "react";
import { MotionMark } from "../../components/MotionMark";
import { Stepper } from "../../components/Stepper";
import { usePanel } from "../../components/usePanel";
import { CASPIAN_PATH, GRID_PATH, LAND_PATHS, MAP_H, MAP_W, labelWidth, proj } from "./geo";
import { CAT_COLOR, CAT_LABEL, CATS, STEPS, type OrgStep } from "./steps";

const INK = "#292c29";
const MUTED = "#6b6b6b";
const FAINT = "#8a8a8a";
const BORDER = "#d8d8d8";
const LINE = "#b9b9b9";
const PAPER = "#ffffff";
const OCEAN = "#f7f7f5";

const PINS = STEPS.map((step) => {
  const anchor = proj(step.lon, step.lat);
  return { a: anchor, b: [anchor[0] + step.dx, anchor[1] + step.dy] as [number, number] };
});

function arcPath(from: number, to: number): string {
  const start = PINS[from]!.b;
  const end = PINS[to]!.b;
  const midX = (start[0] + end[0]) / 2;
  const midY = (start[1] + end[1]) / 2;
  const distance = Math.hypot(start[0] - end[0], start[1] - end[1]);
  return `M${start[0].toFixed(1)} ${start[1].toFixed(1)} Q${midX.toFixed(1)} ${(midY - distance * 0.28 - 8).toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);
  return reduced;
}

function Pin({
  index,
  current,
  onJump,
}: {
  index: number;
  current: boolean;
  onJump: (index: number) => void;
}) {
  const step = STEPS[index]!;
  const color = CAT_COLOR[step.cat];
  const { a, b } = PINS[index]!;
  const radius = current ? 14 : 10.5;
  const leader = step.dx !== 0 || step.dy !== 0;
  const jump = () => onJump(index);
  return (
    <g
      className={current ? "org-pin is-current" : "org-pin"}
      onClick={jump}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          jump();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${step.year}年 ${step.name}へ移動`}
      style={{ cursor: "pointer" }}
    >
      {leader ? (
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={FAINT} strokeWidth={current ? 1.6 : 1} opacity={current ? 0.95 : 0.5} />
      ) : null}
      <circle
        cx={a[0]}
        cy={a[1]}
        r={current ? 3.4 : 2.4}
        fill={step.approx ? PAPER : INK}
        stroke={INK}
        strokeWidth={1}
        strokeDasharray={step.approx ? "1.5 1.5" : undefined}
      />
      {current ? <circle className="org-pulse" cx={b[0]} cy={b[1]} r={14} fill="none" stroke={color} strokeWidth={3} /> : null}
      {current ? <circle className="org-pulse org-pulse-late" cx={b[0]} cy={b[1]} r={14} fill="none" stroke={color} strokeWidth={2} /> : null}
      <circle
        cx={b[0]}
        cy={b[1]}
        r={radius}
        fill={PAPER}
        stroke={color}
        strokeWidth={current ? 4.5 : 3}
        strokeDasharray={step.approx && !current ? "3 2" : undefined}
      />
      <text x={b[0]} y={b[1] + (current ? 5.5 : 4)} textAnchor="middle" fontSize={current ? 15 : 12} fontWeight={700} fill={INK} style={{ pointerEvents: "none" }}>
        {index + 1}
      </text>
      <circle cx={b[0]} cy={b[1]} r={18} fill="transparent" />
    </g>
  );
}

function CurrentLabel({ step, index }: { step: OrgStep; index: number }) {
  const point = PINS[index]!.b;
  const text = `${step.abbr}・${step.year}`;
  const width = labelWidth(text);
  const height = 30;
  const x = step.side === "r" ? point[0] + 22 : point[0] - 22 - width;
  return (
    <g className="org-label" style={{ pointerEvents: "none" }}>
      <rect x={x} y={point[1] - height / 2} width={width} height={height} rx={4} fill={PAPER} stroke={CAT_COLOR[step.cat]} strokeWidth={2.5} />
      <text x={x + width / 2} y={point[1] + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill={INK}>
        {text}
      </text>
    </g>
  );
}

export default function Animation() {
  const panel = usePanel(STEPS.length, 3500);
  const reduced = useReducedMotion();
  const cur = Math.min(panel.step, STEPS.length - 1);
  const step = STEPS[cur]!;
  const color = CAT_COLOR[step.cat];
  const arcs: { from: number; to: number }[] = [];
  STEPS.forEach((item, index) => {
    if (index > cur || !item.from) return;
    item.from.forEach((id) => {
      const from = STEPS.findIndex((candidate) => candidate.id === id);
      if (from >= 0 && from <= cur) arcs.push({ from, to: index });
    });
  });

  const jump = (index: number) => {
    panel.setAuto(false);
    panel.setStep(index);
  };

  return (
    <>
      <div className="player org-stage">
        <div className="org-top">
          <MotionMark />
          <div className="org-timeline" aria-label="誕生年の年表">
          <div className="org-timeline-track">
            <div className="org-timeline-rail" />
            <div className="org-timeline-rail is-done" style={{ ["--org-p" as string]: String(cur / (STEPS.length - 1)) }} />
            <div className="org-timeline-nodes">
              {STEPS.map((item, index) => {
                const seen = index <= cur;
                const active = index === cur;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={active ? "org-year is-current" : seen ? "org-year is-seen" : "org-year"}
                    onClick={() => jump(index)}
                    title={`${item.year}年 ${item.name}`}
                    aria-current={active ? "step" : undefined}
                  >
                    <span className="org-year-dot" style={{ background: seen ? CAT_COLOR[item.cat] : PAPER }} />
                    <span className="org-year-num">{item.year}</span>
                    <span className="org-year-abbr">{item.abbr}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        </div>
        <p className="org-scroll-hint">地図や年表が画面に収まらないときは、横にスクロールできます。</p>
        <div className="org-split">
        <div className="org-map-col">
        <div className="org-map">
          <svg viewBox={`0 0 ${MAP_W} ${MAP_H.toFixed(1)}`} role="img" aria-label="大西洋を中心にした世界地図。登場した団体の位置">
            <rect x={0} y={0} width={MAP_W} height={MAP_H} fill={OCEAN} />
            <g>
              <path d={GRID_PATH} stroke={BORDER} strokeWidth={1} strokeDasharray="4 6" fill="none" />
              {LAND_PATHS.map((land) => (
                <path key={land.key} d={land.d} fill={PAPER} stroke={LINE} strokeWidth={0.8} strokeLinejoin="round" />
              ))}
              <path d={CASPIAN_PATH} fill={OCEAN} stroke={LINE} strokeWidth={0.8} />
            </g>
            {arcs.map((arc) => {
              const hot = arc.to === cur;
              return (
                <path
                  key={`arc-${arc.from}-${arc.to}`}
                  className={hot && !reduced ? "org-arc is-hot" : "org-arc"}
                  d={arcPath(arc.from, arc.to)}
                  fill="none"
                  stroke={hot ? color : FAINT}
                  strokeWidth={hot ? 2.4 : 1.2}
                  strokeDasharray="6 5"
                  opacity={hot ? 0.95 : 0.45}
                />
              );
            })}
            {STEPS.map((item, index) => (index < cur ? <Pin key={item.id} index={index} current={false} onJump={jump} /> : null))}
            <Pin key={`current-${step.id}`} index={cur} current onJump={jump} />
            <CurrentLabel key={`label-${step.id}`} step={step} index={cur} />
          </svg>
        </div>
        <div className="org-map-foot">
          <p className="org-count">
            登場 <strong>{cur + 1}</strong>
            <span>/{STEPS.length}</span>
          </p>
          <ul className="org-legend">
            {CATS.map((item) => (
              <li key={item.key}>
                <span className="org-legend-dot" style={{ background: CAT_COLOR[item.key] }} />
                {item.label}
              </li>
            ))}
          </ul>
          <p className="org-foot-note">黒点＝所在地、丸＝団体（クリックで移動）、破線＝目安。年表の年でも移動できます。</p>
        </div>
        </div>
        <div className="org-side">
        <div className="step-copy" aria-live="polite">
          <p className="step-index">
            手順 {cur + 1} / {STEPS.length}
            <span className="org-cat" style={{ borderColor: color }}>
              <span className="org-legend-dot" style={{ background: color }} />
              {CAT_LABEL[step.cat]}
            </span>
            <span className="org-place">所在地：{step.place}</span>
          </p>
          <h2 className="step-title">
            {step.year}年 {step.name}
          </h2>
        </div>
        <div className="org-blocks">
          <section className="org-block">
            <h3>当時の世の中の状況</h3>
            <p className="org-body">{step.ctx}</p>
          </section>
          <section className="org-block">
            <h3>何を解決したくて誕生したか</h3>
            <p className="org-body">{step.why}</p>
          </section>
          <section className="org-block org-block-now">
            <h3>現在の役割</h3>
            <p className="org-body">{step.now}</p>
            {step.later ? <p className="note">{step.later}</p> : null}
            <div className="org-keys-row">
              <p className="org-key-label">主なキーワード</p>
              <ul className="org-keys">
                {step.keys.map((key) => (
                  <li key={key}>{key}</li>
                ))}
              </ul>
            </div>
            {step.link ? <p className="note">つながり：{step.link}</p> : null}
          </section>
        </div>
        </div>
        </div>
        <Stepper
          step={cur}
          count={panel.count}
          titles={STEPS.map((item) => `${item.year} ${item.abbr}`)}
          auto={panel.auto}
          speed={panel.speed}
          onPrev={panel.goPrev}
          onNext={panel.goNext}
          onReset={panel.reset}
          onAuto={panel.setAuto}
          onSelect={(index) => jump(index)}
          onSpeed={panel.setSpeed}
        />
      </div>
    </>
  );
}
