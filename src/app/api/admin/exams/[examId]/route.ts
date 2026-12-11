import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/api-auth";
import prisma from "../../../../../../prisma/db";

const updateExamSchema = z.object({
  title: z.string().trim().min(2).optional(),
  description: z.string().trim().nullable().optional(),
  durationMin: z.coerce.number().int().min(1).max(600).optional(),
  negativeMarking: z.coerce.number().min(0).max(5).optional(),
  isPublished: z.boolean().optional(),
  startAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
});

export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/admin/exams/[examId]">
) {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;

  const { examId } = await ctx.params;

  const exam = await prisma.orm.public.Exam
    .where({ id: examId })
    .include("questions", (eq) =>
      eq.orderBy((item) => item.order.asc()).include("question", (q) => q.include("options"))
    )
    .first();

  if (!exam) {
    return NextResponse.json({ error: "Exam not found" }, { status: 404 });
  }

  const assignedQuestions = exam.questions
    .filter((eq) => eq.question !== null)
    .map((eq) => ({
      id: eq.question!.id,
      order: eq.order,
      type: eq.question!.type,
      text: eq.question!.text,
      marks: eq.question!.marks,
      tags: eq.question!.tags,
      section: eq.question!.tags[0] ?? "General",
      options: eq.question!.options,
    }));

  return NextResponse.json({
    exam: {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      durationMin: exam.durationMin,
      negativeMarking: exam.negativeMarking,
      isPublished: exam.isPublished,
      startAt: exam.startAt,
      endsAt: exam.endsAt,
    },
    assignedQuestions,
  });
}

export async function PATCH(
  req: Request,
  ctx: RouteContext<"/api/admin/exams/[examId]">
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

  const parsed = updateExamSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid exam update" }, { status: 400 });
  }

  const existing = await prisma.orm.public.Exam.where({ id: examId }).first();
  if (!existing) {
    return NextResponse.json({ error: "Exam not found" }, { status: 404 });
  }

  const d = parsed.data;
  const startAt =
    d.startAt === undefined ? existing.startAt : d.startAt ? new Date(d.startAt) : null;
  const endsAt =
    d.endsAt === undefined ? existing.endsAt : d.endsAt ? new Date(d.endsAt) : null;

  if (startAt && endsAt && endsAt <= startAt) {
    return NextResponse.json(
      { error: "End time must be after start time" },
      { status: 400 }
    );
  }

  const updated = await prisma.orm.public.Exam
    .where({ id: examId })
    .update({
      ...(d.title !== undefined ? { title: d.title } : {}),
      ...(d.description !== undefined ? { description: d.description } : {}),
      ...(d.durationMin !== undefined ? { durationMin: d.durationMin } : {}),
      ...(d.negativeMarking !== undefined
        ? { negativeMarking: d.negativeMarking }
        : {}),
      ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
      ...(d.startAt !== undefined ? { startAt } : {}),
      ...(d.endsAt !== undefined ? { endsAt } : {}),
    });

  return NextResponse.json({ exam: updated });
}

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/admin/exams/[examId]">
) {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;

  const { examId } = await ctx.params;

  await prisma.orm.public.Attempt.where({ examId }).deleteAndCount();

  const deleted = await prisma.orm.public.Exam.where({ id: examId }).delete();
  if (!deleted) {
    return NextResponse.json({ error: "Exam not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
