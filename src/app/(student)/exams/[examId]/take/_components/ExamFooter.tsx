import { Button } from "@/components/ui/Button";

type Props = {
  onMarkForReview: () => void;
  onClearResponse: () => void;
  onPrevious: () => void;
  onSaveAndNext: () => void;
  onSubmitExam: () => void;
  isFirstQuestion: boolean;
  isLastQuestion: boolean;
};

export function ExamFooter({
  onMarkForReview,
  onClearResponse,
  onPrevious,
  onSaveAndNext,
  onSubmitExam,
  isFirstQuestion,
  isLastQuestion,
}: Props) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-300 bg-white px-6 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="warning" onClick={onMarkForReview}>
          Mark for Review & Next
        </Button>
        <Button variant="secondary" onClick={onClearResponse}>
          Clear Response
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="ghost"
          onClick={onPrevious}
          disabled={isFirstQuestion}
        >
          Previous
        </Button>
        <Button variant="primary" onClick={onSaveAndNext}>
          {isLastQuestion ? "Save" : "Save & Next"}
        </Button>
        <Button variant="danger" onClick={onSubmitExam}>
          Submit Exam
        </Button>
      </div>
    </footer>
  );
}