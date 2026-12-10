import { destorySession } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST() {
    await destorySession();
    return NextResponse.json({ ok: true })
}