import { lookupWord, VOCAB_SIZE } from "../../lib/vocabulary-index";
import type { VocabularyWord } from "../../data/vocabulary";
import { speech } from "./speech";

export function speakText(text: string, rate = 0.9) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return;
  speech.speak(clean, rate);
}

export type WordResult =
  | { status: "found"; word: VocabularyWord }
  | { status: "unknown"; input: string };

export function resolveWord(input: string): WordResult {
  const w = lookupWord(input);
  if (w) return { status: "found", word: w };
  return { status: "unknown", input: input.trim() };
}

export function speakWord(word: VocabularyWord) {
  speakText(`${word.word}. ${word.example}`, 0.85);
}

export const VOCABULARY_SIZE = VOCAB_SIZE;

export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?\n])/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function speechTarget(selection: string | null, sentence: string): string {
  return (selection || sentence).trim();
}
