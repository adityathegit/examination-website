import { useEffect, useRef, useState } from "react";

export function useExamTimer(
  initialSeconds: number,
  onTimeUp: () => void,
  enabled = true
) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [prevInitial, setPrevInitial] = useState(initialSeconds);

  if (prevInitial !== initialSeconds) {
    setPrevInitial(initialSeconds);
    setSecondsLeft(initialSeconds);
  }

  const onTimeUpRef = useRef(onTimeUp);
  const firedRef = useRef(false);

  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  useEffect(() => {
    if (!enabled) return;

    firedRef.current = false;
    const deadlineMs = Date.now() + Math.max(0, initialSeconds) * 1000;

    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0 && !firedRef.current) {
        firedRef.current = true;
        onTimeUpRef.current();
      }
    };

    const immediate = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(immediate);
      clearInterval(timer);
    };
  }, [initialSeconds, enabled]);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const format = (num: number) => String(num).padStart(2, "0");

  return {
    secondsLeft,
    formattedTime: `${format(hours)}:${format(minutes)}:${format(seconds)}`,
    isLowTime: enabled && secondsLeft <= 300,
  };
}
