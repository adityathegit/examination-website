"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useAntiCheat } from "@/hooks/useAntiCheat";
import {
  ExamOption,
  PaletteItem,
  QuestionStatus,
  QuestionType,
  Section,
} from "@/types/exam";
import { ExamFooter } from "./_components/ExamFooter";
import { ExamHeader } from "./_components/ExamHeader";
import { QuestionPalette } from "./_components/QuestionPalette";
import { QuestionPanel } from "./_components/QuestionPanel";
import { SectionTabs } from "./_components/SectionTabs";

type LoadedQuestion = {
  id: string;
  sectionId: string;
  sectionName: string;
  number: number;
  type: QuestionType;
  text: string;
  marks: number;
  negativeMarks: number;
  codeStub: string | null;
  options: ExamOption[];
};

type SavedAnswer = {
  questionId: string;
  selectedOptionIds: string[];
  codeAnswer: string;
};

type AnswerState = Record<
  string,
  { selectedOptionIds: string[]; codeAnswer: string }
>;

export default function TakeExamPage() {
  const params = useParams<{ examId: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [examTitle, setExamTitle] = useState("");
  const [negativeMarkingPct, setNegativeMarkingPct] = useState(0);
  const [candidateName, setCandidateName] = useState("");
  const [candidateId, setCandidateId] = useState("");
  const [initialSeconds, setInitialSeconds] = useState(0);
  const [initialWarnings, setInitialWarnings] = useState(0);
  const [questions, setQuestions] = useState<LoadedQuestion[]>([]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerState>({});
  const [statuses, setStatuses] = useState<Record<string, QuestionStatus>>({});
  const [showInstructions, setShowInstructions] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submittingRef = useRef(false);
  const codeSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    async function initAttempt() {
      try {
        const res = await fetch(`/api/exams/${params.examId}/start`, {
          method: "POST",
        });
        const data = await res.json();
        if (!active) return;

        if (!res.ok) {
          setError(data.error || "Unable to load examination");
          setLoading(false);
          return;
        }

        if (data.alreadySubmitted) {
          router.replace(`/exams/${params.examId}/result`);
          return;
        }

        const loadedQuestions: LoadedQuestion[] = data.questions ?? [];
        const answerMap: AnswerState = {};
        const statusMap: Record<string, QuestionStatus> = {};

        for (const saved of (data.savedAnswers ?? []) as SavedAnswer[]) {
          answerMap[saved.questionId] = {
            selectedOptionIds: saved.selectedOptionIds ?? [],
            codeAnswer: saved.codeAnswer ?? "",
          };
        }

        loadedQuestions.forEach((q, idx) => {
          const ans = answerMap[q.id];
          const hasAns =
            q.type === "CODING"
              ? Boolean(ans?.codeAnswer && ans.codeAnswer.trim())
              : Boolean(ans && ans.selectedOptionIds.length > 0);
          if (hasAns) {
            statusMap[q.id] = "answered";
          } else if (idx === 0) {
            statusMap[q.id] = "not-answered";
          }
        });

        setExamTitle(data.exam.title);
        setNegativeMarkingPct(
          Math.round((data.exam.negativeMarking ?? 0) * 100)
        );
        setCandidateName(data.candidate.name);
        setCandidateId(data.candidate.email || data.candidate.id);
        setInitialSeconds(data.remainingSeconds);
        setInitialWarnings(data.warningsCount ?? 0);
        setQuestions(loadedQuestions);
        setAnswers(answerMap);
        setStatuses(statusMap);
      } catch {
        if (active) setError("Failed to initialize examination session");
      } finally {
        if (active) setLoading(false);
      }
    }

    initAttempt();
    return () => {
      active = false;
      if (codeSaveTimerRef.current) clearTimeout(codeSaveTimerRef.current);
    };
  }, [params.examId, router]);

  const persistAnswer = useCallback(
    async (
      questionId: string,
      selectedOptionIds: string[],
      codeAnswer?: string
    ) => {
      try {
        await fetch(`/api/exams/${params.examId}/answer`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            questionId,
            selectedOptionIds,
            codeAnswer: codeAnswer ?? null,
          }),
        });
      } catch {
        // Keep local state; will retry on Save & Next / Submit
      }
    },
    [params.examId]
  );

  const currentQuestion = questions[currentIndex];

  const handleFinalSubmit = useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setShowSubmitModal(false);

    try {
      if (codeSaveTimerRef.current) {
        clearTimeout(codeSaveTimerRef.current);
        codeSaveTimerRef.current = null;
      }

      if (currentQuestion) {
        const curAns = answers[currentQuestion.id];
        if (curAns) {
          await persistAnswer(
            currentQuestion.id,
            curAns.selectedOptionIds,
            curAns.codeAnswer
          );
        }
      }

      await fetch(`/api/exams/${params.examId}/submit`, {
        method: "POST",
      });
    } finally {
      router.replace(`/exams/${params.examId}/result`);
    }
  }, [answers, currentQuestion, params.examId, persistAnswer, router]);

  const handleViolation = useCallback(
    async (type: string) => {
      try {
        const res = await fetch(`/api/exams/${params.examId}/violation`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type }),
        });
        const data = await res.json();
        if (data.autoSubmitted) {
          router.replace(`/exams/${params.examId}/result`);
        }
      } catch {
        // Ignore transient network errors
      }
    },
    [params.examId, router]
  );

  const { warnings } = useAntiCheat(3, handleFinalSubmit, {
    initialWarnings,
    enabled: !loading && !error && questions.length > 0 && !submitting,
    onViolation: handleViolation,
  });

  const sections: Section[] = useMemo(() => {
    const map = new Map<string, Section>();
    for (const q of questions) {
      const existing = map.get(q.sectionId);
      if (existing) {
        existing.questionCount += 1;
      } else {
        map.set(q.sectionId, {
          id: q.sectionId,
          name: q.sectionName,
          questionCount: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [questions]);

  function hasQuestionAnswer(q: LoadedQuestion, ans?: AnswerState[string]) {
    if (!ans) return false;
    if (q.type === "CODING") {
      return Boolean(ans.codeAnswer && ans.codeAnswer.trim());
    }
    return ans.selectedOptionIds.length > 0;
  }

  function goToQuestion(index: number) {
    const target = questions[index];
    if (!target) return;
    setStatuses((prev) => {
      if (!prev[target.id] || prev[target.id] === "not-visited") {
        return { ...prev, [target.id]: "not-answered" };
      }
      return prev;
    });
    setCurrentIndex(index);
  }

  function handleSelectSection(sectionId: string) {
    const firstIndex = questions.findIndex((q) => q.sectionId === sectionId);
    if (firstIndex !== -1) goToQuestion(firstIndex);
  }

  function handleToggleOption(optionId: string) {
    if (!currentQuestion) return;
    const prevEntry = answers[currentQuestion.id] ?? {
      selectedOptionIds: [],
      codeAnswer: currentQuestion.codeStub ?? "",
    };

    let nextSelected: string[];
    if (currentQuestion.type === "MCQ_MULTI") {
      nextSelected = prevEntry.selectedOptionIds.includes(optionId)
        ? prevEntry.selectedOptionIds.filter((id) => id !== optionId)
        : [...prevEntry.selectedOptionIds, optionId];
    } else {
      nextSelected = [optionId];
    }

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...prevEntry,
        selectedOptionIds: nextSelected,
      },
    }));

    void persistAnswer(
      currentQuestion.id,
      nextSelected,
      prevEntry.codeAnswer
    );
  }

  function handleChangeCode(code: string) {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    const prevEntry = answers[qId] ?? {
      selectedOptionIds: [],
      codeAnswer: "",
    };

    setAnswers((prev) => ({
      ...prev,
      [qId]: {
        ...prevEntry,
        codeAnswer: code,
      },
    }));

    if (codeSaveTimerRef.current) clearTimeout(codeSaveTimerRef.current);
    codeSaveTimerRef.current = setTimeout(() => {
      void persistAnswer(qId, prevEntry.selectedOptionIds, code);
    }, 600);
  }

  function handleSaveAndNext() {
    if (!currentQuestion) return;
    const entry = answers[currentQuestion.id];
    const hasAnswer = hasQuestionAnswer(currentQuestion, entry);

    if (entry) {
      void persistAnswer(
        currentQuestion.id,
        entry.selectedOptionIds,
        entry.codeAnswer
      );
    }

    setStatuses((prev) => ({
      ...prev,
      [currentQuestion.id]: hasAnswer ? "answered" : "not-answered",
    }));
    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  }

  function handleMarkForReview() {
    if (!currentQuestion) return;
    const entry = answers[currentQuestion.id];
    const hasAnswer = hasQuestionAnswer(currentQuestion, entry);

    if (entry) {
      void persistAnswer(
        currentQuestion.id,
        entry.selectedOptionIds,
        entry.codeAnswer
      );
    }

    setStatuses((prev) => ({
      ...prev,
      [currentQuestion.id]: hasAnswer ? "answered-marked" : "marked",
    }));
    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  }

  function handleClearResponse() {
    if (!currentQuestion) return;
    const clearedCode =
      currentQuestion.type === "CODING" ? currentQuestion.codeStub ?? "" : "";

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        selectedOptionIds: [],
        codeAnswer: clearedCode,
      },
    }));
    setStatuses((prev) => ({
      ...prev,
      [currentQuestion.id]: "not-answered",
    }));

    void persistAnswer(currentQuestion.id, [], clearedCode);
  }

  if (loading) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-100 text-sm text-slate-600">
        Loading examination environment...
      </div>
    );
  }

  if (error || !currentQuestion) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-100 p-6">
        <div className="w-full max-w-md border border-slate-300 bg-white p-6 text-center space-y-4">
          <h1 className="text-base font-bold text-slate-900">
            Unable to Open Examination
          </h1>
          <p className="text-xs text-red-700">
            {error || "No questions found for this examination."}
          </p>
          <Button
            variant="secondary"
            onClick={() => router.push("/exams")}
          >
            Back to Catalog
          </Button>
        </div>
      </div>
    );
  }

  const paletteItems: PaletteItem[] = questions.map((q) => ({
    id: q.id,
    number: q.number,
    status: statuses[q.id] ?? "not-visited",
  }));

  const answeredCount = paletteItems.filter(
    (i) => i.status === "answered" || i.status === "answered-marked"
  ).length;

  const currentAnswer = answers[currentQuestion.id];

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-slate-100">
      <ExamHeader
        examTitle={examTitle}
        candidateName={candidateName}
        candidateId={candidateId}
        initialSeconds={initialSeconds}
        timerEnabled={!loading && !submitting}
        warningsCount={warnings}
        onTimeUp={handleFinalSubmit}
        onOpenInstructions={() => setShowInstructions(true)}
      />

      <SectionTabs
        sections={sections}
        activeSectionId={currentQuestion.sectionId}
        onSelectSection={handleSelectSection}
      />

      <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        <QuestionPanel
          questionNumber={currentQuestion.number}
          questionType={currentQuestion.type}
          marks={currentQuestion.marks}
          negativeMarks={currentQuestion.negativeMarks}
          questionText={currentQuestion.text}
          options={currentQuestion.options}
          selectedOptionIds={currentAnswer?.selectedOptionIds ?? []}
          onToggleOption={handleToggleOption}
          codeStub={currentQuestion.codeStub}
          codeAnswer={currentAnswer?.codeAnswer ?? currentQuestion.codeStub ?? ""}
          onChangeCode={handleChangeCode}
        />

        <QuestionPalette
          items={paletteItems}
          currentQuestionId={currentQuestion.id}
          onSelectQuestion={(id) => {
            const idx = questions.findIndex((q) => q.id === id);
            if (idx !== -1) goToQuestion(idx);
          }}
        />
      </div>

      <ExamFooter
        onMarkForReview={handleMarkForReview}
        onClearResponse={handleClearResponse}
        onPrevious={() => goToQuestion(currentIndex - 1)}
        onSaveAndNext={handleSaveAndNext}
        onSubmitExam={() => setShowSubmitModal(true)}
        isFirstQuestion={currentIndex === 0}
        isLastQuestion={currentIndex === questions.length - 1}
      />

      <Modal
        isOpen={showInstructions}
        title="Exam Instructions"
        onClose={() => setShowInstructions(false)}
      >
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Correct answers award full question marks; incorrect MCQ answers
            deduct {negativeMarkingPct}% negative marks.
          </li>
          <li>
            Click Save & Next to record your response before switching
            questions.
          </li>
          <li>
            Switching browser tabs 3 times will automatically submit your test.
          </li>
        </ul>
      </Modal>

      <Modal
        isOpen={showSubmitModal}
        title="Confirm Final Submission"
        onClose={() => setShowSubmitModal(false)}
        onConfirm={handleFinalSubmit}
        confirmLabel={submitting ? "Submitting..." : "Submit Test Now"}
        confirmVariant="danger"
      >
        <div className="space-y-3">
          <p>
            Are you sure you want to submit your examination? You cannot change
            answers after submission.
          </p>
          <div className="grid grid-cols-2 gap-2 border border-slate-200 bg-slate-50 p-3 text-xs">
            <div>
              Total Questions: <strong>{questions.length}</strong>
            </div>
            <div>
              Answered:{" "}
              <strong className="text-emerald-700">{answeredCount}</strong>
            </div>
            <div>
              Unanswered:{" "}
              <strong className="text-red-700">
                {questions.length - answeredCount}
              </strong>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
