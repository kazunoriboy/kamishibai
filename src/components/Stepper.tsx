import { Button, Select } from "./ui";

const SPEEDS = [0.5, 1, 1.5, 2] as const;

export function Stepper({
  step,
  count,
  titles,
  auto,
  speed,
  onPrev,
  onNext,
  onReset,
  onAuto,
  onSelect,
  onSpeed,
}: {
  step: number;
  count: number;
  titles: readonly string[];
  auto: boolean;
  speed: number;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  onAuto: (value: boolean) => void;
  onSelect: (index: number) => void;
  onSpeed: (speed: number) => void;
}) {
  const title = titles[step] ?? "";
  const playbackLabel = auto ? "一時停止" : "自動再生";
  return (
    <section className="controller" role="region" aria-label="操作パネル">
      <p className="controller-label">操作パネル</p>
      <div className="controller-row" role="group" aria-label="コマ送り">
        <Button label="最初に戻る" onClick={onReset} />
        <Button label="前のコマ" onClick={onPrev} disabled={step === 0} />
        <Button label="次のコマ" onClick={onNext} variant="primary" disabled={step >= count - 1} />
        <button type="button" className="btn" aria-pressed={auto} aria-label={playbackLabel} onClick={() => onAuto(!auto)}>
          {playbackLabel}
        </button>
      </div>
      <div className="controller-row">
        <Select
          label="再生速度"
          value={String(speed)}
          onChange={(value) => onSpeed(Number(value))}
          options={SPEEDS.map((item) => ({ value: String(item), label: `${item}倍` }))}
        />
      </div>
      <label className="slider">
        <span>
          コマ {step + 1} / {count}
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(0, count - 1)}
          step={1}
          value={step}
          aria-label="コマを選ぶ"
          aria-valuetext={`${step + 1}. ${title}`}
          onChange={(event) => onSelect(Number(event.target.value))}
        />
      </label>
      <p className="kbd-hint">
        <kbd>←</kbd> <kbd>→</kbd> でコマを移動できます。
      </p>
    </section>
  );
}
