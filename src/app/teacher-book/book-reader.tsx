"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { BookDefinition } from "./book-library-data";
import TeacherPanel from "./teacher-panel";
import TtsToolbar from "./TtsToolbar";
import WordLookupPopover from "./WordLookupPopover";
import AnnotationOverlay from "./AnnotationOverlay";
import { resolveWord, type WordResult } from "./text-tools";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

const BASE_PATH = "/english-learning-project";

const PRINTED_PAGE_RANGES: Record<string, {
  first: number;
  last: number;
  offset: number;
}> = {
  "student-1": { first: 2, last: 76, offset: 12 },
  "student-2": { first: 12, last: 93, offset: 0 },
  "student-3": { first: 16, last: 133, offset: 0 },
  "workbook-1": { first: 2, last: 65, offset: 6 },
  "workbook-2": { first: 2, last: 48, offset: 6 },
  "workbook-3": { first: 8, last: 96, offset: 0 },
};

function getPrintedPageRange(book: BookDefinition) {
  return PRINTED_PAGE_RANGES[book.id] ?? {
    first: 1,
    last: book.pages,
    offset: 0,
  };
}

pdfjs.GlobalWorkerOptions.workerSrc =
  `${BASE_PATH}/pdf.worker.min.mjs`;

type Props = {
  book: BookDefinition;
  onClose: () => void;
};

