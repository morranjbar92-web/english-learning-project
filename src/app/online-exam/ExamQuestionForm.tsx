"use client";

import { useState } from "react";
import type { Exam, Question } from "../../lib/exam";
import { newExamId } from "../../lib/exam";
import ExamQuestionEditor from "./ExamQuestionEditor";
import ExamPreview from "./ExamPreview";

type Props = {
  exam: Exam;
  onChange: (exam: Exam) => void;
  onCancel: () => void;
  onSave: () => void;
};

export function newQuestion(kind: Question["kind"]): Question {
  const base: Question = { id: newExamId(), kind, prompt: "", points: 1 };
  if (
    kind === "multiple-choice" ||
    kind === "true-false" ||
    kind === "image" ||
    kind === "audio" ||
    kind === "comprehension" ||
    kind === "listening"
  ) {
    base.choices = kind === "true-false" ? ["درست", "غلط"] : ["", "", "", ""];
    base.correctIndex = 0;
  }
  if (kind === "short-answer" || kind === "fill-blank") {
    base.correctText = "";
    base.accepted = [];
  }
  if (kind === "word-order") base.correctOrder = [];
  if (kind === "matching") base.matchPairs = [{ left: "", right: "" }];
  if (kind === "dictation") {
    base.dictation = "";
    base.dictationRepeats = 2;
    base.dictationGapSec = 1;
    base.dictationSpeed = 0.9;
    base.dictationShowAnswerAfter = true;
  }
  if (kind === "listening") base.listeningText = "";
  if (kind === "comprehension") base.comprehensionPassage = "";
  if (kind === "essay" || kind === "writing") base.rubric = "";
  return base;
}

export default function ExamQuestionForm({ exam, onChange, onCancel, onSave }: Props) {
  const [tab, setTab] = useState<"meta" | "questions" | "preview">("meta");
  const [valid, setValid] = useState(true);

  function updateMeta(patch: Partial<Exam["meta"]>) {
    onChange({ ...exam, meta: { ...exam.meta, ...patch } });
  }

  function updateQuestion(id: string, patch: Partial<Question>) {
    onChange({
      ...exam,
      questions: exam.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    });
  }

  function addQuestion() {
    const q = newQuestion("multiple-choice");
    onChange({ ...exam, questions: [...exam.questions, q] });
  }

  function moveQuestion(id: string, dir: -1 | 1) {
    const idx = exam.questions.findIndex((q) => q.id === id);
    const to = idx + dir;
    if (idx < 0 || to < 0 || to >= exam.questions.length) return;
    const next = exam.questions.slice();
    [next[idx], next[to]] = [next[to], next[idx]];
    onChange({ ...exam, questions: next });
  }

  function removeQuestion(id: string) {
    onChange({ ...exam, questions: exam.questions.filter((q) => q.id !== id) });
  }

  function trySave() {
    if (!exam.meta.title.trim()) {
      setValid(false);
      setTab("meta");
      return;
    }
    if (exam.questions.length === 0) {
      setValid(false);
      setTab("questions");
      return;
    }
    setValid(true);
    onSave();
  }

  return (
    <div className="exam-card">
      <div className="exam-row" style={{ marginBottom: 14 }}>
        {(["meta", "questions", "preview"] as const).map((t) => (
          <button
            key={t}
            className="btn btn-sm"
            type="button"
            style={tab === t ? { background: "#6754e8", color: "#fff" } : {}}
            onClick={() => setTab(t)}
          >
            {t === "meta" ? "مشخصات آزمون" : t === "questions" ? `سؤالات (${exam.questions.length})` : "پیش‌نمایش"}
          </button>
        ))}
        <span style={{ flex: 1 }} />
        <button className="btn btn-sm btn-ghost" type="button" onClick={onCancel}>
          انصراف
        </button>
        <button className="btn btn-sm btn-primary" type="button" onClick={trySave}>
          ذخیرهٔ آزمون
        </button>
      </div>

      {!valid && (
        <div className="cheat-banner">
          عنوان آزمون یا حداقل یک سؤال لازم است تا بتوانی ذخیره کنی.
        </div>
      )}

      {tab === "meta" && <MetaTab exam={exam} updateMeta={updateMeta} />}
      {tab === "questions" && (
        <div style={{ display: "grid", gap: 14 }}>
          {exam.questions.map((q, i) => (
            <ExamQuestionEditor
              key={q.id}
              index={i}
              question={q}
              onChange={(patch) => updateQuestion(q.id, patch)}
              onMove={(dir) => moveQuestion(q.id, dir)}
              onRemove={() => removeQuestion(q.id)}
            />
          ))}
          <button className="btn btn-ghost" type="button" onClick={addQuestion}>
            + افزودن سؤال
          </button>
        </div>
      )}
      {tab === "preview" && <ExamPreview exam={exam} />}
    </div>
  );
}

