"use client";

import { useState } from "react";
import { speakText, type WordResult } from "./text-tools";
import "./word-lookup.css";

type Props = {
  result: WordResult;
  onClose: () => void;
  /** Approximate screen position (top-left) of the clicked word, in px. */
  anchorTop?: number;
  anchorLeft?: number;
};

/**
 * Floating panel that shows the meaning of a tapped English word.
 * - "found": pulls from the bundled MIT Openjam dataset (meaning, phonetic,
 *   part of speech, example + its Persian translation) and can read it aloud.
 * - "unknown": honestly says there is no entry instead of fabricating one.
 */
export default function WordLookupPopover({ result, onClose, anchorTop, anchorLeft }: Props) {
  const [ttsBusy, setTtsBusy] = useState(false);

  const top = anchorTop ? Math.max(12, Math.min(anchorTop, 640)) : 120;
  const left = anchorLeft ? Math.max(12, Math.min(anchorLeft, 640)) : 40;

  if (result.status === "unknown") {
    return (
      <div className="word-pop" style={{ top, left }} dir="rtl" role="dialog" aria-label="جستجوی واژه" onClick={(e) => e.stopPropagation()}>
        <div className="word-pop-head">
          <strong>{result.input}</strong>
          <button type="button" className="word-pop-x" onClick={onClose} aria-label="بستن">✕</button>
        </div>
        <p className="word-pop-none">برای این واژه در پاداش واژگان (۵۰۰۰+ کلمه) entry ثبت نشده است.</p>
        <p className="word-pop-hint">می‌توانید از «پخش صوت» روی متن برای شنیدن تلفظ استفاده کنید.</p>
      </div>
    );
  }

  const w = result.word;

  const speak = () => {
    setTtsBusy(true);
    speakText(`${w.word}. ${w.example}`);
    window.setTimeout(() => setTtsBusy(false), 1200);
  };

  return (
    <div className="word-pop" style={{ top, left }} dir="rtl" role="dialog" aria-label={`معنی ${w.word}`} onClick={(e) => e.stopPropagation()}>
      <div className="word-pop-head">
        <strong dir="ltr">{w.word}</strong>
        <span className="word-pop-phon" dir="ltr">/{w.phonetic}/</span>
        <button type="button" className="word-pop-x" onClick={onClose} aria-label="بستن">✕</button>
      </div>

      <div className="word-pop-body">
        <div className="word-pop-row">
          <span className="word-pop-label">معنی</span>
          <span>{w.meaning}</span>
        </div>
        <div className="word-pop-row">
          <span className="word-pop-label">نقش</span>
          <span dir="ltr">{w.type}</span>
        </div>
        <div className="word-pop-row">
          <span className="word-pop-label">سطح</span>
          <span dir="ltr">{w.level}</span>
          <span className="word-pop-topic">{w.topic}</span>
        </div>
        <div className="word-pop-row">
          <span className="word-pop-label">مثال</span>
          <span dir="ltr" className="word-pop-example">{w.example}</span>
        </div>
      </div>

      <div className="word-pop-actions">
        <button type="button" onClick={speak} className="word-pop-btn">{ttsBusy ? "در حال پخش…" : "🔊 پخش تلفظ"}</button>
      </div>
      <p className="word-pop-src">منبع: واژگان LinguaPro (Openjam، MIT)</p>
    </div>
  );
}
