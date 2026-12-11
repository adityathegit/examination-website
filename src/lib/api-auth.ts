import { NextResponse } from "next/server";
import { getSession, isAdminRole } from "@/lib/auth";
import prisma from "../../prisma/db";

export async function requireApiAuth() {
  const session = await getSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    } as const;
  }

  const user = await prisma.orm.public.User
    .whereUnique({ id: session.userId })
    .select("id", "name", "email", "role")
    .first();

  if (!user) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    } as const;
  }

  return { session, user } as const;
}

export async function requireApiAdmin() {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth;

  if (!isAdminRole(auth.user.role)) {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    } as const;
  }

  return auth;
}