function MetaTab({ exam, updateMeta }: { exam: Exam; updateMeta: (p: Partial<Exam["meta"]>) => void }) {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="exam-field" style={{ flexBasis: "100%" }}>
        <label>عنوان آزمون</label>
        <input value={exam.meta.title} onChange={(e) => updateMeta({ title: e.target.value })} placeholder="مثلاً آزمون واحد ۳ انگلیسی پایهٔ نهم" />
      </div>
      <div className="exam-field" style={{ flexBasis: "100%" }}>
        <label>توضیحات (اختیاری)</label>
        <textarea rows={2} value={exam.meta.description ?? ""} onChange={(e) => updateMeta({ description: e.target.value })} />
      </div>
      <div className="exam-row" style={{ flexBasis: "100%" }}>
        <div className="exam-field">
          <label>پایهٔ تحصیلی</label>
          <select value={exam.meta.grade ?? ""} onChange={(e) => updateMeta({ grade: e.target.value })}>
            <option value="">نشان نده</option>
            <option value="7">پایهٔ ۷</option>
            <option value="8">پایهٔ ۸</option>
            <option value="9">پایهٔ ۹</option>
            <option value="عمومی">عمومی</option>
          </select>
        </div>
        <div className="exam-field">
          <label>مدت (دقیقه)</label>
          <input type="number" min={0} value={exam.meta.durationMinutes} onChange={(e) => updateMeta({ durationMinutes: Number(e.target.value) })} />
        </div>
        <div className="exam-field">
          <label>بیشینهٔ دفعات (۰ = نامحدود)</label>
          <input type="number" min={0} value={exam.meta.maxAttempts} onChange={(e) => updateMeta({ maxAttempts: Number(e.target.value) })} />
        </div>
      </div>
      <div className="exam-row" style={{ flexBasis: "100%" }}>
        <div className="exam-field">
          <label>شروع (اختیاری)</label>
          <input type="datetime-local" value={exam.meta.startsAt ?? ""} onChange={(e) => updateMeta({ startsAt: e.target.value })} />
        </div>
        <div className="exam-field">
          <label>پایان (اختیاری)</label>
          <input type="datetime-local" value={exam.meta.endsAt ?? ""} onChange={(e) => updateMeta({ endsAt: e.target.value })} />
        </div>
      </div>
      <div className="exam-row" style={{ flexBasis: "100%" }}>
        <label className="exam-toggle">
          <input type="checkbox" checked={exam.meta.negativeMarking} onChange={(e) => updateMeta({ negativeMarking: e.target.checked })} />
          نمرهٔ منفی برای پاسخ‌های غلط چندگزینه‌ای
        </label>
        <label className="exam-toggle">
          <input type="checkbox" checked={exam.meta.active} onChange={(e) => updateMeta({ active: e.target.checked })} />
          آزمون فعال است
        </label>
      </div>
      <div className="exam-field" style={{ flexBasis: "100%" }}>
        <label>رمز ورود اختیاری (خالی = بدون رمز)</label>
        <input value={exam.meta.password ?? ""} onChange={(e) => updateMeta({ password: e.target.value })} placeholder="برای محدودکردن دسترسی، رمز تعیین کن" />
      </div>
    </div>
  );
}
