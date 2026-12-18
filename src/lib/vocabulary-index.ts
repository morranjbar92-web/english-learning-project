// LiguePro - word index over the Openjam vocabulary dataset (MIT, 5000+ words).
import { vocabularyWords, type VocabularyWord } from "../data/vocabulary";

function normalize(word: string): string {
  const w = word.trim().toLowerCase().replace(/[\u2018\u2019]/g, String.fromCharCode(39));
  return w.replace(/[^a-z0-9\u00e0-\u00ff\u0027-]/g, "");
}

const index = new Map<string, VocabularyWord>();
for (const w of vocabularyWords) {
  const key = normalize(w.word);
  if (key && !index.has(key)) index.set(key, w);
}

export function lookupWord(raw: string): VocabularyWord | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (!lower) return null;
  const direct = index.get(normalize(lower));
  if (direct) return direct;
  if (lower.endsWith("es")) { const a = index.get(normalize(lower.slice(0, -2))); if (a) return a; }
  if (lower.endsWith("s") && !lower.endsWith("ss")) { const b = index.get(normalize(lower.slice(0, -1))); if (b) return b; }
  return null;
}

export function englishWords(text: string): string[] {
  return text.match(/[A-Za-z][A-Za-z\u2019'-]+/g) ?? [];
}

export const VOCAB_SIZE = vocabularyWords.length;
