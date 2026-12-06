import { useCallback, useEffect, useState } from "react";

type Options = {
  getAutoplayMs?: (step: number) => number;
  onReset?: () => void;
};

export function useStepper(count: number, options: Options = {}) {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const last = Math.max(0, count - 1);
  const getAutoplayMs = options.getAutoplayMs;
  const onReset = options.onReset;

  const goPrev = useCallback(() => {
    setStep((current) => Math.max(0, current - 1));
  }, []);

  const goNext = useCallback(() => {
    setStep((current) => Math.min(last, current + 1));
  }, [last]);

  const reset = useCallback(() => {
    setAuto(false);
    setStep(0);
    onReset?.();
  }, [onReset]);

  const select = useCallback(
    (index: number) => {
      if (!Number.isFinite(index)) return;
      setStep(Math.min(last, Math.max(0, index)));
    },
    [last],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === "Home") {
        event.preventDefault();
        reset();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, reset]);

  useEffect(() => {
    if (!auto) return;
    if (step >= last) {
      setAuto(false);
      return;
    }
    const ms = getAutoplayMs?.(step) ?? 10000;
    const id = window.setTimeout(() => {
      setStep((current) => Math.min(last, current + 1));
    }, ms);
    return () => window.clearTimeout(id);
  }, [auto, step, last, getAutoplayMs]);

  return { step, setStep: select, auto, setAuto, goPrev, goNext, reset, last, count };
}
