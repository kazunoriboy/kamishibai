import { useState } from "react";
import { MotionMark } from "../../components/MotionMark";
import { Stepper } from "../../components/Stepper";
import { usePanel } from "../../components/usePanel";
import { Diagram } from "./Diagram";
import {
  GUARD_LABEL,
  HISTORY_ROWS,
  NODES,
  PHASES,
  STEPS,
  hopArrow,
  phaseOf,
  resolveStep,
  type MailProto,
  type ResolvedStep,
} from "./data";

function historySlots(index: number, proto: MailProto): Array<ResolvedStep | null> {
  const phase = PHASES[phaseOf(index)]!;
  const seen: ResolvedStep[] = [];
  for (let cursor = phase.from; cursor <= index; cursor += 1) seen.push(resolveStep(cursor, proto));
  const window = seen.slice(-HISTORY_ROWS);
  const slots: Array<ResolvedStep | null> = Array.from({ length: HISTORY_ROWS }, () => null);
  window.forEach((row, slot) => {
    slots[HISTORY_ROWS - window.length + slot] = row;
  });
  return slots;
}

export default function Animation() {
  const [proto, setProto] = useState<MailProto>("imap");
  const panel = usePanel(STEPS.length, 3400);
  const index = Math.min(panel.step, STEPS.length - 1);
  const step = resolveStep(index, proto);
  const phase = PHASES[phaseOf(index)]!;
  const slots = historySlots(index, proto);

  const reset = () => {
    setProto("imap");
    panel.reset();
  };

  const jump = (next: number) => {
    panel.setAuto(false);
    panel.setStep(next);
  };

  const chooseProto = (next: MailProto) => {
    panel.setAuto(false);
    setProto(next);
  };

  return (
    <div className="player mail-stage" data-step={index + 1} data-from={step.from} data-to={step.to} data-guard={step.guard}>
      <noscript>
        <p className="noscript-note">コマの移動とパケットの動きには JavaScript が必要です。</p>
      </noscript>
      <div className="mail-top">
        <MotionMark />
        <div className="mail-phases" role="group" aria-label="区間">
          {PHASES.map((item) => {
            const selected = item.id === phase.id;
            return (
              <button
                key={item.id}
                type="button"
                className="mail-phase"
                aria-pressed={selected}
                onClick={() => jump(item.from)}
              >
                <span className="mail-phase-mark">{item.mark}</span>
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="mail-proto">
          {phase.id === "fetch" ? (
            <div className="mail-proto-switch" role="group" aria-label="受信方式">
              <button type="button" aria-pressed={proto === "imap"} onClick={() => chooseProto("imap")}>
                IMAP
              </button>
              <button type="button" aria-pressed={proto === "pop3"} onClick={() => chooseProto("pop3")}>
                POP3
              </button>
            </div>
          ) : (
            <p className="mail-proto-label">{phase.proto}</p>
          )}
        </div>
      </div>
      <div className="mail-chips" role="group" aria-label={`${phase.label}のホップ`}>
        {STEPS.map((_, chip) => {
          if (chip < phase.from || chip >= phase.to) return null;
          const hop = resolveStep(chip, proto);
          const current = chip === index;
          return (
            <button
              key={chip}
              type="button"
              className={current ? "mail-chip is-current" : chip < index ? "mail-chip is-past" : "mail-chip"}
              aria-current={current ? "step" : undefined}
              aria-label={`手順${chip + 1} ${hop.title}`}
              onClick={() => jump(chip)}
            >
              <span>{chip + 1}</span>
              <span aria-hidden="true">{hopArrow(hop.from, hop.to)}</span>
            </button>
          );
        })}
      </div>
      <p className="mail-scroll-hint">図が画面に収まらないときは、横にスクロールできます。</p>
      <div className="mail-figure">
        <div className="mail-status">
          <p className={`mail-guard is-${step.guard}`}>{GUARD_LABEL[step.guard]}</p>
          <p className="mail-route">
            {NODES[step.from].name}
            <span aria-hidden="true">{hopArrow(step.from, step.to)}</span>
            {NODES[step.to].name}
          </p>
          <code>{step.command}</code>
        </div>
        <div className="mail-svg-wrap">
          <Diagram
            stepIndex={index}
            from={step.from}
            to={step.to}
            tag={step.tag}
            guard={step.guard}
            command={step.command}
            speed={panel.speed}
          />
        </div>
      </div>
      <div className="mail-split">
        <section className="mail-history" aria-label="この区間のコマンド履歴">
          <h2>コマンド履歴</h2>
          <ol>
            {slots.map((row, slot) => (
              <li key={row ? row.index : `blank-${slot}`} className={row?.index === index ? "is-current" : undefined} aria-hidden={row ? undefined : true}>
                {row ? (
                  <>
                    <span className="mail-hn">{row.index + 1}</span>
                    <span className="mail-hd" aria-hidden="true">
                      {hopArrow(row.from, row.to)}
                    </span>
                    <span className="mail-hc">{row.command}</span>
                  </>
                ) : (
                  <span className="mail-hc"> </span>
                )}
              </li>
            ))}
          </ol>
        </section>
        <section className="mail-detail" aria-live="polite">
          <p className="mail-kicker">
            <span>
              手順 {index + 1} / {STEPS.length}
            </span>
            <span>{phase.label}</span>
            <span>{step.port}</span>
          </p>
          <h2 className="mail-title">{step.title}</h2>
          <p className="mail-cmd">
            <code>{step.command}</code>
          </p>
          <p className="mail-summary">{step.summary}</p>
          <div className="mail-notes">
            <p className="mail-meaning">
              <span className="mail-label">意味</span>
              {step.meaning}
            </p>
            <p className="mail-point">
              <span className="mail-label">ポイント</span>
              {step.point}
            </p>
          </div>
        </section>
      </div>
      <Stepper
        step={index}
        count={panel.count}
        titles={STEPS.map((_, item) => resolveStep(item, proto).title)}
        auto={panel.auto}
        speed={panel.speed}
        onPrev={panel.goPrev}
        onNext={panel.goNext}
        onReset={reset}
        onAuto={panel.setAuto}
        onSelect={jump}
        onSpeed={panel.setSpeed}
      />
    </div>
  );
}
