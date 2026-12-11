"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function LoginPage() {
    const router = useRouter();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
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
            }

            if (data.role === "STUDENT") {
                router.push("/dashboard");
            }
            else if (data.role === "ADMIN" || data.role === "INSTRUCTOR") {
                router.push("/admin/dashboard");
            }
            else {
                setError("Unauthorized Role");
                return;
            }

            router.refresh();
        } catch {
            setError("Unable to sign in. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-bold text-slate-900">Sign In</h1>
                <p className="text-xs text-slate-600">Enter your credentials to access the exam portal</p>
            </div>

            {error && (
                <div className="border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {error}
                </div>
            )}

            <form onSubmit={ handleSubmit } className="space-y-4">
                <Input
                    type="email"
                    name="email"
                    label="Email"
                    placeholder="student@example.com"
                    required
                />
                <Input
                    type="password"
                    name="password"
                    label="Password"
                    placeholder="••••••••"
                    minLength={8}
                    required
                />
                <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Signing In..." : "Login"}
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