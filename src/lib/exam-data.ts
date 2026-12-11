import prisma from "../../prisma/db";
import { finalizeAttempt, getAttemptDeadline } from "@/lib/attempts";
import { ExamSummary } from "@/types/exam";

export function formatScheduleLabel(date: Date | null): string {
  if (!date) return "Available Anytime";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function computeExamStatus(
  exam: { startAt: Date | null; endsAt: Date | null },
  attempt?: { status: "IN_PROGRESS" | "SUBMITTED" } | null
): "upcoming" | "live" | "completed" {
  if (attempt?.status === "SUBMITTED") return "completed";
  const now = Date.now();
  if (exam.startAt && now < exam.startAt.getTime()) return "upcoming";
  if (exam.endsAt && now > exam.endsAt.getTime()) return "completed";
  return "live";
}

export async function getStudentExamCatalog(userId: string): Promise<
  (ExamSummary & {
    attemptStatus: "IN_PROGRESS" | "SUBMITTED" | null;
    score: number | null;
    submittedAt: Date | null;
  })[]
> {
  const [exams, attempts] = await Promise.all([
    prisma.orm.public.Exam
      .where({ isPublished: true })
      .include("questions", (eq) => eq.include("question"))
      .all(),
    prisma.orm.public.Attempt.where({ userId }).all(),
  ]);

  const attemptByExam = new Map(attempts.map((a) => [a.examId, a]));

  return exams.map((exam) => {
    const attempt = attemptByExam.get(exam.id) ?? null;
    const totalMarks = exam.questions.reduce(
      (sum, eq) => sum + (eq.question?.marks ?? 0),
      0
    );
    const derivedTags = Array.from(
      new Set(
        exam.questions.flatMap((eq) => eq.question?.tags ?? []).filter(Boolean)
      )
    );
    const subject =
      exam.description?.trim() ||
      (derivedTags.length > 0 ? derivedTags.join(", ") : "General Assessment");

    return {
      id: exam.id,
      title: exam.title,
      subject,
      durationMinutes: exam.durationMin,
      totalQuestions: exam.questions.length,
      totalMarks,
      scheduledAt: formatScheduleLabel(exam.startAt),
      status: computeExamStatus(exam, attempt),
      attemptStatus: attempt?.status ?? null,
      score: attempt?.score ?? null,
      submittedAt: attempt?.submittedAt ?? null,
    };
  });
}

export async function getStudentResultData(examId: string, userId: string) {
  let attempt = await prisma.orm.public.Attempt
    .where({ userId, examId })
    .include("user", (u) => u.select("id", "name", "email"))
    .include("answers")
    .include("exam", (exam) =>
      exam.include("questions", (eq) =>
        eq
          .orderBy((item) => item.order.asc())
          .include("question", (q) => q.include("options"))
      )
    )
    .first();

  if (!attempt || !attempt.exam) return null;

  if (attempt.status === "IN_PROGRESS") {
    const deadline = getAttemptDeadline(
      attempt.startedAt,
      attempt.exam.durationMin,
      attempt.exam.endsAt
    );
    if (Date.now() > deadline.getTime() + 15_000) {
      await finalizeAttempt(attempt.id, userId);
      attempt = await prisma.orm.public.Attempt
        .where({ userId, examId })
        .include("user", (u) => u.select("id", "name", "email"))
        .include("answers")
        .include("exam", (exam) =>
          exam.include("questions", (eq) =>
            eq
              .orderBy((item) => item.order.asc())
              .include("question", (q) => q.include("options"))
          )
        )
        .first();
      if (!attempt || !attempt.exam) return null;
    } else {
      return { inProgress: true as const };
    }
  }

  const answerByQ = new Map(attempt.answers.map((a) => [a.questionId, a]));
  const negativeRatio = attempt.exam.negativeMarking;

  let totalMarks = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const review = attempt.exam.questions
    .filter((eq) => eq.question !== null)
    .map((eq, idx) => {
      const q = eq.question!;
      totalMarks += q.marks;
      const ans = answerByQ.get(q.id);
      const optionLabels = new Map(
        q.options.map((opt, oIdx) => [
          opt.id,
          `${String.fromCharCode(65 + oIdx)}) ${opt.text}`,
        ])
      );

      if (q.type === "CODING") {
        const hasCode = Boolean(ans?.codeAnswer && ans.codeAnswer.trim());
        if (!hasCode) unattemptedCount++;
        return {
          number: idx + 1,
          questionId: q.id,
          type: q.type,
          question: q.text,
          selected: hasCode ? "Code Submitted (Pending Manual Review)" : "Not Attempted",
          correct: "Manual Evaluation",
          isCorrect: null as boolean | null,
          marks: "0",
        };
      }

      const selectedIds = ans?.selectedOptionIds ?? [];
      const correctOpts = q.options.filter((o) => o.isCorrect);
      const correctIds = correctOpts.map((o) => o.id).sort();
      const pickedSorted = [...selectedIds].sort();

      const selectedLabel =
        selectedIds.length > 0
          ? selectedIds
              .map((id) => optionLabels.get(id) ?? id)
              .join(", ")
          : "Not Attempted";
      const correctLabel = correctOpts
        .map((o) => optionLabels.get(o.id) ?? o.text)
        .join(", ");

      if (selectedIds.length === 0) {
        unattemptedCount++;
        return {
          number: idx + 1,
          questionId: q.id,
          type: q.type,
          question: q.text,
          selected: selectedLabel,
          correct: correctLabel,
          isCorrect: null as boolean | null,
          marks: "0",
        };
      }

      const isRight =
        correctIds.length === pickedSorted.length &&
        correctIds.every((id, i) => id === pickedSorted[i]);

      if (isRight) {
        correctCount++;
        return {
          number: idx + 1,
          questionId: q.id,
          type: q.type,
          question: q.text,
          selected: selectedLabel,
          correct: correctLabel,
          isCorrect: true as boolean | null,
          marks: `+${q.marks}`,
        };
      }

      incorrectCount++;
      const deducted = Math.round(q.marks * negativeRatio * 100) / 100;
      return {
        number: idx + 1,
        questionId: q.id,
        type: q.type,
        question: q.text,
        selected: selectedLabel,
        correct: correctLabel,
        isCorrect: false as boolean | null,
        marks: deducted > 0 ? `-${deducted}` : "0",
      };
    });

  return {
    inProgress: false as const,
    attemptId: attempt.id,
    examId: attempt.exam.id,
    examTitle: attempt.exam.title,
    candidateName: attempt.user?.name ?? "Candidate",
    candidateEmail: attempt.user?.email ?? "",
    score: attempt.score ?? 0,
    totalMarks,
    correctCount,
    incorrectCount,
    unattemptedCount,
    submittedAt: attempt.submittedAt,
    review,
  };
}

export async function getAdminDashboardData() {
  const [students, exams, questionCount, violationCount] = await Promise.all([
    prisma.orm.public.User.where({ role: "STUDENT" }).aggregate((agg) => ({
      total: agg.count(),
    })),
    prisma.orm.public.Exam
      .include("attempts", (a) => a.include("violations"))
      .all(),
    prisma.orm.public.Question.aggregate((agg) => ({ total: agg.count() })),
    prisma.orm.public.Violation.aggregate((agg) => ({ total: agg.count() })),
  ]);

  const now = Date.now();
  const liveSessions = exams.reduce(
    (sum, exam) =>
      sum + exam.attempts.filter((a) => a.status === "IN_PROGRESS").length,
    0
  );

  const examRows = exams.map((exam) => {
    const enrolled = exam.attempts.length;
    const activeNow = exam.attempts.filter(
      (a) => a.status === "IN_PROGRESS"
    ).length;
    const flagged = exam.attempts.reduce(
      (sum, a) => sum + a.violations.length,
      0
    );

    let statusLabel = "DRAFT";
    let badgeVariant: "success" | "info" | "neutral" = "neutral";
    if (exam.isPublished) {
      if (exam.startAt && now < exam.startAt.getTime()) {
        statusLabel = "SCHEDULED";
        badgeVariant = "info";
      } else if (exam.endsAt && now > exam.endsAt.getTime()) {
        statusLabel = "ENDED";
        badgeVariant = "neutral";
      } else {
        statusLabel = "LIVE";
        badgeVariant = "success";
      }
    }

    return {
      id: exam.id,
      title: exam.title,
      enrolled,
      activeNow,
      flagged,
      statusLabel,
      badgeVariant,
    };
  });

  return {
    totalCandidates: students.total,
    liveSessions,
    totalQuestions: questionCount.total,
    totalViolations: violationCount.total,
    examRows,
  };
}
