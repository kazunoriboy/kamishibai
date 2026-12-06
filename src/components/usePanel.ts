import { useCallback, useState } from "react";
import { useStepper } from "./useStepper";

export function usePanel(count: number, baseMs = 4200) {
  const [speed, setSpeed] = useState(1);
  const getAutoplayMs = useCallback(() => baseMs / Math.max(speed, 0.5), [baseMs, speed]);
  const stepper = useStepper(count, { getAutoplayMs });
  return { ...stepper, speed, setSpeed };
}
