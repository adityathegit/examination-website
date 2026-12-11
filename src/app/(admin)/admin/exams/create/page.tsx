"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function CreateExamPage() {
    const router = useRouter();
    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [duration, setDuration] = useState("180");
    const [positiveMarks, setPositiveMarks] = useState("4");
    const [negativeMarks, setNegativeMarks] = useState("1");

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        router.push("/admin/dashboard");
    }

    return (
        <div className="mx-auto max-w-3xl border border-slate-300 bg-white">
            <div className="border-b border-slate-300 bg-slate-100 px-6 py-4">
                <h1 className="text-lg font-bold text-slate-900">Create New Examination</h1>
                <p className="text-xs text-slate-600">Define exam timing, marking rules, and proctoring constraints</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
                <Input
                    id="title"
                    label="Exam Title"
                    placeholder="e.g., All-India Mock Test 02 (PCM)"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <Input
                    id="subject"
                    label="Subjects / Sections (Comma Separated)"
                    placeholder="Physics, Chemistry, Mathematics"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                        id="duration"
                        type="number"
                        label="Duration (Minutes)"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        required
                    />
                    <Input
                        id="positiveMarks"
                        type="number"
                        step="0.5"
                        label="Default +Marks"
                        value={positiveMarks}
                        onChange={(e) => setPositiveMarks(e.target.value)}
                        required
                    />
                    <Input
                        id="negativeMarks"
                        type="number"
                        step="0.25"
                        label="Default -Negative"
                        value={negativeMarks}
                        onChange={(e) => setNegativeMarks(e.target.value)}
                        required
                    />
                </div>
                <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                    <Button type="button" variant="ghost" onClick={() => router.back()}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary">
                        Create & Add Questions
                    </Button>
                </div>
            </form>
        </div>
    );
}
