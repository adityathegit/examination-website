import { z } from "zod";
import { NextResponse } from "next/server";
import prisma from "../../../../../prisma/db";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";

const schema = z.object({
    name: z.string().min(2),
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
    if(!parsed.success) return NextResponse.json({ error: "Invalid Input (name min 2 chars, valid email, password min 8 chars)" }, { status: 400 });
    const name = parsed.data.name.trim();
    const email = parsed.data.email.trim().toLowerCase();
    const { password } = parsed.data;

    if(await prisma.orm.public.User.whereUnique({ email }).first()) 
        return NextResponse.json({ error: "Email Already Registered" }, { status: 409 });
    
    const user = await prisma.orm.public.User.create({
        name, 
        email, 
        passwordHash: await bcrypt.hash(password, 12) 
    });
    await createSession({ userId: user.id, role: user.role });

    return NextResponse.json({ ok: true, role: user.role });
}