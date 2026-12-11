import { Navbar } from "@/components/shared/Navbar";

const adminNavItems = [
  { label: "Dashboard", href: "/admin/dashboard" },
  { label: "Create Exam", href: "/admin/exams/create" },
  { label: "Question Bank", href: "/admin/question-bank" },
  { label: "Results", href: "/admin/results" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar title="CBT Admin Console" items={adminNavItems} userName="Admin • Prof. Kulkarni" />
      <main className="mx-auto max-w-7xl p-6">{children}</main>
    </div>
  );
}