import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/api-auth";
import { getStudentExamCatalog } from "@/lib/exam-data";

export async function GET() {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const exams = await getStudentExamCatalog(auth.user.id);
  return NextResponse.json({ exams });
}
