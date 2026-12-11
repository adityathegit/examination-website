"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";

const initialBank = [
    {
        id: "QB-101",
        subject: "Physics",
        difficulty: "Medium",
        text: "What is the dimensional formula of Planck's constant (h)?",
        correctOption: "A",
    },
    {
        id: "QB-102",
        subject: "Chemistry",
        difficulty: "Easy",
        text: "What is the pH of a neutral aqueous solution at 25°C?",
        correctOption: "B",
    },
    {
        id: "QB-103",
        subject: "Mathematics",
        difficulty: "Hard",
        text: "Evaluate the definite integral of sin²(x) from 0 to π.",
        correctOption: "C",
    },
];

export default function QuestionBankPage() {
    const [questions, setQuestions] = useState(initialBank);
    const [search, setSearch] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newText, setNewText] = useState("");
    const [newSubject, setNewSubject] = useState("Physics");

    const filtered = questions.filter(
        (q) =>
            q.text.toLowerCase().includes(search.toLowerCase()) ||
            q.subject.toLowerCase().includes(search.toLowerCase())
    );

    function handleAddQuestion() {
        if (!newText.trim()) return;
        setQuestions((prev) => [
            {
                id: `QB-${100 + prev.length + 1}`,
                subject: newSubject,
                difficulty: "Medium",
                text: newText,
                correctOption: "A",
            },
            ...prev,
        ]);
        setNewText("");
        setIsModalOpen(false);
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">Question Bank</h1>
                    <p className="text-xs text-slate-600">Manage repository of multiple-choice questions across subjects</p>
                </div>
                <Button variant="primary" onClick={() => setIsModalOpen(true)}>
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
                            <th className="px-4 py-3">Difficulty</th>
                            <th className="px-4 py-3">Question Text</th>
                            <th className="px-4 py-3">Answer</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {filtered.map((q) => (
                            <tr key={q.id}>
                                <td className="px-4 py-3 font-mono text-xs text-slate-600">{q.id}</td>
                                <td className="px-4 py-3">
                                    <Badge variant="info">{q.subject}</Badge>
                                </td>
                                <td className="px-4 py-3 text-slate-600">{q.difficulty}</td>
                                <td className="px-4 py-3 text-slate-900">{q.text}</td>
                                <td className="px-4 py-3 font-bold text-emerald-700">Option {q.correctOption}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal
                isOpen={isModalOpen}
                title="Add New MCQ"
                onClose={() => setIsModalOpen(false)}
                onConfirm={handleAddQuestion}
                confirmLabel="Save Question"
            >
                <div className="space-y-4">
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
                </div>
            </Modal>
        </div>
    );
}
