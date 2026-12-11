import { Suspense } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth";
import { getStudentExamCatalog } from "@/lib/exam-data";

export const instant = false;

async function ExamCatalogList() {
  const session = await requireUser();
  const catalog = await getStudentExamCatalog(session.userId);

  if (catalog.length === 0) {
    return (
      <div className="border border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        No published examinations available yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {catalog.map((exam) => (
        <div
          key={exam.id}
          className="flex flex-col justify-between border border-slate-300 bg-white p-5"
        >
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
              <span className="text-xs text-slate-500">
                {exam.durationMinutes} mins
              </span>
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900">
                {exam.title}
              </h2>
              <p className="mt-1 text-xs text-slate-600">{exam.subject}</p>
            </div>

            <div className="grid grid-cols-2 border-y border-slate-200 py-2.5 text-xs">
              <div>
                <span className="text-slate-500">Questions: </span>
                <span className="font-bold text-slate-900">
                  {exam.totalQuestions}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Max Marks: </span>
                <span className="font-bold text-slate-900">
                  {exam.totalMarks}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-2">
            {exam.attemptStatus === "SUBMITTED" ? (
              <Link href={`/exams/${exam.id}/result`} className="block">
                <Button variant="ghost" className="w-full">
                  View Scorecard
                </Button>
              </Link>
            ) : (
              <Link href={`/exams/${exam.id}/instructions`} className="block">
                <Button variant="primary" className="w-full">
                  {exam.attemptStatus === "IN_PROGRESS"
                    ? "Resume Examination"
                    : "Proceed to Instructions"}
                </Button>
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ExamCatalogPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Examination Catalog
        </h1>
        <p className="text-xs text-slate-600">
          Select an active examination to review instructions and begin
        </p>
      </div>

      <Suspense
        fallback={
          <div className="border border-slate-300 bg-white p-6 text-xs text-slate-500">
            Loading examination catalog...
          </div>
        }
      >
        <ExamCatalogList />
      </Suspense>
    </div>
  );
}
