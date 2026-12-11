"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { DeleteExamButton } from "../../_components/DeleteExamButton";

type AssignedQuestion = {
  id: string;
  order: number;
  type: "MCQ_SINGLE" | "MCQ_MULTI" | "CODING";
  section: string;
  text: string;
  marks: number;
};

type BankQuestion = {
  id: string;
  type: "MCQ_SINGLE" | "MCQ_MULTI" | "CODING";
  text: string;
  marks: number;
  tags: string[];
};

export default function EditExamPage() {
  const params = useParams<{ examId: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("180");
  const [negativeMarking, setNegativeMarking] = useState("0.25");
  const [isPublished, setIsPublished] = useState(false);
  const [assignedQuestions, setAssignedQuestions] = useState<AssignedQuestion[]>([]);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [bankQuestions, setBankQuestions] = useState<BankQuestion[]>([]);
  const [bankSearch, setBankSearch] = useState("");
  const [selectedImportIds, setSelectedImportIds] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);

  const loadExam = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/exams/${params.examId}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load examination");
        return;
      }
      setTitle(data.exam.title);
      setDescription(data.exam.description ?? "");
      setDuration(String(data.exam.durationMin));
      setNegativeMarking(String(data.exam.negativeMarking));
      setIsPublished(Boolean(data.exam.isPublished));
      setAssignedQuestions(data.assignedQuestions ?? []);
    } catch {
      setError("Failed to load examination");
    } finally {
      setLoading(false);
    }
  }, [params.examId]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch(`/api/admin/exams/${params.examId}`);
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error || "Failed to load examination");
          return;
        }
        setTitle(data.exam.title);
        setDescription(data.exam.description ?? "");
        setDuration(String(data.exam.durationMin));
        setNegativeMarking(String(data.exam.negativeMarking));
        setIsPublished(Boolean(data.exam.isPublished));
        setAssignedQuestions(data.assignedQuestions ?? []);
      } catch {
        if (active) setError("Failed to load examination");
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [params.examId]);

  async function handleSaveChanges() {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/exams/${params.examId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || null,
          durationMin: Number(duration),
          negativeMarking: Number(negativeMarking),
          isPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save changes");
        return;
      }
      setMessage("Changes saved.");
    } catch {
      setError("Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveQuestion(questionId: string) {
    setError("");
    try {
      const res = await fetch(`/api/admin/exams/${params.examId}/questions`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to remove question");
        return;
      }
      setAssignedQuestions((prev) => prev.filter((q) => q.id !== questionId));
    } catch {
      setError("Failed to remove question");
    }
  }

  async function openImportModal() {
    setIsImportOpen(true);
    setSelectedImportIds([]);
    setBankSearch("");
    try {
      const res = await fetch("/api/admin/questions");
      const data = await res.json();
      if (res.ok) {
        setBankQuestions(data.questions ?? []);
      }
    } catch {
      // Keep empty list
    }
  }

  async function handleImportSelected() {
    if (selectedImportIds.length === 0) {
      setIsImportOpen(false);
      return;
    }
    setImporting(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/exams/${params.examId}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionIds: selectedImportIds }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to import questions");
        return;
      }
      setIsImportOpen(false);
      await loadExam();
    } catch {
      setError("Failed to import questions");
    } finally {
      setImporting(false);
    }
  }

  const assignedSet = new Set(assignedQuestions.map((q) => q.id));
  const availableBank = bankQuestions.filter(
    (q) =>
      !assignedSet.has(q.id) &&
      (q.text.toLowerCase().includes(bankSearch.toLowerCase()) ||
        q.tags.some((t) =>
          t.toLowerCase().includes(bankSearch.toLowerCase())
        ))
  );

  if (loading) {
    return (
      <div className="border border-slate-300 bg-white p-6 text-xs text-slate-500">
        Loading examination configuration...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-slate-300 bg-white p-6">
        <div>
          <span className="text-xs font-semibold uppercase text-slate-500">
            Exam ID: {params.examId}
          </span>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-slate-900">
              Configure Examination
            </h1>
            <Badge variant={isPublished ? "success" : "neutral"}>
              {isPublished ? "PUBLISHED" : "DRAFT"}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={() => router.push("/admin/dashboard")}
          >
            Back
          </Button>
          <DeleteExamButton
            examId={params.examId}
            examTitle={title || "this examination"}
            size="md"
            redirectTo="/admin/dashboard"
          />
          <Button
            variant="primary"
            onClick={handleSaveChanges}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="border border-red-300 bg-red-50 px-4 py-2 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 border border-slate-300 bg-white p-6 sm:grid-cols-2">
        <Input
          id="title"
          label="Exam Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Input
          id="duration"
          type="number"
          min="1"
          label="Duration (Minutes)"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
        <Input
          id="description"
          label="Subjects / Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <Input
          id="negativeMarking"
          type="number"
          step="0.05"
          min="0"
          label="Negative Marking Ratio (e.g. 0.25)"
          value={negativeMarking}
          onChange={(e) => setNegativeMarking(e.target.value)}
        />
        <div className="sm:col-span-2 pt-2">
          <label className="flex cursor-pointer items-center gap-2.5 select-none">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Publish Examination (Visible to Students)
            </span>
          </label>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Assigned Questions ({assignedQuestions.length})
          </h2>
          <Button size="sm" variant="secondary" onClick={openImportModal}>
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
              {assignedQuestions.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-xs text-slate-500"
                  >
                    No questions assigned yet. Click &quot;+ Import from Question Bank&quot; to add questions.
                  </td>
                </tr>
              ) : (
                assignedQuestions.map((q) => (
                  <tr key={q.id}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {q.id.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="info">{q.section}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-900">{q.text}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      +{q.marks}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleRemoveQuestion(q.id)}
                      >
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        isOpen={isImportOpen}
        title="Import from Question Bank"
        onClose={() => setIsImportOpen(false)}
        onConfirm={handleImportSelected}
        confirmLabel={importing ? "Importing..." : `Import Selected (${selectedImportIds.length})`}
      >
        <div className="space-y-4">
          <Input
            placeholder="Filter by keyword or subject..."
            value={bankSearch}
            onChange={(e) => setBankSearch(e.target.value)}
          />
          <div className="max-h-72 space-y-2 overflow-y-auto border border-slate-200 p-2">
            {availableBank.length === 0 ? (
              <p className="p-3 text-center text-xs text-slate-500">
                No unassigned questions available.
              </p>
            ) : (
              availableBank.map((q) => {
                const checked = selectedImportIds.includes(q.id);
                return (
                  <label
                    key={q.id}
                    className="flex cursor-pointer items-start gap-3 border border-slate-200 bg-slate-50 p-2.5 text-xs hover:bg-slate-100"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedImportIds((prev) =>
                          checked
                            ? prev.filter((id) => id !== q.id)
                            : [...prev, q.id]
                        )
                      }
                      className="mt-0.5 h-4 w-4 accent-blue-600"
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-700">
                          {q.tags[0] ?? "General"} • {q.type}
                        </span>
                        <span className="font-bold text-slate-900">
                          +{q.marks}
                        </span>
                      </div>
                      <p className="text-slate-800">{q.text}</p>
                    </div>
                  </label>
                );
              })
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
