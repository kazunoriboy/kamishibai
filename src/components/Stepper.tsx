import { useState } from "react";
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
  const [hint, setHint] = useState(true);
  const used = () => setHint(false);
  return (
    <section className="controller" role="region" aria-label="操作パネル">
      <h2 className="sr-only">操作パネル</h2>
      <div className="controller-row" role="group" aria-label="コマ送り">
        <button type="button" className="btn glass-icon" aria-label="最初に戻る" onClick={() => { used(); onReset(); }}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M3.2 8a4.8 4.8 0 1 0 1.3-3.3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M3 2.6v3.1h3.1" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" className="btn glass-icon" aria-label="前のコマ" onClick={() => { used(); onPrev(); }} disabled={step === 0}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M8.2 3.2 3.6 8l4.6 4.8M12.6 3.2 8 8l4.6 4.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          className={hint ? "btn glass-icon btn-accent is-hint" : "btn glass-icon btn-accent"}
          aria-pressed={auto}
          aria-label={playbackLabel}
          onClick={() => { used(); onAuto(!auto); }}
        >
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
        <button type="button" className="btn glass-icon btn-accent" aria-label="次のコマ" onClick={() => { used(); onNext(); }} disabled={step >= count - 1}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M3.4 3.2 8 8l-4.6 4.8M7.8 3.2 12.4 8 7.8 12.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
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
          onChange={(event) => { used(); onSelect(Number(event.target.value)); }}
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
