import { Suspense } from "react";
import TakeExamClient from "./TakeExamClient";

export const instant = false;

export default function TakeExamPage() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-100 text-sm text-slate-600">
          Loading examination environment...
        </div>
      }
    >
      <TakeExamClient />
    </Suspense>
  );
}
