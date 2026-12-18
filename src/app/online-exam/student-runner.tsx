"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getExam,
  isExamOpenNow,
  examRequiresPassword,
  examPasswordMatches,
  countAttempts,
  saveSubmission,
  newSubmissionId,
  saveDraft,
  loadDraft,
  clearDraft,
  gradeExam,
  type Exam,
} from "../../lib/exam";
import { StudentQuestion } from "./student-question";
import "./exam.css";

type Props = { examId: string };

export default function StudentRunner({ examId }: Props) {
  const [exam, setExam] = useState<Exam | null>(null);
  const [studentName, setStudentName] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [current, setCurrent] = useState(0);
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [remainingSec, setRemainingSec] = useState(0);
  const [tabLeaves, setTabLeaves] = useState(0);
  const [phase, setPhase] = useState<"auth" | "running" | "done">("auth");
  const [submittedScore, setSubmittedScore] = useState<{ total: number; max: number } | null>(null);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);

  const questions = useMemo(() => (exam ? exam.questions : []), [exam]);

  useEffect(() => {
    const e = getExam(examId);
    if (!e) {
      setAuthError("آزمون یافت نشد یا شناسهٔ لینک اشتباه است.");
      return;
    }
    setExam(e);
    const needsPw = examRequiresPassword(e);
    const used = countAttempts(e.id, "self");
    if (e.meta.maxAttempts > 0 && used >= e.meta.maxAttempts) setAlreadySubmitted(true);
    setPhase(needsPw || used > 0 || !isExamOpenNow(e) ? "auth" : "running");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId]);

  useEffect(() => {
    if (phase !== "running" || !exam) return;
    const total = exam.meta.durationMinutes * 60;
    if (total <= 0) return;
    setRemainingSec(total);
    const t = window.setInterval(() => setRemainingSec((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [phase, exam]);

  useEffect(() => {
    if (phase === "running" && remainingSec === 0 && exam && exam.meta.durationMinutes > 0) {
      submit("auto");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSec, phase]);

  useEffect(() => {
    if (phase !== "running") return;
    function onVis() {
      if (document.visibilityState === "hidden") setTabLeaves((n) => n + 1);
    }
    function onBlur() {
      setTabLeaves((n) => n + 1);
    }
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onBlur);
    };
  }, [phase]);

  useEffect(() => {
    if (phase === "running" && studentName.trim()) {
      saveDraft(examId, studentName.trim(), answers);
    }
  }, [answers, studentName, phase, examId]);

  function submit(auto: "manual" | "auto") {
    if (!exam || !studentName.trim()) return;
    const grade = gradeExam(exam, answers);
    const scoreMap: Record<
      string,
      { score: number; max: number; correct: boolean; manual: boolean }
    > = {};
    for (const key of Object.keys(grade.byQuestion)) {
      const gq = grade.byQuestion[key];
      scoreMap[key] = {
        score: gq.score,
        max: gq.max,
        correct: gq.correct,
        manual: gq.manual,
      };
    }
    saveSubmission({
      id: newSubmissionId(),
      examId: exam.id,
      student: studentName.trim(),
      answers,
      scores: scoreMap,
      totalScore: grade.totalScore,
      maxScore: grade.maxScore,
      submittedAt: new Date().toISOString(),
      startedAt: new Date().toISOString(),
      tabLeaves,
      needsManualGrading: grade.needsManualGrading,
    });
    clearDraft(examId, studentName.trim());
    setSubmittedScore({ total: grade.totalScore, max: grade.maxScore });
    setPhase("done");
    void auto;
  }

  function enterExam() {
    if (!exam) return;
    const name = studentName.trim();
    if (name.length < 2) {
      setAuthError("نام باید حداقل ۲ حرف باشد.");
      return;
    }
    if (examRequiresPassword(exam) && !examPasswordMatches(exam, password)) {
      setAuthError("رمز ورود درست نیست.");
      return;
    }
    setStudentName(name);
    setAuthError("");
    setPhase("running");
    const draft = loadDraft(examId, name);
    if (draft) setAnswers(draft);
  }

  function setAnswer(qid: string, value: unknown) {
    setAnswers((prev) => ({ ...prev, [qid]: value }));
  }

  function toggleFlag(qid: string) {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(qid)) next.delete(qid);
      else next.add(qid);
      return next;
    });
  }

  return <RunnerViews
    exam={exam} authError={authError}
    studentName={studentName} setStudentName={setStudentName}
    password={password} setPassword={setPassword}
    phase={phase} setPhase={setPhase}
    alreadySubmitted={alreadySubmitted}
    answers={answers} setAnswers={setAnswers}
    setAnswer={setAnswer} current={current} setCurrent={setCurrent}
    flagged={flagged} toggleFlag={toggleFlag}
    remainingSec={remainingSec} tabLeaves={tabLeaves}
    questions={questions} submittedScore={submittedScore}
    enterExam={enterExam} submit={submit}
  />;
}

type ViewsProps = {
  exam: Exam | null;
  authError: string;
  studentName: string; setStudentName: (v: string) => void;
  password: string; setPassword: (v: string) => void;
  phase: "auth" | "running" | "done";
  setPhase: (v: "auth" | "running" | "done") => void;
  alreadySubmitted: boolean;
  answers: Record<string, unknown>; setAnswers: (v: Record<string, unknown>) => void;
  setAnswer: (qid: string, v: unknown) => void;
  current: number; setCurrent: (v: number) => void;
  flagged: Set<string>; toggleFlag: (qid: string) => void;
  remainingSec: number; tabLeaves: number;
  questions: Exam["questions"];
  submittedScore: { total: number; max: number } | null;
  enterExam: () => void; submit: (auto: "manual" | "auto") => void;
};

