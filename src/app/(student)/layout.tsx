import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { getCurrentUser } from "@/lib/auth";

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Exams", href: "/exams" },
];

async function StudentNavbar() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <Navbar title="Exam Time" items={navItems} userName={user.name} />;
}

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Suspense
        fallback={
          <header className="h-[53px] border-b border-slate-300 bg-white" />
        }
      >
        <StudentNavbar />
      </Suspense>
      <main className="mx-auto max-w-7xl p-6">{children}</main>
    </div>
  );
}
