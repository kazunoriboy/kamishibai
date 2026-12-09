import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { MotionMark } from "../../components/MotionMark";
import { Stepper } from "../../components/Stepper";
import { usePanel } from "../../components/usePanel";
import { Callout, Section } from "../../components/ui";
import { CodeView } from "../../components/viz/sort";
import { Graph } from "./Graph";
import { Person } from "./Person";
import { CODE, DRESS, EDGES, N, NAMES, STEPS, phaseLabel, type Step } from "./data";

const POINT =
  "わざとズボン（途中の服）から始めても、終わった順を逆にすれば正しく並ぶ。パンツはズボンより先に着る服ですが、あとで終わるので、逆にするとズボンより前に来ます。";

const PANELS = ["graph", "person", "code", "stack", "order", "check"] as const;
type PanelId = (typeof PANELS)[number];

function panelSignature(step: Step): Record<PanelId, string> {
  const last = step.dress > 0 ? (DRESS[step.dress - 1] ?? -1) : -1;
  const emph = last >= 0 ? EDGES.findIndex((edge) => edge[1] === last) : -1;
  const hotOrder = step.phase === "dress" ? step.dress - 1 : step.phase === "dfs" && step.line === 5 ? step.order.length - 1 : -1;
  return {
    graph: `${step.state.join("")}:${step.edge ? step.edge.join(">") : ""}:${step.cur}`,
    person: String(step.dress),
    code: String(step.line),
    stack: step.stack.join(","),
    order: `${step.reversed ? "r" : "f"}:${step.order.join(",")}:${hotOrder}`,
    check: `${step.dress}:${emph}`,
  };
}

function pickPrimary(step: Step, changed: readonly PanelId[]): PanelId {
  if (step.phase === "dress") return "person";
  if (step.phase === "rev") return "order";
  if (step.phase === "start") return "graph";
  if (step.line === 5 && changed.includes("order")) return "order";
  if (step.line === 3 || step.line === 1) return "graph";
  if (step.line === 9 || step.line === 2) return "code";
  return PANELS.find((id) => changed.includes(id)) ?? "graph";
}

function Slot({ id, hot, heading, children }: { id: PanelId; hot: boolean; heading: string; children: ReactNode }) {
  return (
    <div data-panel={id} className={hot ? "topo-slot is-hot" : "topo-slot"}>
      <Section heading={heading} className="topo-panel">
        {children}
      </Section>
    </div>
  );
}

