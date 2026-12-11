import { Role, SessionPayload } from "@/types/user";
import { SignJWT, jwtVerify } from "jose";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import prisma from "../../prisma/db";

const alg = 'HS256';

const secretKey = process.env.SESSION_SECRET;
if(!secretKey) 
    throw new Error("SESSION_SECRET environment variable is not set");
const secret = new TextEncoder().encode(secretKey);

const cookie = "session";
const maxAge = 60 * 60 * 8;

export function isAdminRole(role: Role): boolean {
    return role === "ADMIN" || role === "INSTRUCTOR";
}

export async function verifyToken(jwtToken?: string): Promise<SessionPayload | null> {
    if(!jwtToken) return null;
    try {
        const { payload } = await jwtVerify(jwtToken, secret);
        return { userId: payload.userId as string, role: payload.role as Role}
    } catch {
        return null;
    }
}

export async function createSession(payload: SessionPayload) {
    const jwtToken = await new SignJWT({ ...payload })
        .setProtectedHeader({ alg })
        .setIssuedAt()
        .setExpirationTime('8h')
        .sign(secret)
    const store = await cookies();
    store.set(cookie, jwtToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: maxAge,
        secure: process.env.NODE_ENV === "production"
    });
}

export async function destroySession() {
    (await cookies()).delete(cookie);
}

export const destorySession = destroySession;

export async function getSession() {
    return verifyToken(((await cookies()).get(cookie)?.value));
}

export async function getCurrentUser() {
    const session = await getSession();
    if (!session) return null;
    return prisma.orm.public.User
        .whereUnique({ id: session.userId })
        .select("id", "name", "email", "role")
        .first();
}

export async function requireUser(roles?: Role[]) {
    const session = await getSession();
    if(!session) redirect("/login");
    if(roles && !roles.includes(session.role)) {
        redirect(isAdminRole(session.role) ? "/admin/dashboard" : "/dashboard");
    }
    return session;
}
