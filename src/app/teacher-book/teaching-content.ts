// LinguaPro — Teaching-mode content layer for the smart teacher book.
//
// DESIGN NOTE (integrity first):
// Per-page teaching notes for the six Prospect PDFs do NOT exist as verified,
// official curriculum data in this repo. To avoid presenting fabricated content
// as "official" book notes, this module ships:
//   - a clearly-marked sample dataset (marked `needsAuthoring: true`), and
//   - a runtime loader that prefers any teacher-authored notes stored in
//     localStorage, and falls back to "needs authoring" otherwise.
// The UI must surface this distinction so nothing fake is shown as official.

import type { BookDefinition } from "./book-library-data";

export type TeachingSlide = {
  /** Short title shown at the top of the slide. */
  title: string;
  /** The teaching point (English or Persian). */
  content: string;
  /** Optional English text to read aloud via Speech Synthesis. */
  readAloud?: string;
  /** Optional Persian translation to display. */
  translation?: string;
  /** Optional vocab terms highlighted for the page. */
  vocab?: { word: string; meaning: string }[];
  /**
   * Workbook answer-mode extras. When present, the slide is treated as a
   * step in a question walk-through: `question` is the prompt text,
   * `answer` is the expected response, and `steps` are the intermediate
   * reasoning notes. These are only shown when a teacher actually authors
   * them — we never invent an answer.
   */
  question?: string;
  answer?: string;
  steps?: string[];
};

export type TeachingBlock = {
  bookId: string;
  /** Printed page number(s) this block applies to. */
  pages: number[];
  slides: TeachingSlide[];
  /** True = real, teacher-authored/verified content. */
  official: boolean;
  /** True = placeholder sample; UI must label it as non-official. */
  needsAuthoring?: boolean;
};

/** localStorage key where teacher-authored blocks live. */
export const TEACHING_CONTENT_KEY = "linguapro-teaching-content-v1";

/**
 * Returns the teaching blocks that apply to a given book + printed page.
 * Resolution order:
 *   1. Teacher-authored blocks from localStorage (official = true).
 *   2. Sample blocks (official = false, needsAuthoring = true) only as a hint.
 */
export function getTeachingForPage(
  book: BookDefinition,
  printedPage: number
): TeachingBlock[] {
  const authored = loadAuthoredBlocks();
  const inAuthored = authored.filter(
    (b) => b.bookId === book.id && b.pages.includes(printedPage)
  );
  if (inAuthored.length) return inAuthored;

  const sample = getSampleBlocks().filter(
    (b) => b.bookId === book.id && b.pages.includes(printedPage)
  );
  if (sample.length) return sample;

  return [];
}

export function hasOfficialTeaching(book: BookDefinition, printedPage: number): boolean {
  const authored = loadAuthoredBlocks();
  return authored.some(
    (b) => b.bookId === book.id && b.official && b.pages.includes(printedPage)
  );
}

function loadAuthoredBlocks(): TeachingBlock[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TEACHING_CONTENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TeachingBlock[]) : [];
  } catch {
    return [];
  }
}

/**
 * Persist teacher-authored teaching blocks. Called from the teacher panel
 * when a teacher adds/edits notes. These are marked `official: true`.
 */
export function saveTeachingBlock(block: TeachingBlock): void {
  if (typeof window === "undefined") return;
  try {
    const list = loadAuthoredBlocks();
    const idx = list.findIndex(
      (b) => b.bookId === block.bookId && b.pages.join(",") === block.pages.join(",")
    );
    const next = idx >= 0 ? [list[idx], ...list].slice(0, 1) : [block, ...list];
    window.localStorage.setItem(TEACHING_CONTENT_KEY, JSON.stringify(next));
  } catch {
    /* storage may be unavailable; teaching notes just won't persist */
  }
}

/**
 * SAMPLE content — NOT official. Kept tiny and clearly flagged so the UI can
 * label it "نمونه / نیازمند تأیید معلم". Replace with verified curriculum data.
 */
function getSampleBlocks(): TeachingBlock[] {
  return [
    {
      bookId: "student-1",
      pages: [1],
      official: false,
      needsAuthoring: true,
      slides: [
        {
          title: "نمونه: آغاز درس",
          content:
            "این یک نمونهٔ آموزشی است؛ محتوای رسمی این صفحه هنوز تهیه نشده است.",
          readAloud: "Welcome to the first lesson. Let us begin.",
          translation: "خوش آمدید به درس نخست؛ بیا آغاز کنیم.",
        },
      ],
    },
  ];
}
