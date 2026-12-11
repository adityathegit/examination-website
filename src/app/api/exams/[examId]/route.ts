import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-auth";
import { computeExamStatus, formatScheduleLabel } from "@/lib/exam-data";
import prisma from "../../../../../prisma/db";

export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/exams/[examId]">
) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const { examId } = await ctx.params;

  const [exam, attempt] = await Promise.all([
    prisma.orm.public.Exam
      .where({ id: examId, isPublished: true })
      .include("questions", (eq) => eq.include("question"))
      .first(),
    prisma.orm.public.Attempt
      .where({ userId: auth.user.id, examId })
      .first(),
  ]);

  if (!exam) {
    return NextResponse.json({ error: "Exam not found" }, { status: 404 });
  }

  const totalMarks = exam.questions.reduce(
    (sum, eq) => sum + (eq.question?.marks ?? 0),
    0
  );
  const sampleMarks = exam.questions[0]?.question?.marks ?? 4;
  const sampleNegative =
    Math.round(sampleMarks * exam.negativeMarking * 100) / 100;

  return NextResponse.json({
    exam: {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      durationMin: exam.durationMin,
      negativeMarking: exam.negativeMarking,
      questionCount: exam.questions.length,
      totalMarks,
      sampleMarks,
      sampleNegative,
      scheduledAt: formatScheduleLabel(exam.startAt),
      startAt: exam.startAt,
      endsAt: exam.endsAt,
      status: computeExamStatus(exam, attempt),
      attemptStatus: attempt?.status ?? null,
    },
  });
}
