"use client";

import { useEffect, useReducer, useState } from "react";
import type { UnitTestSummary } from "@/lib/achievement/achievements";
import type { LanguageCode } from "@/lib/languages";
import {
  checkAnswer,
  describeCorrectAnswer,
  draftToAnswer,
  EMPTY_DRAFT,
  type AnswerDraft,
} from "@/lib/lesson/check-answer";
import {
  createLessonSession,
  getCorrectCount,
  reduceLessonSession,
} from "@/lib/lesson/lesson-session";
import type { Question } from "@/lib/validators/question";
import { LessonCompletion } from "./lesson-completion";
import { LessonFooter } from "./lesson-footer";
import { LessonHeader } from "./lesson-header";
import { QuestionHeading } from "./question-heading";
import { QuestionView } from "./question-view";
import { SpeakView } from "./speak-view";

type LessonScreenProps = {
  unitId: string;
  lessonId: string;
  languageCode: LanguageCode;
  questions: Question[];
  currentXp: number;
  learnerName: string;
  unitTest: UnitTestSummary | null;
  backHref: string;
};

export function LessonScreen({
  unitId,
  lessonId,
  languageCode,
  questions,
  currentXp,
  learnerName,
  unitTest,
  backHref,
}: LessonScreenProps) {
  const [session, dispatch] = useReducer(
    reduceLessonSession,
    questions.length,
    createLessonSession,
  );
  const [draft, setDraft] = useState<AnswerDraft>(EMPTY_DRAFT);

  // Next.js <Activity> menyimpan state halaman saat ditinggalkan; reset sesi agar pengulangan babak selalu mulai dari soal pertama.
  useEffect(() => {
    return () => {
      dispatch({ type: "reset" });
      setDraft(EMPTY_DRAFT);
    };
  }, []);

  if (session.phase === "finished") {
    return (
      <LessonCompletion
        unitId={unitId}
        lessonId={lessonId}
        questions={questions}
        results={session.results}
        languageCode={languageCode}
        currentXp={currentXp}
        learnerName={learnerName}
        unitTest={unitTest}
        backHref={backHref}
      />
    );
  }

  const question = questions[session.questionIndex];
  const answer =
    question.type === "speak" ? null : draftToAnswer(question, draft);
  const feedback =
    session.phase === "feedback"
      ? { isCorrect: session.results[session.questionIndex] }
      : null;

  function checkDraft() {
    if (question.type === "speak" || answer === null) return;
    dispatch({ type: "check", isCorrect: checkAnswer(question, answer) });
  }

  // Soal ucapan punya panel hasilnya sendiri, jadi langsung lanjut setelah hasilnya dicatat.
  function finishSpeaking(isCorrect: boolean) {
    dispatch({ type: "check", isCorrect });
    dispatch({ type: "continue" });
  }

  function goToNextQuestion() {
    setDraft(EMPTY_DRAFT);
    dispatch({ type: "continue" });
  }

  return (
    <>
      <main className="mx-auto flex min-h-dvh w-full max-w-lesson flex-col gap-5 px-4 pt-4 pb-48">
        <LessonHeader
          answered={session.results.length}
          correctCount={getCorrectCount(session)}
          total={questions.length}
          backHref={backHref}
        />
        <QuestionHeading
          question={question}
          languageCode={languageCode}
          number={session.questionIndex + 1}
          total={questions.length}
        />
        {question.type === "speak" ? (
          <SpeakView
            key={question.id}
            question={question}
            languageCode={languageCode}
            onFinish={finishSpeaking}
          />
        ) : (
          <QuestionView
            key={question.id}
            question={question}
            languageCode={languageCode}
            draft={draft}
            onDraftChange={setDraft}
            feedback={feedback}
          />
        )}
      </main>
      {question.type !== "speak" && (
        <LessonFooter
          feedback={
            feedback && {
              ...feedback,
              correctAnswer: describeCorrectAnswer(question),
            }
          }
          canCheck={answer !== null}
          isLastQuestion={session.questionIndex === questions.length - 1}
          onCheck={checkDraft}
          onContinue={goToNextQuestion}
        />
      )}
    </>
  );
}
