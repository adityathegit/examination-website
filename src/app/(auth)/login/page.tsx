"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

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
        if(!res.ok) { 
            setError(data.error || "Invalid Credentials");
            return;
        };

        if(data.role === "STUDENT") {
            router.push("/dashboard");
        }
        else if(data.role === "ADMIN") {
            router.push("/admin/dashboard");
        }
        else {
            setError("Unauthorized  Role");
            return;
        }
        
        router.refresh();
    }

    return(
        <form onSubmit={ handleSubmit } className="space-y-4">
            <h1 className="text-2xl font-semibold text-black">Sign in</h1>
            <input name="email" type="email" placeholder="Email" className="w-full rounded border p-2" />
            <input name="password" type="password" placeholder="Password" className="w-full rounded border p-2" />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button className="w-full rounded bg-blue-600 p-2 text-white cursor-pointer">Login</button>
        </form>
    );
}