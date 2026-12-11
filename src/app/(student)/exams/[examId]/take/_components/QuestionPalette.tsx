import { PaletteItem, QuestionStatus } from "@/types/exam";

type Props = {
  items: PaletteItem[];
  currentQuestionId: string;
  onSelectQuestion: (id: string) => void;
};

const statusStyles: Record<QuestionStatus, string> = {
  "not-visited": "bg-slate-100 text-slate-700 border-slate-300",
  "not-answered": "bg-red-600 text-white border-red-700",
  answered: "bg-emerald-600 text-white border-emerald-700",
  marked: "bg-purple-600 text-white border-purple-700",
  "answered-marked":
    "bg-purple-600 text-white border-purple-700 ring-2 ring-emerald-500 ring-inset",
};

export function QuestionPalette({
  items,
  currentQuestionId,
  onSelectQuestion,
}: Props) {
  const counts = {
    answered: items.filter((i) => i.status === "answered").length,
    notAnswered: items.filter((i) => i.status === "not-answered").length,
    notVisited: items.filter((i) => i.status === "not-visited").length,
    marked: items.filter((i) => i.status === "marked").length,
    answeredMarked: items.filter((i) => i.status === "answered-marked").length,
  };

  return (
    <aside className="flex w-full flex-col border-l border-slate-300 bg-slate-50 lg:w-80">
      <div className="grid grid-cols-2 gap-2 border-b border-slate-300 bg-white p-4 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center bg-emerald-600 text-[10px] font-bold text-white">
            {counts.answered}
          </span>
          <span>Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center bg-red-600 text-[10px] font-bold text-white">
            {counts.notAnswered}
          </span>
          <span>Not Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center border border-slate-300 bg-slate-100 text-[10px] font-bold text-slate-700">
            {counts.notVisited}
          </span>
          <span>Not Visited</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center bg-purple-600 text-[10px] font-bold text-white">
            {counts.marked}
          </span>
          <span>Marked</span>
        </div>
        <div className="col-span-2 flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center bg-purple-600 text-[10px] font-bold text-white ring-2 ring-emerald-500 ring-inset">
            {counts.answeredMarked}
          </span>
          <span>Answered & Marked for Review</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
          Question Palette
        </h2>
        <div className="grid grid-cols-5 gap-2">
          {items.map((item) => {
            const isCurrent = item.id === currentQuestionId;
            return (
              <button
                key={item.id}
                onClick={() => onSelectQuestion(item.id)}
                className={`flex h-9 cursor-pointer items-center justify-center border text-xs font-bold transition-opacity hover:opacity-90 ${
                  statusStyles[item.status]
                } ${isCurrent ? "outline-2 outline-offset-2 outline-blue-600" : ""}`}
              >
                {item.number}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}