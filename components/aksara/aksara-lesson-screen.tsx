"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { LessonBackdrop } from "@/components/lesson/lesson-backdrop";
import { LessonFooter } from "@/components/lesson/lesson-footer";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { LessonPanel } from "@/components/lesson/lesson-panel";
import { LESSON_COLUMN_CLASSES } from "@/components/lesson/lesson-stage";
import { OpenExplanationButton } from "@/components/lesson/open-explanation-button";
import { Button } from "@/components/ui/button";
import { useAksaraKeyboardToggle } from "@/hooks/use-aksara-keyboard-toggle";
import { useAnswerSound } from "@/hooks/use-answer-sound";
import { usePreloadSavingScene } from "@/hooks/use-saving-puppet";
import {
  checkAksaraAnswer,
  describeAksaraAnswer,
  EMPTY_AKSARA_DRAFT,
  isAksaraDraftReady,
  type AksaraDraft,
} from "@/lib/aksara/check-answer";
import type { UnitTestSummary } from "@/lib/achievement/achievements";
import type { AksaraKeyGroup, AksaraLesson } from "@/lib/aksara/types";
import { getAnswerOutcome } from "@/lib/sound/answer-sound";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import {
  canOpenExplanation,
  createLessonSession,
  getCorrectCount,
  reduceLessonSession,
} from "@/lib/lesson/lesson-session";
import type { AksaraExplanation as AksaraExplanationContent } from "@/lib/validators/aksara-explanation";
import { AksaraExplanation } from "./aksara-explanation";
import { AksaraIntro } from "./aksara-intro";
import { AksaraKeyboardPopup } from "./aksara-keyboard-popup";
import { AksaraLessonCompletion } from "./aksara-lesson-completion";
import { AksaraQuestionHeading } from "./aksara-question-heading";
import { AksaraQuestionView } from "./aksara-question-views";

const explanationText = UI_TEXT.lesson.explanation;

type AksaraLessonScreenProps = {
  unitId: string;
  lessonId: string;
  lessonTitle: string;
  explanation?: AksaraExplanationContent;
  /** Pelajaran yang belum selesai dibuka dengan Penjelasan lalu Kartu Kenalan; yang diulang langsung ke Soal. */
  startsWithIntroduction: boolean;
  languageCode: LanguageCode;
  scriptName: string;
  keyboardGroups: AksaraKeyGroup[];
  totalKeyCount: number;
  lesson: AksaraLesson;
  currentXp: number;
  learnerName: string;
  unitTest: UnitTestSummary | null;
  backHref: string;
};

