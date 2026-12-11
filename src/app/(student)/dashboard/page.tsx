import { Suspense } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth";
import { formatScheduleLabel, getStudentExamCatalog } from "@/lib/exam-data";

export const instant = false;

async function StudentDashboardContent() {
  const session = await requireUser();
  const catalog = await getStudentExamCatalog(session.userId);

  const upcomingExams = catalog.filter(
    (exam) => exam.attemptStatus !== "SUBMITTED"
  );
  const completedExams = catalog.filter(
    (exam) => exam.attemptStatus === "SUBMITTED"
  );

  const averageAccuracy =
    completedExams.length > 0
      ? Math.round(
          (completedExams.reduce((sum, exam) => {
            if (exam.totalMarks <= 0 || exam.score === null) return sum;
            return sum + Math.max(0, (exam.score / exam.totalMarks) * 100);
          }, 0) /
            completedExams.length) *
            10
        ) / 10
      : 0;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Exams Completed
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {completedExams.length}
          </p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Average Accuracy
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {averageAccuracy}%
          </p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Upcoming Tests
          </p>
          <p className="mt-2 text-2xl font-bold text-blue-700">
            {upcomingExams.length}
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          Scheduled Examinations
        </h2>
        <div className="border border-slate-300 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Exam Title</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {upcomingExams.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-xs text-slate-500"
                  >
                    No scheduled examinations available right now.
                  </td>
                </tr>
              ) : (
                upcomingExams.map((exam) => (
                  <tr key={exam.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {exam.title}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {exam.scheduledAt}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {exam.durationMinutes} mins
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          exam.status === "live"
                            ? "success"
                            : exam.status === "upcoming"
                            ? "info"
                            : "neutral"
                        }
                      >
                        {exam.status === "live"
                          ? "Live Now"
                          : exam.status === "upcoming"
                          ? "Upcoming"
                          : "Ended"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/exams/${exam.id}/instructions`}>
                        <Button
                          size="sm"
                          variant={exam.status === "live" ? "primary" : "secondary"}
                        >
                          {exam.attemptStatus === "IN_PROGRESS"
                            ? "Resume Exam"
                            : exam.status === "live"
                            ? "Start Exam"
                            : "View Details"}
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          Recent Scorecards
        </h2>
        <div className="border border-slate-300 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Exam Title</th>
                <th className="px-4 py-3">Attempted On</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Accuracy</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {completedExams.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-xs text-slate-500"
                  >
                    No completed scorecards yet.
                  </td>
                </tr>
              ) : (
                completedExams.map((res) => {
                  const pct =
                    res.totalMarks > 0 && res.score !== null
                      ? Math.max(
                          0,
                          Math.round((res.score / res.totalMarks) * 100)
                        )
                      : 0;
                  return (
                    <tr key={res.id}>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {res.title}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatScheduleLabel(res.submittedAt)}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {res.score ?? 0} / {res.totalMarks}
                      </td>
                      <td className="px-4 py-3 text-emerald-700">{pct}%</td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/exams/${res.id}/result`}>
                          <Button size="sm" variant="ghost">
                            View Report
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default function StudentDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Student Dashboard</h1>
        <p className="text-xs text-slate-600">
          Overview of scheduled examinations and recent performance
        </p>
      </div>

      <Suspense
        fallback={
          <div className="border border-slate-300 bg-white p-6 text-xs text-slate-500">
            Loading dashboard...
          </div>
        }
      >
        <StudentDashboardContent />
      </Suspense>
    </div>
  );
}
