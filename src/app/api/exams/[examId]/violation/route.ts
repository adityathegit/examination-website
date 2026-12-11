import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/api-auth";
import { assertAttemptOpen, finalizeAttempt } from "@/lib/attempts";
import prisma from "../../../../../../prisma/db";

const violationSchema = z.object({
  type: z.string().trim().min(1).max(64).default("TAB_SWITCH"),
});

const MAX_WARNINGS = 3;

export async function POST(
  req: Request,
  ctx: RouteContext<"/api/exams/[examId]/violation">
) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const { examId } = await ctx.params;

  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const parsed = violationSchema.safeParse(body);
  const type = parsed.success ? parsed.data.type : "TAB_SWITCH";

  const attempt = await prisma.orm.public.Attempt
    .where({ userId: auth.user.id, examId })
    .first();

  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }

  if (attempt.status === "SUBMITTED") {
    return NextResponse.json({ warningsCount: MAX_WARNINGS, autoSubmitted: true });
  }

  try {
    await assertAttemptOpen(attempt.id, auth.user.id);
  } catch {
    return NextResponse.json({ warningsCount: MAX_WARNINGS, autoSubmitted: true });
  }

  await prisma.orm.public.Violation.create({
    attemptId: attempt.id,
    type,
  });

  const allViolations = await prisma.orm.public.Violation
    .where({ attemptId: attempt.id })
    .all();

  const warningsCount = allViolations.length;
  let autoSubmitted = false;

  if (warningsCount >= MAX_WARNINGS) {
    await finalizeAttempt(attempt.id, auth.user.id);
    autoSubmitted = true;
  }

  return NextResponse.json({ warningsCount, autoSubmitted });
}
