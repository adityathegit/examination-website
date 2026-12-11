import { useEffect, useRef, useState } from "react";

type AntiCheatOptions = {
  initialWarnings?: number;
  enabled?: boolean;
  onViolation?: (type: string) => void | Promise<void>;
};

export function useAntiCheat(
  maxWarnings = 3,
  onViolationLimit?: () => void,
  options?: AntiCheatOptions
) {
  const initialWarnings = options?.initialWarnings ?? 0;
  const enabled = options?.enabled ?? true;
  const [warnings, setWarnings] = useState(initialWarnings);
  const [prevInitial, setPrevInitial] = useState(initialWarnings);

  if (prevInitial !== initialWarnings) {
    setPrevInitial(initialWarnings);
    setWarnings(initialWarnings);
  }

  const onViolationLimitRef = useRef(onViolationLimit);
  const onViolationRef = useRef(options?.onViolation);
  const limitFiredRef = useRef(false);

  useEffect(() => {
    onViolationLimitRef.current = onViolationLimit;
  }, [onViolationLimit]);

  useEffect(() => {
    onViolationRef.current = options?.onViolation;
  }, [options?.onViolation]);

  useEffect(() => {
    if (!enabled) return;

    function handleVisibilityChange() {
      if (document.hidden) {
        setWarnings((prev) => prev + 1);
        void onViolationRef.current?.("TAB_SWITCH");
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    if (warnings < maxWarnings) {
      limitFiredRef.current = false;
      return;
    }
    if (!limitFiredRef.current) {
      limitFiredRef.current = true;
      onViolationLimitRef.current?.();
    }
  }, [warnings, maxWarnings, enabled]);

  return { warnings, setWarnings };
}
