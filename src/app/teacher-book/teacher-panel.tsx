"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { BookDefinition } from "./book-library-data";
import {
  getTeachingForPage,
  hasOfficialTeaching,
  saveTeachingBlock,
  type TeachingSlide,
} from "./teaching-content";
import { speech } from "./speech";
import "./teacher-panel.css";

type Props = {
  book: BookDefinition;
  /** The current PDF page number (physical page, 1-based). */
  pdfPageNumber: number;
  /** Printed page range so we can map physical -> printed page. */
  printedFirst: number;
  printedOffset: number;
};

export default function TeacherPanel({
  book,
  pdfPageNumber,
  printedFirst,
  printedOffset,
}: Props) {
  const [open, setOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [rate, setRate] = useState(0.9);
  const [note, setNote] = useState("");
  // Workbook answer-key authoring (only shown when the teacher fills it in).
  const [akQuestion, setAkQuestion] = useState("");
  const [akAnswer, setAkAnswer] = useState("");
  const [akSteps, setAkSteps] = useState("");
  const [akMode, setAkMode] = useState(false);

  // Map physical PDF page -> printed page (what a reader would call "page N").
  const printedPage = Math.max(printedFirst, pdfPageNumber - printedOffset);

  const blocks = useMemo(
    () => getTeachingForPage(book, printedPage),
    [book, printedPage]
  );
  const slides: TeachingSlide[] = useMemo(() => {
    const all = blocks.flatMap((b) => b.slides);
    return all.length ? all : [];
  }, [blocks]);

  const official = hasOfficialTeaching(book, printedPage);
  const current = slides[slideIndex];

  // Reset slide index whenever the page changes.
  useEffect(() => {
    setSlideIndex(0);
    setNote("");
  }, [printedPage]);

  const close = useCallback(() => {
    setOpen(false);
    speech.stop();
  }, []);

  const nextSlide = useCallback(() => {
    setSlideIndex((i) => Math.min(slides.length - 1, i + 1));
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setSlideIndex((i) => Math.max(0, i - 1));
  }, []);

  // ---- Keyboard handling: the panel owns its keys while open so they never
  // collide with the reader's page-flip arrows (reader ignores keys while the
  // panel is open, see book-reader.tsx).
  useEffect(() => {
    if (!open) return;
    function handler(event: KeyboardEvent) {
      const tag = (event.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      switch (event.key) {
        case "ArrowRight":
          event.preventDefault();
          nextSlide();
          break;
        case "ArrowLeft":
          event.preventDefault();
          prevSlide();
          break;
        case "Enter":
          event.preventDefault();
          nextSlide();
          break;
        case "Backspace":
        case "Delete":
          event.preventDefault();
          prevSlide();
          break;
        case "Escape":
          event.preventDefault();
          close();
          break;
      }
    }
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [open, nextSlide, prevSlide, close]);

  function speakSlide() {
    const text = current?.readAloud || current?.content;
    if (!text) return;
    speech.speak(text, rate);
  }

  function saveNote() {
    const block = {
      bookId: book.id,
      pages: [printedPage],
      official: true,
      slides: [
        ...(slides.length ? [slides[slideIndex]] : []),
        {
          title: `یادداشت معلم — صفحهٔ ${printedPage}`,
          content: note.trim(),
        },
      ],
    };
    saveTeachingBlock(block);
    setNote("");
  }

  function saveAnswerKey() {
    if (!akQuestion.trim() && !akAnswer.trim()) return;
    const stepList = akSteps
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const block = {
      bookId: book.id,
      pages: [printedPage],
      official: true,
      slides: [
        ...(slides.length ? [slides[slideIndex]] : []),
        {
          title: `پاسخ‌نامهٔ سؤال — صفحهٔ ${printedPage}`,
          content: akQuestion.trim() || akAnswer.trim(),
          question: akQuestion.trim() || undefined,
          answer: akAnswer.trim() || undefined,
          steps: stepList.length ? stepList : undefined,
        },
      ],
    };
    saveTeachingBlock(block);
    setAkQuestion("");
    setAkAnswer("");
    setAkSteps("");
  }

  const togglePanel = useCallback(() => setOpen((v) => !v), []);

  // Expose the toggle to the parent reader (which owns the global "E" key).
  useEffect(() => {
    (
      window as unknown as { __toggleTeacherPanel?: () => void }
    ).__toggleTeacherPanel = togglePanel;
    return () => {
      delete (
        window as unknown as { __toggleTeacherPanel?: () => void }
      ).__toggleTeacherPanel;
    };
  }, [togglePanel]);
  return (
    <section className="teacher-panel" dir="rtl" aria-hidden={!open}>
      <button
        type="button"
        className="teacher-panel-toggle"
        onClick={togglePanel}
        title="حالت تدریس (کلید E)"
      >
        👩‍🏫 تدریس <kbd>E</kbd>
      </button>

      {open && (
        <div className="teacher-panel-overlay" role="dialog" aria-modal="true">
          <div className="teacher-panel-card">
            <header className="tp-top">
              <span className="tp-page-label">
                صفحهٔ چاپی {printedPage.toLocaleString("fa-IR")} · {book.title}
              </span>
              <div className="tp-controls">
                {!official && (
                  <span className="tp-authoring-flag">
                    ⚠️ نیاز به تهیهٔ محتوا (محتوای رسمی ندارد)
                  </span>
                )}
                <button type="button" onClick={close} aria-label="بستن حالت تدریس">
                  ✕
                </button>
              </div>
            </header>

            <div className="tp-progress">
              {slides.map((_, i) => (
                <span key={i} className={i <= slideIndex ? "active" : ""} />
              ))}
              <span className="tp-progress-count">
                {slides.length
                  ? `${(slideIndex + 1).toLocaleString("fa-IR")} از ${slides.length.toLocaleString("fa-IR")}`
                  : "—"}
              </span>
            </div>

            {slides.length === 0 ? (
              <div className="tp-empty">
                <p>برای این صفحه هنوز نکتهٔ آموزشی ثبت نشده است.</p>
                <p className="tp-empty-hint">
                  در کادر پایین، نکته یا توضیح را بنویسید و «ذخیره» بزنید تا برای
                  این صفحه ذخیره شود.
                </p>
              </div>
            ) : (
              <div className="tp-slide" key={slideIndex}>
                <h2>{current?.title}</h2>
                <p className="tp-slide-content">{current?.content}</p>
                {current?.translation && (
                  <p className="tp-translation">◈ {current.translation}</p>
                )}
                {current?.vocab && current.vocab.length > 0 && (
                  <div className="tp-vocab">
                    <strong>واژگان کلیدی:</strong>
                    <ul>
                      {current.vocab.map((v) => (
                        <li key={v.word}>
                          <span dir="ltr">{v.word}</span> — {v.meaning}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(current?.question || current?.answer || (current?.steps && current.steps.length > 0)) && (
                  <div className="tp-answerkey">
                    {current?.question && (
                      <div className="tp-ak-row">
                        <span className="tp-ak-label">سؤال</span>
                        <p dir="ltr">{current.question}</p>
                      </div>
                    )}
                    {current?.answer && (
                      <div className="tp-ak-row">
                        <span className="tp-ak-label">پاسخ</span>
                        <p dir="ltr">{current.answer}</p>
                      </div>
                    )}
                    {current?.steps && current.steps.length > 0 && (
                      <div className="tp-ak-row">
                        <span className="tp-ak-label">مراحل حل</span>
                        <ol>
                          {current.steps.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                )}

                <div className="tp-tts">
                  <button type="button" onClick={speakSlide} disabled={!current}>
                    🔊 پخش
                  </button>
                  <button
                    type="button"
                    onClick={() => speech.toggle()}
                    disabled={!current}
                  >
                    {speech.isPaused ? "⏯ ادامه" : "⏸ توقف"}
                  </button>
                  <button
                    type="button"
                    onClick={() => speech.replay(rate)}
                    disabled={!current}
                  >
                    ↻ پخش مجدد
                  </button>
                  <label className="tp-rate">
                    سرعت
                    <input
                      type="range"
                      min={0.5}
                      max={1.6}
                      step={0.1}
                      value={rate}
                      onChange={(e) => setRate(Number(e.target.value))}
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="tp-nav">
              <button type="button" onClick={prevSlide} disabled={slideIndex === 0}>
                قبلی ←
              </button>
              <button
                type="button"
                onClick={nextSlide}
                disabled={slideIndex >= slides.length - 1}
              >
                → بعدی
              </button>
            </div>

            <div className="tp-note">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="یادداشت یا نکتهٔ تدریس برای این صفحه…"
                rows={3}
              />
              <button type="button" onClick={saveNote} disabled={!note.trim()}>
                ذخیرهٔ یادداشت معلم
              </button>
            </div>

            <div className="tp-note">
              <button
                type="button"
                className={akMode ? "tp-ak-toggle on" : "tp-ak-toggle"}
                onClick={() => setAkMode((v) => !v)}
              >
                📋 پاسخ‌نامهٔ سؤال (حالت کاربرگ)
              </button>
              {akMode && (
                <div className="tp-ak-form">
                  <textarea
                    value={akQuestion}
                    onChange={(e) => setAkQuestion(e.target.value)}
                    placeholder="متن سؤال (به انگلیسی)"
                    rows={2}
                    dir="ltr"
                  />
                  <textarea
                    value={akAnswer}
                    onChange={(e) => setAkAnswer(e.target.value)}
                    placeholder="پاسخ صحیح"
                    rows={2}
                    dir="ltr"
                  />
                  <textarea
                    value={akSteps}
                    onChange={(e) => setAkSteps(e.target.value)}
                    placeholder="مراحل حل (هر خط یک مرحله)"
                    rows={3}
                    dir="ltr"
                  />
                  <p className="tp-ak-hint">
                    فقط آنچه را که از کتاب دارید بنویسید؛ این سیستم پاسخ را حدس
                    نمی‌زند. اگر پاسخ معتبر ندارید، این بخش را پر نکنید.
                  </p>
                  <button
                    type="button"
                    onClick={saveAnswerKey}
                    disabled={!akQuestion.trim() && !akAnswer.trim()}
                  >
                    ذخیرهٔ پاسخ‌نامه
                  </button>
                </div>
              )}
            </div>

            <footer className="tp-keys">
              <kbd>→</kbd> بعد · <kbd>←</kbd> قبلی · <kbd>Enter</kbd> بعد ·{" "}
              <kbd>Backspace</kbd> قبلی · <kbd>Esc</kbd> خروج
            </footer>
          </div>
        </div>
      )}
    </section>
  );
}

