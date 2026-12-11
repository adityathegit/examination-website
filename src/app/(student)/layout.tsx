import { Navbar } from "@/components/shared/Navbar";

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Exams", href: "/exams" },
];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar title="Exam Time" items={navItems} userName="Aarav Sharma (ROLL-2041)" />
      <main className="mx-auto max-w-7xl p-6">{children}</main>
    </div>
  );
}
