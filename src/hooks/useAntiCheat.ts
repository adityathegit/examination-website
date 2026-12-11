
import { useEffect, useState } from "react";

export function useAntiCheat(maxWarnings = 3, onViolationLimit?: () => void) {
  const [warnings, setWarnings] = useState(0);

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden) {
        setWarnings((prev) => {
          const next = prev + 1;
          if (next >= maxWarnings && onViolationLimit) {
            onViolationLimit();
          }
          return next;
        });
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [maxWarnings, onViolationLimit]);

  return { warnings };
}