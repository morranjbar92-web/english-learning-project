"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "./annotation.css";

type Tool = "pen" | "highlight" | "eraser" | "text";

/** A single stored annotation. Coordinates are in canvas pixels. */
type Stroke = {
  tool: Tool;
  color: string;
  size: number;
  points: { x: number; y: number }[];
  text?: string;
};

function storageKey(user: string | null, bookId: string, page: number) {
  const owner = user ? `user:${user}` : "guest";
  return `linguapro-annot:${owner}:${bookId}:${page}`;
}

function load(user: string | null, bookId: string, page: number): Stroke[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(user, bookId, page));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Stroke[]) : [];
  } catch {
    return [];
  }
}

function persist(user: string | null, bookId: string, page: number, strokes: Stroke[]) {
  try {
    window.localStorage.setItem(storageKey(user, bookId, page), JSON.stringify(strokes));
  } catch {
    /* storage optional */
  }
}

type Props = {
  bookId: string;
  pageNumber: number;
  width: number;
  aspectRatio: number;
  user?: string | null;
};

/**
 * Canvas the teacher can annotate on. Strokes are stored per user + page and
 * auto-save so they survive page turns and reloads. Tools: pen, highlight,
 * eraser (by stroke), text stamp. Plus color, size, undo/redo, clear, PNG
 * export, and a show/hide toggle. The overlay is transparent and sits on top
 * of the rendered PDF page, matching its width/aspect.
 */
export default function AnnotationOverlay({ bookId, pageNumber, width, aspectRatio, user = null }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState("#e5565b");
  const [size, setSize] = useState(4);
  const [visible, setVisible] = useState(true);
  const [textValue, setTextValue] = useState("");
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const strokesRef = useRef<Stroke[]>([]);
  const redoRef = useRef<Stroke[]>([]);
  const drawing = useRef(false);
  const current = useRef<Stroke | null>(null);
  const height = Math.max(1, Math.round(width * aspectRatio));

  // Load when page/user changes.
  useEffect(() => {
    strokesRef.current = load(user, bookId, pageNumber);
    redoRef.current = [];
    current.current = null;
    drawing.current = false;
    setCanUndo(strokesRef.current.length > 0);
    setCanRedo(false);
  }, [bookId, pageNumber, user]);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const paintStroke = useCallback((ctx: CanvasRenderingContext2D, s: Stroke) => {
    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = s.tool === "highlight" ? 18 : s.size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (s.tool === "highlight") ctx.globalAlpha = 0.35;
    else if (s.tool === "eraser") ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    const canvas = canvasRef.current!; const toPx = (p: { x: number; y: number }) => ({ x: p.x * canvas.width, y: p.y * canvas.height }); const pts = s.points.map(toPx);
    if (pts.length) {
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    }
    if (pts.length === 1) ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
    ctx.stroke();
    if (s.tool === "text" && s.text) {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.font = `${s.size * 5}px Tahoma, Arial, sans-serif`;
      ctx.fillText(s.text, toPx(s.points[0]).x, toPx(s.points[0]).y);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }, []);

  const redraw = useCallback(() => {
    clearCanvas();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    if (visible) strokesRef.current.forEach((s) => paintStroke(ctx, s));
  }, [clearCanvas, paintStroke, visible]);

  // Re-render whenever strokes/size/visibility change.
  useEffect(() => { redraw(); }, [redraw, width]);

  function getPos(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width; const relY = (event.clientY - rect.top) / rect.height;
    
    return {
      x: Math.max(0, Math.min(1, relX)),
      y: Math.max(0, Math.min(1, relY)),
    };
  }

  function onDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!visible) return;
    const p = getPos(event);
    canvasRef.current?.setPointerCapture(event.pointerId);
    if (tool === "text") {
      if (!textValue.trim()) return;
      current.current = { tool: "text", color, size, points: [p], text: textValue.trim() };
      drawing.current = true;
      // Single-point stroke.
      onUp();
      return;
    }
    current.current = { tool, color, size, points: [p] };
    drawing.current = true;
  }

  function onMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || !current.current) return;
    const p = getPos(event);
    current.current.points.push(p);
    redraw();
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) paintStroke(ctx, current.current);
  }

  function onUp() {
    if (!current.current) return;
    strokesRef.current.push(current.current);
    current.current = null;
    drawing.current = false;
    redoRef.current = [];
    persist(user, bookId, pageNumber, strokesRef.current);
    setCanUndo(strokesRef.current.length > 0);
    setCanRedo(false);
    redraw();
  }

  function undo() {
    if (!strokesRef.current.length) return;
    redoRef.current.push(strokesRef.current.pop()!);
    persist(user, bookId, pageNumber, strokesRef.current);
    setCanUndo(strokesRef.current.length > 0);
    setCanRedo(true);
    redraw();
  }
  function redo() {
    if (!redoRef.current.length) return;
    strokesRef.current.push(redoRef.current.pop()!);
    persist(user, bookId, pageNumber, strokesRef.current);
    setCanUndo(true);
    setCanRedo(redoRef.current.length > 0);
    redraw();
  }
  function clearAll() {
    if (!strokesRef.current.length) return;
    strokesRef.current = [];
    redoRef.current = [];
    persist(user, bookId, pageNumber, strokesRef.current);
    setCanUndo(false);
    setCanRedo(false);
    redraw();
  }
  function exportPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext("2d")!;
    strokesRef.current.forEach((s) => paintStroke(ctx, s));
    const link = document.createElement("a");
    link.download = `annotation-${bookId}-p${pageNumber}.png`;
    link.href = out.toDataURL("image/png");
    link.click();
  }

  const tools: { t: Tool; label: string; icon: string }[] = [
    { t: "pen", label: "قلم", icon: "✏️" },
    { t: "highlight", label: "هایلایت", icon: "🖍️" },
    { t: "eraser", label: "پاک‌کن", icon: "🧽" },
    { t: "text", label: "متن", icon: "T" },
  ];

  return (
    <>
      <div className="annotation-toolbar" dir="rtl" role="toolbar" aria-label="ابزار حاشیه‌نویسی معلم">
        <button type="button" title={visible ? "مخفی کردن نوشته‌ها" : "نمایش نوشته‌ها"} className={visible ? "on" : ""} onClick={() => setVisible((v) => !v)}>{visible ? "👁" : "🚫"}</button>
        {tools.map((d) => (
          <button key={d.t} type="button" title={d.label} className={tool === d.t ? "on" : ""} onClick={() => setTool(d.t)}>{d.icon}</button>
        ))}
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} title="رنگ" aria-label="رنگ قلم" />
        <label title="ضخامت قلم">
          <span>ضخامت</span>
          <input type="range" min={1} max={24} value={size} onChange={(e) => setSize(Number(e.target.value))} />
        </label>
        {tool === "text" && (
          <input type="text" value={textValue} placeholder="متن را بنویسید" onChange={(e) => setTextValue(e.target.value)} className="annotation-text-input" />
        )}
        <button type="button" onClick={undo} disabled={!canUndo} title="واگرد">↶</button>
        <button type="button" onClick={redo} disabled={!canRedo} title="برگشت">↷</button>
        <button type="button" onClick={clearAll} disabled={!strokesRef.current.length} title="پاک کردن همه">🗑</button>
        <button type="button" onClick={exportPng} disabled={!strokesRef.current.length} title="خروجی تصویر PNG">⬇</button>
      </div>
      <canvas
        ref={canvasRef}
        className="annotation-canvas"
        width={width}
        height={height}
        style={{ width, height }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        aria-label="لایهٔ حاشیه‌نویسی معلم"
      />
    </>
  );
}
