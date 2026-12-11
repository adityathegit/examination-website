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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const pos = Number(positiveMarks);
      const neg = Number(negativeMarks);
      const negativeRatio = pos > 0 ? Math.round((neg / pos) * 10000) / 10000 : 0;

      const res = await fetch("/api/admin/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: subject,
          durationMin: Number(duration),
          negativeMarking: negativeRatio,
          isPublished: false,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create examination");
        return;
      }

      router.push(`/admin/exams/${data.exam.id}`);
    } catch {
      setError("Failed to create examination. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl border border-slate-300 bg-white">
      <div className="border-b border-slate-300 bg-slate-100 px-6 py-4">
        <h1 className="text-lg font-bold text-slate-900">
          Create New Examination
        </h1>
        <p className="text-xs text-slate-600">
          Define exam timing, marking rules, and proctoring constraints
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-6">
        {error && (
          <div className="border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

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
            min="1"
            label="Duration (Minutes)"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
          />
          <Input
            id="positiveMarks"
            type="number"
            step="0.5"
            min="0.5"
            label="Default +Marks"
            value={positiveMarks}
            onChange={(e) => setPositiveMarks(e.target.value)}
            required
          />
          <Input
            id="negativeMarks"
            type="number"
            step="0.25"
            min="0"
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
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? "Creating..." : "Create & Add Questions"}
          </Button>
        </div>
      </form>
    </div>
  );
}
