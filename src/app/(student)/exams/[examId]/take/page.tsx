"use client";

import { useCallback, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { useAntiCheat } from "@/hooks/useAntiCheat";
import { PaletteItem, ExamQuestion, QuestionStatus, Section } from "@/types/exam";
import { ExamFooter } from "./_components/ExamFooter";
import { ExamHeader } from "./_components/ExamHeader";
import { QuestionPalette } from "./_components/QuestionPalette";
import { QuestionPanel } from "./_components/QuestionPanel";
import { SectionTabs } from "./_components/SectionTabs";

const sections: Section[] = [
  { id: "phy", name: "Physics", questionCount: 2 },
  { id: "chem", name: "Chemistry", questionCount: 2 },
  { id: "math", name: "Mathematics", questionCount: 1 },
];

const questions: ExamQuestion[] = [
  {
    id: "q1",
    sectionId: "phy",
    number: 1,
    text: "What is the dimensional formula of Planck's constant (h)?",
    marks: 4,
    negativeMarks: 1,
    options: [
      { id: "q1-a", label: "A", text: "[M L² T⁻¹]" },
      { id: "q1-b", label: "B", text: "[M L T⁻²]" },
      { id: "q1-c", label: "C", text: "[M L² T⁻²]" },
      { id: "q1-d", label: "D", text: "[M L⁻¹ T⁻¹]" },
    ],
    type: "MCQ_SINGLE"
  },
  {
    id: "q2",
    sectionId: "phy",
    number: 2,
    text: "Which electromagnetic wave has the shortest wavelength?",
    marks: 4,
    negativeMarks: 1,
    options: [
      { id: "q2-a", label: "A", text: "X-rays" },
      { id: "q2-b", label: "B", text: "Gamma rays" },
      { id: "q2-c", label: "C", text: "Ultraviolet rays" },
      { id: "q2-d", label: "D", text: "Microwaves" },
    ],
    type: "MCQ_SINGLE"
  },
  {
    id: "q3",
    sectionId: "chem",
    number: 3,
    text: "What is the pH of a neutral aqueous solution at 25°C?",
    marks: 4,
    negativeMarks: 1,
    options: [
      { id: "q3-a", label: "A", text: "0" },
      { id: "q3-b", label: "B", text: "7" },
      { id: "q3-c", label: "C", text: "14" },
      { id: "q3-d", label: "D", text: "1" },
    ],
    type: "MCQ_SINGLE"
  },
  {
    id: "q4",
    sectionId: "chem",
    number: 4,
    text: "Which gas is evolved when zinc reacts with dilute hydrochloric acid?",
    marks: 4,
    negativeMarks: 1,
    options: [
      { id: "q4-a", label: "A", text: "Oxygen" },
      { id: "q4-b", label: "B", text: "Chlorine" },
      { id: "q4-c", label: "C", text: "Hydrogen" },
      { id: "q4-d", label: "D", text: "Nitrogen" },
    ],
    type: "MCQ_SINGLE"
  },
  {
    id: "q5",
    sectionId: "math",
    number: 5,
    text: "What is the derivative of sin(x) with respect to x?",
    marks: 4,
    negativeMarks: 1,
    options: [
      { id: "q5-a", label: "A", text: "-cos(x)" },
      { id: "q5-b", label: "B", text: "cos(x)" },
      { id: "q5-c", label: "C", text: "tan(x)" },
      { id: "q5-d", label: "D", text: "-sin(x)" },
    ],
    type: "MCQ_SINGLE"
  },
];

export default function TakeExamPage() {
  const params = useParams<{ examId: string }>();
  const router = useRouter();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [statuses, setStatuses] = useState<Record<string, QuestionStatus>>({
    q1: "not-answered",
  });
  const [showInstructions, setShowInstructions] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const currentQuestion = questions[currentIndex];

  const handleFinalSubmit = useCallback(() => {
    router.push(`/exams/${params.examId}/result`);
  }, [params.examId, router]);

  const { warnings } = useAntiCheat(3, handleFinalSubmit);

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

  function handleSelectOption(optionId: string) {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
  }

  function handleSaveAndNext() {
    const hasAnswer = Boolean(answers[currentQuestion.id]);
    setStatuses((prev) => ({
      ...prev,
      [currentQuestion.id]: hasAnswer ? "answered" : "not-answered",
    }));
    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  }

  function handleMarkForReview() {
    const hasAnswer = Boolean(answers[currentQuestion.id]);
    setStatuses((prev) => ({
      ...prev,
      [currentQuestion.id]: hasAnswer ? "answered-marked" : "marked",
    }));
    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  }

  function handleClearResponse() {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: null }));
    setStatuses((prev) => ({ ...prev, [currentQuestion.id]: "not-answered" }));
  }

  const paletteItems: PaletteItem[] = questions.map((q) => ({
    id: q.id,
    number: q.number,
    status: statuses[q.id] ?? "not-visited",
  }));

  const answeredCount = paletteItems.filter(
    (i) => i.status === "answered" || i.status === "answered-marked"
  ).length;

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-slate-100">
      <ExamHeader
        examTitle="All-India Mock Test 01 (PCM)"
        candidateName="Aarav Sharma"
        candidateId="ROLL-2041"
        initialSeconds={5400}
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
          marks={currentQuestion.marks}
          negativeMarks={currentQuestion.negativeMarks}
          questionText={currentQuestion.text}
          options={currentQuestion.options}
          selectedOptionId={answers[currentQuestion.id] ?? null}
          onSelectOption={handleSelectOption}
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
          <li>Each correct answer awards +4 marks; incorrect answers deduct -1 mark.</li>
          <li>Click Save & Next to record your response before switching questions.</li>
          <li>Switching browser tabs more than 3 times will auto-submit your test.</li>
        </ul>
      </Modal>

      <Modal
        isOpen={showSubmitModal}
        title="Confirm Final Submission"
        onClose={() => setShowSubmitModal(false)}
        onConfirm={handleFinalSubmit}
        confirmLabel="Submit Test Now"
        confirmVariant="danger"
      >
        <div className="space-y-3">
          <p>Are you sure you want to submit your examination? You cannot change answers after submission.</p>
          <div className="grid grid-cols-2 gap-2 border border-slate-200 bg-slate-50 p-3 text-xs">
            <div>Total Questions: <strong>{questions.length}</strong></div>
            <div>Answered: <strong className="text-emerald-700">{answeredCount}</strong></div>
            <div>Unanswered: <strong className="text-red-700">{questions.length - answeredCount}</strong></div>
          </div>
        </div>
      </Modal>
    </div>
  );
}