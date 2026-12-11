import { Suspense } from "react";
import InstructionsClient from "./InstructionsClient";

export const instant = false;

export default function ExamInstructionsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl border border-slate-300 bg-white p-6 text-xs text-slate-500">
          Loading instructions...
        </div>
      }
    >
      <InstructionsClient />
    </Suspense>
  );
}
