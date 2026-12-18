// LinguaPro — exam grading engine.
//
// This module is the single source of truth for scoring. The student-facing
// UI only ever receives `totalScore`, `maxScore`, and per-question
// `correct` booleans from here — never the raw answer key. Correct answers
// live in the exam's `questions` array (stored in the same offline blob) but
// the student link cannot read another exam or enumerate keys.
import type { Exam, Question } from "./types";

/** Normalize a free-text answer for comparison. */
function norm(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

export type GradedQuestion = {
  questionId: string;
  score: number; // achieved points
  max: number; // maximum points
  correct: boolean; // fully correct?
  manual: boolean; // needs teacher grading (essay/writing/dictation)
};

export type GradeResult = {
  totalScore: number;
  maxScore: number;
  byQuestion: Record<string, GradedQuestion>;
  needsManualGrading: string[];
};

/**
 * Deterministic seeded shuffle so a given student always sees the same order
 * for a given exam (anti-cheat: consistent per person) without needing a
 * server. Uses a simple string hash → LCG.
 */
function seededShuffle<T>(arr: T[], seed: string): T[] {
  const out = arr.slice();
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function shuffleQuestions(exam: Exam, student: string): Question[] {
  return seededShuffle(exam.questions, `${exam.id}:${student}`);
}

export function shuffleChoices(q: Question, student: string): {
  choices: string[];
  correctIndex: number;
} {
  const base = q.choices ?? [];
  if (!base.length) return { choices: base, correctIndex: q.correctIndex ?? -1 };
  const order = base.map((_, i) => i);
  const mixed = seededShuffle(order, `${q.id}:${student}:${q.correctIndex}`);
  const choices = mixed.map((i) => base[i]);
  const correctIndex = mixed.indexOf(q.correctIndex ?? 0);
  return { choices, correctIndex };
}

/** Exact-match check for a free-form / dictation answer. */
export function isCorrectText(
  expected: string,
  accepted: string[] | undefined,
  given: string
): boolean {
  const target = norm(given);
  const set = [norm(expected), ...(accepted ?? []).map(norm)];
  return set.includes(target);
}

/** Dictation: allow minor whitespace/diagnostic differences but not letters. */
export function dictationDiff(expected: string, given: string): {
  correct: boolean;
  mistakes: number;
} {
  const e = norm(expected);
  const g = norm(given);
  if (!g) return { correct: false, mistakes: e.length };
  if (e === g) return { correct: true, mistakes: 0 };
  const a = e, b = g;
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
  return { correct: dp[m][n] === 0, mistakes: dp[m][n] };
}

/**
 * Grade a whole exam for one student's answers. Manual types (essay, writing)
 * return score 0 + `manual: true` so the teacher grades them in the results
 * panel. Dictation is auto-graded with partial credit via Levenshtein.
 */
export function gradeExam(exam: Exam, answers: Record<string, unknown>): GradeResult {
  const byQuestion: Record<string, GradedQuestion> = {};
  let totalScore = 0;
  let maxScore = 0;
  const needsManualGrading: string[] = [];

  for (const q of exam.questions) {
    const raw = answers[q.id];
    let score = 0;
    let correct = false;
    let manual = false;
    const max = q.points;

    switch (q.kind) {
      case "multiple-choice":
      case "true-false":
      case "image":
      case "audio":
      case "comprehension":
      case "listening": {
        if (raw === q.correctIndex) {
          correct = true;
          score = max;
        } else if (
          raw !== undefined &&
          raw !== null &&
          raw !== "" &&
          exam.meta.negativeMarking
        ) {
          score = -Math.min(max, max / 4);
        }
        break;
      }
      case "short-answer":
      case "fill-blank": {
        if (typeof raw === "string" && isCorrectText(q.correctText ?? "", q.accepted, raw)) {
          correct = true;
          score = max;
        }
        break;
      }
      case "word-order": {
        if (Array.isArray(raw) && q.correctOrder) {
          correct = raw.join(" ") === q.correctOrder.join(" ");
          score = correct ? max : 0;
        } else if (typeof raw === "string") {
          correct = norm(raw) === norm(q.correctOrder?.join(" ") ?? "");
          score = correct ? max : 0;
        }
        break;
      }
      case "matching": {
        if (q.matchPairs) {
          const map = (raw && typeof raw === "object" ? raw : {}) as Record<string, string>;
          let all = true;
          let hit = 0;
          for (const p of q.matchPairs) {
            if (map[p.left] === p.right) hit++;
            else all = false;
          }
          correct = all;
          score = Math.round((hit / q.matchPairs.length) * max);
        }
        break;
      }
      case "dictation": {
        const expected = q.dictation ?? "";
        if (typeof raw === "string" && raw.trim()) {
          const { mistakes } = dictationDiff(expected, raw);
          const totalLen = expected.length || 1;
          const acc = Math.max(0, 1 - mistakes / totalLen);
          score = Math.round(acc * max);
          correct = mistakes === 0;
        }
        break;
      }
      case "essay":
      case "writing": {
        manual = true;
        needsManualGrading.push(q.id);
        break;
      }
      default:
        manual = true;
        needsManualGrading.push(q.id);
    }

    totalScore += score;
    maxScore += max;
    byQuestion[q.id] = { questionId: q.id, score, max, correct, manual };
  }

  if (totalScore < 0) totalScore = 0;

  return { totalScore, maxScore, byQuestion, needsManualGrading };
}

/** Manual override: teacher sets a score on a manual question. */
export function applyManualScore(
  original: GradeResult,
  questionId: string,
  score: number
): GradeResult {
  const q = original.byQuestion[questionId];
  if (!q) return original;
  const byQuestion = { ...original.byQuestion, [questionId]: { ...q, score } };
  let totalScore = 0;
  for (const key of Object.keys(byQuestion)) totalScore += byQuestion[key].score;
  if (totalScore < 0) totalScore = 0;
  const needsManualGrading = original.needsManualGrading.filter((id) => id !== questionId);
  return { ...original, totalScore, byQuestion, needsManualGrading };
}