"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

import { books, type BookDefinition } from "./book-library-data";
import { useReveal } from "../../lib/use-reveal";
import "./library.css";

const BookReader = dynamic(() => import("./book-reader"), {
  ssr: false,
  loading: () => (
    <div className="library-loading-screen">
      در حال آماده‌سازی نمایشگر کتاب...
    </div>
  ),
});

type BookFilter = "all" | "student" | "workbook";

export default function TeacherBookLibraryPage() {
  const [filter, setFilter] = useState<BookFilter>("all");
  const [selectedBook, setSelectedBook] =
    useState<BookDefinition | null>(null);

  useReveal();

  const visibleBooks = books.filter((book) => {
    if (filter === "all") return true;
    return book.type === filter;
  });

  const faNum = (n: number) => n.toLocaleString("fa-IR");
  const gradeCount = new Set(books.map((b) => b.level)).size;
  const typeCount = new Set(books.map((b) => b.type)).size;
  // Public assets are served under the site base path on GitHub Pages.
  const coverSrc = (cover: string) => `/english-learning-project/${cover}`;

  if (selectedBook) {
    return (
      <main className="book-library-page">
        <BookReader
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
        />
      </main>
    );
  }

  return (
    <main className="book-library-page" dir="rtl">
      <header className="library-hero">
        <div className="library-hero-content">
          <span className="library-eyebrow">
            LINGUAPRO · TEACHER LIBRARY
          </span>

          <h1>کتابخانه هوشمند معلم</h1>

          <p>
            مجموعه کتاب‌های رسمی Prospect در یک فضای یکپارچه؛
            کتاب را انتخاب کنید و مطالعه را شروع کنید.
          </p>

          <div className="library-hero-stats">
            <div>
              <strong>{faNum(books.length)}</strong>
              <span>جلد کتاب</span>
            </div>
            <div>
              <strong>{faNum(gradeCount)}</strong>
              <span>پایه تحصیلی</span>
            </div>
            <div>
              <strong>{faNum(typeCount)}</strong>
              <span>نوع کتاب</span>
            </div>
          </div>
        </div>

        <div className="library-hero-art" aria-hidden="true">
          <div className="library-book-illustration">
            <span>📚</span>
          </div>
          <div className="library-orbit library-orbit-one" />
          <div className="library-orbit library-orbit-two" />
        </div>
      </header>

      <section className="library-section">
        <div className="library-section-heading">
          <div>
            <span>OFFICIAL SCHOOL TEXTBOOKS</span>
            <h2>کتاب‌های آموزشی</h2>
            <p>
              کتاب‌های رسمی انگلیسی پایه‌های هفتم تا نهم (دانش‌آموز و کتاب
              کار)؛ جلد موردنظر را انتخاب کنید و مطالعه را آغاز کنید.
            </p>
          </div>

          <div className="library-filter">
            <button
              type="button"
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              همه کتاب‌ها
            </button>
            <button
              type="button"
              className={filter === "student" ? "active" : ""}
              onClick={() => setFilter("student")}
            >
              Student Book
            </button>
            <button
              type="button"
              className={filter === "workbook" ? "active" : ""}
              onClick={() => setFilter("workbook")}
            >
              Workbook
            </button>
          </div>
        </div>

        <div className="library-books-grid lp-perspective">
          {visibleBooks.map((book) => (
            <article
              className={`library-book-card lp-3d-card lp-reveal ${
                book.type === "workbook"
                  ? "workbook-card"
                  : "student-card"
              }`}
              key={book.id}
            >
              <button
                type="button"
                className="library-book-cover"
                onClick={() => setSelectedBook(book)}
                aria-label={`باز کردن ${book.title} ${book.type}`}
              >
                <img
                  className="library-cover-img"
                  src={coverSrc(book.cover)}
                  alt={`جلد ${book.coverTitle}`}
                  loading="lazy"
                  width={600}
                  height={820}
                />
              </button>

              <div className="library-book-info">
                <div>
                  <span className="library-book-type">
                    {book.type === "student"
                      ? "کتاب دانش‌آموز"
                      : "کتاب کار"}
                  </span>
                  <h3>{book.title}</h3>
                  <p>{book.description}</p>
                </div>

                <div className="library-book-meta">
                  <span>پایه {book.level}</span>
                  <span>{book.pages} صفحه</span>
                </div>

                <div className="library-book-provenance">
                  <div>
                    <span className="prov-label">نسخه / چاپ</span>
                    <span className="prov-value">{book.edition}</span>
                  </div>
                  <div>
                    <span className="prov-label">ناشر</span>
                    <span className="prov-value">{book.publisher}</span>
                  </div>
                  <div>
                    <span className="prov-label">ISBN</span>
                    <span className="prov-value" dir="ltr">{book.isbn}</span>
                  </div>
                </div>

                {book.status === "unavailable" && book.statusNote && (
                  <p className="library-book-status">
                    ⚠️ {book.statusNote}
                  </p>
                )}

                <button
                  type="button"
                  className="library-open-button"
                  onClick={() => setSelectedBook(book)}
                >
                  باز کردن کتاب
                  <span>←</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="library-tools-section">
        <div className="library-tools-icon">🎓</div>
        <div>
          <span>TEACHER TOOLS</span>
          <h2>ابزار آموزشی معلم</h2>
          <p>
            برای دسترسی به متن درس، ترجمه، واژگان، آزمون و راهنمای
            تدریس فعلی وارد ابزار آموزشی شوید.
          </p>
        </div>
        <Link href="/english-learning-project/teacher-book/reading-tool">
          ورود به ابزار آموزشی
          <span>←</span>
        </Link>
      </section>

      <footer className="library-footer">
        <span>LINGUAPRO</span>
        <p>فضای یکپارچه مطالعه و آموزش زبان انگلیسی</p>
      </footer>
    </main>
  );
}
