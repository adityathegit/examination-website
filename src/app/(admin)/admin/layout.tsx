import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { getCurrentUser, isAdminRole } from "@/lib/auth";

const adminNavItems = [
  { label: "Dashboard", href: "/admin/dashboard" },
  { label: "Create Exam", href: "/admin/exams/create" },
  { label: "Question Bank", href: "/admin/question-bank" },
  { label: "Results", href: "/admin/results" },
];

async function AdminNavbar() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isAdminRole(user.role)) redirect("/dashboard");

  const roleLabel = user.role === "ADMIN" ? "Admin" : "Instructor";
  return (
    <Navbar
      title="Exam Time Admin Panel"
      items={adminNavItems}
      userName={`${roleLabel} • ${user.name}`}
    />
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Suspense
        fallback={
          <header className="h-13.25 border-b border-slate-300 bg-white" />
        }
      >
        <AdminNavbar />
      </Suspense>
      <main className="mx-auto max-w-7xl p-6">{children}</main>
    </div>
  );
}
