"use client";

import { useMemo, useState } from "react";
import { readingLessons } from "../../games/reading/reading-data";
import { readingQuestions } from "../../games/reading/reading-questions";
import "./teacher-book.css";

type Grade = 7 | 8 | 9;

export default function TeacherBookPage() {
  const [grade, setGrade] = useState<Grade>(7);
  const [lessonId, setLessonId] = useState("");
  const [showTranslation, setShowTranslation] = useState(true);
  const [showAnswers, setShowAnswers] = useState(false);
  const [classMode, setClassMode] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const lessons = useMemo(
    () => readingLessons.filter((lesson) => lesson.grade === grade),
    [grade]
  );

  const lesson = lessons.find((item) => item.id === lessonId) ?? lessons[0];

  const questions = lesson
    ? readingQuestions[lesson.id] ?? []
    : [];

  function changeGrade(value: Grade) {
    setGrade(value);
    setLessonId("");
    setAnswers({});
    setShowAnswers(false);
  }

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Fullscreen may be unavailable in some browsers.
    }
  }

  if (!lesson) {
    return (
      <main className="teacher-book">
        <p>برای این پایه هنوز درسی ثبت نشده است.</p>
      </main>
    );
  }

  return (
    <main className={`teacher-book ${classMode ? "class-mode" : ""}`}>
      <header className="tb-header">
        <div>
          <span className="tb-eyebrow">LINGUAPRO • TEACHER TOOL</span>
          <h1>کتاب هوشمند معلم</h1>
          <p>متن درس، ترجمه، واژگان و آزمون در یک فضای آموزشی</p>
        </div>

        <div className="tb-header-actions">
          <button
            type="button"
            onClick={() => setClassMode((value) => !value)}
          >
            {classMode ? "خروج از حالت کلاس" : "حالت ارائه در کلاس"}
          </button>
          <button type="button" onClick={toggleFullscreen}>
            تمام‌صفحه
          </button>
        </div>
      </header>

      <section className="tb-selector">
        <div className="tb-grade-picker">
          <span>پایه تحصیلی</span>
          {[7, 8, 9].map((item) => (
            <button
              type="button"
              key={item}
              className={grade === item ? "selected" : ""}
              onClick={() => changeGrade(item as Grade)}
            >
              پایه {item}
            </button>
          ))}
        </div>

        <label className="tb-lesson-picker">
          <span>انتخاب درس</span>
          <select
            value={lesson.id}
            onChange={(event) => {
              setLessonId(event.target.value);
              setAnswers({});
              setShowAnswers(false);
            }}
          >
            {lessons.map((item) => (
              <option value={item.id} key={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
      </section>

      <nav className="tb-nav" aria-label="بخش‌های درس">
        <button type="button" onClick={() => scrollTo("tb-reading")}>
          متن درس
        </button>
        <button type="button" onClick={() => scrollTo("tb-vocabulary")}>
          واژگان
        </button>
        <button type="button" onClick={() => scrollTo("tb-teaching")}>
          راهنمای تدریس
        </button>
        <button type="button" onClick={() => scrollTo("tb-quiz")}>
          آزمون درس
        </button>
      </nav>

      <section className="tb-lesson-intro">
        <div>
          <span className="tb-tag">پایه {lesson.grade}</span>
          <span className="tb-tag">{lesson.level}</span>
          <h2>{lesson.title}</h2>
          <p>{lesson.topic}</p>
        </div>
      </section>

      <section className="tb-panel" id="tb-reading">
        <div className="tb-panel-heading">
          <div>
            <span className="tb-section-number">01</span>
            <h2>متن درس</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowTranslation((value) => !value)}
          >
            {showTranslation ? "پنهان‌کردن ترجمه" : "نمایش ترجمه"}
          </button>
        </div>

        <article className="tb-reading-text" dir="ltr">
          {lesson.text}
        </article>

        {showTranslation && (
          <article className="tb-translation" dir="rtl">
            <h3>ترجمه فارسی</h3>
            {lesson.translation}
          </article>
        )}
      </section>

      <section className="tb-panel" id="tb-vocabulary">
        <div className="tb-panel-heading">
          <div>
            <span className="tb-section-number">02</span>
            <h2>واژگان کلیدی</h2>
          </div>
          <span className="tb-count">
            {lesson.vocabulary.length} واژه
          </span>
        </div>

        <div className="tb-vocabulary-grid">
          {lesson.vocabulary.map((item, index) => (
            <article className="tb-word-card" key={`${item.word}-${index}`}>
              <strong dir="ltr">{item.word}</strong>
              <span>{item.meaning}</span>
              <button
                type="button"
                aria-label={`خواندن واژه ${item.word}`}
                onClick={() => {
                  if ("speechSynthesis" in window) {
                    window.speechSynthesis.cancel();
                    const utterance = new SpeechSynthesisUtterance(item.word);
                    utterance.lang = "en-US";
                    window.speechSynthesis.speak(utterance);
                  }
                }}
              >
                🔊 شنیدن تلفظ
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="tb-panel" id="tb-teaching">
        <div className="tb-panel-heading">
          <div>
            <span className="tb-section-number">03</span>
            <h2>راهنمای تدریس</h2>
          </div>
        </div>

        <div className="tb-teaching-grid">
          <article>
            <h3>شروع کلاس</h3>
            <p>
              موضوع درس را معرفی کنید و از دانش‌آموزان بخواهید درباره آن
              چند جمله ساده به زبان انگلیسی بیان کنند.
            </p>
          </article>
          <article>
            <h3>خواندن متن</h3>
            <p>
              ابتدا متن را با صدای بلند بخوانید. سپس از دانش‌آموزان بخواهید
              متن را بخش‌بخش بخوانند و واژه‌های تازه را مشخص کنند.
            </p>
          </article>
          <article>
            <h3>تمرین واژگان</h3>
            <p>
              واژه‌های کلیدی را مرور کنید و از دانش‌آموزان بخواهید برای
              چند واژه، جمله انگلیسی بسازند.
            </p>
          </article>
          <article>
            <h3>ارزشیابی پایانی</h3>
            <p>
              در پایان، آزمون درک مطلب همین درس را اجرا کنید و پاسخ‌ها را
              با کلاس بررسی کنید.
            </p>
          </article>
        </div>
      </section>

      <section className="tb-panel" id="tb-quiz">
        <div className="tb-panel-heading">
          <div>
            <span className="tb-section-number">04</span>
            <h2>آزمون درک مطلب</h2>
          </div>
          <span className="tb-count">{questions.length} سؤال</span>
        </div>

        {questions.length === 0 ? (
          <p>برای این درس هنوز سؤالی ثبت نشده است.</p>
        ) : (
          <>
            <div className="tb-quiz-list">
              {questions.map((question, index) => (
                <article className="tb-question" key={question.id}>
                  <h3>
                    <span>{index + 1}</span>
                    {question.prompt}
                  </h3>

                  <div className="tb-options">
                    {question.choices.map((choice, choiceIndex) => {
                      const isCorrect =
                        showAnswers && choiceIndex === question.correctIndex;
                      const isWrong =
                        showAnswers &&
                        answers[index] === choiceIndex &&
                        choiceIndex !== question.correctIndex;

                      return (
                        <button
                          type="button"
                          key={`${question.id}-${choiceIndex}`}
                          className={[
                            answers[index] === choiceIndex ? "chosen" : "",
                            isCorrect ? "correct" : "",
                            isWrong ? "wrong" : "",
                          ].join(" ")}
                          onClick={() =>
                            setAnswers((previous) => ({
                              ...previous,
                              [index]: choiceIndex,
                            }))
                          }
                        >
                          <span>{String.fromCharCode(65 + choiceIndex)}</span>
                          {choice}
                        </button>
                      );
                    })}
                  </div>

                  {showAnswers && (
                    <p className="tb-explanation">
                      {question.explanation}
                    </p>
                  )}
                </article>
              ))}
            </div>

            <div className="tb-quiz-footer">
              <button
                type="button"
                onClick={() => setShowAnswers((value) => !value)}
              >
                {showAnswers ? "پنهان‌کردن پاسخ‌ها" : "نمایش پاسخ‌ها"}
              </button>
              <button
                type="button"
                className="tb-secondary"
                onClick={() => {
                  setAnswers({});
                  setShowAnswers(false);
                }}
              >
                شروع دوباره
              </button>
            </div>
          </>
        )}
      </section>

      <footer className="tb-footer">
        محتوای آموزشی مکمل • LinguaPro
      </footer>
    </main>
  );
}

