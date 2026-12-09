export type QuestionType = "MCQ_SINGLE" | "MCQ_MULTI" | "CODING";

export type ExamOption = { id: string; text: string };
export type ExamQuestion = {
    id: string;
    type: QuestionType;
    text: string;
    marks: number;
    codeStub?: string | null;
    options: ExamOption[];
}

export type AnswerMap = Record<string, { selectedOptionIds: string; codeAnswer?: string }>;