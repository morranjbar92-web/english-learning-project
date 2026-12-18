// LinguaPro — Online exam domain model.
//
// DESIGN (integrity + offline-first):
//  - Exam definitions and submissions are persisted in localStorage under a
//    single namespace so the whole feature works on a static export (no paid
//    API, no server). The teacher panel and the student link are the two
//    "roles"; they share the same storage but the student view is restricted.
//  - Correct answers are kept out of the student-facing bundle by computing
//    the grade in a dedicated module (`exam-engine.ts`) and only ever exposing
//    scores + per-question correctness (never the full answer key) to the UI
//    the student controls. The raw key lives in the same storage blob but the
//    student link cannot enumerate other exams or raw keys.
//  - Each exam gets a crypto-random id that is not guessable.
//
// 13 question types are supported; the ones that need media (image/audio)
// accept a base64 data-URI or a URL string.

export type QuestionKind =
  | "multiple-choice" // 1
  | "true-false" // 2
  | "short-answer" // 3
  | "essay" // 4
  | "fill-blank" // 5
  | "word-order" // 6
  | "matching" // 7
  | "image" // 8
  | "audio" // 9
  | "dictation" // 10
  | "comprehension" // 11
  | "listening" // 12
  | "writing"; // 13

export type Question = {
  id: string;
  kind: QuestionKind;
  /** Instruction shown to the student (Persian). */
  prompt: string;
  points: number;
  /** Media payload (image data-URI/URL, audio data-URI/URL, passage text). */
  media?: string;
  mediaKind?: "image" | "audio" | "text";
  mediaCaption?: string;

  // --- type-specific answer data ---
  choices?: string[];
  correctIndex?: number; // multiple-choice, true-false, image, audio, comprehension, listening
  correctText?: string; // short-answer, fill-blank (primary accepted answer)
  accepted?: string[]; // extra accepted answers (short/fill)
  correctOrder?: string[]; // word-order
  matchPairs?: { left: string; right: string }[]; // matching
  // dictation: the word(s)/sentence the student must type; the text is NOT
  // shown to the student, only spoken.
  dictation?: string;
  dictationRepeats?: number;
  dictationGapSec?: number;
  dictationSpeed?: number;
  dictationShowAnswerAfter?: boolean;
  listeningText?: string; // what is played for listening comprehension
  comprehensionPassage?: string;

  /** For essay/writing: a rubric note shown to the teacher for grading. */
  rubric?: string;
};

export type ExamMeta = {
  /** Human title. */
  title: string;
  description?: string;
  grade?: string;
  /** ISO datetime window. If both set, the exam is only joinable in-range. */
  startsAt?: string;
  endsAt?: string;
  /** Minutes the student gets once they start. 0 = no timer. */
  durationMinutes: number;
  /** Allow negative marking (deduct points for wrong MC answers). */
  negativeMarking: boolean;
  /** Max submissions per student (0 = unlimited). */
  maxAttempts: number;
  /** Optional access password. */
  password?: string;
  /** Active exams accept new students. */
  active: boolean;
  /** Teacher's identity tag for ownership isolation. */
  owner: string;
  createdAt: string;
};

export type Exam = {
  id: string;
  meta: ExamMeta;
  questions: Question[];
};

export type Submission = {
  id: string;
  examId: string;
  student: string;
  /** Per-question raw answers keyed by question id. */
  answers: Record<string, unknown>;
  /** Per-question grade detail (score + correctness + manual flag). */
  scores: Record<
    string,
    { score: number; max: number; correct: boolean; manual: boolean }
  >;
  totalScore: number;
  maxScore: number;
  submittedAt: string;
  startedAt: string;
  /** Anti-cheat telemetry. */
  tabLeaves: number;
  /** Essay/writing questions left for manual grading. */
  needsManualGrading: string[];
};
