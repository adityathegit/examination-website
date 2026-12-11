import { ExamOption } from "@/types/exam";

type Props = {
  questionNumber: number;
  marks: number;
  negativeMarks: number;
  questionText: string;
  options: ExamOption[];
  selectedOptionId: string | null;
  onSelectOption: (optionId: string) => void;
};

export function QuestionPanel({
  questionNumber,
  marks,
  negativeMarks,
  questionText,
  options,
  selectedOptionId,
  onSelectOption,
}: Props) {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto bg-white p-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <span className="text-sm font-bold text-slate-900">
          Question {questionNumber}
        </span>
        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-emerald-800">
            +{marks} Marks
          </span>
          <span className="border border-red-300 bg-red-50 px-2 py-0.5 text-red-800">
            -{negativeMarks} Negative
          </span>
        </div>
      </div>

      <div className="my-6 text-base leading-relaxed text-slate-900">
        {questionText}
      </div>

      <div className="space-y-3">
        {options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          return (
            <label
              key={option.id}
              onClick={() => onSelectOption(option.id)}
              className={`flex cursor-pointer items-start gap-3 border p-3.5 transition-colors select-none ${
                isSelected
                  ? "border-blue-600 bg-blue-50 text-slate-950"
                  : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
              }`}
            >
              <div
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-xs font-bold ${
                  isSelected
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-400 bg-white text-slate-600"
                }`}
              >
                {option.label}
              </div>
              <span className="text-sm leading-snug">{option.text}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}