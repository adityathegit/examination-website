import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-auth";
import { getStudentResultData } from "@/lib/exam-data";

export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/exams/[examId]/result">
) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const { examId } = await ctx.params;
  const result = await getStudentResultData(examId, auth.user.id);

  if (!result) {
    return NextResponse.json({ error: "Result not found" }, { status: 404 });
  }

  if (result.inProgress) {
    return NextResponse.json(
      { error: "Attempt is still in progress" },
      { status: 409 }
    );
  }

  return NextResponse.json(result);
}
