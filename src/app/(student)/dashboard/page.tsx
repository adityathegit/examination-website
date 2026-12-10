"use client"

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function StudentDashboard() {
    const [message, setMessage] = useState("");
    const router = useRouter();

    const handleLogout = async () => {
        setMessage("");
        const res = await fetch("/api/auth/logout", {
            method: "POST",
        })
        const data = await res.json();
        if(res.ok) setMessage("Logout Successfully");
        router.push("/login")
    }

    return (
        <>
            <button onClick={handleLogout} className="w-30 rounded bg-blue-600 p-2 text-white cursor-pointer">Logout</button>
            {message && <p className="text-sm text-red-600">{message}</p>}
        </>
    );
}