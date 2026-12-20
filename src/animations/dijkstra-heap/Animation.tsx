import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { MotionMark } from "../../components/MotionMark";
import { Stepper } from "../../components/Stepper";
import { usePanel } from "../../components/usePanel";
import { Section } from "../../components/ui";
import { Graph } from "./Graph";
import { Heap } from "./Heap";
import { ALL_NODES, STEPS, distLabel, type StepData } from "./data";

type PanelId = "graph" | "heap";

function pickPrimary(step: StepData): PanelId {
  if (step.changed.includes("graph")) return "graph";
  return step.changed[0] ?? "heap";
}

function heapBanner(stepIndex: number, step: StepData): { kind: "idle" | "confirmed" | "ignored"; text: string } {
  if (step.phase === "done") {
    return { kind: "confirmed", text: "残りの古い候補を捨て、ヒープは空です" };
  }
  if (step.popped) {
    return {
      kind: step.popped.ignored ? "ignored" : "confirmed",
      text: step.popped.ignored
        ? `取り出した (${step.popped.d}, ${step.popped.v}) → 古いので無視`
        : `取り出した (${step.popped.d}, ${step.popped.v}) → ${step.popped.v}=${step.popped.d} 確定`,
    };
  }
  for (let index = stepIndex - 1; index >= 0; index -= 1) {
    const prev = STEPS[index]?.popped;
    if (!prev) continue;
    return {
      kind: "idle",
      text: prev.ignored ? `直前に無視した候補 (${prev.d}, ${prev.v})` : `直前に確定した候補 (${prev.d}, ${prev.v})`,
    };
  }
  return { kind: "idle", text: "まだ候補を取り出していません" };
}

function Slot({ id, hot, heading, children }: { id: PanelId; hot: boolean; heading: string; children: ReactNode }) {
  return (
    <div data-panel={id} className={hot ? "dijkstra-slot is-hot" : "dijkstra-slot"}>
      <Section heading={heading} className="dijkstra-panel">
        {children}
      </Section>
    </div>
  );
}

export default function Animation() {
  const panel = usePanel(STEPS.length);
  const step = STEPS[panel.step];
  const [hot, setHot] = useState<PanelId[]>(STEPS[0]?.changed ?? ["heap"]);
  const prevStep = useRef<number | null>(null);

  useLayoutEffect(() => {
    const root = document.querySelector(".player.dijkstra");
    if (!(root instanceof HTMLElement)) return;
    const fit = () => {
      const desktop = window.matchMedia("(min-width: 960px)").matches;
      if (!desktop) {
        root.style.height = "";
        return;
      }
      const stepper = document.querySelector(".controller");
      const bar = stepper?.getBoundingClientRect().height ?? 52;
      const reserve = bar + 12 + 8;
      const top = root.getBoundingClientRect().top + window.scrollY;
      root.style.height = `${Math.max(320, window.innerHeight - top - reserve)}px`;
    };
    fit();
    document.fonts?.ready.then(fit).catch(() => undefined);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const current = STEPS[panel.step];
    if (!current) return;
    const previousStep = prevStep.current;
    prevStep.current = panel.step;
    if (previousStep === null || previousStep === panel.step) {
      setHot(current.changed);
      return;
    }
    const list = current.changed.length > 0 ? current.changed : (["heap"] as PanelId[]);
    setHot(list);
    if (window.matchMedia("(min-width: 960px)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelector(`[data-panel="${pickPrimary(current)}"]`)?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
      inline: "nearest",
    });
  }, [panel.step]);

  if (!step) return null;

  const confirmed = new Set(step.confirmed);
  const isHot = (id: PanelId) => hot.includes(id);

  return (
    <>
      <div className="player dijkstra" data-step={panel.step} data-phase={step.phase}>
        <noscript>
          <p className="noscript-note">コマの移動には JavaScript が必要です。最初のコマは表示されています。</p>
        </noscript>
        <div className="dijkstra-board">
          <Slot id="graph" hot={isHot("graph")} heading="グラフ（矢印の数字は辺の重み）">
            <MotionMark />
            <ul className="legend-list">
              <li>
                <i className="chip-swatch" /> 未確定
              </li>
              <li>
                <i className="chip-swatch is-cmp" /> いま見ている
              </li>
              <li>
                <i className="chip-swatch is-done" /> 確定（太い実線）
              </li>
            </ul>
            <Graph step={step} />
            <p className="note">頂点の中の数字がいまの距離です。∞ はまだ届いていないことを表します。</p>
          </Slot>
          <Slot id="heap" hot={isHot("heap")} heading="最小ヒープ（距離が小さい順）">
            <ul className="legend-list">
              <li>
                <i className="chip-swatch is-pivot" /> 新しく入れた候補
              </li>
              <li>
                <i className="chip-swatch is-stale" /> 古い候補（破線）
              </li>
            </ul>
            <Heap heap={step.heap} popped={step.popped} banner={heapBanner(panel.step, step)} />
            <p className="note">親より子の距離が大きくなるように並び、根がいつも最小です。</p>
          </Slot>
          <div className="dijkstra-memo" aria-label="距離のメモ">
            <p className="dijkstra-memo-label">距離メモ</p>
            <ul className="dijkstra-memo-row">
              {ALL_NODES.map((id) => {
                const done = confirmed.has(id);
                const known = step.dist[id] !== null;
                const kind = done ? "done" : known ? "seen" : "idle";
                return (
                  <li key={id} className={`dijkstra-memo-item ${kind}`}>
                    <span className="dijkstra-memo-id">{id}</span>
                    <span className="dijkstra-memo-val">{distLabel(step.dist[id])}</span>
                    <span className="dijkstra-memo-state">{done ? "確定" : known ? "暫定" : "未到達"}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <p className="dijkstra-caption" aria-live="polite">
          <span className="dijkstra-cap-lead">いま起きたこと</span>
          <span className="dijkstra-cap-phase">{step.phaseLabel}</span>
          <span className="dijkstra-cap-note">{step.caption}</span>
        </p>
      </div>
      <Stepper
        step={panel.step}
        count={panel.count}
        titles={STEPS.map((item) => item.phaseLabel)}
        auto={panel.auto}
        speed={panel.speed}
        onPrev={panel.goPrev}
        onNext={panel.goNext}
        onReset={panel.reset}
        onAuto={panel.setAuto}
        onSelect={panel.setStep}
        onSpeed={panel.setSpeed}
      />
    </>
  );
}
