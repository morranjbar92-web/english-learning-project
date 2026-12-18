// LinguaPro — browser Speech Synthesis helper (English TTS).
// Centralizes play/pause/resume/stop + speed + highlight for a single utterance,
// so the teaching panel and any other feature share consistent behavior.

type HighlightCallback = (charIndex: number) => void;

export class SpeechController {
  private utterance: SpeechSynthesisUtterance | null = null;
  private text = "";
  private rate = 0.9;
  private onBoundary: HighlightCallback | null = null;
  private supported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  get isSupported() {
    return this.supported;
  }

  get isSpeaking() {
    return this.supported ? window.speechSynthesis.speaking : false;
  }

  get isPaused() {
    return this.supported ? window.speechSynthesis.paused : false;
  }

  /** Start speaking text from the beginning. Cancels any current utterance. */
  speak(text: string, rate = 0.9, onBoundary?: HighlightCallback) {
    if (!this.supported || !text.trim()) return;
    this.text = text;
    this.rate = rate;
    this.onBoundary = onBoundary ?? null;
    window.speechSynthesis.cancel();

    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = rate;
    u.pitch = 1;
    u.onboundary = (event) => {
      if (this.onBoundary && event.name !== "word" && typeof event.charIndex === "number") {
        this.onBoundary(event.charIndex);
      }
    };
    this.utterance = u;
    window.speechSynthesis.speak(u);
  }

  /** Pause current speech; no-op if not speaking. */
  pause() {
    if (!this.supported) return;
    window.speechSynthesis.pause();
  }

  /** Resume paused speech; no-op if not paused. */
  resume() {
    if (!this.supported) return;
    window.speechSynthesis.resume();
  }

  /** Toggle pause/resume. Returns true if paused after the call. */
  toggle(): boolean {
    if (!this.supported) return false;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      return true;
    }
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    return false;
  }

  /** Restart the last spoken text at the given rate. */
  replay(rate?: number) {
    if (rate) this.rate = rate;
    if (this.text) this.speak(this.text, this.rate, this.onBoundary ?? undefined);
  }

  /** Stop speech and clear the queued utterances. */
  stop() {
    if (!this.supported) return;
    window.speechSynthesis.cancel();
  }

  /** Set speaking rate for the next speak/replay. */
  setRate(rate: number) {
    this.rate = Math.min(2, Math.max(0.5, rate));
  }
}

/** Module-level singleton so the whole app shares one controller. */
export const speech = new SpeechController();