export default function Animation() {
  const panel = usePanel(STEPS.length);
  const step = STEPS[panel.step];
  const [hot, setHot] = useState<PanelId[]>(["graph"]);
  const sigRef = useRef<Record<PanelId, string> | null>(null);
  const prevStep = useRef<number | null>(null);

  useLayoutEffect(() => {
    const root = document.querySelector(".player.topo");
    if (!(root instanceof HTMLElement)) return;
    const fit = () => {
      const desktop = window.matchMedia("(min-width: 960px)").matches;
      if (!desktop) {
        root.style.height = "";
        return;
      }
      const dock = document.querySelector(".topo-dock");
      const dockH = dock?.getBoundingClientRect().height ?? 0;
      const top = root.getBoundingClientRect().top + window.scrollY;
      root.style.height = `${Math.max(320, window.innerHeight - top - dockH)}px`;
    };
    fit();
    document.fonts?.ready.then(fit).catch(() => undefined);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [panel.step]);

  useEffect(() => {
    const current = STEPS[panel.step];
    if (!current) return;
    const next = panelSignature(current);
    const previous = sigRef.current;
    const previousStep = prevStep.current;
    sigRef.current = next;
    prevStep.current = panel.step;
    if (previousStep === null || previousStep === panel.step) {
      setHot(["graph"]);
      return;
    }
    const changed = PANELS.filter((id) => next[id] !== previous?.[id]);
    const list = changed.length > 0 ? changed : (["graph"] as PanelId[]);
    setHot(list);
    if (window.matchMedia("(min-width: 960px)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelector(`[data-panel="${pickPrimary(current, list)}"]`)?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "center",
      inline: "nearest",
    });
  }, [panel.step]);

  if (!step) return null;

  const worn = DRESS.slice(0, step.dress);
  const lastItem = step.dress > 0 ? (DRESS[step.dress - 1] ?? -1) : -1;
  const chain = ["main", ...step.stack.map((v) => `dfs(${NAMES[v]})`)];
  const checks = EDGES.map(([a, b]) => {
    const ok = worn.includes(b) && DRESS.indexOf(a) < DRESS.indexOf(b);
    const label = ok ? "✓ 先に着ている" : worn.includes(a) ? "あとの服を待っている" : "まだ";
    return { edge: `${NAMES[a]} → ${NAMES[b]}`, label, ok };
  });
  const emph = lastItem >= 0 ? EDGES.findIndex((edge) => edge[1] === lastItem) : -1;
  const mainLabel = step.mainV >= 0 ? `${step.mainV}（${NAMES[step.mainV]}）` : "—";
  const dfsLabel = step.stack.length > 0 ? NAMES[step.stack[step.stack.length - 1]!]! : "—";
  const isHot = (id: PanelId) => hot.includes(id);

  return (
    <>
      <div className="player topo" data-step={panel.step} data-phase={step.phase}>
        <noscript>
          <p className="noscript-note">コマの移動には JavaScript が必要です。最初のコマは表示されています。</p>
        </noscript>
        <div className="topo-board">
          <div className="topo-col left">
            <Slot id="graph" hot={isHot("graph")} heading="グラフ（矢印：先に着る → 後で着る）">
              <MotionMark />
              <ul className="legend-list">
                <li>
                  <i className="chip-swatch" /> 未訪問
                </li>
                <li>
                  <i className="chip-swatch is-cmp" /> 探索中
                </li>
                <li>
                  <i className="chip-swatch is-move" /> 終了
                </li>
              </ul>
              <Graph step={step} />
              <p className="note">太い矢印が、いまたどっている辺です。太い枠が、いま見ている服です。</p>
            </Slot>
            <Slot id="person" hot={isHot("person")} heading="着替え">
              <Person worn={worn} />
              <p className="note" data-worn={worn.map((id) => NAMES[id]).join("、")}>
                {lastItem >= 0 ? `いま着た服：${NAMES[lastItem]}` : "まだ何も着ていません。着替えは最後です。"}
              </p>
            </Slot>
          </div>
          <div className="topo-col right">
            <Slot id="code" hot={isHot("code")} heading="コード">
              <CodeView lines={[...CODE]} hl={step.line} />
              <p className="note">{`main の v = ${mainLabel}　／　dfs の v = ${dfsLabel}`}</p>
            </Slot>
            <Slot id="stack" hot={isHot("stack")} heading="呼び出しスタック">
              <ol className="chain">
                {chain.map((label, index) => (
                  <li key={`${label}-${index}`}>
                    {index > 0 ? (
                      <span className="chain-sep" aria-hidden="true">
                        {">"}
                      </span>
                    ) : null}
                    <span className={index === chain.length - 1 ? "chain-item on" : "chain-item"}>{label}</span>
                  </li>
                ))}
              </ol>
              <p className="note">右にいくほど深い呼び出しです。終わると右端が消えます。</p>
            </Slot>
            <Slot id="order" hot={isHot("order")} heading={step.reversed ? "order（逆にした：着る順）" : "order（終わった順）"}>
              <div className="order-row">
                {Array.from({ length: N }, (_, index) => {
                  const filled = index < step.order.length;
                  const marked =
                    step.phase === "dress"
                      ? index === step.dress - 1
                      : step.phase === "dfs" && step.line === 5 && index === step.order.length - 1;
                  const name = filled ? NAMES[step.order[index]!] : "　";
                  return (
                    <div key={index} className="order-slot">
                      <div className={filled ? (marked ? "order-cell filled hot" : "order-cell filled") : "order-cell"}>{name}</div>
                      <div className="order-key">{`order[${index}]`}</div>
                    </div>
                  );
                })}
              </div>
              <p className="note">{step.reversed ? "左から順に着ていきます。" : "終わった服から、右へ並んでいきます。"}</p>
            </Slot>
            <Slot id="check" hot={isHot("check")} heading="着る順のチェック">
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>矢印（先に → 後で）</th>
                      <th>チェック</th>
                    </tr>
                  </thead>
                  <tbody>
                    {checks.map((row, index) => (
                      <tr key={row.edge} className={index === emph ? "row-current" : undefined}>
                        <td>{row.edge}</td>
                        <td className={row.ok ? "cell-ok" : undefined}>{row.label}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="note">着替えの段階で、矢印の「先に着る服」が先に着てあるかを確かめます。</p>
            </Slot>
          </div>
          <div className="topo-callout">
            <Callout lead="ポイント">{POINT}</Callout>
          </div>
        </div>
      </div>
      <div className="topo-dock">
        <p className="topo-caption" aria-live="polite">
          {phaseLabel(step.phase) === step.title ? null : (
            <>
              <span className="topo-cap-phase">{phaseLabel(step.phase)}</span>{" "}
            </>
          )}
          <span className="topo-cap-title">{step.title}</span> <span className="topo-cap-note">{step.note}</span>
        </p>
        <Stepper
          step={panel.step}
          count={panel.count}
          titles={STEPS.map((item) => item.title)}
          auto={panel.auto}
          speed={panel.speed}
          onPrev={panel.goPrev}
          onNext={panel.goNext}
          onReset={panel.reset}
          onAuto={panel.setAuto}
          onSelect={panel.setStep}
          onSpeed={panel.setSpeed}
        />
      </div>
    </>
  );
}
