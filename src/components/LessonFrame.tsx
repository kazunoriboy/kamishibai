import type { ReactNode } from "react";
import { MotionMark } from "./MotionMark";
import { Stepper } from "./Stepper";
import { usePanel } from "./usePanel";

export function LessonFrame({
  notes,
  children,
}: {
  notes: readonly string[];
  children: (step: number) => ReactNode;
}) {
  const panel = usePanel(notes.length);
  const step = Math.min(panel.step, Math.max(0, notes.length - 1));
  const note = notes[step] ?? "";
  return (
    <div className="player">
      <MotionMark />
      <div className="step-copy" aria-live="polite">
        <p className="step-index">
          手順 {step + 1} / {notes.length}
        </p>
        <p className="step-explain">{note}</p>
      </div>
      {children(step)}
      <Stepper
        step={step}
        count={notes.length}
        titles={notes}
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
  );
}