export function AksaraLessonScreen({
  unitId,
  lessonId,
  lessonTitle,
  explanation,
  startsWithIntroduction,
  languageCode,
  scriptName,
  keyboardGroups,
  totalKeyCount,
  lesson,
  currentXp,
  learnerName,
  unitTest,
  backHref,
}: AksaraLessonScreenProps) {
  const { introKeys, questions, keyboardKeys } = lesson;
  const startsWithIntroCards = startsWithIntroduction && introKeys.length > 0;
  const startsWithExplanation =
    startsWithIntroduction && explanation !== undefined;
  const [isIntroDone, setIsIntroDone] = useState(!startsWithIntroCards);
  const [session, dispatch] = useReducer(reduceLessonSession, undefined, () =>
    createLessonSession(questions.length, { startsWithExplanation }),
  );
  const [draft, setDraft] = useState<AksaraDraft>(EMPTY_AKSARA_DRAFT);
  usePreloadSavingScene("aksara", languageCode);
  const keyboard = useAksaraKeyboardToggle();
  const latestIntroConfigRef = useRef({
    startsWithIntroCards,
    startsWithExplanation,
  });

  useEffect(() => {
    latestIntroConfigRef.current = {
      startsWithIntroCards,
      startsWithExplanation,
    };
  }, [startsWithIntroCards, startsWithExplanation]);

  // Next.js <Activity> menyimpan state halaman saat ditinggalkan; reset hanya saat unmount agar revalidasi setelah selesai tidak mengembalikan ke Penjelasan.
  useEffect(() => {
    return () => {
      const latest = latestIntroConfigRef.current;
      dispatch({
        type: "reset",
        startsWithExplanation: latest.startsWithExplanation,
      });
      setDraft(EMPTY_AKSARA_DRAFT);
      setIsIntroDone(!latest.startsWithIntroCards);
    };
  }, []);

  const isFinished = session.phase === "finished";
  useAnswerSound(
    session.phase === "feedback"
      ? getAnswerOutcome(session.results[session.questionIndex])
      : null,
  );
  const openExplanation =
    explanation && isIntroDone && canOpenExplanation(session)
      ? () => dispatch({ type: "openExplanation" })
      : undefined;
  const explanationScreen = explanation && session.showsExplanation && (
    <AksaraExplanation
      title={lessonTitle}
      content={explanation}
      languageCode={languageCode}
      questionCount={questions.length}
      actionLabel={getExplanationActionLabel(isFinished, isIntroDone)}
      onAction={() => dispatch({ type: "closeExplanation" })}
      backHref={backHref}
    />
  );

  // Layar akhir tetap terpasang di balik Penjelasan, karena memasangnya ulang akan mengirim hasil Pelajaran dua kali.
  if (isFinished) {
    return (
      <>
        {explanationScreen}
        <div hidden={Boolean(explanationScreen)}>
          <AksaraLessonCompletion
            unitId={unitId}
            lessonId={lessonId}
            languageCode={languageCode}
            correctCount={getCorrectCount(session)}
            total={questions.length}
            newKeys={introKeys}
            currentXp={currentXp}
            learnerName={learnerName}
            unitTest={unitTest}
            backHref={backHref}
            onOpenExplanation={openExplanation}
          />
        </div>
      </>
    );
  }
  if (explanationScreen) return explanationScreen;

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
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      <LessonBackdrop languageCode={languageCode} />
      <main
        className={`${LESSON_COLUMN_CLASSES} flex flex-1 flex-col gap-3 px-3 pt-3 lg:justify-center ${getBottomSpaceClasses(showsKeyboard, keyboard.isOpen)}`}
      >
        <LessonHeader
          questionNumber={session.questionIndex + 1}
          answered={session.results.length}
          correctCount={getCorrectCount(session)}
          total={questions.length}
          backHref={backHref}
        />
        <LessonPanel isOpenOnDesktop={isIntroDone}>
          {/* Pelajaran baru baru saja menampilkan Penjelasan, jadi tautan ini hanya untuk Pelajaran yang diulang. */}
          {openExplanation && !session.startsWithExplanation && (
            <OpenExplanationButton onOpen={openExplanation} />
          )}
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
        </LessonPanel>
      </main>

      {showsKeyboard && (
        <AksaraKeyboardPopup
          isOpen={keyboard.isOpen}
          onClose={keyboard.close}
          languageCode={languageCode}
          scriptName={scriptName}
          groups={keyboardGroups}
          keys={keyboardKeys}
          totalKeyCount={totalKeyCount}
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
    </div>
  );
}

// Ruang kosong di bawah soal di HP/tablet agar tidak tertutup keyboard fixed; di desktop keyboard ikut alur halaman.
function getBottomSpaceClasses(
  showsKeyboard: boolean,
  isKeyboardOpen: boolean,
) {
  if (!showsKeyboard)
    return "pb-3 max-lg:has-data-result-bar:pb-52 lg:pb-28 compact-desktop:pb-3";
  return isKeyboardOpen ? "pb-[26rem] lg:pb-4" : "pb-48 lg:pb-4";
}

function getExplanationActionLabel(isFinished: boolean, isIntroDone: boolean) {
  if (isFinished) return explanationText.backToResult;
  return isIntroDone
    ? explanationText.start
    : UI_TEXT.aksara.explanation.continueToIntro;
}
