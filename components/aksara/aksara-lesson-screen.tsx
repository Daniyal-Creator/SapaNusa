"use client";

import { useEffect, useReducer, useState } from "react";
import { LessonFooter } from "@/components/lesson/lesson-footer";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { Button } from "@/components/ui/button";
import { useAksaraKeyboardToggle } from "@/hooks/use-aksara-keyboard-toggle";
import {
  checkAksaraAnswer,
  describeAksaraAnswer,
  EMPTY_AKSARA_DRAFT,
  isAksaraDraftReady,
  type AksaraDraft,
} from "@/lib/aksara/check-answer";
import type { AksaraKeyGroup, AksaraLesson } from "@/lib/aksara/types";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import {
  createLessonSession,
  getCorrectCount,
  reduceLessonSession,
} from "@/lib/lesson/lesson-session";
import { AksaraIntro } from "./aksara-intro";
import { AksaraKeyboardPopup } from "./aksara-keyboard-popup";
import { AksaraLessonCompletion } from "./aksara-lesson-completion";
import { AksaraQuestionHeading } from "./aksara-question-heading";
import { AksaraQuestionView } from "./aksara-question-views";

type AksaraLessonScreenProps = {
  languageCode: LanguageCode;
  scriptName: string;
  keyboardGroups: AksaraKeyGroup[];
  totalKeyCount: number;
  lesson: AksaraLesson;
  backHref: string;
  boardHref: string;
};

export function AksaraLessonScreen({
  languageCode,
  scriptName,
  keyboardGroups,
  totalKeyCount,
  lesson,
  backHref,
  boardHref,
}: AksaraLessonScreenProps) {
  const { introKeys, questions, keyboardKeys } = lesson;
  const [isIntroDone, setIsIntroDone] = useState(introKeys.length === 0);
  const [session, dispatch] = useReducer(
    reduceLessonSession,
    questions.length,
    createLessonSession,
  );
  const [draft, setDraft] = useState<AksaraDraft>(EMPTY_AKSARA_DRAFT);
  const keyboard = useAksaraKeyboardToggle();

  // Next.js <Activity> menyimpan state halaman saat ditinggalkan; reset agar babak selalu mulai dari awal.
  useEffect(() => {
    return () => {
      dispatch({ type: "reset" });
      setDraft(EMPTY_AKSARA_DRAFT);
      setIsIntroDone(introKeys.length === 0);
    };
  }, [introKeys.length]);

  if (session.phase === "finished") {
    return (
      <AksaraLessonCompletion
        languageCode={languageCode}
        correctCount={getCorrectCount(session)}
        total={questions.length}
        newKeys={introKeys}
        backHref={backHref}
        boardHref={boardHref}
      />
    );
  }

  const question = questions[session.questionIndex];
  const feedback =
    session.phase === "feedback"
      ? { isCorrect: session.results[session.questionIndex] }
      : null;
  const canCheck = isAksaraDraftReady(question, draft);
  const showsKeyboard =
    isIntroDone && question.type === "write" && feedback === null;

  function checkDraft() {
    keyboard.close();
    dispatch({ type: "check", isCorrect: checkAksaraAnswer(question, draft) });
  }

  function goToNextQuestion() {
    keyboard.close();
    setDraft(EMPTY_AKSARA_DRAFT);
    dispatch({ type: "continue" });
  }

  return (
    <>
      <main
        className={`mx-auto flex min-h-dvh w-full max-w-lesson flex-col gap-5 px-4 pt-4 ${getBottomSpaceClasses(showsKeyboard, keyboard.isOpen)}`}
      >
        <LessonHeader
          answered={session.results.length}
          correctCount={getCorrectCount(session)}
          total={questions.length}
          backHref={backHref}
        />
        {isIntroDone ? (
          <>
            <AksaraQuestionHeading
              question={question}
              number={session.questionIndex + 1}
              total={questions.length}
            />
            <AksaraQuestionView
              key={question.id}
              question={question}
              languageCode={languageCode}
              draft={draft}
              onDraftChange={setDraft}
              feedback={feedback}
              keyboard={keyboard}
            />
          </>
        ) : (
          <AksaraIntro
            languageCode={languageCode}
            keys={introKeys}
            onFinish={() => setIsIntroDone(true)}
          />
        )}
      </main>

      {showsKeyboard && (
        <AksaraKeyboardPopup
          placement="docked"
          isOpen={keyboard.isOpen}
          onClose={keyboard.close}
          languageCode={languageCode}
          scriptName={scriptName}
          groups={keyboardGroups}
          keys={keyboardKeys}
          totalKeyCount={totalKeyCount}
          showsLatinHints={false}
          onType={(insert) =>
            setDraft({ ...draft, typed: [...draft.typed, insert] })
          }
          onBackspace={() =>
            setDraft({ ...draft, typed: draft.typed.slice(0, -1) })
          }
          accessory={
            <div className="border-t-2 border-border-deco bg-page px-4 py-3 lg:border-x-2 lg:border-t-0">
              <Button
                className="w-full"
                disabled={!canCheck}
                onClick={checkDraft}
              >
                {UI_TEXT.lesson.check}
              </Button>
            </div>
          }
        />
      )}
      {isIntroDone && !showsKeyboard && (
        <LessonFooter
          feedback={
            feedback && {
              ...feedback,
              correctAnswer: describeAksaraAnswer(question),
            }
          }
          canCheck={canCheck}
          isLastQuestion={session.questionIndex === questions.length - 1}
          onCheck={checkDraft}
          onContinue={goToNextQuestion}
        />
      )}
    </>
  );
}

// Ruang kosong di bawah soal agar tidak tertutup keyboard atau tombol Periksa yang menempel di bawah layar.
function getBottomSpaceClasses(
  showsKeyboard: boolean,
  isKeyboardOpen: boolean,
) {
  if (!showsKeyboard) return "pb-48";
  return isKeyboardOpen ? "pb-[26rem]" : "pb-48 lg:pb-[24rem]";
}
