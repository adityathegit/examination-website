import { Suspense } from "react";
import EditExamClient from "./EditExamClient";

export const instant = false;

export default function EditExamPage() {
  return (
    <Suspense
      fallback={
        <div className="border border-slate-300 bg-white p-6 text-xs text-slate-500">
          Loading examination configuration...
        </div>
      }
    >
      <EditExamClient />
    </Suspense>
  );
}
