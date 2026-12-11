import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ExamSummary } from "@/types/exam";

const catalog: ExamSummary[] = [
  {
    id: "jee-mock-01",
    title: "All-India Mock Test 01 (PCM)",
    subject: "Physics, Chemistry, Mathematics",
    durationMinutes: 180,
    totalQuestions: 75,
    totalMarks: 300,
    scheduledAt: "12 Dec 2026, 10:00 AM",
    status: "live",
  },
  {
    id: "gate-cs-04",
    title: "Computer Science Full Syllabus Test 04",
    subject: "Computer Science & IT",
    durationMinutes: 180,
    totalQuestions: 65,
    totalMarks: 100,
    scheduledAt: "15 Dec 2026, 02:00 PM",
    status: "upcoming",
  },
  {
    id: "jee-mock-00",
    title: "Diagnostic Baseline Test",
    subject: "Physics, Chemistry, Mathematics",
    durationMinutes: 180,
    totalQuestions: 75,
    totalMarks: 300,
    scheduledAt: "02 Dec 2026, 10:00 AM",
    status: "completed",
  },
];

export default function ExamCatalogPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Examination Catalog</h1>
        <p className="text-xs text-slate-600">Select an active examination to review instructions and begin</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {catalog.map((exam) => (
          <div key={exam.id} className="flex flex-col justify-between border border-slate-300 bg-white p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <Badge
                  variant={
                    exam.status === "live"
                      ? "success"
                      : exam.status === "upcoming"
                      ? "info"
                      : "neutral"
                  }
                >
                  {exam.status.toUpperCase()}
                </Badge>
                <span className="text-xs text-slate-500">{exam.durationMinutes} mins</span>
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-900">{exam.title}</h2>
                <p className="mt-1 text-xs text-slate-600">{exam.subject}</p>
              </div>

              <div className="grid grid-cols-2 border-y border-slate-200 py-2.5 text-xs">
                <div>
                  <span className="text-slate-500">Questions: </span>
                  <span className="font-bold text-slate-900">{exam.totalQuestions}</span>
                </div>
                <div>
                  <span className="text-slate-500">Max Marks: </span>
                  <span className="font-bold text-slate-900">{exam.totalMarks}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-2">
              {exam.status === "completed" ? (
                <Link href={`/exams/${exam.id}/result`} className="block">
                  <Button variant="ghost" className="w-full">
                    View Scorecard
                  </Button>
                </Link>
              ) : (
                <Link href={`/exams/${exam.id}/instructions`} className="block">
                  <Button variant="primary" className="w-full">
                    Proceed to Instructions
                  </Button>
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
