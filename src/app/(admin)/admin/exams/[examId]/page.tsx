"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const assignedQuestions = [
  { id: "q1", section: "Physics", text: "What is the dimensional formula of Planck's constant?", marks: 4 },
  { id: "q2", section: "Chemistry", text: "What is the pH of a neutral aqueous solution at 25°C?", marks: 4 },
  { id: "q3", section: "Mathematics", text: "What is the derivative of sin(x) with respect to x?", marks: 4 },
];

export default function EditExamPage() {
  const params = useParams<{ examId: string }>();
  const router = useRouter();
  const [title, setTitle] = useState("All-India Mock Test 01 (PCM)");
  const [duration, setDuration] = useState("180");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-slate-300 bg-white p-6">
        <div>
          <span className="text-xs font-semibold uppercase text-slate-500">Exam ID: {params.examId}</span>
          <h1 className="text-xl font-bold text-slate-900">Configure Examination</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => router.push("/admin/dashboard")}>
            Back
          </Button>
          <Button variant="primary" onClick={() => router.push("/admin/dashboard")}>
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 border border-slate-300 bg-white p-6 sm:grid-cols-2">
        <Input id="title" label="Exam Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Input
          id="duration"
          type="number"
          label="Duration (Minutes)"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Assigned Questions ({assignedQuestions.length})
          </h2>
          <Button size="sm" variant="secondary">
            + Import from Question Bank
          </Button>
        </div>

        <div className="border border-slate-300 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Section</th>
                <th className="px-4 py-3">Question</th>
                <th className="px-4 py-3">Marks</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {assignedQuestions.map((q) => (
                <tr key={q.id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{q.id}</td>
                  <td className="px-4 py-3">
                    <Badge variant="info">{q.section}</Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-900">{q.text}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">+{q.marks}</td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="danger">
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
