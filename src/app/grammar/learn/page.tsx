"use client";

import { useState } from "react";
import { grammarLevels, getLessonById } from "./data";
import type { GrammarLesson } from "./data";
import LessonView from "./LessonView";

const STORAGE_KEY = "linguapro-stage-grammar-progress-v1";
const root = "/english-learning-project";

type Progress = {
  completed: string[];
  scores: Record<string, { correct: number; total: number }>;
};

function loadProgress(): Progress {
  if (typeof window === "undefined") return { completed: [], scores: {} };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        completed: Array.isArray(p.completed) ? p.completed : [],
        scores: p.scores && typeof p.scores === "object" ? p.scores : {},
      };
    }
  } catch {
    /* storage optional */
  }
  return { completed: [], scores: {} };
}

function saveProgress(p: Progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* storage optional */
  }
}

export default function StageGrammarPage() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [activeLevel, setActiveLevel] = useState(grammarLevels[0].code);
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);

  function isUnlocked(lesson: GrammarLesson): boolean {
    return lesson.requires.every((req) => progress.completed.includes(req));
  }

  function completeLesson(lessonId: string, correct: number, total: number) {
    setProgress((prev) => {
      const next: Progress = {
        completed: prev.completed.includes(lessonId)
          ? prev.completed
          : [...prev.completed, lessonId],
        scores: { ...prev.scores, [lessonId]: { correct, total } },
      };
      saveProgress(next);
      return next;
    });
  }

  const level = grammarLevels.find((l) => l.code === activeLevel)!;
  const openLesson = openLessonId ? getLessonById(openLessonId) : undefined;

  if (openLesson) {
    return (
      <LessonView
        lesson={openLesson}
        score={progress.scores[openLesson.id]}
        onBack={() => setOpenLessonId(null)}
        onComplete={(c, t) => {
          completeLesson(openLesson.id, c, t);
          setOpenLessonId(null);
        }}
      />
    );
  }

  return (
    <main className="stage-grammar-page" dir="rtl">
      <div className="stage-grammar-shell">
        <header className="stage-grammar-hero lp-3d-card">
          <span className="stage-grammar-eyebrow">LINGUAPRO · STAGE GRAMMAR</span>
          <h1>آموزش گرامر مرحله‌به‌مرحله</h1>
          <p>
            از مبتدی تا پیشرفته، بدون وابستگی به کتاب درسی؛ هر درس با توضیح
            فارسی، مثال، اشتباهات رایج، تمرین تعاملی و آزمون. پیشرفتت ذخیره می‌شود.
          </p>
        </header>

        <div className="stage-grammar-levels" role="tablist">
          {grammarLevels.map((l) => (
            <button
              key={l.code}
              role="tab"
              aria-selected={activeLevel === l.code}
              className={`stage-grammar-level-tab ${
                activeLevel === l.code ? "active" : ""
              }`}
              onClick={() => {
                setActiveLevel(l.code);
                setOpenLessonId(null);
              }}
            >
              <strong>{l.code}</strong>
              <small>{l.name}</small>
            </button>
          ))}
        </div>

        <p className="stage-grammar-level-desc">{level.description}</p>

        <div className="stage-grammar-lessons">
          {level.lessons.map((lesson, i) => {
            const unlocked = isUnlocked(lesson);
            const done = progress.completed.includes(lesson.id);
            const score = progress.scores[lesson.id];
            return (
              <button
                key={lesson.id}
                className={`stage-grammar-lesson lp-3d-card ${
                  done ? "is-done" : ""
                } ${unlocked ? "" : "is-locked"}`}
                disabled={!unlocked}
                onClick={() => setOpenLessonId(lesson.id)}
              >
                <span className="stage-lesson-index">
                  {unlocked ? (i + 1).toLocaleString("fa-IR") : "🔒"}
                </span>
                <span className="stage-lesson-body">
                  <strong>{lesson.title}</strong>
                  <small dir="ltr">{lesson.subtitle}</small>
                </span>
                <span className="stage-lesson-status">
                  {done ? (
                    <em>{score ? `✓ ${score.correct}/${score.total}` : "✓"}</em>
                  ) : unlocked ? (
                    "شروع ←"
                  ) : (
                    "قفل"
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <a className="stage-grammar-back" href={root + "/grammar/"}>
          ← بازگشت به صفحهٔ گرامر
        </a>
      </div>
    </main>
  );
}