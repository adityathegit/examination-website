"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

type AdminResultRow = {
  attemptId: string;
  userId: string;
  candidateName: string;
  candidateEmail: string;
  examId: string;
  examTitle: string;
  score: number;
  total: number;
  warnings: number;
  status: "Submitted" | "Auto-Submitted" | "In Progress";
};

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function AdminResultsPage() {
  const [results, setResults] = useState<AdminResultRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadResults() {
      try {
        const res = await fetch("/api/admin/results");
        const data = await res.json();
        if (active && res.ok) {
          setResults(data.results ?? []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadResults();
    return () => {
      active = false;
    };
  }, []);

  function handleExportCsv() {
    const header = "Email,Name,Exam,Score,Total,Warnings,Status\n";
    const rows = results
      .map((r) =>
        [
          escapeCsvCell(r.candidateEmail),
          escapeCsvCell(r.candidateName),
          escapeCsvCell(r.examTitle),
          r.score,
          r.total,
          r.warnings,
          escapeCsvCell(r.status),
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "exam-results.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Results & Proctoring Logs
          </h1>
          <p className="text-xs text-slate-600">
            Review candidate scores, tab-switch violations, and export CSV
            reports
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={handleExportCsv}
          disabled={results.length === 0}
        >
          Export CSV
        </Button>
      </div>

      <div className="border border-slate-300 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Candidate Email</th>
              <th className="px-4 py-3">Candidate Name</th>
              <th className="px-4 py-3">Examination</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Tab Warnings</th>
              <th className="px-4 py-3">Submission</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-xs text-slate-500"
                >
                  Loading candidate results...
                </td>
              </tr>
            ) : results.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-xs text-slate-500"
                >
                  No examination attempts recorded yet.
                </td>
              </tr>
            ) : (
              results.map((row) => (
                <tr key={row.attemptId}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">
                    {row.candidateEmail}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {row.candidateName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{row.examTitle}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {row.score} / {row.total}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={row.warnings > 0 ? "danger" : "neutral"}>
                      {row.warnings} Flags
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        row.status === "Auto-Submitted"
                          ? "warning"
                          : row.status === "Submitted"
                          ? "success"
                          : "info"
                      }
                    >
                      {row.status}
                    </Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
