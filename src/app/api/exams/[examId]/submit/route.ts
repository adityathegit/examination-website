import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-auth";
import { finalizeAttempt } from "@/lib/attempts";
import prisma from "../../../../../../prisma/db";

export async function POST(
  _req: Request,
  ctx: RouteContext<"/api/exams/[examId]/submit">
) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const { examId } = await ctx.params;

  const attempt = await prisma.orm.public.Attempt
    .where({ userId: auth.user.id, examId })
    .first();

  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }

  const finalized = await finalizeAttempt(attempt.id, auth.user.id);
  return NextResponse.json({
    ok: true,
    attemptId: finalized?.id ?? attempt.id,
    score: finalized?.score ?? 0,
    status: finalized?.status ?? "SUBMITTED",
  });
}
