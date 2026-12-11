import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-auth";
import { finalizeAttempt, getAttemptDeadline } from "@/lib/attempts";
import prisma from "../../../../../../prisma/db";

export async function POST(
  _req: Request,
  ctx: RouteContext<"/api/exams/[examId]/start">
) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const { examId } = await ctx.params;

  const exam = await prisma.orm.public.Exam
    .where({ id: examId, isPublished: true })
    .include("questions", (eq) =>
      eq
        .orderBy((item) => item.order.asc())
        .include("question", (q) => q.include("options"))
    )
    .first();

  if (!exam) {
    return NextResponse.json(
      { error: "Exam not found or not published" },
      { status: 404 }
    );
  }

  if (exam.questions.length === 0) {
    return NextResponse.json(
      { error: "This examination has no questions configured yet" },
      { status: 400 }
    );
  }

  let attempt = await prisma.orm.public.Attempt
    .where({ userId: auth.user.id, examId })
    .include("answers")
    .include("violations")
    .first();

  if (attempt?.status === "SUBMITTED") {
    return NextResponse.json({ alreadySubmitted: true, attemptId: attempt.id });
  }

  const now = Date.now();
  if (!attempt) {
    if (exam.startAt && now < exam.startAt.getTime()) {
      return NextResponse.json(
        { error: "This examination has not started yet" },
        { status: 403 }
      );
    }
    if (exam.endsAt && now > exam.endsAt.getTime()) {
      return NextResponse.json(
        { error: "This examination window has ended" },
        { status: 403 }
      );
    }

    try {
      await prisma.orm.public.Attempt.create({
        userId: auth.user.id,
        examId,
        status: "IN_PROGRESS",
      });
    } catch {
      // Handle concurrent start requests gracefully
    }

    attempt = await prisma.orm.public.Attempt
      .where({ userId: auth.user.id, examId })
      .include("answers")
      .include("violations")
      .first();
  }

  if (!attempt) {
    return NextResponse.json(
      { error: "Unable to initialize attempt" },
      { status: 500 }
    );
  }

  if (attempt.status === "SUBMITTED") {
    return NextResponse.json({ alreadySubmitted: true, attemptId: attempt.id });
  }

  const deadline = getAttemptDeadline(
    attempt.startedAt,
    exam.durationMin,
    exam.endsAt
  );
  const remainingSeconds = Math.max(
    0,
    Math.floor((deadline.getTime() - Date.now()) / 1000)
  );

  if (remainingSeconds <= 0) {
    await finalizeAttempt(attempt.id, auth.user.id);
    return NextResponse.json({ alreadySubmitted: true, attemptId: attempt.id });
  }

  const questions = exam.questions
    .filter((eq) => eq.question !== null)
    .map((eq, index) => {
      const q = eq.question!;
      const sectionName = q.tags[0]?.trim() || "General";
      const negativeMarks =
        Math.round(q.marks * exam.negativeMarking * 100) / 100;

      return {
        id: q.id,
        sectionId: sectionName.toLowerCase().replace(/\s+/g, "-"),
        sectionName,
        number: index + 1,
        type: q.type,
        text: q.text,
        marks: q.marks,
        negativeMarks,
        codeStub: q.codeStud,
        options: q.options.map((opt, optIdx) => ({
          id: opt.id,
          label: String.fromCharCode(65 + optIdx),
          text: opt.text,
        })),
      };
    });

  return NextResponse.json({
    alreadySubmitted: false,
    attemptId: attempt.id,
    startedAt: attempt.startedAt.toISOString(),
    deadline: deadline.toISOString(),
    remainingSeconds,
    warningsCount: attempt.violations.length,
    candidate: {
      id: auth.user.id,
      name: auth.user.name,
      email: auth.user.email,
    },
    exam: {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      durationMin: exam.durationMin,
      negativeMarking: exam.negativeMarking,
    },
    questions,
    savedAnswers: attempt.answers.map((a) => ({
      questionId: a.questionId,
      selectedOptionIds: [...a.selectedOptionIds],
      codeAnswer: a.codeAnswer ?? "",
    })),
  });
}
