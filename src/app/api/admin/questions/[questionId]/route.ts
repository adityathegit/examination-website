import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/api-auth";
import prisma from "../../../../../../prisma/db";

const updateQuestionSchema = z.object({
  type: z.enum(["MCQ_SINGLE", "MCQ_MULTI", "CODING"]).optional(),
  text: z.string().trim().min(3).optional(),
  marks: z.coerce.number().int().min(1).max(100).optional(),
  tags: z.array(z.string().trim().min(1)).optional(),
  codeStub: z.string().nullable().optional(),
  options: z
    .array(
      z.object({
        text: z.string().trim().min(1),
        isCorrect: z.boolean(),
      })
    )
    .optional(),
});

export async function PATCH(
  req: Request,
  ctx: RouteContext<"/api/admin/questions/[questionId]">
) {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;

  const { questionId } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const existing = await prisma.orm.public.Question
    .where({ id: questionId })
    .first();
  if (!existing) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const d = parsed.data;
  const nextType = d.type ?? existing.type;

  if (d.options) {
    if (nextType === "MCQ_SINGLE" || nextType === "MCQ_MULTI") {
      if (d.options.length < 2) {
        return NextResponse.json(
          { error: "MCQ questions require at least 2 options" },
          { status: 400 }
        );
      }
      const correctCount = d.options.filter((o) => o.isCorrect).length;
      if (nextType === "MCQ_SINGLE" && correctCount !== 1) {
        return NextResponse.json(
          { error: "Single-choice MCQ must have exactly 1 correct option" },
          { status: 400 }
        );
      }
      if (nextType === "MCQ_MULTI" && correctCount < 1) {
        return NextResponse.json(
          { error: "Multi-choice MCQ must have at least 1 correct option" },
          { status: 400 }
        );
      }
    }
  }

  await prisma.orm.public.Question.where({ id: questionId }).update({
    ...(d.type !== undefined ? { type: d.type } : {}),
    ...(d.text !== undefined ? { text: d.text } : {}),
    ...(d.marks !== undefined ? { marks: d.marks } : {}),
    ...(d.tags !== undefined ? { tags: d.tags } : {}),
    ...(d.codeStub !== undefined ? { codeStud: d.codeStub } : {}),
  });

  if (d.options) {
    await prisma.orm.public.Option.where({ questionId }).deleteAll();
    if (d.options.length > 0 && nextType !== "CODING") {
      await prisma.orm.public.Option.createAll(
        d.options.map((o) => ({
          questionId,
          text: o.text,
          isCorrect: o.isCorrect,
        }))
      );
    }
  }

  const updated = await prisma.orm.public.Question
    .where({ id: questionId })
    .include("options")
    .first();

  return NextResponse.json({
    question: updated
      ? {
          id: updated.id,
          type: updated.type,
          text: updated.text,
          marks: updated.marks,
          tags: updated.tags,
          codeStub: updated.codeStud,
          options: updated.options,
        }
      : null,
  });
}

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/admin/questions/[questionId]">
) {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;

  const { questionId } = await ctx.params;

  await prisma.orm.public.ExamQuestion.where({ questionId }).deleteAll();

  const deleted = await prisma.orm.public.Question
    .where({ id: questionId })
    .delete();

  if (!deleted) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
