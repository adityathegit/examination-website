import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/api-auth";
import prisma from "../../../../../prisma/db";

const createExamSchema = z.object({
  title: z.string().trim().min(2),
  description: z.string().trim().optional(),
  durationMin: z.coerce.number().int().min(1).max(600),
  negativeMarking: z.coerce.number().min(0).max(5).default(0),
  isPublished: z.boolean().optional().default(false),
  startAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
});

export async function GET() {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;

  const exams = await prisma.orm.public.Exam
    .include("questions", (eq) => eq.include("question"))
    .include("attempts", (a) => a.include("violations"))
    .all();

  const payload = exams.map((exam) => {
    const totalMarks = exam.questions.reduce(
      (sum, eq) => sum + (eq.question?.marks ?? 0),
      0
    );
    const activeNow = exam.attempts.filter(
      (a) => a.status === "IN_PROGRESS"
    ).length;
    const flagged = exam.attempts.reduce(
      (sum, a) => sum + a.violations.length,
      0
    );

    return {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      durationMin: exam.durationMin,
      negativeMarking: exam.negativeMarking,
      isPublished: exam.isPublished,
      startAt: exam.startAt,
      endsAt: exam.endsAt,
      questionCount: exam.questions.length,
      totalMarks,
      enrolled: exam.attempts.length,
      activeNow,
      flagged,
    };
  });

  return NextResponse.json({ exams: payload });
}

export async function POST(req: Request) {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createExamSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid exam input" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const startAt = data.startAt ? new Date(data.startAt) : null;
  const endsAt = data.endsAt ? new Date(data.endsAt) : null;

  if (startAt && endsAt && endsAt <= startAt) {
    return NextResponse.json(
      { error: "End time must be after start time" },
      { status: 400 }
    );
  }

  const exam = await prisma.orm.public.Exam.create({
    title: data.title,
    description: data.description || null,
    durationMin: data.durationMin,
    negativeMarking: data.negativeMarking,
    isPublished: data.isPublished,
    startAt,
    endsAt,
  });

  return NextResponse.json({ exam }, { status: 201 });
}
