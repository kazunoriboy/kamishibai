import { MotionMark } from "../../components/MotionMark";
import { Stepper } from "../../components/Stepper";
import { usePanel } from "../../components/usePanel";
import { Callout, Section } from "../../components/ui";
import { CodeView } from "../../components/viz/sort";
import { Graph } from "./Graph";
import { Person } from "./Person";
import { CODE, DRESS, EDGES, N, NAMES, STEPS, phaseLabel } from "./data";

const POINT =
  "わざとズボン（途中の服）から始めても、終わった順を逆にすれば正しく並ぶ。パンツはズボンより先に着る服ですが、あとで終わるので、逆にするとズボンより前に来ます。";

export default function Animation() {
  const panel = usePanel(STEPS.length);
  const step = STEPS[panel.step];
  if (!step) return null;

  const worn = DRESS.slice(0, step.dress);
  const lastItem = step.dress > 0 ? DRESS[step.dress - 1]! : -1;
  const chain = ["main", ...step.stack.map((v) => `dfs(${NAMES[v]})`)];
  const checks = EDGES.map(([a, b]) => {
    const ok = worn.includes(b) && DRESS.indexOf(a) < DRESS.indexOf(b);
    const label = ok ? "✓ 先に着ている" : worn.includes(a) ? "あとの服を待っている" : "まだ";
    return { edge: `${NAMES[a]} → ${NAMES[b]}`, label, ok };
  });
  const emph = lastItem >= 0 ? EDGES.findIndex((edge) => edge[1] === lastItem) : -1;
  const mainLabel = step.mainV >= 0 ? `${step.mainV}（${NAMES[step.mainV]}）` : "—";
  const dfsLabel = step.stack.length > 0 ? NAMES[step.stack[step.stack.length - 1]!]! : "—";

  return (
    <>
      <p>
        6着の服を、先に着るものから後で着るものへの矢印でつなぎます。深さ優先探索でたどり、終わった順を逆にすると着る順番になります。最後に、その順番で服を着て確かめます。
      </p>
      <div className="player topo" data-step={panel.step} data-phase={step.phase}>
        <noscript>
          <p className="noscript-note">コマの移動には JavaScript が必要です。最初のコマは表示されています。</p>
        </noscript>
        <MotionMark />
        <div className="step-copy" aria-live="polite">
          <p className="step-index">
            手順 {panel.step + 1} / {STEPS.length}（{phaseLabel(step.phase)}）
          </p>
          <h2 className="step-title">{step.title}</h2>
          <p className="step-explain">{step.note}</p>
        </div>
        <div className="state-grid">
          <Section heading="グラフ（矢印：先に着る → 後で着る）">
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
          </Section>
          <Section heading="コード">
            <CodeView lines={[...CODE]} hl={step.line} />
            <p className="note">{`main の v = ${mainLabel}　／　dfs の v = ${dfsLabel}`}</p>
          </Section>
          <Section heading="呼び出しスタック">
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
          </Section>
          <Section heading={step.reversed ? "order（逆にした：着る順）" : "order（終わった順）"}>
            <div className="order-row">
              {Array.from({ length: N }, (_, index) => {
                const filled = index < step.order.length;
                const hot =
                  step.phase === "dress"
                    ? index === step.dress - 1
                    : step.phase === "dfs" && step.line === 5 && index === step.order.length - 1;
                const name = filled ? NAMES[step.order[index]!] : "　";
                return (
                  <div key={index} className="order-slot">
                    <div className={filled ? (hot ? "order-cell filled hot" : "order-cell filled") : "order-cell"}>{name}</div>
                    <div className="order-key">{`order[${index}]`}</div>
                  </div>
                );
              })}
            </div>
            <p className="note">{step.reversed ? "左から順に着ていきます。" : "終わった服から、右へ並んでいきます。"}</p>
          </Section>
          <Section heading="着替え">
            <Person worn={worn} />
            <p className="note" data-worn={worn.map((id) => NAMES[id]).join("、")}>
              {lastItem >= 0 ? `いま着た服：${NAMES[lastItem]}` : "まだ何も着ていません。着替えは最後です。"}
            </p>
          </Section>
          <Section heading="着る順のチェック">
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
          </Section>
        </div>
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
      <Callout lead="ポイント">{POINT}</Callout>
    </>
  );
}
