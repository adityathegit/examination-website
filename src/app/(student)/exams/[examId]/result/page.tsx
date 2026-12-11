import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const answerReview = [
  {
    number: 1,
    question: "What is the dimensional formula of Planck's constant?",
    selected: "A) [M L² T⁻¹]",
    correct: "A) [M L² T⁻¹]",
    isCorrect: true,
    marks: "+4",
  },
  {
    number: 2,
    question: "Which sorting algorithm has the worst-case time complexity of O(n log n)?",
    selected: "B) Quick Sort",
    correct: "C) Merge Sort",
    isCorrect: false,
    marks: "-1",
  },
  {
    number: 3,
    question: "What is the pH of a neutral aqueous solution at 25°C?",
    selected: "Not Attempted",
    correct: "B) 7",
    isCorrect: null,
    marks: "0",
  },
];

export default function ExamResultPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-slate-300 bg-white p-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Official Scorecard
          </span>
          <h1 className="text-xl font-bold text-slate-900">All-India Mock Test 01 (PCM)</h1>
          <p className="text-xs text-slate-600">Candidate: Aarav Sharma • Roll No: ROLL-2041</p>
        </div>
        <Link href="/dashboard">
          <Button variant="secondary">Back to Dashboard</Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Total Score</p>
          <p className="mt-1 text-2xl font-bold text-blue-700">214 / 300</p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Correct</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">56</p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Incorrect</p>
          <p className="mt-1 text-2xl font-bold text-red-700">10</p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Unattempted</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">9</p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">Question-Wise Analysis</h2>
        <div className="border border-slate-300 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Q.No</th>
                <th className="px-4 py-3">Question</th>
                <th className="px-4 py-3">Your Response</th>
                <th className="px-4 py-3">Correct Answer</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {answerReview.map((item) => (
                <tr key={item.number}>
                  <td className="px-4 py-3 font-bold text-slate-900">{item.number}</td>
                  <td className="px-4 py-3 text-slate-800">{item.question}</td>
                  <td className="px-4 py-3 text-slate-600">{item.selected}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{item.correct}</td>
                  <td className="px-4 py-3">
                    {item.isCorrect === true && <Badge variant="success">Correct</Badge>}
                    {item.isCorrect === false && <Badge variant="danger">Incorrect</Badge>}
                    {item.isCorrect === null && <Badge variant="neutral">Skipped</Badge>}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                    {item.marks}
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