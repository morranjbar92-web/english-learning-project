"use client";

import type { Question, QuestionKind } from "../../lib/exam";
import "./exam.css";

const KIND_LABELS: Record<QuestionKind, string> = {
  "multiple-choice": "چهارگزینه‌ای",
  "true-false": "درست و غلط",
  "short-answer": "پاسخ کوتاه",
  essay: "تشریحی",
  "fill-blank": "جای خالی",
  "word-order": "مرتب‌سازی کلمات",
  matching: "وصل‌کردنی",
  image: "سؤال تصویری",
  audio: "سؤال صوتی",
  dictation: "املای انگلیسی",
  comprehension: "درک مطلب",
  listening: "شنیداری",
  writing: "نوشتاری",
};

import { ChoiceFields } from "./ExamQuestionEditor.Choice";
import { TextFields } from "./ExamQuestionEditor.Text";

type Props = {
  index: number;
  question: Question;
  onChange: (patch: Partial<Question>) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
};

export default function ExamQuestionEditor({
  index,
  question,
  onChange,
  onMove,
  onRemove,
}: Props) {
  const q = question;

  function setChoices(next: string[]) {
    onChange({ choices: next });
  }

  const hasChoices =
    q.kind === "multiple-choice" ||
    q.kind === "true-false" ||
    q.kind === "image" ||
    q.kind === "audio" ||
    q.kind === "comprehension" ||
    q.kind === "listening";

  return (
    <div className="exam-card" style={{ background: "#fbfaff" }}>
      <div className="exam-row" style={{ marginBottom: 10 }}>
        <span className="pill" style={{ background: "#0f172a", color: "#bae6fd" }}>
          سؤال {index + 1}
        </span>
        <select
          value={q.kind}
          onChange={(e) => {
            const kind = e.target.value as QuestionKind;
            const patch: Partial<Question> = { kind };
            if (
              ["multiple-choice", "true-false", "image", "audio", "comprehension", "listening"].includes(kind)
            ) {
              patch.choices = kind === "true-false" ? ["درست", "غلط"] : q.choices?.length ? q.choices : ["", "", "", ""];
              patch.correctIndex = q.correctIndex ?? 0;
            } else if (kind === "dictation") {
              patch.dictation = q.dictation ?? "";
            } else if (kind === "listening") {
              patch.listeningText = q.listeningText ?? "";
            }
            onChange(patch);
          }}
        >
          {(Object.keys(KIND_LABELS) as QuestionKind[]).map((k) => (
            <option key={k} value={k}>
              {KIND_LABELS[k]}
            </option>
          ))}
        </select>
        <div className="exam-field" style={{ flexBasis: "110px", flexShrink: 0 }}>
          <label>نمره</label>
          <input type="number" min={0} step={0.5} value={q.points} onChange={(e) => onChange({ points: Number(e.target.value) })} />
        </div>
        <span style={{ flex: 1 }} />
        <button className="btn btn-sm btn-ghost" type="button" onClick={() => onMove(-1)} title="بالا">↑</button>
        <button className="btn btn-sm btn-ghost" type="button" onClick={() => onMove(1)} title="پایین">↓</button>
        <button className="btn btn-sm btn-danger" type="button" onClick={onRemove}>حذف</button>
      </div>

      <div className="exam-field" style={{ flexBasis: "100%" }}>
        <label>متن / دستورالعمل سؤال</label>
        <textarea rows={2} value={q.prompt} onChange={(e) => onChange({ prompt: e.target.value })} />
      </div>

      <ChoiceFields q={q} hasChoices={hasChoices} onChange={onChange} setChoices={setChoices} />
      <TextFields q={q} onChange={onChange} />
    </div>
  );
}
