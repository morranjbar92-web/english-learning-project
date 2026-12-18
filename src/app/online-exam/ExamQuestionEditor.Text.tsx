"use client";

import type { Question } from "../../lib/exam";
import "./exam.css";

/** Media + text + dictation + listening + essay/writing question fields. */
export function TextFields({
  q,
  onChange,
}: {
  q: Question;
  onChange: (patch: Partial<Question>) => void;
}) {
  return (
    <>
      {(q.kind === "image" || q.kind === "audio" || q.kind === "comprehension") && (
        <div className="exam-field" style={{ flexBasis: "100%" }}>
          <label>
            {q.kind === "image" ? "لینک تصویر" : q.kind === "audio" ? "لینک فایل صوتی" : "متن/لینک مکالمه"}
          </label>
          <input
            dir="ltr"
            value={q.kind === "comprehension" ? q.comprehensionPassage ?? "" : q.media ?? ""}
            placeholder={q.kind === "image" ? "https://… یا data:image/…" : q.kind === "audio" ? "https://… یا data:audio/…" : "متن مکالمه یا لینک صوتی"}
            onChange={(e) =>
              q.kind === "comprehension"
                ? onChange({ comprehensionPassage: e.target.value, media: e.target.value })
                : onChange({ media: e.target.value, mediaKind: q.kind === "image" ? "image" : "audio" })
            }
          />
          {q.kind === "image" && q.media && <img src={q.media} alt="" style={{ maxWidth: 200, borderRadius: 8, marginTop: 6 }} />}
          {q.kind === "audio" && q.media && <audio src={q.media} controls style={{ width: "100%", marginTop: 6 }} />}
        </div>
      )}

      {q.kind === "dictation" && (
        <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
          <div className="exam-field" style={{ flexBasis: "100%" }}>
            <label>متن/کلمه برای املا (فقط معلم می‌بیند؛ به دانش‌آموز پخش می‌شود)</label>
            <input dir="ltr" value={q.dictation ?? ""} onChange={(e) => onChange({ dictation: e.target.value })} placeholder="apple, house" />
          </div>
          <div className="exam-row">
            <div className="exam-field">
              <label>تعداد پخش</label>
              <input type="number" min={1} value={q.dictationRepeats ?? 2} onChange={(e) => onChange({ dictationRepeats: Number(e.target.value) })} />
            </div>
            <div className="exam-field">
              <label>فاصله (ثانیه)</label>
              <input type="number" min={0} value={q.dictationGapSec ?? 1} onChange={(e) => onChange({ dictationGapSec: Number(e.target.value) })} />
            </div>
            <div className="exam-field">
              <label>سرعت</label>
              <input type="number" min={0.5} max={1.5} step={0.1} value={q.dictationSpeed ?? 0.9} onChange={(e) => onChange({ dictationSpeed: Number(e.target.value) })} />
            </div>
          </div>
          <label className="exam-toggle">
            <input type="checkbox" checked={q.dictationShowAnswerAfter ?? true} onChange={(e) => onChange({ dictationShowAnswerAfter: e.target.checked })} />
            نمایش پاسخ صحیح پس از پایان آزمون
          </label>
        </div>
      )}

      {q.kind === "listening" && (
        <div className="exam-field" style={{ marginTop: 8, flexBasis: "100%" }}>
          <label>متن شنیداری (پخش می‌شود؛ سپس دانش‌آموز جواب می‌دهد)</label>
          <input dir="ltr" value={q.listeningText ?? ""} onChange={(e) => onChange({ listeningText: e.target.value })} />
        </div>
      )}

      {(q.kind === "essay" || q.kind === "writing") && (
        <div className="exam-field" style={{ marginTop: 8, flexBasis: "100%" }}>
          <label>معیار ارزیابی (برای تصحیح دستی معلم)</label>
          <textarea rows={2} value={q.rubric ?? ""} onChange={(e) => onChange({ rubric: e.target.value })} placeholder="مثلاً: گرامر، واژگان، انسجام" />
        </div>
      )}
    </>
  );
}
