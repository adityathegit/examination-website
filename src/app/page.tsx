import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-300 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="text-lg font-bold tracking-tight">Exam Time</span>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/register">
              <Button variant="primary">Register</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-1 flex-col items-center justify-center px-6 text-center">
        <span className="mb-4 border border-blue-300 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
          Digital Examination Platform
        </span>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Distraction-Free Online Examinations
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          Conduct timed assessments with automated grading, negative marking, question palettes, and real-time analytics.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/dashboard">
            <Button size="lg" variant="primary">
              Student Portal
            </Button>
          </Link>
          <Link href="/admin/dashboard">
            <Button size="lg" variant="secondary">
              Admin Console
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
