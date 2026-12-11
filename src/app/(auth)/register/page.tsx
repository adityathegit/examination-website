"use client"

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
    const router = useRouter();
    const [error, setError] = useState("");

    async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(form))
        })
        const data = await res.json();
        if (!res.ok) return setError(data.error);
        router.push("/dashboard");
        router.refresh();
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-bold text-slate-900">Create Account</h1>
                <p className="text-xs text-slate-600">Register as a candidate for upcoming examinations</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    name="name"
                    label="Full Name"
                    placeholder="Aarav Sharma"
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
                    required
                />
                <Button type="submit" className="w-full">
                    Register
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