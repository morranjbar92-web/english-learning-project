"use client";

import { useState } from "react";
import type { Question } from "../../lib/exam";
import "./exam.css";

type Props = {
  q: Question;
  index: number;
  visible: boolean;
  value: unknown;
  onChange: (v: unknown) => void;
  flagged?: boolean;
  onFlag?: () => void;
};

export function StudentQuestion({ q, index, visible, value, onChange }: Props) {
  if (!visible) return null; // only render the active question to keep DOM light

  return (
    <div className="q-body exam-card">
      <div className="q-prompt" dir="auto">
        <strong style={{ color: "#6754e8" }}>{index + 1}.</strong> {q.prompt || "—"}
      </div>

      {renderTypeInput(q, value, onChange)}
    </div>
  );
}

function renderTypeInput(q: Question, value: unknown, onChange: (v: unknown) => void) {
  switch (q.kind) {
    case "multiple-choice":
    case "true-false":
    case "image":
    case "audio":
    case "comprehension":
    case "listening":
      return (
        <>
          {q.media && q.mediaKind === "image" && <div className="q-media"><img src={q.media} alt={q.mediaCaption || ""} /></div>}
          {(q.media && q.mediaKind === "audio") || q.kind === "listening" ? (
            <div className="q-media">
              <audio controls src={q.media || undefined} />
              {!q.media && q.listeningText && <p style={{ fontSize: 12, color: "#8b8aa0" }}>برای شنیدن، فایل صوتی را از معلم دریافت کن.</p>}
            </div>
          ) : null}
          {q.comprehensionPassage && <div className="q-media" dir="auto"><p style={{ background: "#f8f7ff", padding: 10, borderRadius: 8, fontSize: 13 }}>{q.comprehensionPassage}</p></div>}
          <ChoiceList q={q} value={value} onChange={onChange} />
        </>
      );

    case "short-answer":
    case "fill-blank":
      return (
        <input
          className="exam-field-input"
          dir="ltr"
          style={{ width: "100%" }}
          placeholder="پاسخ خود را بنویس"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case "word-order":
      return <WordOrder q={q} value={value} onChange={onChange} />;

    case "matching":
      return <Matching q={q} value={value} onChange={onChange} />;

    case "dictation":
      return <Dictation q={q} value={value} onChange={onChange} />;

    case "essay":
    case "writing":
      return (
        <textarea
          className="exam-field-input"
          dir="auto"
          style={{ width: "100%" }}
          rows={5}
          placeholder={q.kind === "essay" ? "پاسخ تشریحی خود را بنویس" : "متن انگلیسی خود را بنویس"}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    default:
      return <input dir="auto" style={{ width: "100%" }} placeholder="پاسخ" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
}


function ChoiceList({ q, value, onChange }: { q: Question; value: unknown; onChange: (v: unknown) => void }) {
  const choices = q.choices ?? [];
  // For dictation, no choices shown. Otherwise show all choice types.
  return (
    <div className="choice-list">
      {choices.map((c, i) => (
        <button key={i} type="button" className={value === i ? "selected" : ""} onClick={() => onChange(i)}>
          {String.fromCharCode(65 + i)}). {c || "—"}
        </button>
      ))}
    </div>
  );
}

function WordOrder({ q, value, onChange }: { q: Question; value: unknown; onChange: (v: unknown) => void }) {
  // Student builds the order by tapping chips. Store as an array of indices.
  const chosen = Array.isArray(value) ? (value as number[]) : [];
  const words = q.correctOrder ?? [];
  const mixed = words.map((_, i) => i); // original word indices; teacher controls correct order
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div className="word-order-chips">
        {mixed.map((idx) => (
          <button key={idx} type="button" className={chosen.includes(idx) ? "used" : ""} dir="ltr" onClick={() => {
            if (!chosen.includes(idx)) onChange([...chosen, idx]);
          }}>{words[idx]}</button>
        ))}
      </div>
      <div className="wo-answer">
        {chosen.length === 0 && <span style={{ color: "#999", fontSize: 12 }}>با کلیک روی کلمات، ترتیب را بساز</span>}
        {chosen.map((idx, i) => (
          <span key={i} className="word-order-chip" dir="ltr" style={{ padding: "6px 10px", background: "#f0edff", borderRadius: 8, fontSize: 13 }}>
            {words[idx]}
            <button type="button" style={{ border: 0, background: "none", color: "#dc2626", cursor: "pointer", marginLeft: 4, fontSize: 12 }} onClick={() => onChange(chosen.filter((_, j) => j !== i))}>✕</button>
          </span>
        ))}
      </div>
      <button type="button" className="btn btn-sm btn-ghost" onClick={() => onChange([])}>پاک کردن</button>
    </div>
  );
}

function Matching({ q, value, onChange }: { q: Question; value: unknown; onChange: (v: unknown) => void }) {
  const pairs = q.matchPairs ?? [];
  const map = (value && typeof value === "object" ? value : {}) as Record<string, string>;
  const lefts = pairs.map((p) => p.left);
  const rights = pairs.map((p) => p.right);
  return (
    <div className="matching-pairs">
      {lefts.map((l, i) => (
        <div key={i} className="row">
          <span>{l}</span>
          <select dir="ltr" value={map[l] ?? ""} onChange={(e) => onChange({ ...map, [l]: e.target.value || undefined })}>
            <option value="">— انتخاب کن —</option>
            {rights.map((r, j) => <option key={j} value={r}>{r}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}

function Dictation({ q, value, onChange }: { q: Question; value: unknown; onChange: (v: unknown) => void }) {
  const [plays, setPlays] = useState(0);
  function speak() {
    const text = q.dictation ?? "";
    const repeats = q.dictationRepeats ?? 1;
    const speed = q.dictationSpeed ?? 0.9;
    const gap = q.dictationGapSec ?? 1;
    if (!text || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    let i = 0;
    const playOne = () => {
      const clone = new SpeechSynthesisUtterance(text);
      clone.lang = "en-US";
      clone.rate = speed;
      if (i + 1 < repeats) {
        clone.onend = () => setTimeout(playOne, gap * 1000);
      }
      i++;
      window.speechSynthesis.speak(clone);
    };
    playOne();
    setPlays((p) => p + 1);
  }
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <button type="button" className="btn btn-ghost" onClick={speak}>🔊 پخش ({plays} بار)</button>
      <p style={{ fontSize: 12, color: "#8b8aa0", margin: 0 }}>کلمه/جملهٔ شنیده‌شده را تایپ کن. متن اصلی نمایش داده نمی‌شود.</p>
      <input dir="ltr" style={{ width: "100%" }} placeholder="Type the word/sentence you heard" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
