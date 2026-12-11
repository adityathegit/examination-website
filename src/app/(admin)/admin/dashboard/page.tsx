import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const activeExams = [
  {
    id: "jee-mock-01",
    title: "All-India Mock Test 01 (PCM)",
    enrolled: 420,
    activeNow: 318,
    flagged: 4,
    status: "live" as const,
  },
  {
    id: "gate-cs-04",
    title: "Computer Science Full Syllabus Test 04",
    enrolled: 285,
    activeNow: 0,
    flagged: 0,
    status: "scheduled" as const,
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Admin Overview</h1>
          <p className="text-xs text-slate-600">Monitor live test sessions, candidate activity, and question pools</p>
        </div>
        <Link href="/admin/exams/create">
          <Button variant="primary">+ Create New Exam</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Candidates</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">1,480</p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Live Sessions</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">318</p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Question Bank</p>
          <p className="mt-2 text-2xl font-bold text-blue-700">2,640</p>
        </div>
        <div className="border border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Proctoring Flags</p>
          <p className="mt-2 text-2xl font-bold text-red-700">4</p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">Examinations</h2>
        <div className="border border-slate-300 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Exam Title</th>
                <th className="px-4 py-3">Enrolled</th>
                <th className="px-4 py-3">Active Now</th>
                <th className="px-4 py-3">Tab Flags</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {activeExams.map((exam) => (
                <tr key={exam.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{exam.title}</td>
                  <td className="px-4 py-3 text-slate-600">{exam.enrolled}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">{exam.activeNow}</td>
                  <td className="px-4 py-3 text-red-700">{exam.flagged}</td>
                  <td className="px-4 py-3">
                    <Badge variant={exam.status === "live" ? "success" : "info"}>
                      {exam.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/exams/${exam.id}`}>
                      <Button size="sm" variant="secondary">
                        Configure
                      </Button>
                    </Link>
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