export default function BookReader({ book, onClose }: Props) {
  const pageRange = getPrintedPageRange(book);

  // Resume from the last page the reader was on (per book).
  const RESUME_KEY = `linguapro-reader-last-page-${book.id}`;
  const [pageNumber, setPageNumber] = useState(() => {
    try {
      const raw = window.localStorage.getItem(RESUME_KEY);
      if (raw) {
        const n = Number.parseInt(raw, 10);
        if (Number.isFinite(n) && n >= 1 && n <= book.pages) return n;
      }
    } catch {
      /* storage optional */
    }
    return 1;
  });

  // Persist the current page so it can be resumed next time.
  useEffect(() => {
    try {
      window.localStorage.setItem(RESUME_KEY, String(pageNumber));
    } catch {
      /* storage optional */
    }
  }, [pageNumber, RESUME_KEY]);

  const [numPages, setNumPages] = useState(book.pages);
  const [pageWidth, setPageWidth] = useState(760);
  const [stageWidth, setStageWidth] = useState(0);
  const [stageHeight, setStageHeight] = useState(0);
  const [pageAspectRatio, setPageAspectRatio] = useState(0.7);
  const [pdfDocument, setPdfDocument] =
    useState<PDFDocumentProxy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(100);
  const [gotoPage, setGotoPage] = useState(String(pageRange.first));
  const [gotoTarget, setGotoTarget] = useState<number | null>(null);
  const [turning, setTurning] = useState<{
    from: number;
    to: number;
    direction: "next" | "previous";
  } | null>(null);

  // ---- Text tooling: tap a word to look up meaning + pronunciation ----
  const [wordResult, setWordResult] = useState<WordResult | null>(null);
  const [wordAnchor, setWordAnchor] = useState<{ top: number; left: number }>({ top: 120, left: 40 });

  // ---- Teacher annotation mode ----
  const [annotating, setAnnotating] = useState(false);
  const [annotationUser, setAnnotationUser] = useState<string | null>(null);
  useEffect(() => {
    try {
      const id = window.localStorage.getItem("linguapro-user-id");
      setAnnotationUser(id ? `user:${id}` : null);
    } catch {
      setAnnotationUser(null);
    }
  }, []);

  // ---- Reader controls: view mode, rotation, toolbar visibility, sound ----
  const [viewMode, setViewMode] = useState<"single" | "double">("single");
  const [rotation, setRotation] = useState(0); // 0 | 90 | -90 (portrait/landscape)
  const [hideToolbar, setHideToolbar] = useState(false);
  const [flipVolume, setFlipVolume] = useState(0.5);
  const [flipMuted, setFlipMuted] = useState(false);

  const turnLock = useRef(false);

  const readerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerStartX = useRef<number | null>(null);
  const pointerStartY = useRef<number | null>(null);
  const isPanning = useRef(false);
  const panStartX = useRef(0);
  const panStartY = useRef(0);
  const panScrollLeft = useRef(0);
  const panScrollTop = useRef(0);
  const lastWheelTime = useRef(-1000);

  const pdfUrl = `${BASE_PATH}/${book.file}`;
  const printedPageOffset = book.printedPageOffset;
  const maxPrintedPage = Math.max(
    1,
    Math.min(book.printedPageMax, numPages - printedPageOffset)
  );

  useEffect(() => {
    const printedPage = pageNumber - printedPageOffset;

    setGotoPage(
      printedPage >= 1 && printedPage <= maxPrintedPage
        ? String(printedPage)
        : ""
    );
  }, [pageNumber, printedPageOffset, maxPrintedPage]);

  // صدای کوتاه و طبیعی ورق کاغذ، بدون فایل خارجی — با کنترل حجم و کم‌صدا
  function playPageFlipSound() {
    if (flipMuted) return;
    try {
      const audioContext = new window.AudioContext();
      const duration = 0.42;
      const buffer = audioContext.createBuffer(
        1,
        Math.floor(audioContext.sampleRate * duration),
        audioContext.sampleRate
      );

      const data = buffer.getChannelData(0);

      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      }

      const source = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();

      source.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.value = 1350;
      filter.Q.value = 0.7;

      // Volume: ramp up to the user-controlled level (0–1) then decay.
      const peak = 0.012 * (flipVolume * 2);
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, peak),
        audioContext.currentTime + 0.045
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + duration
      );

      source.connect(filter);
      filter.connect(gain);
      gain.connect(audioContext.destination);

      source.onended = () => {
        void audioContext.close();
      };

      void audioContext.resume();
      source.start();
      source.stop(audioContext.currentTime + duration);
    } catch (err) {
      console.warn("Page flip sound unavailable:", err);
    }
  }

  // شروع ورق زدن با انیمیشن سه‌بعدی
  function startPageTurn(
    direction: "next" | "previous",
    amount = 1
  ) {
    if (turnLock.current || !pdfDocument) return;

    const target =
      direction === "next"
        ? Math.min(numPages, pageNumber + amount)
        : Math.max(1, pageNumber - amount);

    if (target === pageNumber) return;

    turnLock.current = true;
    setTurning({
      from: pageNumber,
      to: target,
      direction,
    });

    playPageFlipSound();
  }

  // ثبت صفحه و ادامه ورق‌زدن سریع تا مقصد
  function finishPageTurn() {
    if (!turning) return;

    setPageNumber(turning.to);

    const destination = gotoTarget;

    if (destination !== null && turning.to !== destination) {
      const direction = destination > turning.to ? "next" : "previous";
      const nextPage = turning.to + (direction === "next" ? 1 : -1);

      setTurning({
        from: turning.to,
        to: nextPage,
        direction,
      });

      return;
    }

    setGotoTarget(null);
    setTurning(null);
    turnLock.current = false;
  }

  // حرکت سریع و صفحه‌به‌صفحه تا شماره انتخاب‌شده
  function startRapidPageTurn(destination: number) {
    if (!pdfDocument || turnLock.current) return;

    const target = Math.max(1, Math.min(numPages, destination));

    if (target === pageNumber) return;

    setGotoTarget(target);
    turnLock.current = true;

    const direction = target > pageNumber ? "next" : "previous";

    setTurning({
      from: pageNumber,
      to: pageNumber + (direction === "next" ? 1 : -1),
      direction,
    });
  }

  function handleGotoSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const printedTarget = Number.parseInt(gotoPage, 10);

  if (!Number.isFinite(printedTarget)) return;

  const safePrintedTarget = Math.max(
    pageRange.first,
    Math.min(pageRange.last, printedTarget)
  );

  setGotoPage(String(safePrintedTarget));

  const pdfTarget = safePrintedTarget + pageRange.offset;
  startRapidPageTurn(pdfTarget);
  }

  // اندازه واقعی صفحه PDF در مقیاس 100 درصد
  useEffect(() => {
    if (!pdfDocument) return;

    const currentPdf = pdfDocument;
    let active = true;

    async function updatePageWidth() {
      try {
        const page = await currentPdf.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 96 / 72 });

        if (active) {
          setPageWidth(Math.round(viewport.width));
          setPageAspectRatio(viewport.width / viewport.height);
        }
      } catch (err) {
        console.error("PDF sizing error:", err);
      }
    }

    void updatePageWidth();

    return () => {
      active = false;
    };
  }, [pdfDocument, pageNumber]);

  // اندازه‌گیری فضای واقعی نمایش PDF
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateWidth = () => {
      setStageWidth(stage.clientWidth);
      setStageHeight(stage.clientHeight);
    };

    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(stage);

    return () => observer.disconnect();
  }, []);

  // صفحه‌کلید و خروج با Escape
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (!document.fullscreenElement) {
          onClose();
        }
        return;
      }

      if (
        event.target instanceof HTMLElement &&
        (event.target.tagName === "INPUT" ||
          event.target.tagName === "TEXTAREA" ||
          event.target.isContentEditable)
      ) {
        return;
      }

      // If the teacher teaching panel is open, it owns the arrow/Enter keys
      // (its window capture listener handles them). Skip page flipping here.
      if (document.querySelector(".teacher-panel-overlay")) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        startPageTurn("next");
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        startPageTurn("previous");
      }

      if (event.key === "+" || event.key === "=") {
        setZoom((value) => Math.min(200, value + 10));
      }

      if (event.key === "-") {
        setZoom((value) => Math.max(50, value - 10));
      }

      // Presentation / teaching mode toggle (owned by TeacherPanel).
      if (event.key.toLowerCase() === "e") {
        const toggle = (
          window as unknown as { __toggleTeacherPanel?: () => void }
        ).__toggleTeacherPanel;
        if (toggle) {
          event.preventDefault();
          toggle();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [numPages, onClose, pageNumber, pdfDocument, turning]);

  // کلیک راست و حرکت موس برای جابه‌جایی آزادانه صفحه
  function handlePointerDown(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    if (event.pointerType === "mouse" && event.button === 2) {
      event.preventDefault();

      isPanning.current = true;
      panStartX.current = event.clientX;
      panStartY.current = event.clientY;
      panScrollLeft.current = event.currentTarget.scrollLeft;
      panScrollTop.current = event.currentTarget.scrollTop;

      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }

    if (event.pointerType === "mouse" && event.button !== 0) return;

    pointerStartX.current = event.clientX;
    pointerStartY.current = event.clientY;
  }

  function handlePointerMove(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    if (!isPanning.current) return;

    event.preventDefault();

    event.currentTarget.scrollLeft =
      panScrollLeft.current - (event.clientX - panStartX.current);

    event.currentTarget.scrollTop =
      panScrollTop.current - (event.clientY - panStartY.current);
  }

  function handlePointerUp(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    if (isPanning.current) {
      isPanning.current = false;
      pointerStartX.current = null;
      pointerStartY.current = null;
      return;
    }

    const startX = pointerStartX.current;
    const startY = pointerStartY.current;

    pointerStartX.current = null;
    pointerStartY.current = null;

    if (startX === null || startY === null) return;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2) {
      return;
    }

    if (dx < 0) {
      startPageTurn("next");
    } else {
      startPageTurn("previous");
    }
  }

  // چرخ موس و زوم
  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    event.preventDefault();

    if (event.ctrlKey || event.metaKey) {
      setZoom((value) =>
        Math.max(50, Math.min(200, value - Math.sign(event.deltaY) * 10))
      );
      return;
    }

    if (turnLock.current) return;

    const now = event.timeStamp;
    if (now - lastWheelTime.current < 180) return;

    const movement =
      Math.abs(event.deltaY) > Math.abs(event.deltaX)
        ? event.deltaY
        : event.deltaX;

    if (Math.abs(movement) < 8) return;

    lastWheelTime.current = now;

    const pagesToSkip =
      Math.abs(movement) >= 500 ? 3 :
      Math.abs(movement) >= 280 ? 2 : 1;

    if (movement > 0) {
      startPageTurn("next", pagesToSkip);
    } else {
      startPageTurn("previous", pagesToSkip);
    }
  }

  // تپ روی یک کلمه در لایهٔ متنی PDF برای جستجوی معنی + تلفظ
  function handleTextLayerClick(event: React.MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    const textItem = target.closest(".react-pdf__text") as HTMLElement | null;
    if (!textItem) return;
    const text = (textItem.textContent ?? "").trim();
    if (!text || text.length < 2) return;
    // Only treat as a single English word lookup.
    const words = text.match(/[A-Za-z][A-Za-z’'-]+/g);
    if (!words || words.length === 0) return;
    const word = words[0];
    const rect = textItem.getBoundingClientRect();
    setWordAnchor({ top: rect.bottom + 6, left: rect.left });
    setWordResult(resolveWord(word));
  }

  // دوبار کلیک برای تمام صفحه
  async function handleDoubleClick() {
    const element = readerRef.current;
    if (!element) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await element.requestFullscreen();
      }
    } catch (err) {
      console.error("Fullscreen error:", err);
    }
  }

  // Fit the page to the available window (auto-size)
  function fitToWindow() {
    if (!stageWidth || !stageHeight || !pageAspectRatio) return;
    const fitW = (stageWidth - 16) / pageWidth;
    const fitH = (stageHeight - 16) / (pageWidth * pageAspectRatio);
    const fitPct = Math.max(50, Math.min(200, Math.round(Math.min(fitW, fitH) * 100)));
    setZoom(fitPct);
  }

  // Rotation cycle: 0 → 90 → 180 → 270
  function rotate() {
    setRotation((r) => (r + 90) % 360);
  }

  // Fullscreen toggle (single button, mirrors double-click behavior)
  async function toggleFullscreen() {
    const element = readerRef.current;
    if (!element) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await element.requestFullscreen();
    } catch (err) {
      console.error("Fullscreen error:", err);
    }
  }

  // Reset zoom to default
  function resetZoom() {
    setZoom(100);
  }

  const renderedPageWidth = Math.max(
    1,
    Math.round(
      Math.min(
        pageWidth,
        stageWidth > 0 ? stageWidth - 16 : pageWidth,
        stageHeight > 0 ? (stageHeight - 16) * pageAspectRatio : pageWidth
      ) * zoom / 100
    )
  );

  return (
    <section
      ref={readerRef}
      className="library-reader library-pdf-only"
      dir="ltr"
    >
      <div
        ref={stageRef}
        className="library-pdf-stage library-pdf-only-stage"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
        onClick={handleTextLayerClick}
        onContextMenu={(event) => event.preventDefault()}
        onPointerCancel={() => {
          pointerStartX.current = null;
          pointerStartY.current = null;
          isPanning.current = false;
        }}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
      >
        {loading && (
          <div className="library-pdf-loading">
            <div className="library-spinner" />
            <strong>در حال بارگذاری کتاب...</strong>
          </div>
        )}

        {error && (
          <div className="library-reader-message" role="alert">
            {error}
          </div>
        )}

        <>
          <Document
            file={pdfUrl}
            loading={null}
            error={null}
            onLoadSuccess={(pdf) => {
              setPdfDocument(pdf);
              setNumPages(pdf.numPages);
              setLoading(false);
              setError("");
            }}
            onLoadError={(err) => {
              console.error("PDF error:", err);
              setLoading(false);
              setError("نمایش فایل PDF با مشکل مواجه شد.");
            }}
          >
            <div
              className="library-pdf-flip-scene"
              style={{
                width: renderedPageWidth,
                aspectRatio: `${pageAspectRatio}`,
                transform: rotation ? `rotate(${rotation}deg)` : undefined,
              }}
            >
              {turning && (
                <div className="library-pdf-flip-under">
                  <Page
                    className="library-pdf-page"
                    pageNumber={turning.to}
                    width={renderedPageWidth}
                    renderTextLayer
                    renderAnnotationLayer
                    loading={null}
                  />
                </div>
              )}

              <div
                className={`library-pdf-flip-current ${
                  turning
                    ? `is-turning turn-${turning.direction} ${
                        gotoTarget !== null ? "is-rapid" : ""
                      }`
                    : ""
                }`}
                onAnimationEnd={finishPageTurn}
              >
                <Page
                  className="library-pdf-page"
                  pageNumber={turning ? turning.from : pageNumber}
                  width={renderedPageWidth}
                  renderTextLayer
                  renderAnnotationLayer
                  loading={null}

                />

                {viewMode === "double" && !turning && pageNumber < numPages && (
                  <Page
                    className="library-pdf-page library-pdf-page-next"
                    pageNumber={pageNumber + 1}
                    width={renderedPageWidth}
                    renderTextLayer
                    loading={null}
                  />
                )}

                {annotating && !turning && (
                  <div className="annotation-wrap">
                    <AnnotationOverlay
                      bookId={book.id}
                      pageNumber={pageNumber}
                      width={renderedPageWidth}
                      aspectRatio={pageAspectRatio}
                      user={annotationUser}
                    />
                  </div>
                )}
              </div>
            </div>
          </Document>

          <form
            className="library-page-jump-controls"
            onSubmit={handleGotoSubmit}
            dir="rtl"
          >
            <label htmlFor="library-goto-page">رفتن به صفحه:</label>
            <input
              id="library-goto-page"
              type="number"
              min={pageRange.first}
              max={pageRange.last}
              value={gotoPage}
              onChange={(event) => setGotoPage(event.target.value)}
              disabled={!pdfDocument || !!turning}
            />
            <span className="library-page-count">صفحه {Math.max(pageRange.first, pageNumber - pageRange.offset)} از {pageRange.last}</span>
            <button
              type="submit"
              disabled={!pdfDocument || !!turning}
            >
              برو
            </button>
          </form>

          <TeacherPanel
            book={book}
            pdfPageNumber={pageNumber}
            printedFirst={pageRange.first}
            printedOffset={pageRange.offset}
          />

          <TtsToolbar />

          {!hideToolbar && (
            <div className="reader-control-bar" dir="rtl" role="toolbar" aria-label="کنترل‌های کتاب‌خوان">
              <button
                type="button"
                title="کوچک‌نمایی"
                aria-label="کوچک‌نمایی"
                onClick={() => setZoom((v) => Math.max(50, v - 10))}
              >
                −
              </button>
              <span className="reader-zoom-label">{zoom}%</span>
              <button
                type="button"
                title="بزرگ‌نمایی"
                aria-label="بزرگ‌نمایی"
                onClick={() => setZoom((v) => Math.min(200, v + 10))}
              >
                +
              </button>
              <button type="button" title="بازگشت به اندازهٔ اصلی" onClick={resetZoom}>
                ⟲ اندازهٔ اصلی
              </button>
              <button type="button" title="تنظیم خودکار اندازه با پنجره" onClick={fitToWindow}>
                ⊡ تناسب
              </button>
              <button
                type="button"
                title={viewMode === "single" ? "نمایش دو صفحه" : "نمایش یک صفحه"}
                onClick={() => setViewMode((m) => (m === "single" ? "double" : "single"))}
              >
                {viewMode === "single" ? "▤ دو صفحه" : "▯ یک صفحه"}
              </button>
              <button type="button" title="چرخش صفحه (برای موبایل)" onClick={rotate}>
                ⟳ چرخش
              </button>
              <button type="button" title="تمام‌صفحه" onClick={() => void toggleFullscreen()}>
                ⛶ تمام‌صفحه
              </button>
              <button type="button" title="مخفی کردن نوار ابزار" onClick={() => setHideToolbar(true)}>
                ⌃ مخفی
              </button>

              <span className="reader-sound-sep" />
              <button
                type="button"
                title={flipMuted ? "روشن‌کردن صدای ورق زدن" : "خاموش‌کردن صدای ورق زدن"}
                aria-label="کنترل صدا"
                onClick={() => setFlipMuted((m) => !m)}
              >
                {flipMuted ? "🔇" : "🔊"}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={flipMuted ? 0 : flipVolume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setFlipVolume(v);
                  if (v > 0) setFlipMuted(false);
                }}
                title="حجم صدای ورق زدن"
                aria-label="حجم صدای ورق زدن"
              />
            </div>
          )}

          {hideToolbar && (
            <button
              type="button"
              className="reader-restore-toolbar"
              dir="rtl"
              onClick={() => setHideToolbar(false)}
              aria-label="نمایش دوبارهٔ نوار ابزار"
            >
              ⌃
            </button>
          )}

          <div className="reader-extra-controls" dir="rtl">
            <button
              type="button"
              className={`reader-extra-btn ${annotating ? "on" : ""}`}
              onClick={() => setAnnotating((v) => !v)}
              title="حاشیه‌نویسی معلم"
            >
              ✍️ حاشیه‌نویسی
            </button>
          </div>

          {wordResult && (
            <WordLookupPopover
              result={wordResult}
              onClose={() => setWordResult(null)}
              anchorTop={wordAnchor.top}
              anchorLeft={wordAnchor.left}
            />
          )}
        </>
      </div>
    </section>
  );
}










