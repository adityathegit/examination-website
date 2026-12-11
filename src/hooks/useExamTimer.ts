import { useEffect, useState } from "react";

export function useExamTimer(initialSeconds: number, onTimeUp: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onTimeUp();
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft, onTimeUp]);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const format = (num: number) => String(num).padStart(2, "0");

  return {
    secondsLeft,
    formattedTime: `${format(hours)}:${format(minutes)}:${format(seconds)}`,
    isLowTime: secondsLeft <= 300,
  };
}