"use client";

import { useState } from "react";
import { speakText } from "./text-tools";
import { speech } from "./speech";
import "./word-lookup.css";

/**
 * "Text tool" toolbar for the book reader. Floats at the top of the page and
 * offers read-aloud for the user's current text selection plus pause/resume/
 * stop with a speed slider. The underlying PDF text layer (rendered by
 * react-pdf) is what gets read. It never fabricates a translation.
 */
export default function TtsToolbar() {
  const [rate, setRate] = useState(0.9);
  const [playing, setPlaying] = useState(false);

  const selText = () => (window.getSelection()?.toString() ?? "").trim();

  const readSelection = () => {
    const t = selText();
    if (!t) return;
    speakText(t, rate);
    setPlaying(true);
    window.setTimeout(() => setPlaying(false), 3000);
  };

  return (
    <div className="tf-float" dir="rtl" style={{ insetInlineStart: "50%", top: 14, transform: "translateX(-50%)" }}>
      <button type="button" onClick={readSelection} title="پخش انتخابِ فعلی">
        {playing ? "⏹" : "🔊 پخش انتخاب"}
      </button>
      <button type="button" onClick={() => speech.toggle()} title="توقف / ادامه">
        {speech.isPaused ? "▶ ادامه" : "⏸ توقف"}
      </button>
      <button type="button" onClick={() => { speech.stop(); setPlaying(false); }} title="ایست کامل">⏹</button>
      <label className="tf-rate" title="سرعت خوانش">
        <span>{rate.toLocaleString("fa-IR")}</span>
        <input type="range" min={0.5} max={1.6} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
      </label>
    </div>
  );
}
