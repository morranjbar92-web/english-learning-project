"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listExams,
  saveExam,
  deleteExam,
  newExamId,
  type Exam,
} from "../../lib/exam";
import ExamQuestionForm from "./ExamQuestionForm";
import ExamPreview from "./ExamPreview";
import ResultsView from "./ResultsView";
import "./exam.css";

const TEACHER_KEY = "linguapro-exam-teacher";

function getTeacherId(): string {
  if (typeof window === "undefined") return "guest";
  let id = window.localStorage.getItem(TEACHER_KEY);
  if (!id) {
    id = `teacher-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(TEACHER_KEY, id);
  }
  return id;
}

function emptyExam(owner: string): Exam {
  return {
    id: newExamId(),
    meta: {
      title: "",
      description: "",
      durationMinutes: 30,
      negativeMarking: false,
      maxAttempts: 0,
      active: true,
      owner,
      createdAt: new Date().toISOString(),
    },
    questions: [],
  };
}

export default function OnlineExamTeacherPage() {
  const [owner] = useState(getTeacherId);
  const [exams, setExams] = useState<Exam[]>([]);
  const [editing, setEditing] = useState<Exam | null>(null);
  const [previewing, setPreviewing] = useState<Exam | null>(null);
  const [resultsExam, setResultsExam] = useState<Exam | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setExams(listExams(owner));
  }, [owner]);

  useEffect(refresh, [refresh]);

  function examLink(exam: Exam): string {
    // Static-export-safe shareable link. The 20-hex-char id is not guessable.
    // GitHub Pages (output:"export") cannot serve /online-exam/<id>/ as a
    // dynamic route, so the id rides in a query param on the single route.
    const base =
      window.location.origin +
      "/english-learning-project/online-exam/?id=" +
      exam.id;
    return base;
  }

  function copyLink(exam: Exam) {
    void navigator.clipboard
      .writeText(examLink(exam))
      .then(() => {
        setCopiedId(exam.id);
        window.setTimeout(() => setCopiedId(null), 1500);
      })
      .catch(() => {
        window.prompt("لینک آزمون را کپی کن:", examLink(exam));
      });
  }

  function startNew() {
    setEditing(emptyExam(owner));
  }

  function commitExam(exam: Exam) {
    saveExam(exam);
    refresh();
  }

  function removeExam(id: string) {
    if (window.confirm("این آزمون برای همیشه حذف شود؟ پاسخ‌های ثبت‌شده هم پاک می‌شود.")) {
      deleteExam(id);
      refresh();
    }
  }

  return (
    <main className="exam-page" dir="rtl">
      <div className="exam-shell">
        <a className="exam-back" href="/english-learning-project/">
          ← بازگشت به LinguaPro
        </a>
        <div className="exam-hero">
          <h1>سامانهٔ آزمون آنلاین · پنل معلم</h1>
          <p>
            آزمون بساز، لینک اختصاصی را برای دانش‌آموزان بفرست و نتایج را در همین
            پنل بررسی کن.
          </p>
          <div className="exam-hero-actions">
            <button className="primary" type="button" onClick={startNew}>
              + ساخت آزمون جدید
            </button>
          </div>
        </div>

        {editing && (
          <ExamQuestionForm
            key={editing.id}
            exam={editing}
            onChange={setEditing}
            onCancel={() => setEditing(null)}
            onSave={() => {
              commitExam(editing);
              setEditing(null);
            }}
          />
        )}

        {previewing && (
          <div className="exam-card">
            <div className="exam-row" style={{ marginBottom: 14 }}>
              <strong>پیش‌نمایش آزمون: {previewing.meta.title || "—"}</strong>
              <span style={{ flex: 1 }} />
              <button className="btn btn-sm btn-ghost" type="button" onClick={() => setPreviewing(null)}>
                بستن
              </button>
            </div>
            <ExamPreview exam={previewing} />
          </div>
        )}

        {resultsExam && (
          <ResultsView
            exam={resultsExam}
            onClose={() => setResultsExam(null)}
          />
        )}

        {!editing && !previewing && !resultsExam && (
          <>
            {exams.length === 0 ? (
              <div className="exam-card exam-empty">
                هنوز آزمونی نساخته‌ای. با «ساخت آزمون جدید» شروع کن.
              </div>
            ) : (
              <div className="exam-grid">
                {exams.map((exam) => (
                  <div className="exam-exam-card" key={exam.id}>
                    <div className="meta">
                      <span className={exam.meta.active ? "pill" : "pill inactive"}>
                        {exam.meta.active ? "فعال" : "غیرفعال"}
                      </span>
                      {exam.meta.grade && <span className="pill">پایهٔ {exam.meta.grade}</span>}
                      <span className="pill">{exam.questions.length} سؤال</span>
                      <span className="pill">{exam.meta.durationMinutes} دقیقه</span>
                    </div>
                    <div className="body">
                      <h3>{exam.meta.title || "بدون عنوان"}</h3>
                      <p>{exam.meta.description || "توضیحاتی ثبت نشده است."}</p>
                    </div>
                    <div className="link-row">
                      <code>{examLink(exam)}</code>
                      <button
                        className="btn btn-sm btn-ghost"
                        type="button"
                        onClick={() => copyLink(exam)}
                      >
                        {copiedId === exam.id ? "کپی شد ✓" : "کپی لینک"}
                      </button>
                    </div>
                    <div className="exam-row">
                      <button
                        className="btn btn-sm btn-ghost"
                        type="button"
                        onClick={() => setEditing(JSON.parse(JSON.stringify(exam)))}
                      >
                        ویرایش
                      </button>
                      <button
                        className="btn btn-sm btn-ghost"
                        type="button"
                        onClick={() => setPreviewing(JSON.parse(JSON.stringify(exam)))}
                      >
                        پیش‌نمایش
                      </button>
                      <button
                        className="btn btn-sm btn-ghost"
                        type="button"
                        onClick={() => setResultsExam(JSON.parse(JSON.stringify(exam)))}
                      >
                        نتایج
                      </button>
                      <button
                        className="btn btn-sm btn-ghost"
                        type="button"
                        onClick={() =>
                          commitExam({ ...exam, meta: { ...exam.meta, active: !exam.meta.active } })
                        }
                      >
                        {exam.meta.active ? "غیرفعال‌کردن" : "فعال‌کردن"}
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        type="button"
                        onClick={() => removeExam(exam.id)}
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
