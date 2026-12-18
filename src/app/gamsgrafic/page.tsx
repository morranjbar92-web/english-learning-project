"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// LINGUAPRO_GAMSRAFIC_V2 — deterministic, hydration-safe, quality-aware.
//
// Hydration note: this static export ships with a fixed base path
// (`/english-learning-project`, see next.config.ts). We therefore use a single
// compile-time constant for the iframe source so the server-rendered HTML and
// the client's first render are byte-identical — no `window` on the initial
// paint, no attribute mismatch, no 404.
const GAME_SRC = "/english-learning-project/gamsgrafic/game.html";

type Quality = "low" | "med" | "high";
const QUALITY_KEY = "linguaproGfx";

// Read the persisted quality preference synchronously so SSR and the first
// client render agree. The value only ever changes via the in-page control.
function readQuality(): Quality {
  if (typeof window === "undefined") return "high";
  const q = window.localStorage.getItem(QUALITY_KEY);
  return q === "low" || q === "med" ? q : "high";
}

export default function GamsgraficPage() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [quality, setQuality] = useState<Quality>(readQuality);
  const [reloadToken, setReloadToken] = useState(0);
  const [gameFailed, setGameFailed] = useState(false);
  const [gameErrorReason, setGameErrorReason] = useState("");
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const pageRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLIFrameElement | null>(null);

  // Watchdog: the game posts "linguapro-game-ready" / "linguapro-game-error"
  // once its renderer is constructed (see the guard script in game.html). If
  // no ready signal arrives within 20s, surface a clear, retryable message.
  // A specific error (THREE not loaded, WebGL unavailable) cancels the timer
  // immediately so the user sees the exact reason instead of a generic one.
  useEffect(() => {
    setGameFailed(false);
    setGameErrorReason("");
    let settled = false;
    const t = window.setTimeout(() => {
      if (!settled) {
        setGameFailed(true);
        setGameErrorReason("TIMEOUT");
      }
    }, 20000);
    function onMessage(event: MessageEvent) {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as { type?: string; reason?: string; detail?: string } | null;
      if (!data || typeof data !== "object") return;
      if (data.type === "linguapro-game-ready") {
        settled = true;
        setGameFailed(false);
        setGameErrorReason("");
      } else if (data.type === "linguapro-game-error") {
        settled = true;
        window.clearTimeout(t);
        setGameFailed(true);
        setGameErrorReason(data.reason || "UNKNOWN");
      }
    }
    window.addEventListener("message", onMessage);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("message", onMessage);
    };
  }, [quality, reloadToken]);

  // Track browser fullscreen state to keep the toggle label honest.
  useEffect(() => {
    function onFs() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // Prevent background page scroll while the game is active.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Let Escape exit fullscreen even when focus is inside the iframe.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && document.fullscreenElement) {
        void document.exitFullscreen();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const target = pageRef.current;
    if (!target) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await target.requestFullscreen();
      }
    } catch (err) {
      console.error("Game fullscreen error:", err);
    }
  }, []);

  const changeQuality = useCallback((q: Quality) => {
    setQuality(q);
    try {
      window.localStorage.setItem(QUALITY_KEY, q);
    } catch {
      /* storage optional */
    }
    // The game reads the quality flag on load, so reload the iframe.
    const el = frameRef.current;
    if (el) {
      const src = el.src;
      el.src = "about:blank";
      requestAnimationFrame(() => {
        if (el) el.src = src;
      });
    } else {
      setReloadToken((t) => t + 1);
    }
  }, []);

  const qualityFrameKey = `${quality}-${reloadToken}`;

  return (
    <main
      ref={pageRef}
      className={`embedded-game-page ${isFullscreen ? "is-fullscreen" : ""}`}
      dir="rtl"
    >
      <div className="embedded-game-toolbar" role="toolbar">
        <a className="graphic-game-back-button" href="/english-learning-project/">
          ← بازگشت به LinguaPro
        </a>
        <strong>🕹️ بازی گرافیکی سه‌بعدی · English Quest: Lost Worlds</strong>
        <div className="graphic-game-toolbar-actions">
          <label className="graphic-game-quality" title="کیفیت گرافیک">
            <span>کیفیت</span>
            <select
              value={quality}
              onChange={(e) => changeQuality(e.target.value as Quality)}
              aria-label="انتخاب کیفیت گرافیک بازی"
            >
              <option value="low">کم (سیستم ضعیف)</option>
              <option value="med">متوسط</option>
              <option value="high">بالا</option>
            </select>
          </label>
          <button
            type="button"
            className="graphic-game-fs-button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "خروج از تمام‌صفحه (Esc)" : "اجرای تمام‌صفحه"}
            aria-label={isFullscreen ? "خروج از حالت تمام‌صفحه" : "اجرای بازی به‌صورت تمام‌صفحه"}
          >
            {isFullscreen ? "✕ خروج" : "⛶ تمام‌صفحه"}
          </button>
        </div>
      </div>

      {gameFailed && (
        <div className="graphic-game-failed" role="alert">
          <strong>بازی با خطا بارگذاری نشد.</strong>
          <p>
            {gameErrorReason === "WEBGL_UNAVAILABLE" &&
              "موتور گرافیکی در دستگاه/مرورگر شما قابل اجرا نیست (WebGL غیرفعال یا پشتیبانی‌نشده). WebGL را در تنظیمات مرورگر روشن کن یا با مرورگر/گوشی به‌روز‌تر امتحان کن."}
            {gameErrorReason === "THREE_NOT_LOADED" &&
              "فایل موتور گرافیکی (Three.js) بارگذاری نشد. صفحه را یک‌بار رفرش کن و دوباره تلاش کن."}
            {(gameErrorReason === "" || gameErrorReason === "TIMEOUT" || gameErrorReason === "UNKNOWN") &&
              "بازی در مهلت تعیین‌شده آماده نشد. اگر از مودینگ/فایروال استفاده می‌کنی، دامنه‌های مربوط به LinguaPro را آزاد کن و دوباره تلاش کن."}
          </p>
          <button
            type="button"
            onClick={() => {
              setGameFailed(false);
              setGameErrorReason("");
              setReloadToken((t) => t + 1);
            }}
          >
            ↻ تلاش دوباره
          </button>
        </div>
      )}

      <iframe
        key={qualityFrameKey}
        ref={(node) => {
          frameRef.current = node;
          iframeRef.current = node;
        }}
        className="embedded-game-frame"
        src={GAME_SRC}
        title="English Quest: Lost Worlds — بازی گرافیکی سه‌بعدی"
        allow="autoplay; fullscreen; gamepad; pointer-lock"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
    </main>
  );
}