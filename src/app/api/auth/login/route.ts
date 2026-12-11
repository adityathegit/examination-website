import { z } from "zod";
import { NextResponse } from "next/server";
import prisma from "../../../../../prisma/db";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";

const schema = z.object({
    email: z.email(),
    password: z.string().min(8)
});

export async function POST(req: Request) {
    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid Input" }, { status: 400 });

    const email = parsed.data.email.trim().toLowerCase();
    const { password } = parsed.data;

    const user = await prisma.orm.public.User.whereUnique({ email }).first();
    if (!user || !await bcrypt.compare(password, user.passwordHash))
        return NextResponse.json({ error: "Invalid Credentials" }, { status: 401 });

    await createSession({ userId: user.id, role: user.role });
    return NextResponse.json({ ok: true, role: user.role });
}