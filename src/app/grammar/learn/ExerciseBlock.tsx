"use client";

import { isExerciseCorrect } from "./LessonView";
import type { GrammarExercise } from "./data";

export default function ExerciseBlock({
  ex,
  value,
  revealed,
  onChange,
  onReveal,
}: {
  ex: GrammarExercise;
  value: number | string | undefined;
  revealed: boolean;
  onChange: (v: number | string) => void;
  onReveal: () => void;
}) {
  const correct = isExerciseCorrect(ex, value);

  return (
    <div
      className={`stage-exercise ${
        revealed ? (correct ? "is-correct" : "is-wrong") : ""
      }`}
    >
      <p className="stage-exercise-prompt" dir="ltr">
        {ex.prompt}
      </p>

      {ex.type === "choice" ? (
        <div className="stage-choice">
          {ex.options!.map((opt, oi) => (
            <button
              key={oi}
              type="button"
              disabled={revealed}
              className={`stage-choice-opt ${
                revealed && oi === ex.answer ? "opt-correct" : ""
              } ${
                revealed && value === oi && oi !== ex.answer
                  ? "opt-wrong"
                  : ""
              }`}
              onClick={() => {
                onChange(oi);
                onReveal();
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      ) : (
        <input
          dir="ltr"
          className="stage-fill-input"
          placeholder="پاسخ را بنویس..."
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onReveal}
        />
      )}

      {revealed && (
        <div className="stage-exercise-feedback">
          <strong>{correct ? "درست ✓" : "درست نبود"}</strong>
          <p>{ex.explain}</p>
        </div>
      )}
    </div>
  );
}