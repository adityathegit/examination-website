import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { MathText } from "@/components/exam/MathRenderer";
import { requireUser } from "@/lib/auth";
import { getStudentResultData } from "@/lib/exam-data";

export const instant = false;

async function ExamResultContent({ examId }: { examId: string }) {
  const session = await requireUser();
  const result = await getStudentResultData(examId, session.userId);

  if (!result) {
    return (
      <div className="border border-slate-300 bg-white p-8 text-center space-y-4">
        <h1 className="text-lg font-bold text-slate-900">
          Scorecard Not Found
        </h1>
        <p className="text-xs text-slate-600">
          You have not submitted an attempt for this examination yet.
        </p>
        <Link href="/dashboard">
          <Button variant="secondary">Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  if (result.inProgress) {
    redirect(`/exams/${examId}/take`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-slate-300 bg-white p-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Official Scorecard
          </span>
          <h1 className="text-xl font-bold text-slate-900">
            {result.examTitle}
          </h1>
          <p className="text-xs text-slate-600">
            Candidate: {result.candidateName} • {result.candidateEmail}
          </p>
        </div>
        <Link href="/dashboard">
          <Button variant="secondary">Back to Dashboard</Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Total Score
          </p>
          <p className="mt-1 text-2xl font-bold text-blue-700">
            {result.score} / {result.totalMarks}
          </p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Correct
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {result.correctCount}
          </p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Incorrect
          </p>
          <p className="mt-1 text-2xl font-bold text-red-700">
            {result.incorrectCount}
          </p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Unattempted
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-700">
            {result.unattemptedCount}
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          Question-Wise Analysis
        </h2>
        <div className="border border-slate-300 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Q.No</th>
                <th className="px-4 py-3">Question</th>
                <th className="px-4 py-3">Your Response</th>
                <th className="px-4 py-3">Correct Answer</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {result.review.map((item) => (
                <tr key={item.questionId}>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {item.number}
                  </td>
                  <td className="px-4 py-3 text-slate-800">
                    <MathText text={item.question} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <MathText text={item.selected} />
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <MathText text={item.correct} />
                  </td>
                  <td className="px-4 py-3">
                    {item.isCorrect === true && (
                      <Badge variant="success">Correct</Badge>
                    )}
                    {item.isCorrect === false && (
                      <Badge variant="danger">Incorrect</Badge>
                    )}
                    {item.isCorrect === null && (
                      <Badge variant="neutral">
                        {item.type === "CODING" ? "Pending" : "Skipped"}
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                    {item.marks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default async function ExamResultPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = await params;

  return (
    <Suspense
      fallback={
        <div className="border border-slate-300 bg-white p-6 text-xs text-slate-500">
          Loading scorecard...
        </div>
      }
    >
      <ExamResultContent examId={examId} />
    </Suspense>
  );
}
