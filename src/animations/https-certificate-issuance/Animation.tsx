import { MotionMark } from "../../components/MotionMark";
import { Stepper } from "../../components/Stepper";
import { Callout, Section, Table } from "../../components/ui";
import { usePanel } from "../../components/usePanel";
import { Diagram } from "./Diagram";
import { DCV_ROWS, KEY_ROWS, NODES, PHASES, ROLE_ROWS, STEPS, phaseOf } from "./data";

export default function Animation() {
  const panel = usePanel(STEPS.length, 3600);
  const index = Math.min(panel.step, STEPS.length - 1);
  const step = STEPS[index]!;
  const phase = PHASES[phaseOf(index)]!;
  const dirLabel = step.via === "self" ? "内部処理" : `${NODES[step.from].label} → ${NODES[step.to].label}`;

  const jump = (next: number) => {
    panel.setAuto(false);
    panel.setStep(next);
  };

  return (
    <>
      <div className="player https-stage cert-stage" data-step={index + 1} data-from={step.from} data-to={step.to}>
        <noscript>
          <p className="noscript-note">コマの移動と図の動きには JavaScript が必要です。最初のコマと、下の早見表は表示されています。</p>
        </noscript>
        <div className="https-top">
          <MotionMark />
          <div className="https-phases" role="group" aria-label="区間">
            {PHASES.map((item) => {
              const selected = item.id === phase.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="https-phase"
                  aria-pressed={selected}
                  onClick={() => jump(item.from)}
                >
                  <span className="https-phase-mark">{item.mark}</span>
                  {item.label}
                </button>
              );
            })}
          </div>
          <p className="https-cross">
            <a href="/a/https-tls13-encryption/">次は通信時の暗号化を見る</a>
          </p>
        </div>
        <div className="https-chips" role="group" aria-label={`${phase.label}の手順`}>
          {STEPS.map((item, chip) => {
            if (chip < phase.from || chip >= phase.to) return null;
            const current = chip === index;
            return (
              <button
                key={item.title}
                type="button"
                className={current ? "https-chip is-current" : chip < index ? "https-chip is-past" : "https-chip"}
                aria-current={current ? "step" : undefined}
                aria-label={`手順${chip + 1} ${item.title}`}
                onClick={() => jump(chip)}
              >
                {chip + 1}
              </button>
            );
          })}
        </div>
        <p className="https-scroll-hint">図が画面に収まらないときは、横にスクロールできます。</p>
        <div className="https-figure">
          <div className="https-status">
            <p className="https-route">
              {step.via === "self" ? NODES[step.from].label : `${NODES[step.from].label} → ${NODES[step.to].label}`}
            </p>
            <p className="https-packet">{step.packet}</p>
          </div>
          <div className="https-svg-wrap">
            <Diagram index={index} speed={panel.speed} />
          </div>
        </div>
        <section className="https-detail" aria-live="polite">
          <div className="https-detail-main">
            <p className="https-kicker">
              <span>
                手順 {index + 1} / {STEPS.length}
              </span>
              <span>{step.phaseLabel}</span>
              <span>{dirLabel}</span>
            </p>
            <h2 className="https-title">{step.title}</h2>
            <p className="https-summary">{step.summary}</p>
          </div>
          <div className="https-detail-side">
            <p>
              <span className="https-label">受け渡すもの</span>
              {step.sent}
            </p>
            <p>
              <span className="https-label">残るもの</span>
              {step.stays}
            </p>
            <p className="https-point">
              <span className="https-label">ポイント</span>
              {step.point}
            </p>
          </div>
        </section>
        <Stepper
          step={index}
          count={panel.count}
          titles={STEPS.map((item) => item.title)}
          auto={panel.auto}
          speed={panel.speed}
          onPrev={panel.goPrev}
          onNext={panel.goNext}
          onReset={panel.reset}
          onAuto={panel.setAuto}
          onSelect={jump}
          onSpeed={panel.setSpeed}
        />
      </div>
      <div className="stack">
        <Section heading="署名のルール：署名されるのは公開鍵、署名するのは秘密鍵">
          <p>
            証明書は「ある公開鍵が、確かにその持ち主のものである」と認証局が保証する文書です。そのため、証明書に載るのは持ち主の公開鍵であり、秘密鍵は載りません。保証の印であるデジタル署名は、認証局だけが持つ秘密鍵で作ります。確かめる側は、認証局の公開鍵で署名を検証します。
          </p>
          <Callout lead="取り違えやすい2点">
            署名の対象は申請者の公開鍵です。署名に使うのは認証局（中間CA）の秘密鍵です。サーバーの秘密鍵は、最初から最後までサーバーの外へ出しません。
          </Callout>
        </Section>
        <Section heading="鍵の役割早見表">
          <Table columns={["鍵", "持ち主", "主な役割", "置き場所"]} rows={KEY_ROWS} wide />
        </Section>
        <Section heading="発行側の役割分担">
          <div className="https-roles">
            {ROLE_ROWS.map((row) => (
              <article key={row.lead} className="https-role">
                <p className="https-role-lead">{row.lead}</p>
                <h3>{row.title}</h3>
                <p>{row.detail}</p>
              </article>
            ))}
          </div>
        </Section>
        <Section heading="ドメイン所有確認（DCV）の方法">
          <Table columns={["方法", "確認用トークンを置く場所", "認証局が確かめること"]} rows={DCV_ROWS} wide />
          <p className="note">
            証明書が手元に届いたあとの通信は、
            <a href="/a/https-tls13-encryption/">HTTPSの通信が暗号化されるまで（TLS 1.3）</a>
            で追えます。
          </p>
        </Section>
      </div>
    </>
  );
}
