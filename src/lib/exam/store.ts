// LinguaPro — exam persistence layer (offline-first, localStorage).
//
// All data is namespaced under one key so the feature is fully self-contained
// and works on the GitHub Pages static export with no paid services. Teacher
// ownership is isolated by `owner` tag so one teacher's exams never leak into
// another teacher's panel.
import type { Exam, Submission } from "./types";

const EXAMS_KEY = "linguapro-exams-v1";
const SUBS_KEY = "linguapro-exam-submissions-v1";

/** A stable, non-guessable id using the Web Crypto API when available. */
export function newExamId(): string {
  try {
    const bytes = new Uint8Array(10);
    if (typeof crypto !== "undefined") crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return `ex-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function newSubmissionId(): string {
  return `sub-${newExamId()}`;
}

function readAll<T>(key: string, fallback: T[]): T[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function writeAll<T>(key: string, value: T[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable; exams just won't persist */
  }
}

// --- Exams ---

export function listExams(owner?: string): Exam[] {
  const all = readAll<Exam>(EXAMS_KEY, []);
  if (!owner) return all;
  return all.filter((e) => e.meta.owner === owner);
}

export function getExam(id: string): Exam | undefined {
  return readAll<Exam>(EXAMS_KEY, []).find((e) => e.id === id);
}

export function saveExam(exam: Exam): void {
  const all = readAll<Exam>(EXAMS_KEY, []);
  const idx = all.findIndex((e) => e.id === exam.id);
  if (idx >= 0) all[idx] = exam;
  else all.push(exam);
  writeAll(EXAMS_KEY, all);
}

export function deleteExam(id: string): void {
  writeAll(
    EXAMS_KEY,
    readAll<Exam>(EXAMS_KEY, []).filter((e) => e.id !== id)
  );
}

// --- Submissions ---

export function listSubmissions(examId: string): Submission[] {
  return readAll<Submission>(SUBS_KEY, []).filter((s) => s.examId === examId);
}

export function saveSubmission(sub: Submission): void {
  const all = readAll<Submission>(SUBS_KEY, []);
  const idx = all.findIndex((s) => s.id === sub.id);
  if (idx >= 0) all[idx] = sub;
  else all.push(sub);
  writeAll(SUBS_KEY, all);
}

export function countAttempts(examId: string, student: string): number {
  return listSubmissions(examId).filter((s) => s.student === student).length;
}

/**
 * Persist in-progress student answers so a refresh never loses work.
 * Keyed per exam + student so two students on the same device stay separate.
 */
export function saveDraft(examId: string, student: string, answers: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`linguapro-exam-draft-${examId}-${student}`, JSON.stringify(answers));
  } catch {
    /* optional */
  }
}

export function loadDraft(examId: string, student: string): Record<string, unknown> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`linguapro-exam-draft-${examId}-${student}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function clearDraft(examId: string, student: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(`linguapro-exam-draft-${examId}-${student}`);
  } catch {
    /* optional */
  }
}

// --- Access window + password helpers ---

export function isExamOpenNow(exam: Exam, now = new Date()): boolean {
  const { meta } = exam;
  if (!meta.active) return false;
  if (meta.startsAt && now.getTime() < new Date(meta.startsAt).getTime()) return false;
  if (meta.endsAt && now.getTime() > new Date(meta.endsAt).getTime()) return false;
  return true;
}

export function examRequiresPassword(exam: Exam): boolean {
  return Boolean(exam.meta.password?.trim());
}

export function examPasswordMatches(exam: Exam, input: string): boolean {
  return exam.meta.password?.trim() === input.trim();
}
