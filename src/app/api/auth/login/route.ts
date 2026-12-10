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
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid Input", status: 400 });

    const { email, password } = parsed.data;

    const user = await prisma.orm.public.User.whereUnique({ email }).first();
    if (!user || !await bcrypt.compare(password, user.passwordHash))
        return NextResponse.json({ error: "Invalid Credentials", status: 401 });

    await createSession({ userId: user.id, role: user.role });
    return NextResponse.json({ ok: true, role: user.role })
}