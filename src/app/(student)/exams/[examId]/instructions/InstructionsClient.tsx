"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

type ExamInfo = {
  id: string;
  title: string;
  description: string | null;
  durationMin: number;
  negativeMarking: number;
  questionCount: number;
  totalMarks: number;
  sampleMarks: number;
  sampleNegative: number;
  status: "upcoming" | "live" | "completed";
  attemptStatus: "IN_PROGRESS" | "SUBMITTED" | null;
};

export default function ExamInstructionsPage() {
  const params = useParams<{ examId: string }>();
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);
  const [exam, setExam] = useState<ExamInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadExam() {
      try {
        const res = await fetch(`/api/exams/${params.examId}`);
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error || "Unable to load examination details");
          return;
        }
        setExam(data.exam);
        if (data.exam.attemptStatus === "SUBMITTED") {
          router.replace(`/exams/${params.examId}/result`);
        }
      } catch {
        if (active) setError("Unable to load examination details");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadExam();
    return () => {
      active = false;
    };
  }, [params.examId, router]);

  async function handleStart() {
    if (!agreed || starting) return;
    setError("");
    setStarting(true);
    try {
      const res = await fetch(`/api/exams/${params.examId}/start`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Cannot start examination");
        return;
      }
      if (data.alreadySubmitted) {
        router.replace(`/exams/${params.examId}/result`);
        return;
      }
      router.push(`/exams/${params.examId}/take`);
    } catch {
      setError("Failed to start examination. Please try again.");
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl border border-slate-300 bg-white">
      <div className="border-b border-slate-300 bg-slate-100 px-6 py-4">
        <h1 className="text-lg font-bold text-slate-900">
          {exam ? `${exam.title} — General Instructions` : "General Instructions"}
        </h1>
        <p className="text-xs text-slate-600">
          Read all instructions carefully before starting the examination
        </p>
      </div>

      <div className="space-y-6 p-6 text-sm text-slate-700">
        {error && (
          <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-xs text-slate-500">Loading instructions...</p>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="font-bold text-slate-900">
                1. Duration & Marking Scheme
              </h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Total duration of this examination is{" "}
                  <strong>{exam?.durationMin ?? 180} minutes</strong>{" "}
                  ({exam?.questionCount ?? 0} questions,{" "}
                  <strong>{exam?.totalMarks ?? 0} total marks</strong>).
                </li>
                <li>
                  The countdown timer at the top right corner will display the
                  remaining time.
                </li>
                <li>
                  Default marking awards{" "}
                  <strong>+{exam?.sampleMarks ?? 4} marks</strong> per correct
                  answer; each incorrect answer deducts{" "}
                  <strong>-{exam?.sampleNegative ?? 0} mark(s)</strong> (
                  {Math.round((exam?.negativeMarking ?? 0) * 100)}% negative
                  marking).
                </li>
                <li>
                  Unattempted questions carry <strong>0 marks</strong>.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-bold text-slate-900">
                2. Question Palette Legend
              </h2>
              <div className="grid grid-cols-1 gap-2 border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center border border-slate-300 bg-slate-100 font-bold">
                    1
                  </span>
                  <span>You have not visited the question yet.</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center bg-red-600 font-bold text-white">
                    2
                  </span>
                  <span>You have visited but not answered the question.</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center bg-emerald-600 font-bold text-white">
                    3
                  </span>
                  <span>You have answered the question.</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center bg-purple-600 font-bold text-white">
                    4
                  </span>
                  <span>You have marked the question for review.</span>
                </div>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900">
                3. Proctoring & Fair Play
              </h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Do not switch browser tabs, exit fullscreen, or refresh the
                  window during the test.
                </li>
                <li>
                  The exam will auto-submit immediately when the timer reaches
                  00:00:00 or after 3 tab-switch warnings.
                </li>
              </ul>
            </section>

            <div className="border-t border-slate-200 pt-4">
              <label className="flex cursor-pointer items-start gap-3 select-none">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-blue-600"
                />
                <span className="text-xs font-medium text-slate-800">
                  I have read and understood all instructions. I agree not to use
                  any unfair means during this examination.
                </span>
              </label>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-300 bg-slate-50 px-6 py-4">
        <Button variant="ghost" onClick={() => router.push("/exams")}>
          Back to Catalog
        </Button>
        <Button
          variant="primary"
          disabled={
            !agreed ||
            loading ||
            starting ||
            !exam ||
            exam.questionCount === 0 ||
            (exam.status !== "live" && exam.attemptStatus !== "IN_PROGRESS")
          }
          onClick={handleStart}
        >
          {starting
            ? "Starting..."
            : exam?.attemptStatus === "IN_PROGRESS"
            ? "Resume Examination"
            : "I am Ready to Begin"}
        </Button>
      </div>
    </div>
  );
}
