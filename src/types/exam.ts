export type QuestionType = "MCQ_SINGLE" | "MCQ_MULTI" | "CODING";

export type ExamOption = { id: string; label: string; text: string };
export type ExamQuestion = {
    id: string;
    sectionId: string;
    number: number;
    type: QuestionType;
    text: string;
    marks: number;
    negativeMarks: number;
    codeStub?: string | null;
    options: ExamOption[];
}

export type AnswerMap = Record<string, { selectedOptionIds: string[]; codeAnswer?: string }>;

export type QuestionStatus =
  | "not-visited"
  | "not-answered"
  | "answered"
  | "marked"
  | "answered-marked";

  export type ExamSummary = {
  id: string;
  title: string;
  subject: string;
  durationMinutes: number;
  totalQuestions: number;
  totalMarks: number;
  scheduledAt: string;
  status: "upcoming" | "live" | "completed";
};

export type PaletteItem = {
  id: string;
  number: number;
  status: QuestionStatus;
};

export type Section = {
  id: string;
  name: string;
  questionCount: number;
};