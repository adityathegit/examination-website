import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/api-auth";
import prisma from "../../../../../prisma/db";

const optionSchema = z.object({
  text: z.string().trim().min(1),
  isCorrect: z.boolean(),
});

const createQuestionSchema = z.object({
  type: z.enum(["MCQ_SINGLE", "MCQ_MULTI", "CODING"]),
  text: z.string().trim().min(3),
  marks: z.coerce.number().int().min(1).max(100).default(4),
  tags: z.array(z.string().trim().min(1)).default(["General"]),
  codeStub: z.string().nullable().optional(),
  options: z.array(optionSchema).default([]),
});

export async function GET(req: Request) {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim().toLowerCase() ?? "";

  const allQuestions = await prisma.orm.public.Question
    .include("options")
    .all();

  const filtered = search
    ? allQuestions.filter(
        (q) =>
          q.text.toLowerCase().includes(search) ||
          q.tags.some((t) => t.toLowerCase().includes(search))
      )
    : allQuestions;

  return NextResponse.json({
    questions: filtered.map((q) => ({
      id: q.id,
      type: q.type,
      text: q.text,
      marks: q.marks,
      tags: q.tags,
      codeStub: q.codeStud,
      options: q.options,
    })),
  });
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

  const parsed = createQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid question payload" },
      { status: 400 }
    );
  }

  const { type, text, marks, tags, codeStub, options } = parsed.data;

  if (type === "MCQ_SINGLE" || type === "MCQ_MULTI") {
    if (options.length < 2) {
      return NextResponse.json(
        { error: "MCQ questions require at least 2 options" },
        { status: 400 }
      );
    }
    const correctCount = options.filter((o) => o.isCorrect).length;
    if (type === "MCQ_SINGLE" && correctCount !== 1) {
      return NextResponse.json(
        { error: "Single-choice MCQ must have exactly 1 correct option" },
        { status: 400 }
      );
    }
    if (type === "MCQ_MULTI" && correctCount < 1) {
      return NextResponse.json(
        { error: "Multi-choice MCQ must have at least 1 correct option" },
        { status: 400 }
      );
    }
  }

  const question = await prisma.orm.public.Question.create({
    type,
    text,
    marks,
    tags: tags.length > 0 ? tags : ["General"],
    codeStud: type === "CODING" ? codeStub ?? "" : null,
    ...(options.length > 0
      ? {
          options: (opts) =>
            opts.create(
              options.map((o) => ({
                text: o.text,
                isCorrect: o.isCorrect,
              }))
            ),
        }
      : {}),
  });

  const full = await prisma.orm.public.Question
    .where({ id: question.id })
    .include("options")
    .first();

  return NextResponse.json(
    {
      question: full
        ? {
            id: full.id,
            type: full.type,
            text: full.text,
            marks: full.marks,
            tags: full.tags,
            codeStub: full.codeStud,
            options: full.options,
          }
        : null,
    },
    { status: 201 }
  );
}
