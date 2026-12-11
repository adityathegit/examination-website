import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/api-auth";
import prisma from "../../../../../../../prisma/db";

const assignSchema = z.object({
  questionIds: z.array(z.string().min(1)).min(1),
});

const removeSchema = z.object({
  questionId: z.string().min(1),
});

export async function POST(
  req: Request,
  ctx: RouteContext<"/api/admin/exams/[examId]/questions">
) {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;

  const { examId } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = assignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid questionIds" }, { status: 400 });
  }

  const exam = await prisma.orm.public.Exam
    .where({ id: examId })
    .include("questions")
    .first();
  if (!exam) {
    return NextResponse.json({ error: "Exam not found" }, { status: 404 });
  }

  const existingIds = new Set(exam.questions.map((eq) => eq.questionId));
  let nextOrder = exam.questions.reduce((max, eq) => Math.max(max, eq.order), 0);

  const toInsert = parsed.data.questionIds
    .filter((qid) => !existingIds.has(qid))
    .map((questionId) => ({
      examId,
      questionId,
      order: ++nextOrder,
    }));

  if (toInsert.length > 0) {
    await prisma.orm.public.ExamQuestion.createAll(toInsert);
  }

  return NextResponse.json({ added: toInsert.length });
}

export async function DELETE(
  req: Request,
  ctx: RouteContext<"/api/admin/exams/[examId]/questions">
) {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;

  const { examId } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = removeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid questionId" }, { status: 400 });
  }

  const deleted = await prisma.orm.public.ExamQuestion
    .where({ examId, questionId: parsed.data.questionId })
    .delete();

  if (!deleted) {
    return NextResponse.json(
      { error: "Question not assigned to exam" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
