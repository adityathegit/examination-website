"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";

type QuestionOption = {
  id: string;
  text: string;
  isCorrect: boolean;
};

type BankQuestion = {
  id: string;
  type: "MCQ_SINGLE" | "MCQ_MULTI" | "CODING";
  text: string;
  marks: number;
  tags: string[];
  codeStub: string | null;
  options: QuestionOption[];
};

type OptionDraft = {
  text: string;
  isCorrect: boolean;
};

const emptyOptions = (): OptionDraft[] => [
  { text: "", isCorrect: true },
  { text: "", isCorrect: false },
  { text: "", isCorrect: false },
  { text: "", isCorrect: false },
];

export default function QuestionBankPage() {
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newType, setNewType] = useState<"MCQ_SINGLE" | "MCQ_MULTI" | "CODING">(
    "MCQ_SINGLE"
  );
  const [newSubject, setNewSubject] = useState("Physics");
  const [newMarks, setNewMarks] = useState("4");
  const [newText, setNewText] = useState("");
  const [newCodeStub, setNewCodeStub] = useState("");
  const [newOptions, setNewOptions] = useState<OptionDraft[]>(emptyOptions);
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/admin/questions");
        const data = await res.json();
        if (active && res.ok) {
          setQuestions(data.questions ?? []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const filtered = questions.filter(
    (q) =>
      q.text.toLowerCase().includes(search.toLowerCase()) ||
      q.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  function resetModal() {
    setNewType("MCQ_SINGLE");
    setNewSubject("Physics");
    setNewMarks("4");
    setNewText("");
    setNewCodeStub("");
    setNewOptions(emptyOptions());
    setModalError("");
  }

  async function handleAddQuestion() {
    setModalError("");
    if (!newText.trim()) {
      setModalError("Question statement is required.");
      return;
    }

    const cleanedOptions =
      newType === "CODING"
        ? []
        : newOptions
            .map((o) => ({ text: o.text.trim(), isCorrect: o.isCorrect }))
            .filter((o) => o.text.length > 0);

    setSaving(true);
    try {
      const res = await fetch("/api/admin/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: newType,
          text: newText.trim(),
          marks: Number(newMarks) || 4,
          tags: [newSubject.trim() || "General"],
          codeStub: newType === "CODING" ? newCodeStub : null,
          options: cleanedOptions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || "Failed to save question");
        return;
      }
      if (data.question) {
        setQuestions((prev) => [data.question, ...prev]);
      }
      resetModal();
      setIsModalOpen(false);
    } catch {
      setModalError("Failed to save question");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteQuestion(id: string) {
    const res = await fetch(`/api/admin/questions/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Question Bank</h1>
          <p className="text-xs text-slate-600">
            Manage repository of multiple-choice and coding questions across
            subjects
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            resetModal();
            setIsModalOpen(true);
          }}
        >
          + Add Question
        </Button>
      </div>

      <div className="max-w-md">
        <Input
          placeholder="Search by keyword or subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="border border-slate-300 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Question Text</th>
              <th className="px-4 py-3">Answer</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-xs text-slate-500"
                >
                  Loading questions...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-xs text-slate-500"
                >
                  No questions found.
                </td>
              </tr>
            ) : (
              filtered.map((q) => {
                const correctLabels = q.options
                  .map((o, idx) =>
                    o.isCorrect ? String.fromCharCode(65 + idx) : null
                  )
                  .filter(Boolean)
                  .join(", ");

                return (
                  <tr key={q.id}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {q.id.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="info">{q.tags[0] ?? "General"}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {q.type} (+{q.marks})
                    </td>
                    <td className="px-4 py-3 text-slate-900">{q.text}</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">
                      {q.type === "CODING"
                        ? "Manual"
                        : correctLabels
                        ? `Option ${correctLabels}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDeleteQuestion(q.id)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        title="Add New Question"
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleAddQuestion}
        confirmLabel={saving ? "Saving..." : "Save Question"}
      >
        <div className="space-y-4">
          {modalError && (
            <div className="border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {modalError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="questionType"
                className="text-xs font-semibold uppercase tracking-wider text-slate-700"
              >
                Type
              </label>
              <select
                id="questionType"
                value={newType}
                onChange={(e) =>
                  setNewType(
                    e.target.value as "MCQ_SINGLE" | "MCQ_MULTI" | "CODING"
                  )
                }
                className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="MCQ_SINGLE">MCQ (Single)</option>
                <option value="MCQ_MULTI">MCQ (Multi)</option>
                <option value="CODING">Coding</option>
              </select>
            </div>
            <Input
              id="marks"
              type="number"
              min="1"
              label="Marks"
              value={newMarks}
              onChange={(e) => setNewMarks(e.target.value)}
            />
          </div>

          <Input
            id="subject"
            label="Subject"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
          />

          <Input
            id="questionText"
            label="Question Statement"
            placeholder="Enter full question text..."
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
          />

          {newType === "CODING" ? (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="codeStub"
                className="text-xs font-semibold uppercase tracking-wider text-slate-700"
              >
                Starter Code Stub
              </label>
              <textarea
                id="codeStub"
                rows={4}
                value={newCodeStub}
                onChange={(e) => setNewCodeStub(e.target.value)}
                placeholder="function solve(input) {\n  \n}"
                className="rounded-sm border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Options (Check Correct Answer{newType === "MCQ_MULTI" ? "s" : ""})
              </p>
              {newOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type={newType === "MCQ_SINGLE" ? "radio" : "checkbox"}
                    name="correctOption"
                    checked={opt.isCorrect}
                    onChange={() => {
                      setNewOptions((prev) =>
                        prev.map((item, i) => {
                          if (newType === "MCQ_SINGLE") {
                            return { ...item, isCorrect: i === idx };
                          }
                          return i === idx
                            ? { ...item, isCorrect: !item.isCorrect }
                            : item;
                        })
                      );
                    }}
                    className="h-4 w-4 accent-blue-600"
                  />
                  <span className="w-5 text-xs font-bold text-slate-600">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <input
                    type="text"
                    value={opt.text}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewOptions((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, text: val } : item
                        )
                      );
                    }}
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    className="flex-1 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
