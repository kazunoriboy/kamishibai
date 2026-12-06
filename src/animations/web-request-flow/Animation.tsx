import { useCallback, useEffect, useRef, useState } from "react";
import { Stepper } from "../../components/Stepper";
import { useStepper } from "../../components/useStepper";
import { Diagram } from "./Diagram";
import { Reference, StepDetails } from "./Panels";
import { FLOW_MS, STEPS, nodeOf, pointAt } from "./data";

function baseAutoplayMs(step: number): number {
  const current = STEPS[step];
  if (!current) return 10000;
  return Math.max(10000, current.flows.length * FLOW_MS + 4000);
}

function viewAt(step: number, tick: number) {
  const current = STEPS[step];
  if (!current) return null;
  const total = current.flows.length;
  const cycle = Math.max(1, total) * FLOW_MS;
  const elapsed = ((tick % cycle) + cycle) % cycle;
  const index = total > 0 ? Math.min(total - 1, Math.floor(elapsed / FLOW_MS)) : 0;
  const local = total > 0 ? (elapsed - index * FLOW_MS) / FLOW_MS : 0;
  const progress = Math.min(1, local / 0.8);
  const flow = total > 0 ? current.flows[index] : undefined;
  const pathD = flow
    ? flow.path
        .map((id, pathIndex) => {
          const node = nodeOf(id);
          return `${pathIndex === 0 ? "M" : "L"}${node.x},${node.y}`;
        })
        .join(" ")
    : "";
  return {
    current,
    index,
    flow,
    pathD,
    dot: flow ? pointAt(flow.path, progress) : null,
    activeIds: flow ? flow.path : current.focus,
    headline: flow ? flow.label : "通信前の準備（パケットはまだ流れない）",
    subline: flow ? `パケット ${index + 1} / ${total}　${current.proto}` : current.proto,
  };
}

export default function Animation() {
  const [speed, setSpeed] = useState(1);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const [tick, setTick] = useState(0);
  const [resetNonce, setResetNonce] = useState(0);
  const bumpReset = useCallback(() => setResetNonce((value) => value + 1), []);
  const getAutoplayMs = useCallback((step: number) => baseAutoplayMs(step) / speed, [speed]);
  const stepper = useStepper(STEPS.length, { getAutoplayMs, onReset: bumpReset });

  useEffect(() => {
    const id = window.setInterval(() => setTick((value) => value + 50 * speedRef.current), 50);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setTick(0);
  }, [stepper.step, resetNonce]);

  const view = viewAt(stepper.step, tick);
  if (!view) return null;

  return (
    <div className="player">
      <noscript>
        <p className="noscript-note">コマの移動とパケットの動きには JavaScript が必要です。最初のコマと、下の早見表は表示されています。</p>
      </noscript>
      <div className="stage">
        <Diagram
          activeIds={view.activeIds}
          pathD={view.pathD}
          dot={view.dot}
          headline={view.headline}
          subline={view.subline}
        />
      </div>
      <p className="scroll-hint">図が画面に収まらないときは、横にスクロールできます。</p>
      <p className="legend">
        <span>
          <span className="swatch" aria-hidden="true" /> 太い枠と「対象」は、このコマで動作している機器です。
        </span>
        <span>
          <span className="swatch-dot" aria-hidden="true" /> 丸は、移動中のパケットです。
        </span>
      </p>
      <div className="step-copy" aria-live="polite">
        <p className="step-index">
          手順 {stepper.step + 1} / {STEPS.length}
        </p>
        <h2 className="step-title">{view.current.title}</h2>
        <p className="step-explain">{view.current.summary}</p>
      </div>
      <Stepper
        step={stepper.step}
        count={stepper.count}
        titles={STEPS.map((item) => item.title)}
        auto={stepper.auto}
        speed={speed}
        onPrev={stepper.goPrev}
        onNext={stepper.goNext}
        onReset={stepper.reset}
        onAuto={stepper.setAuto}
        onSelect={stepper.setStep}
        onSpeed={setSpeed}
      />
      <StepDetails step={stepper.step} packetIndex={view.index} />
      <Reference />
    </div>
  );
}
