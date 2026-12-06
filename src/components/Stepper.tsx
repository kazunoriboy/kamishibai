import { Select } from "./ui";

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
      <h2 className="sr-only">操作パネル</h2>
      <div className="controller-row" role="group" aria-label="コマ送り">
        <button type="button" className="btn glass-text" aria-label="最初に戻る" onClick={onReset}>
          最初
        </button>
        <button type="button" className="btn glass-icon" aria-label="前のコマ" onClick={onPrev} disabled={step === 0}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M10.2 3.2 5.4 8l4.8 4.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" className="btn glass-icon" aria-pressed={auto} aria-label={playbackLabel} onClick={() => onAuto(!auto)}>
          {auto ? (
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M5 3.6h2.1v8.8H5zm3.9 0H11v8.8H8.9z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M5.6 3.4v9.2L12.4 8 5.6 3.4z" fill="currentColor" />
            </svg>
          )}
        </button>
        <button type="button" className="btn glass-icon" aria-label="次のコマ" onClick={onNext} disabled={step >= count - 1}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M5.8 3.2 10.6 8l-4.8 4.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <p className="step-count" aria-live="polite">
        {step + 1} / {count}
      </p>
      <label className="slider">
        <span className="sr-only">コマを選ぶ</span>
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
      <Select
        label="再生速度"
        value={String(speed)}
        onChange={(value) => onSpeed(Number(value))}
        options={SPEEDS.map((item) => ({ value: String(item), label: `${item}×` }))}
      />
    </section>
  );
}
