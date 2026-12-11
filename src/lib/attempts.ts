import prisma from "../../prisma/db";
import { calculateScore } from "./scoring";

export function getAttemptDeadline(startedAt: Date, durationMin: number, endsAt?: Date | null) {
    const durationDeadline = startedAt.getTime() + durationMin * 60_000;
    if (endsAt && endsAt.getTime() < durationDeadline) {
        return new Date(endsAt.getTime());
    }
    return new Date(durationDeadline);
}

export async function finalizeAttempt(attemptId: string, userId: string) {
    const attempt = await prisma.orm.public.Attempt
        .where({ id: attemptId, userId })
        .include("answers")
        .include("exam", (exam) =>
            exam.include("questions", (examQuestion) =>
                examQuestion.include("question", (question) =>
                    question.include("options")
                )
            )
        )
        .first()
    if (!attempt) throw new Error("Attempt not found");
    if (attempt.status === "SUBMITTED") return attempt;

    const exam = attempt.exam;
    if (!exam) throw new Error("Exam data missing for this attempt");

    const questions = exam.questions
        .map((que) => que.question)
        .filter((q): q is NonNullable<typeof q> => q !== null);

    const answers = attempt.answers.map((ans) => ({
        ...ans,
        selectedOptionIds: [...ans.selectedOptionIds],
    }));

    const score = calculateScore(
        questions,
        answers,
        exam.negativeMarking
    );

    return prisma.orm.public.Attempt
        .where({ id: attemptId, userId })
        .update({
            score,
            status: "SUBMITTED",
            submittedAt: new Date(),
        })
}

export async function assertAttemptOpen(attemptId: string, userId: string) {
    const attempt = await prisma.orm.public.Attempt
        .where({id: attemptId, userId})
        .include("exam")
        .first()

    if(!attempt || attempt.status !== "IN_PROGRESS" || !attempt.exam) throw new Error("Attempt Closed");
    const deadline = getAttemptDeadline(attempt.startedAt, attempt.exam.durationMin, attempt.exam.endsAt);
    if(Date.now() > deadline.getTime() + 15_000) {
        await finalizeAttempt(attemptId, userId);
        throw new Error("Time is up");
    } 
    return attempt;
}

export const assertAttemtOpen = assertAttemptOpen;
