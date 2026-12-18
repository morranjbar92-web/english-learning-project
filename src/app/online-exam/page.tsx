"use client";

import { Suspense, lazy, useEffect, useState } from "react";

// The online-exam route is a single static page that hosts two roles:
//   - Teacher: no `?id=` param → the exam builder/manager panel.
//   - Student: `?id=<examId>` → the exam runner (anti-cheat, timer, submit).
// Both are lazy so the teacher panel doesn't ship the runner bundle and vice
// versa, and so the static export has just one routable page.
const TeacherPanel = lazy(() => import("./teacher-panel"));
const StudentRunner = lazy(() => import("./student-runner"));

function ExamRouter() {
  const [examId, setExamId] = useState<string>("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setExamId(params.get("id") ?? "");
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <main className="exam-page" dir="rtl">
        <div className="exam-shell">
          <div className="exam-card exam-empty">در حال آماده‌سازی…</div>
        </div>
      </main>
    );
  }

  return (
    <Suspense
      fallback={
        <main className="exam-page" dir="rtl">
          <div className="exam-shell">
            <div className="exam-card exam-empty">در حال بارگذاری…</div>
          </div>
        </main>
      }
    >
      {examId ? (
        <StudentRunner examId={examId} />
      ) : (
        <TeacherPanel />
      )}
    </Suspense>
  );
}

export default function OnlineExamPage() {
  return <ExamRouter />;
}
