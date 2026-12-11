import { Button } from "@/components/ui/Button";
import { useExamTimer } from "@/hooks/useExamTimer";

type Props = {
  examTitle: string;
  candidateName: string;
  candidateId: string;
  initialSeconds: number;
  timerEnabled?: boolean;
  warningsCount: number;
  onTimeUp: () => void;
  onOpenInstructions: () => void;
};

export function ExamHeader({
  examTitle,
  candidateName,
  candidateId,
  initialSeconds,
  timerEnabled = true,
  warningsCount,
  onTimeUp,
  onOpenInstructions,
}: Props) {
  const { formattedTime, isLowTime } = useExamTimer(
    initialSeconds,
    onTimeUp,
    timerEnabled
  );

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-300 bg-white px-6 py-3">
      <div>
        <h1 className="text-base font-bold text-slate-900">{examTitle}</h1>
        <p className="text-xs text-slate-600">
          {candidateName} • ID: {candidateId}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {warningsCount > 0 && (
          <span className="border border-amber-400 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
            Tab Warnings: {warningsCount}/3
          </span>
        )}

        <div
          className={`flex items-center gap-2 border px-3 py-1.5 font-mono text-sm font-bold ${
            isLowTime
              ? "border-red-600 bg-red-50 text-red-700"
              : "border-slate-300 bg-slate-100 text-slate-900"
          }`}
        >
          <span className="font-sans text-xs font-normal uppercase text-slate-500">
            Time Left:
          </span>
          <span>{formattedTime}</span>
        </div>

        <Button variant="ghost" size="sm" onClick={onOpenInstructions}>
          Instructions
        </Button>
      </div>
    </header>
  );
}