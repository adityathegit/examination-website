"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function LoginPage() {
    const router = useRouter();
    const [error, setError] = useState("");

    async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        const form = new FormData(e.currentTarget);
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(form))
        });
        const data = await res.json();
        if (!res.ok) {
            setError(data.error || "Invalid Credentials");
            return;
        };

        if (data.role === "STUDENT") {
            router.push("/dashboard");
        }
        else if (data.role === "ADMIN") {
            router.push("/admin/dashboard");
        }
        else {
            setError("Unauthorized  Role");
            return;
        }

        router.refresh();
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-bold text-slate-900">Sign In</h1>
                <p className="text-xs text-slate-600">Enter your credentials to access the exam portal</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    id="email"
                    type="email"
                    label="Email"
                    placeholder="student@example.com"
                    required
                />
                <Input
                    id="password"
                    type="password"
                    label="Password"
                    placeholder="••••••••"
                    required
                />
                <Button type="submit" className="w-full">
                    Login
                </Button>
            </form>

            <p className="text-center text-xs text-slate-600">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="font-semibold text-blue-600 hover:underline">
                    Register
                </Link>
            </p>
        </div>
    );
}