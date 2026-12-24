import { MotionMark } from "../../components/MotionMark";
import { Stepper } from "../../components/Stepper";
import { Callout, Section, Table } from "../../components/ui";
import { usePanel } from "../../components/usePanel";
import { Diagram } from "./Diagram";
import { CRYPTO_ROWS, EAVESDROP_ROWS, ENC_LABEL, PHASES, STEPS, encColor, phaseOf } from "./data";

export default function Animation() {
  const panel = usePanel(STEPS.length, 3400);
  const index = Math.min(panel.step, STEPS.length - 1);
  const step = STEPS[index]!;
  const phase = PHASES[phaseOf(index)]!;
  const dirLabel =
    step.dir === "local"
      ? step.at === "browser"
        ? "ブラウザ内の処理"
        : "サーバー内の処理"
      : step.dir === "right"
        ? "ブラウザ → Webサーバー"
        : "Webサーバー → ブラウザ";

  const jump = (next: number) => {
    panel.setAuto(false);
    panel.setStep(next);
  };

  return (
    <>
      <div className="player https-stage tls-stage" data-step={index + 1} data-dir={step.dir} data-enc={step.enc}>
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
            <a href="/a/https-certificate-issuance/">前提となる証明書発行を見る</a>
          </p>
        </div>
        <div className="https-chips" role="group" aria-label={`${phase.label}の手順`}>
          {STEPS.map((item, chip) => {
            if (chip < phase.from || chip >= phase.to) return null;
            const current = chip === index;
            return (
              <button
                key={item.id}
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
            <p className={`https-enc is-${step.enc}`} style={{ borderLeftColor: encColor(step.enc) }}>
              {ENC_LABEL[step.enc]}
            </p>
            <p className="https-route">{dirLabel}</p>
            <p className="https-packet">{step.title}</p>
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
              <span>{phase.mark} {phase.label}</span>
              <span>{dirLabel}</span>
            </p>
            <h2 className="https-title">{step.title}</h2>
            <p className="https-summary">{step.summary}</p>
          </div>
          <div className="https-detail-side">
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
        <Section heading="盗聴者に見えるもの・見えないもの">
          <Table columns={["段階", "経路上から見えるもの", "見えないもの"]} rows={EAVESDROP_ROWS} wide />
        </Section>
        <Section heading="公開鍵暗号・デジタル署名・共通鍵暗号の役割">
          <Table columns={["仕組み", "使う鍵", "この流れでの役割"]} rows={CRYPTO_ROWS} wide />
          <Callout lead="署名の原則">
            署名は「秘密鍵で作り、公開鍵で確かめる」のが原則です。公開鍵で署名できてしまうと、公開鍵を知る誰でも偽の署名を作れてしまいます。本文の暗号化には、公開鍵暗号より高速な共通鍵暗号（AES-GCM など）を使います。
          </Callout>
          <p className="note">
            この通信の前提になる証明書の発行は、
            <a href="/a/https-certificate-issuance/">HTTPSの準備：サーバー証明書ができるまで</a>
            で追えます。
          </p>
        </Section>
      </div>
    </>
  );
}
