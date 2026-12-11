import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/api-auth";
import { assertAttemptOpen } from "@/lib/attempts";
import prisma from "../../../../../../prisma/db";

const saveAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedOptionIds: z.array(z.string()).default([]),
  codeAnswer: z.string().nullable().optional(),
});

export async function PUT(
  req: Request,
  ctx: RouteContext<"/api/exams/[examId]/answer">
) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const { examId } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = saveAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid answer input" }, { status: 400 });
  }

  const attempt = await prisma.orm.public.Attempt
    .where({ userId: auth.user.id, examId })
    .first();
  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }

  try {
    await assertAttemptOpen(attempt.id, auth.user.id);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Attempt Closed" },
      { status: 409 }
    );
  }

  const examQuestion = await prisma.orm.public.ExamQuestion
    .where({ examId, questionId: parsed.data.questionId })
    .first();
  if (!examQuestion) {
    return NextResponse.json(
      { error: "Question does not belong to this exam" },
      { status: 400 }
    );
  }

  await prisma.orm.public.Answer.upsert({
    create: {
      attemptId: attempt.id,
      questionId: parsed.data.questionId,
      selectedOptionIds: parsed.data.selectedOptionIds,
      codeAnswer: parsed.data.codeAnswer ?? null,
    },
    update: {
      selectedOptionIds: parsed.data.selectedOptionIds,
      codeAnswer: parsed.data.codeAnswer ?? null,
    },
    conflictOn: {
      attemptId: attempt.id,
      questionId: parsed.data.questionId,
    },
  });

  return NextResponse.json({ ok: true });
}
