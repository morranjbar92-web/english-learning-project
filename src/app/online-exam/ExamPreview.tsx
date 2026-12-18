"use client";

import type { Exam, Question } from "../../lib/exam";
import { gradeExam, shuffleQuestions } from "../../lib/exam";

/**
 * Teacher-side preview: renders each question the way a student would see it
 * (shuffled per a sample student) plus the correct answers for the teacher.
 */
export default function ExamPreview({ exam }: { exam: Exam }) {
  const questions = shuffleQuestions(exam, "preview-teacher");
  const graded = gradeExam(exam, {});

  function renderQuestion(q: Question, index: number) {
    const g = graded.byQuestion[q.id];
    return (
      <div className="exam-card" key={q.id} style={{ background: "#fbfaff" }}>
        <div className="exam-row" style={{ marginBottom: 8 }}>
          <span className="pill" style={{ background: "#0f172a", color: "#bae6fd" }}>
            {index + 1}
          </span>
          <span className="pill">{q.points} امتیاز</span>
          {g?.manual && <span className="pill" style={{ background: "#fef9c3", color: "#854d0e" }}>تصحیح دستی</span>}
        </div>
        <p className="q-prompt" dir="auto">{q.prompt || "بدون توضیح"}</p>

        {q.media && q.mediaKind === "image" && <img src={q.media} alt="" style={{ maxWidth: 220, borderRadius: 8 }} />}
        {q.media && q.mediaKind === "audio" && <audio src={q.media} controls style={{ width: "100%" }} />}
        {(q.kind === "comprehension" || q.kind === "listening") && q.comprehensionPassage && (
          <p style={{ background: "#f0edff", padding: 10, borderRadius: 8, fontSize: 13 }}>{q.comprehensionPassage}</p>
        )}

        {q.kind === "dictation" && (
          <div style={{ background: "#f0edff", padding: 10, borderRadius: 8, fontSize: 13 }}>
            <div dir="ltr">{q.dictation}</div>
            <div style={{ marginTop: 4, fontSize: 11, color: "#8b8aa0" }}>
              پخش {q.dictationRepeats ?? 2} بار · فاصله {q.dictationGapSec ?? 1}s · سرعت {q.dictationSpeed ?? 0.9}
              {(q.dictationShowAnswerAfter ?? true) ? " · نمایش پاسخ بعد از آزمون" : " · نمایش پاسخ غیرفعال"}
            </div>
          </div>
        )}

        {(q.choices ?? []).length > 0 && (
          <ol style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4, fontSize: 13 }}>
            {q.choices!.map((c, i) => (
              <li key={i} style={(q.correctIndex ?? -1) === i ? { color: "#166534", fontWeight: 700 } : {}}>
                {i + 1}. {c || "—"}{(q.correctIndex ?? -1) === i ? " ✓" : ""}
              </li>
            ))}
          </ol>
        )}

        {(q.kind === "short-answer" || q.kind === "fill-blank") && (
          <p style={{ fontSize: 13 }}>
            پاسخ: <strong dir="ltr">{q.correctText || "—"}</strong>
            {q.accepted?.length ? <span> · جایگزین: <span dir="ltr">{q.accepted.join("، ")}</span></span> : null}
          </p>
        )}

        {q.kind === "word-order" && (
          <p style={{ fontSize: 13 }}>ترتیب صحیح: <strong dir="ltr">{(q.correctOrder ?? []).join(" ")}</strong></p>
        )}

        {q.kind === "matching" && (
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
            {(q.matchPairs ?? []).map((p, i) => (
              <li key={i}>{p.left} → {p.right}</li>
            ))}
          </ul>
        )}

        {(q.kind === "essay" || q.kind === "writing") && q.rubric && (
          <p style={{ fontSize: 12, color: "#8b8aa0" }}>معیار: {q.rubric}</p>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="exam-card">
        <strong>پیش‌نمایش آزمون: </strong>
        {exam.meta.title || "—"} ({questions.length} سؤال، {graded.maxScore} امتیاز)
      </div>
      {questions.map((q, i) => renderQuestion(q, i))}
    </div>
  );
}
