"use client";

import type { Exam, Submission } from "../../lib/exam";
import "./exam.css";

export function SubDetail({
  exam,
  sub,
  onGrade,
}: {
  exam: Exam;
  sub: Submission | null;
  onGrade: (qid: string, score: number, max: number) => void;
}) {
  if (!sub) return null;
  return (
    <div className="exam-card" style={{ marginTop: 14, background: "#fbfaff" }}>
      <h2>پاسخ‌های {sub.student}</h2>
      {exam.questions.map((q, i) => {
        const raw = sub.answers[q.id];
        const g = sub.scores[q.id];
        const shown =
          typeof raw === "string"
            ? raw
            : raw === undefined
            ? "—"
            : Array.isArray(raw)
            ? raw.join(" / ")
            : JSON.stringify(raw);
        return (
          <div key={q.id} style={{ display: "grid", gap: 6, padding: "10px 0", borderBottom: "1px solid #f0eff6" }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>
              {i + 1}. {q.prompt || "—"} <span style={{ color: "#8b8aa0" }}>({q.points} امتیاز)</span>
            </div>
            <div dir="auto" style={{ fontSize: 13, background: "#f0edff", padding: 8, borderRadius: 8 }}>
              پاسخ دانش‌آموز: <strong>{shown}</strong>
            </div>
            {g?.manual ? (
              <div className="exam-row">
                <label style={{ fontSize: 12, color: "#854d0e" }}>
                  نمرهٔ دستی معلم (۰ تا {g.max}):
                  <input
                    type="number"
                    min={0}
                    max={g.max}
                    style={{ width: 70, marginLeft: 6 }}
                    defaultValue={g.score}
                    onBlur={(e) => onGrade(q.id, Number(e.target.value) || 0, g.max)}
                  />
                </label>
                {q.rubric && <span style={{ fontSize: 11, color: "#8b8aa0" }}>معیار: {q.rubric}</span>}
              </div>
            ) : (
              <span style={{ fontSize: 12, color: g?.correct ? "#166534" : "#991b1b" }}>
                {g?.correct ? "✓ درست" : "✗ نادرست"} ({g?.score ?? 0}/{g?.max ?? 0})
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
