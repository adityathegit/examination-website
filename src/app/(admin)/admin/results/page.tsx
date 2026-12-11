"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const candidateScores = [
  {
    rollNo: "ROLL-2041",
    name: "Aarav Sharma",
    exam: "All-India Mock Test 01 (PCM)",
    score: 214,
    total: 300,
    warnings: 0,
    status: "Submitted",
  },
  {
    rollNo: "ROLL-2042",
    name: "Diya Patil",
    exam: "All-India Mock Test 01 (PCM)",
    score: 248,
    total: 300,
    warnings: 0,
    status: "Submitted",
  },
  {
    rollNo: "ROLL-2043",
    name: "Rohan Deshmukh",
    exam: "All-India Mock Test 01 (PCM)",
    score: 112,
    total: 300,
    warnings: 3,
    status: "Auto-Submitted",
  },
];

export default function AdminResultsPage() {
  function handleExportCsv() {
    const header = "Roll No,Name,Exam,Score,Total,Warnings,Status\n";
    const rows = candidateScores
      .map((r) => `${r.rollNo},"${r.name}","${r.exam}",${r.score},${r.total},${r.warnings},${r.status}`)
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
          <h1 className="text-xl font-bold text-slate-900">Results & Proctoring Logs</h1>
          <p className="text-xs text-slate-600">Review candidate scores, tab-switch violations, and export CSV reports</p>
        </div>
        <Button variant="secondary" onClick={handleExportCsv}>
          Export CSV
        </Button>
      </div>

      <div className="border border-slate-300 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Roll No</th>
              <th className="px-4 py-3">Candidate Name</th>
              <th className="px-4 py-3">Examination</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Tab Warnings</th>
              <th className="px-4 py-3">Submission</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {candidateScores.map((row) => (
              <tr key={row.rollNo}>
                <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">{row.rollNo}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{row.name}</td>
                <td className="px-4 py-3 text-slate-600">{row.exam}</td>
                <td className="px-4 py-3 font-bold text-slate-900">
                  {row.score} / {row.total}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={row.warnings > 0 ? "danger" : "neutral"}>{row.warnings} Flags</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={row.status === "Auto-Submitted" ? "warning" : "success"}>
                    {row.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}