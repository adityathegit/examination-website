type ScoreQuestion = {
    id: string;
    marks: number;
    type: "MCQ_SINGLE" | "MCQ_MULTI" | "CODING";
    options: { id: string, isCorrect: boolean }[];
};

type ScoreAnswer = {
    questionId: string;
    selectedOptionIds: string[]
};

export function calculateScore(
    questions: ScoreQuestion[],
    answers: ScoreAnswer[],
    negativeMarking: number
): number {
    const byQuestion = new Map(answers.map((answer) => [answer.questionId, answer]));
    let score = 0;

    for(const question of questions) {
        if(question.type === "CODING") continue;
        const answer = byQuestion.get(question.id);
        if(!answer || answer.selectedOptionIds.length === 0) continue;

        const correct = question.options.filter((option) => option.isCorrect).map((option) =>  option.id).sort();
        const picked = [...answer.selectedOptionIds].sort();
        const isRight = correct.length === picked.length && correct.every((id, i) => id === picked[i]);

        score += isRight ? question.marks : -question.marks * negativeMarking;
    }

    return Math.round(score * 100) / 100;
}
