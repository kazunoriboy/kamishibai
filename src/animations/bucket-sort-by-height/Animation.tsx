import { useMemo, useState } from "react";
import { MotionMark } from "../../components/MotionMark";
import { Stepper } from "../../components/Stepper";
import { usePanel } from "../../components/usePanel";
import { HeightNotes } from "../../components/viz/HeightNotes";
import { BucketBoxes } from "../../components/viz/people";
import { biasedPeople, buildBucketSteps, type BucketKind, spreadPeople } from "../../lib/height-steps";

export default function Animation() {
  const [kind, setKind] = useState<BucketKind>("spread");
  const steps = useMemo(
    () => buildBucketSteps(kind === "spread" ? spreadPeople : biasedPeople, kind),
    [kind],
  );
  const panel = usePanel(steps.length);
  const step = Math.min(panel.step, steps.length - 1);
  const current = steps[step]!;
  const choose = (next: BucketKind) => {
    if (next === kind) return;
    setKind(next);
    panel.reset();
  };
  return (
    <>
      <p>身長の十の位でエリアに分かれ、エリアの中だけ並べてから端からつなぎます。分布が均一なときと、全員が同じエリアに偏ったときで、中の作業量が変わります。</p>
      <div className="player">
      <MotionMark />
      <fieldset className="choice-row">
        <legend>分布</legend>
        <label>
          <input type="radio" name="bucket-spread" checked={kind === "spread"} onChange={() => choose("spread")} />
          均一な分布
        </label>
        <label>
          <input type="radio" name="bucket-spread" checked={kind === "biased"} onChange={() => choose("biased")} />
          偏った分布
        </label>
      </fieldset>
      <div className="step-copy" aria-live="polite">
        <p className="step-index">
          手順 {step + 1} / {steps.length}
        </p>
        <p className="step-explain">{current.note}</p>
      </div>
      <BucketBoxes incoming={current.incoming} buckets={current.buckets} out={current.out} />
      <Stepper
        step={step}
        count={steps.length}
        titles={steps.map((item) => item.note)}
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
      <HeightNotes />
    </>
  );
}
