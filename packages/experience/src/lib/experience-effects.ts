import { useExperienceStore } from "@nexus/experience/lib/experience-store";

export type InteractionCue = "tap" | "select" | "confirm";
export type ExperienceSurface = "consumer" | "studio";

const cueTone: Record<InteractionCue, { frequency: number; duration: number; vibration: number | number[] }> = {
  tap: { frequency: 420, duration: 0.045, vibration: 6 },
  select: { frequency: 560, duration: 0.065, vibration: 10 },
  confirm: { frequency: 720, duration: 0.09, vibration: [10, 24, 18] },
};

export function playInteractionCue(cue: InteractionCue = "tap", surface: ExperienceSurface = "consumer") {
  if (typeof window === "undefined") return;
  if (surface === "consumer") {
    const customerEvent = cue === "confirm" ? "booking-success" : cue;
    void import("@nexus/experience/lib/customer-feedback").then(({ triggerCustomerFeedback }) => triggerCustomerFeedback(customerEvent));
    return;
  }
  const { soundEnabled, hapticsEnabled } = useExperienceStore.getState();
  const tone = cueTone[cue];

  if (soundEnabled) {
    try {
      const AudioContextType = window.AudioContext;
      if (AudioContextType) {
        const audio = new AudioContextType();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const now = audio.currentTime;
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(tone.frequency, now);
        oscillator.frequency.exponentialRampToValueAtTime(tone.frequency * 0.78, now + tone.duration);
        gain.gain.setValueAtTime(surface === "studio" ? 0.012 : 0.022, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + tone.duration);
        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.start(now);
        oscillator.stop(now + tone.duration);
        oscillator.onended = () => { void audio.close(); };
        if (audio.state === "suspended") void audio.resume();
      }
    } catch {
      // Audio is a progressive enhancement; unavailable or blocked audio is silent.
    }
  }

  if (hapticsEnabled && typeof navigator !== "undefined" && "vibrate" in navigator) {
    try { navigator.vibrate(tone.vibration); } catch { /* Unsupported hardware stays silent. */ }
  }
}
