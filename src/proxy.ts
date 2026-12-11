import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./lib/auth";

const authPages = ["/login", "/register"];

export async function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const session = await verifyToken(req.cookies.get("session")?.value);
    
    const isAuthPage = authPages.some((path) => pathname.startsWith(path));
    const isAdminArea = pathname.startsWith("/admin");
    const isProtected = isAdminArea || pathname.startsWith("/dashboard") || pathname.startsWith("/exams");

    if(!session && isProtected) 
        return NextResponse.redirect(new URL("/login", req.url));

    if(session && isAuthPage) {
        const to = session.role === "STUDENT" ? "/dashboard" : "/admin/dashboard";
        return NextResponse.redirect(new URL(to, req.url));
    }
    
    if(isAdminArea && session && session.role !== "ADMIN" && session.role !== "INSTRUCTOR") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();   
}

export const config = { matcher: ["/((?!_next|api|favicon.ico|.*\\..*).*)"] };