function RunnerViews(p: ViewsProps) {
  const { exam, phase } = p;
  if (!exam) {
    return (
      <main className="exam-page" dir="rtl"><div className="exam-shell"><div className="exam-card exam-empty">{p.authError || "در حال بارگذاری آزمون…"}</div></div></main>
    );
  }

  if (phase === "done") {
    return (
      <main className="exam-page" dir="rtl"><div className="exam-shell"><div className="exam-card exam-empty">
        <h1>آزمون ثبت شد ✓</h1>
        {p.submittedScore && <p>نمره: <strong>{p.submittedScore.total}</strong> از {p.submittedScore.max}</p>}
        {p.tabLeaves > 0 && <p className="cheat-banner">{p.tabLeaves} بار از صفحه خارج شدی. این وضعیت به معلم گزارش می‌شود.</p>}
        <p style={{ fontSize: 12, color: "#8b8aa0" }}>نمرهٔ خودکار شامل سؤالات غیرتشریحی است. سؤالات تشریحی/نوشتاری را معلم جداگانه تصحیح می‌کند.</p>
      </div></div></main>
    );
  }

  if (phase === "auth" || !p.studentName) {
    return (
      <main className="exam-page" dir="rtl"><div className="exam-shell">
        <div className="exam-hero"><h1>{exam.meta.title || "آزمون آنلاین"}</h1><p>{exam.meta.description || "برای شرکت در آزمون، اطلاعات خودت را وارد کن."}</p></div>
        {p.alreadySubmitted && exam.meta.maxAttempts > 0 && <div className="cheat-banner">تعداد مجاز شرکت ({exam.meta.maxAttempts}) را استفاده کرده‌ای.</div>}
        <div className="exam-card"><div style={{ display: "grid", gap: 12 }}>
          <div className="exam-field"><label>نام و نام خانوادگی</label><input value={p.studentName} onChange={(e) => p.setStudentName(e.target.value)} placeholder="مثلاً علی رضایی" maxLength={60} /></div>
          {exam.meta.password?.trim() && <div className="exam-field"><label>رمز آزمون</label><input type="password" value={p.password} onChange={(e) => p.setPassword(e.target.value)} placeholder="رمزی که معلم داده" /></div>}
          {p.authError && <p style={{ color: "#dc2626", fontSize: 13, margin: 0 }}>{p.authError}</p>}
          <button className="btn btn-primary" type="button" onClick={p.enterExam}>شروع آزمون</button>
          <a className="exam-back" href="/english-learning-project/">← بازگشت به LinguaPro</a>
        </div></div>
      </div></main>
    );
  }

  // running
  const answeredCount = p.questions.filter((q) => {
    const v = p.answers[q.id];
    if (v === undefined || v === null || v === "") return false;
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === "object") return Object.values(v).some(Boolean);
    return true;
  }).length;
  const mm = Math.floor(p.remainingSec / 60);
  const ss = p.remainingSec % 60;

  return (
    <main className="exam-page" dir="rtl"><div className="exam-shell">
      <div className="runner-header">
        <div>
          <strong style={{ fontSize: 14 }}>{exam.meta.title || "آزمون"}</strong>
          <div style={{ fontSize: 11, color: "#8b8aa0", marginTop: 2 }}>{p.studentName} · سؤال {p.current + 1} از {p.questions.length} · {answeredCount} پاسخ داده شد</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {exam.meta.durationMinutes > 0 && <span className="runner-timer">{mm}:{String(ss).padStart(2, "0")}</span>}
          {p.tabLeaves > 0 && <span title="تغییر تب ثبت شد" style={{ fontSize: 11, color: "#9a3412" }}>⚠ {p.tabLeaves}</span>}
        </div>
      </div>

      <div className="runner-progress"><span style={{ width: `${(answeredCount / Math.max(1, p.questions.length)) * 100}%` }} /></div>

      <div className="q-nav">
        {p.questions.map((q, i) => (
          <button key={q.id} type="button" className={[i === p.current ? "current" : "", p.answers[q.id] ? "answered" : "", p.flagged.has(q.id) ? "flagged" : ""].join(" ")} onClick={() => p.setCurrent(i)} title={`سؤال ${i + 1}`}>{i + 1}</button>
        ))}
      </div>

      {p.tabLeaves > 0 && <div className="cheat-banner">توجه: {p.tabLeaves} بار از صفحه خارج شدی. این به معلم گزارش می‌شود.</div>}

      {p.questions.map((q, i) => (
        <StudentQuestion key={q.id} q={q} index={i} visible={i === p.current} value={p.answers[q.id]} onChange={(v) => p.setAnswer(q.id, v)} />
      ))}

      <div className="q-nav-btns">
        <button className="btn btn-ghost" type="button" onClick={() => p.setCurrent(Math.max(0, p.current - 1))} disabled={p.current === 0}>← قبلی</button>
        <button className="btn btn-ghost" type="button" onClick={() => p.toggleFlag(p.questions[p.current].id)}>{p.flagged.has(p.questions[p.current].id) ? "✓ علامت‌گذاری شد" : "🚩 علامت‌گذاری"}</button>
        <button className="btn btn-ghost" type="button" onClick={() => p.setCurrent(Math.min(p.questions.length - 1, p.current + 1))} disabled={p.current >= p.questions.length - 1}>بعدی →</button>
        <span style={{ flex: 1 }} />
        <button className="btn btn-primary" type="button" onClick={() => { if (window.confirm("آزمون را نهایی می‌کنی؟ بعد از ثبت، پاسخ‌ها قابل تغییر نیستند.")) p.submit("manual"); }}>ثبت نهایی آزمون</button>
      </div>
    </div></main>
  );
}
