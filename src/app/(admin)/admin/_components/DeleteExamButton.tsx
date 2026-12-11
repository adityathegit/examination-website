"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

type Props = {
  examId: string;
  examTitle: string;
  size?: "sm" | "md" | "lg";
  redirectTo?: string;
};

export function DeleteExamButton({
  examId,
  examTitle,
  size = "sm",
  redirectTo,
}: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirmDelete() {
    if (deleting) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/exams/${examId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to delete examination");
        return;
      }
      setIsOpen(false);
      if (redirectTo) {
        router.push(redirectTo);
      }
      router.refresh();
    } catch {
      setError("Failed to delete examination");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        size={size}
        variant="danger"
        onClick={() => {
          setError("");
          setIsOpen(true);
        }}
      >
        Delete
      </Button>

      <Modal
        isOpen={isOpen}
        title="Delete Examination"
        onClose={() => setIsOpen(false)}
        onConfirm={handleConfirmDelete}
        confirmLabel={deleting ? "Deleting..." : "Delete Exam"}
        confirmVariant="danger"
      >
        <div className="space-y-3">
          {error && (
            <div className="border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}
          <p>
            Are you sure you want to delete <strong>{examTitle}</strong>?
          </p>
          <p className="text-xs text-slate-600">
            This will permanently remove the examination along with all
            candidate attempts, submitted answers, and proctoring logs.
          </p>
        </div>
      </Modal>
    </>
  );
}
