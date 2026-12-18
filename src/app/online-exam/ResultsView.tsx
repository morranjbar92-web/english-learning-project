"use client";

import { useEffect, useMemo, useState } from "react";
import {
  listSubmissions,
  saveSubmission,
  gradeExam,
  applyManualScore,
  type Exam,
  type Submission,
} from "../../lib/exam";
import { SubDetail } from "./SubDetail";
import "./exam.css";

type Props = {
  exam: Exam;
  onClose: () => void;
};

export default function ResultsView({ exam, onClose }: Props) {
  const [subs, setSubs] = useState<Submission[]>([]);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const [sort, setSort] = useState<"score" | "time">("score");

  useEffect(() => {
    setSubs(listSubmissions(exam.id));
  }, [exam.id]);

  const enriched = useMemo(
    () =>
      subs.map((s) => {
        const g = gradeExam(exam, s.answers);
        let total = g.totalScore;
        for (const qid of g.needsManualGrading) {
          const manual = s.scores[qid];
          if (manual !== undefined) total += manual.score;
        }
        const pending = g.needsManualGrading.filter(
          (qid) => s.scores[qid] === undefined
        ).length;
        return { sub: s, grade: g, total, pending };
      }),
    [subs, exam]
  );

  const sorted = [...enriched].sort((a, b) => {
    if (sort === "score") return b.total - a.total;
    return new Date(b.sub.submittedAt).getTime() - new Date(a.sub.submittedAt).getTime();
  });

  function setManualScore(subId: string, qid: string, score: number, max: number) {
    setSubs((prev) =>
      prev.map((s) => {
        if (s.id !== subId) return s;
        const grades = gradeExam(exam, s.answers);
        const updated = applyManualScore(grades, qid, Math.max(0, Math.min(max, score)));
        const byQ = { ...s.scores };
        for (const k of Object.keys(updated.byQuestion)) {
          const gq = updated.byQuestion[k];
          byQ[k] = { score: gq.score, max: gq.max, correct: gq.correct, manual: gq.manual };
        }
        const next: Submission = {
          ...s,
          scores: byQ,
          totalScore: updated.totalScore,
          maxScore: updated.maxScore,
          needsManualGrading: updated.needsManualGrading,
        };
        saveSubmission(next);
        return next;
      })
    );
  }

  function exportCsv() {
    const rows: string[][] = [
      ["آزمون", "دانش‌آموز", "نمره", "از", "درصد", "خروج‌های تب", "در انتظار تصحیح", "زمان تحویل"],
    ];
    for (const e of sorted) {
      rows.push([
        exam.meta.title || "—",
        e.sub.student,
        String(e.total),
        String(e.grade.maxScore),
        e.grade.maxScore ? `${Math.round((e.total / e.grade.maxScore) * 100)}%` : "—",
        String(e.sub.tabLeaves),
        String(e.pending),
        e.sub.submittedAt,
      ]);
    }
    const csv = rows
      .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `exam-${exam.id}-results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return <ResultsTable
    exam={exam} sorted={sorted} sort={sort} setSort={setSort}
    openSub={openSub} setOpenSub={setOpenSub} subs={subs}
    onGrade={setManualScore} onExport={exportCsv} onClose={onClose}
  />;
}


type Enriched = { sub: Submission; grade: import("../../lib/exam").GradeResult; total: number; pending: number };

function ResultsTable({
  exam, sorted, sort, setSort, openSub, setOpenSub, subs, onGrade, onExport, onClose,
}: {
  exam: import("../../lib/exam").Exam;
  sorted: Enriched[];
  sort: "score" | "time"; setSort: (v: "score" | "time") => void;
  openSub: string | null; setOpenSub: (v: string | null) => void;
  subs: Submission[]; onGrade: (subId: string, qid: string, score: number, max: number) => void;
  onExport: () => void; onClose: () => void;
}) {
  const avg =
    sorted.length > 0
      ? Math.round((sorted.reduce((s, e) => s + e.total, 0) / sorted.reduce((s, e) => s + e.grade.maxScore, 0) / sorted.length) * 100)
      : null;

  return (
    <div className="exam-card">
      <div className="exam-row" style={{ marginBottom: 12 }}>
        <strong>نتایج آزمون: {exam.meta.title || "—"}</strong>
        <span style={{ fontSize: 12, color: "#8b8aa0" }}>{sorted.length} شرکت‌کننده{avg !== null ? ` · میانگین ${avg}%` : ""}</span>
        <span style={{ flex: 1 }} />
        <label style={{ fontSize: 12, display: "flex", gap: 6, alignItems: "center" }}>
          مرتب‌سازی:
          <select value={sort} onChange={(e) => setSort(e.target.value as "score" | "time")}>
            <option value="score">بر اساس نمره</option>
            <option value="time">بر اساس زمان</option>
          </select>
        </label>
        <button className="btn btn-sm btn-ghost" type="button" onClick={onExport} disabled={sorted.length === 0}>⬇ خروجی CSV</button>
        <button className="btn btn-sm btn-ghost" type="button" onClick={onClose}>بستن</button>
      </div>

      {sorted.length === 0 ? (
        <div className="exam-empty">هنوز کسی این آزمون را ثبت نکرده است.</div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="results-table">
            <thead>
              <tr>
                <th>دانش‌آموز</th><th>نمره</th><th>درصد</th><th>خروج تب</th><th>در انتظار تصحیح</th><th>تحویل</th><th>تفصیلات</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(({ sub, grade, total, pending }) => {
                const pct = grade.maxScore ? Math.round((total / grade.maxScore) * 100) : 0;
                return (
                  <tr key={sub.id}>
                    <td>{sub.student}</td>
                    <td className="score"><span className={`score-badge ${pct >= 70 ? "good" : pct >= 40 ? "pending" : "bad"}`}>{total}/{grade.maxScore}</span></td>
                    <td>{pct}%</td>
                    <td>{sub.tabLeaves}</td>
                    <td>{pending > 0 ? `${pending} مورد` : "—"}</td>
                    <td style={{ fontSize: 11, direction: "ltr" }}>{new Date(sub.submittedAt).toLocaleString("fa-IR")}</td>
                    <td>
                      <button className="btn btn-sm btn-ghost" type="button" onClick={() => setOpenSub(openSub === sub.id ? null : sub.id)}>
                        {openSub === sub.id ? "بستن" : "مشاهده پاسخ‌ها"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {openSub && <SubDetail exam={exam} sub={subs.find((s) => s.id === openSub) ?? null} onGrade={(qid, score, max) => onGrade(openSub, qid, score, max)} />}
    </div>
  );
}
