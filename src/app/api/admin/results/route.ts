import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/api-auth";
import prisma from "../../../../../prisma/db";

export async function GET() {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;

  const attempts = await prisma.orm.public.Attempt
    .include("user", (u) => u.select("id", "name", "email"))
    .include("exam", (e) =>
      e.include("questions", (eq) => eq.include("question"))
    )
    .include("violations")
    .orderBy((a) => a.startedAt.desc())
    .all();

  const results = attempts.map((attempt) => {
    const totalMarks =
      attempt.exam?.questions.reduce(
        (sum, eq) => sum + (eq.question?.marks ?? 0),
        0
      ) ?? 0;

    return {
      attemptId: attempt.id,
      userId: attempt.userId,
      candidateName: attempt.user?.name ?? "Unknown",
      candidateEmail: attempt.user?.email ?? "",
      examId: attempt.examId,
      examTitle: attempt.exam?.title ?? "Unknown Exam",
      score: attempt.score ?? 0,
      total: totalMarks,
      warnings: attempt.violations.length,
      status:
        attempt.status === "SUBMITTED"
          ? attempt.violations.length >= 3
            ? "Auto-Submitted"
            : "Submitted"
          : "In Progress",
      submittedAt: attempt.submittedAt,
    };
  });

  return NextResponse.json({ results });
}
