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
    const parsed = schema.safeParse(await req.json());
    if(!parsed.success) return NextResponse.json({ error: "Invalid Input" }, { status: 400 });
    const { name, email, password } = parsed.data;

    if(await prisma.orm.public.User.whereUnique({ email }).first()) 
        return NextResponse.json({
            error: "Email Already Registered",
            status: 409
        })
    
    const user = await prisma.orm.public.User.create({
        name, 
        email, 
        passwordHash: await bcrypt.hash(password, 12) 
    });
    await createSession({ userId: user.id, role: user.role });

    return NextResponse.json({ ok: true })
}