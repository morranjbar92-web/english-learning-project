"use client";

import type { Question } from "../../lib/exam";
import "./exam.css";

/** Choice-based question fields (choices, accepted, word order, matching). */
export function ChoiceFields({
  q,
  hasChoices,
  onChange,
  setChoices,
}: {
  q: Question;
  hasChoices: boolean;
  onChange: (patch: Partial<Question>) => void;
  setChoices: (next: string[]) => void;
}) {
  function setAccepted(list: string) {
    onChange({ accepted: list.split(/[,،\n]/).map((s) => s.trim()).filter(Boolean) });
  }
  function setOrder(list: string) {
    onChange({ correctOrder: list.split(/\s+/).filter(Boolean) });
  }
  function setPairs(next: { left: string; right: string }[]) {
    onChange({ matchPairs: next });
  }

  return (
    <>
      {hasChoices && (
        <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
          {(q.choices ?? []).map((c, i) => (
            <div key={i} className="exam-row">
              <label className="exam-toggle" style={{ flex: "none", minWidth: 120 }}>
                <input
                  type="radio"
                  name={`correct-${q.id}`}
                  checked={(q.correctIndex ?? -1) === i}
                  onChange={() => onChange({ correctIndex: i })}
                />
                پاسخ صحیح
              </label>
              <input
                value={c}
                onChange={(e) => {
                  const next = [...(q.choices ?? [])];
                  next[i] = e.target.value;
                  setChoices(next);
                }}
                placeholder={`گزینهٔ ${i + 1}`}
                style={{ flex: 1 }}
              />
              <button
                className="btn btn-sm btn-ghost"
                type="button"
                onClick={() => setChoices((q.choices ?? []).filter((_, j) => j !== i))}
                disabled={i === (q.correctIndex ?? -1)}
              >
                ✕
              </button>
            </div>
          ))}
          <button
            className="btn btn-sm btn-ghost"
            type="button"
            onClick={() => setChoices([...(q.choices ?? []), ""])}
          >
            + افزودن گزینه
          </button>
        </div>
      )}

      {(q.kind === "short-answer" || q.kind === "fill-blank") && (
        <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
          <div className="exam-field">
            <label>پاسخ صحیح</label>
            <input dir="ltr" value={q.correctText ?? ""} onChange={(e) => onChange({ correctText: e.target.value })} />
          </div>
          <div className="exam-field">
            <label>پاسخ‌های جایگزین مجاز (با ویرگول)</label>
            <input dir="ltr" value={(q.accepted ?? []).join(", ")} onChange={(e) => setAccepted(e.target.value)} placeholder="apple, سیب" />
          </div>
        </div>
      )}

      {q.kind === "word-order" && (
        <div className="exam-field" style={{ marginTop: 8, flexBasis: "100%" }}>
          <label>ترتیب صحیح کلمات (با فاصله)</label>
          <input dir="ltr" value={(q.correctOrder ?? []).join(" ")} onChange={(e) => setOrder(e.target.value)} placeholder="I am a student" />
        </div>
      )}

      {q.kind === "matching" && (
        <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
          {(q.matchPairs ?? []).map((p, i) => (
            <div key={i} className="exam-row">
              <input value={p.left} placeholder="عبارت راست" onChange={(e) => { const n = [...(q.matchPairs ?? [])]; n[i] = { ...p, left: e.target.value }; setPairs(n); }} />
              <span>→</span>
              <input value={p.right} placeholder="عبارت چپ (صحیح)" onChange={(e) => { const n = [...(q.matchPairs ?? [])]; n[i] = { ...p, right: e.target.value }; setPairs(n); }} />
              <button className="btn btn-sm btn-ghost" type="button" onClick={() => setPairs((q.matchPairs ?? []).filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <button className="btn btn-sm btn-ghost" type="button" onClick={() => setPairs([...(q.matchPairs ?? []), { left: "", right: "" }])}>
            + افزودن جفت
          </button>
        </div>
      )}
    </>
  );
}
