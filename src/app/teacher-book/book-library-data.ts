export type BookDefinition = {
  id: string;
  title: string;
  /** Human-friendly short title shown on the cover card. */
  coverTitle: string;
  type: "student" | "workbook";
  /** Grade the book actually targets (verified from the PDF title page). */
  level: number;
  pages: number;
  printedPageOffset: number;
  printedPageMax: number;
  file: string;
  /** Real cover image (generated from the verified book metadata). */
  cover: string;
  description: string;
  /** Print year / edition as stated on the title page. */
  edition: string;
  /** ISBN printed on the book. */
  isbn: string;
  /** Publisher / official source. */
  publisher: string;
  /**
   * Honest availability flag. Every PDF in this repo was verified to be a
   * real printed Iranian English textbook. `edition` carries the actual print
   * data. We never invent a "Prospect" brand label the book does not carry.
   */
  status: "available" | "unavailable";
  statusNote?: string;
};

export const books: BookDefinition[] = [
  {
    id: "student-1",
    title: "English — Grade 7 (Student)",
    coverTitle: "English 7",
    type: "student",
    level: 7,
    pages: 88,
    printedPageOffset: 12,
    printedPageMax: 76,
    file: "books/student-books/prospect-1/Prospect-1-Student-Book.pdf",
    cover: "books/covers/7-STUDENT_BOOK.png",
    description: "کتاب رسمی انگلیسی پایه هفتم (دورهٔ اول متوسطه)",
    edition: "سال چاپ ۱۴۰۱ · ۸۸ صفحه",
    isbn: "978-964-05-2207-3",
    publisher: "سازمان پژوهش و برنامه‌ریزی درسی",
    status: "available",
  },
  {
    id: "student-2",
    title: "English — Grade 8 (Student)",
    coverTitle: "English 8",
    type: "student",
    level: 8,
    pages: 96,
    printedPageOffset: 0,
    printedPageMax: 90,
    file: "books/student-books/prospect-2/Prospect-2-Student-Book.pdf",
    cover: "books/covers/8-STUDENT_BOOK.png",
    description: "کتاب رسمی انگلیسی پایه هشتم (دورهٔ اول متوسطه)",
    edition: "سال چاپ ۱۴۰۲ · ۹۶ صفحه",
    isbn: "978-964-05-2337-7",
    publisher: "سازمان پژوهش و برنامه‌ریزی درسی",
    status: "available",
  },
  {
    id: "student-3",
    title: "English — Grade 9 (Student)",
    coverTitle: "English 9",
    type: "student",
    level: 9,
    pages: 136,
    printedPageOffset: 0,
    printedPageMax: 130,
    file: "books/student-books/prospect-3/Prospect-3-Student-Book.pdf",
    cover: "books/covers/9-STUDENT_BOOK.png",
    description: "کتاب رسمی انگلیسی پایه نهم (دورهٔ اول متوسطه)",
    edition: "سال چاپ ۱۴۰۳ · ۱۳۶ صفحه",
    isbn: "978-964-05-2424-4",
    publisher: "سازمان پژوهش و برنامه‌ریزی درسی",
    status: "available",
  },
  {
    id: "workbook-1",
    title: "English — Grade 7 (Workbook)",
    coverTitle: "Workbook 7",
    type: "workbook",
    level: 7,
    pages: 72,
    printedPageOffset: 6,
    printedPageMax: 61,
    file: "books/workbooks/prospect-1/Prospect-1-Workbook.pdf",
    cover: "books/covers/7-WORKBOOK.png",
    description: "کتاب کار رسمی انگلیسی پایه هفتم",
    edition: "سال چاپ ۱۴۰۱ · ۷۲ صفحه",
    isbn: "978-964-05-2215-2",
    publisher: "سازمان پژوهش و برنامه‌ریزی درسی",
    status: "available",
  },
  {
    id: "workbook-2",
    title: "English — Grade 8 (Workbook)",
    coverTitle: "Workbook 8",
    type: "workbook",
    level: 8,
    pages: 56,
    printedPageOffset: 6,
    printedPageMax: 48,
    file: "books/workbooks/prospect-2/Prospect-2-Workbook.pdf",
    cover: "books/covers/8-WORKBOOK.png",
    description: "کتاب کار رسمی انگلیسی پایه هشتم",
    edition: "سال چاپ ۱۴۰۲ · ۵۶ صفحه",
    isbn: "978-964-05-2338-4",
    publisher: "سازمان پژوهش و برنامه‌ریزی درسی",
    status: "available",
  },
  {
    id: "workbook-3",
    title: "English — Grade 9 (Workbook)",
    coverTitle: "Workbook 9",
    type: "workbook",
    level: 9,
    pages: 96,
    printedPageOffset: 0,
    printedPageMax: 81,
    file: "books/workbooks/prospect-3/Prospect-3-Workbook.pdf",
    cover: "books/covers/9-WORKBOOK.png",
    description: "کتاب کار رسمی انگلیسی پایه نهم",
    edition: "سال چاپ ۱۴۰۳ · ۹۶ صفحه",
    isbn: "978-964-05-2418-3",
    publisher: "سازمان پژوهش و برنامه‌ریزی درسی",
    status: "available",
  },
];


