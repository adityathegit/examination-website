"use client"

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
    const router = useRouter();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const form = new FormData(e.currentTarget);
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(form))
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || "Registration failed");
                return;
            }
            router.push("/dashboard");
            router.refresh();
        } catch {
            setError("Unable to register. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-bold text-slate-900">Create Account</h1>
                <p className="text-xs text-slate-600">Register as a candidate for upcoming examinations</p>
            </div>

            {error && (
                <div className="border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    name="name"
                    label="Full Name"
                    placeholder="Aarav Sharma"
                    minLength={2}
                    required
                />
                <Input
                    name="email"
                    type="email"
                    label="Email Address"
                    placeholder="aarav@example.com"
                    required
                />
                <Input
                    name="password"
                    type="password"
                    label="Password"
                    placeholder="••••••••"
                    minLength={8}
                    required
                />
                <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Creating Account..." : "Register"}
                </Button>
            </form>
            <p className="text-center text-xs text-slate-600">
                Already registered?{" "}
                <Link href="/login" className="font-semibold text-blue-600 hover:underline">
                    Sign In
                </Link>
            </p>
        </div>
    );
}