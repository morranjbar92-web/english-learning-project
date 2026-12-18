"use client";

import { useMemo, useState } from "react";
import type { GrammarExercise, GrammarLesson } from "./data";
import ExerciseBlock from "./ExerciseBlock";

function normalize(v: unknown): string {
  return String(v ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim();
}

export function isExerciseCorrect(
  ex: GrammarExercise,
  val: number | string | undefined
): boolean {
  if (val === undefined || val === "") return false;
  if (ex.type === "choice") return Number(val) === ex.answer;
  return (ex.acceptedAnswers ?? [String(ex.answer)])
    .map(normalize)
    .includes(normalize(val));
}

export default function LessonView({
  lesson,
  score,
  onBack,
  onComplete,
}: {
  lesson: GrammarLesson;
  score?: { correct: number; total: number };
  onBack: () => void;
  onComplete: (correct: number, total: number) => void;
}) {
  const allExercises = useMemo(
    () => [...lesson.exercises, ...lesson.quiz],
    [lesson]
  );

  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);

  const total = allExercises.length;
  const correctCount = allExercises.filter((ex) =>
    isExerciseCorrect(ex, answers[ex.id])
  ).length;

  function finish() {
    setFinished(true);
    onComplete(correctCount, total);
  }

  return (
    <main className="stage-lesson-page" dir="rtl">
      <div className="stage-lesson-shell">
        <div className="stage-lesson-top">
          <button className="stage-lesson-back" type="button" onClick={onBack}>
            ← بازگشت به فهرست
          </button>
          {score && (
            <span className="stage-lesson-retry-note">
              آخرین نمره: {score.correct}/{score.total}
            </span>
          )}
        </div>

        <h1>{lesson.title}</h1>
        <p className="stage-lesson-sub" dir="ltr">
          {lesson.subtitle}
        </p>
        <p className="stage-lesson-summary">{lesson.summary}</p>

        <section className="stage-lesson-block">
          <h2>نکات کلیدی</h2>
          <ul>
            {lesson.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </section>

        <section className="stage-lesson-block">
          <h2>مثال‌ها</h2>
          {lesson.examples.map((ex, i) => (
            <div className="stage-example" key={i}>
              <p dir="ltr">{ex.en}</p>
              <small>{ex.fa}</small>
            </div>
          ))}
        </section>

        {lesson.mistakes && lesson.mistakes.length > 0 && (
          <section className="stage-lesson-block">
            <h2>اشتباهات رایج</h2>
            {lesson.mistakes.map((m, i) => (
              <div className="stage-mistake" key={i}>
                <div dir="ltr">
                  <span className="stage-mistake-wrong">✗ {m.wrong}</span>
                  <span className="stage-mistake-right">✓ {m.right}</span>
                </div>
                <p>{m.why}</p>
              </div>
            ))}
          </section>
        )}

        <section className="stage-lesson-block">
          <h2>تمرین‌ها و آزمون</h2>
          <p className="stage-exercise-intro">
            پاسخ هر مورد را بده؛ بعد از «بررسی» دلیل پاسخ درست را می‌بینی.
          </p>

          {allExercises.map((ex) => (
            <ExerciseBlock
              key={ex.id}
              ex={ex}
              value={answers[ex.id]}
              revealed={Boolean(revealed[ex.id]) || finished}
              onChange={(v) => setAnswers((a) => ({ ...a, [ex.id]: v }))}
              onReveal={() =>
                setRevealed((r) => ({ ...r, [ex.id]: true }))
              }
            />
          ))}

          {!finished ? (
            <button
              type="button"
              className="stage-finish-btn"
              onClick={finish}
              disabled={Object.keys(revealed).length < total}
            >
              بررسی پاسخ‌ها و ثبت نمره ({correctCount} از {total} درست)
            </button>
          ) : (
            <div className="stage-result">
              <strong>
                نمره: {correctCount} از {total} —{" "}
                {Math.round((correctCount / total) * 100)}٪
              </strong>
              <p>
                {correctCount === total
                  ? "عالی! درس را کامل کردی."
                  : "بار دیگر مرور کن و دوباره تمرین بزن."}
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}