"use client"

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
        if(!res.ok) return setError(data.error);
        router.push("/dashboard");
        router.refresh();
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h1 className="text-2xl font-semibold">Sign in</h1>
            <input name="name" type="text" required placeholder="Name" className="w-full rounded border p-2" />
            <input name="email" type="email" required placeholder="Email" className="w-full rounded border p-2" />
            <input name="password" type="password" required placeholder="Password" className="w-full rounded
 border p-2" />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button className="w-full rounded bg-blue-600 p-2 text-white">Register</button>
        </form>
    );
}