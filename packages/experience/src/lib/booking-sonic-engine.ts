"use client";

import { useExperienceStore } from "@nexus/experience/lib/experience-store";

export type BookingSignatureSource = {
  unlock: () => void;
  play: (volume: number) => void;
};

let audioContext: AudioContext | null = null;
let lastPlayedAt = Number.NEGATIVE_INFINITY;
let activeMaster: GainNode | null = null;
let cleanupTimer: number | null = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  try {
    audioContext ??= new window.AudioContext();
    return audioContext;
  } catch {
    return null;
  }
}

function unlockWebAudio() {
  const context = getAudioContext();
  if (context?.state === "suspended") void context.resume().catch(() => undefined);
}

function playWarmSignature(volume: number) {
  const context = getAudioContext();
  if (!context) return;
  if (context.state === "suspended") void context.resume().catch(() => undefined);

  const now = context.currentTime + 0.035;
  const master = context.createGain();
  master.gain.setValueAtTime(Math.max(0, Math.min(1, volume)) * 0.52, now);
  master.connect(context.destination);
  activeMaster?.disconnect();
  activeMaster = master;
  if (cleanupTimer !== null) window.clearTimeout(cleanupTimer);

  const voice = (frequency: number, start: number, duration: number, strength: number) => {
    for (const partial of [{ harmonic: 1, level: 0.28 }, { harmonic: 2, level: 0.06 }, { harmonic: 3, level: 0.018 }]) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const attack = 0.055;
      const end = start + duration;
      const peak = Math.max(0.0001, strength * partial.level);
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency * partial.harmonic, start);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.linearRampToValueAtTime(peak, start + attack);
      envelope.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(end + 0.02);
    }
  };

  // A soft D major phrase with restrained upper partials and fifth/root support.
  voice(293.66, now, 0.5, 0.92);             // D4 · 0 ms
  voice(440, now + 0.19, 0.54, 0.84);        // A4 · 190 ms
  voice(369.99, now + 0.38, 0.66, 0.82);     // F#4 · 380 ms
  voice(554.37, now + 0.66, 1.62, 0.82);     // C#5 · 660 ms
  voice(293.66, now + 0.66, 0.78, 0.22);     // D4 support
  voice(440, now + 0.66, 0.78, 0.19);        // A4 support

  cleanupTimer = window.setTimeout(() => {
    master.disconnect();
    if (activeMaster === master) activeMaster = null;
    cleanupTimer = null;
  }, 2500);
}

const webAudioSource: BookingSignatureSource = { unlock: unlockWebAudio, play: playWarmSignature };
let signatureSource = webAudioSource;

/** Switch to a mastered source later without changing any customer UI callers. */
export function setBookingSignatureSource(source: BookingSignatureSource | null) {
  signatureSource = source ?? webAudioSource;
}

export function unlockBookingSignatureAudio() {
  try { signatureSource.unlock(); } catch { /* Sound is an optional enhancement. */ }
}

export function playBookingSignature() {
  const preferences = useExperienceStore.getState();
  if (!preferences.soundEnabled || !preferences.bookingSoundsEnabled || preferences.soundTheme === "silent" || preferences.soundVolume <= 0) return;
  const now = typeof performance !== "undefined" ? performance.now() : 0;
  if (now - lastPlayedAt < 1800) return;
  lastPlayedAt = now;
  try { signatureSource.play(preferences.soundVolume); } catch { /* Audio failure never blocks a reservation. */ }
}
