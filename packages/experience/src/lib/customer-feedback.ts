"use client";

import { createUISFX, type CueName, type PackName } from "uisfx";
import { play as playFoley, set as setFoley, unlock as unlockFoley, type CueName as FoleyCueName, type ThemeName as FoleyThemeName } from "@foleyjs/core";
import { defaultCustomerPreferences, useExperienceStore, type CustomerSoundTheme } from "@nexus/experience/lib/experience-store";
import { playBookingSignature, unlockBookingSignatureAudio } from "@nexus/experience/lib/booking-sonic-engine";

export type CustomerFeedbackEvent =
  | "press" | "tap" | "hover" | "navigation" | "select" | "deselect" | "toggle-on" | "toggle-off"
  | "open" | "close" | "favorite-add" | "favorite-remove" | "station-select" | "station-remove"
  | "duration-increase" | "duration-decrease" | "checkout-open" | "booking-submit" | "booking-success"
  | "booking-failure" | "wallet-open" | "wallet-topup-success" | "coupon-success" | "coupon-error"
  | "notification" | "search-open" | "filter-select" | "filter-remove" | "date-select"
  | "payment-select" | "settings-toggle" | "profile-success" | "login-success" | "logout" | "modal-dismiss";

type SoundRoute = { engine: "uisfx"; cue: CueName; level?: number } | { engine: "foley"; cue: FoleyCueName; level?: number; pitch?: number };

const sonicPacks: Record<Exclude<CustomerSoundTheme, "silent">, { ui: PackName; foley: FoleyThemeName }> = {
  cyberpunk: { ui: "scifi", foley: "glass" },
  mechanical: { ui: "mechanical", foley: "mechanical" },
  arcade: { ui: "arcade", foley: "default" },
  glass: { ui: "glass", foley: "glass" },
  minimal: { ui: "minimal", foley: "soft" },
};

const soundRoutes: Record<CustomerFeedbackEvent, SoundRoute> = {
  press: { engine: "foley", cue: "press", level: 0.55 },
  tap: { engine: "foley", cue: "tap", level: 0.48 },
  hover: { engine: "uisfx", cue: "hover", level: 0.18 },
  navigation: { engine: "uisfx", cue: "forward", level: 0.42 },
  select: { engine: "uisfx", cue: "select", level: 0.4 },
  deselect: { engine: "uisfx", cue: "deselect", level: 0.34 },
  "toggle-on": { engine: "foley", cue: "on", level: 0.52 },
  "toggle-off": { engine: "foley", cue: "off", level: 0.42 },
  open: { engine: "uisfx", cue: "open", level: 0.4 },
  close: { engine: "uisfx", cue: "close", level: 0.34 },
  "favorite-add": { engine: "uisfx", cue: "reaction", level: 0.54 },
  "favorite-remove": { engine: "uisfx", cue: "deselect", level: 0.34 },
  "station-select": { engine: "uisfx", cue: "lock", level: 0.48 },
  "station-remove": { engine: "uisfx", cue: "unlock", level: 0.4 },
  "duration-increase": { engine: "foley", cue: "tick", level: 0.36, pitch: 1.4 },
  "duration-decrease": { engine: "foley", cue: "tick", level: 0.34, pitch: -1.2 },
  "checkout-open": { engine: "uisfx", cue: "checkout", level: 0.48 },
  "booking-submit": { engine: "foley", cue: "press", level: 0.52 },
  "booking-success": { engine: "uisfx", cue: "complete", level: 0.64 },
  "booking-failure": { engine: "uisfx", cue: "error", level: 0.5 },
  "wallet-open": { engine: "uisfx", cue: "open", level: 0.42 },
  "wallet-topup-success": { engine: "uisfx", cue: "success", level: 0.45 },
  "coupon-success": { engine: "uisfx", cue: "coupon", level: 0.5 },
  "coupon-error": { engine: "uisfx", cue: "error", level: 0.45 },
  notification: { engine: "uisfx", cue: "notification", level: 0.36 },
  "search-open": { engine: "uisfx", cue: "open", level: 0.32 },
  "filter-select": { engine: "uisfx", cue: "select", level: 0.38 },
  "filter-remove": { engine: "uisfx", cue: "deselect", level: 0.32 },
  "date-select": { engine: "uisfx", cue: "select", level: 0.42 },
  "payment-select": { engine: "uisfx", cue: "snap", level: 0.46 },
  "settings-toggle": { engine: "foley", cue: "switch", level: 0.44 },
  "profile-success": { engine: "uisfx", cue: "success", level: 0.42 },
  "login-success": { engine: "uisfx", cue: "unlock", level: 0.52 },
  logout: { engine: "uisfx", cue: "close", level: 0.36 },
  "modal-dismiss": { engine: "uisfx", cue: "close", level: 0.32 },
};

const uiSfx = createUISFX({ pack: "scifi", volume: defaultCustomerPreferences.soundVolume, enabled: false, cooldownMs: 80 });
const lastPlayed = new Map<CustomerFeedbackEvent, number>();
let audioUnlocked = false;
let preloadStarted = false;

function applySoundPreferences() {
  const { soundEnabled, soundVolume, soundTheme } = useExperienceStore.getState();
  const enabled = soundEnabled && soundTheme !== "silent";
  try {
    uiSfx.setEnabled(enabled);
    uiSfx.setVolume(soundVolume);
    const pack = sonicPacks[soundTheme === "silent" ? "minimal" : soundTheme];
    uiSfx.setPack(pack.ui);
    setFoley({ muted: !enabled, volume: soundVolume, theme: pack.foley });
  } catch { /* Keep the interface usable when Web Audio is unavailable. */ }
}

export function unlockCustomerAudio() {
  if (typeof window === "undefined") return;
  const { soundEnabled, soundTheme } = useExperienceStore.getState();
  if (!soundEnabled || soundTheme === "silent" || audioUnlocked) return;
  applySoundPreferences();
  audioUnlocked = true;
  void uiSfx.unlock().then((unlocked) => {
    if (!unlocked) audioUnlocked = false;
    if (unlocked && !preloadStarted) {
      preloadStarted = true;
      void uiSfx.preload(["select", "deselect", "complete", "success", "error", "open", "close", "checkout", "lock", "unlock", "notification", "reaction", "coupon"]);
    }
  }).catch(() => { audioUnlocked = false; });
  try { unlockFoley(); } catch { /* Audio is optional; keep the interface silent. */ }
  unlockBookingSignatureAudio();
}

function soundAllowed(event: CustomerFeedbackEvent) {
  const prefs = useExperienceStore.getState();
  if (!prefs.soundEnabled || prefs.soundTheme === "silent") return false;
  if (event === "hover") return prefs.hoverSoundsEnabled;
  if (event === "notification") return prefs.notificationSoundsEnabled;
  if (["checkout-open", "booking-submit", "booking-success", "booking-failure", "station-select", "station-remove", "duration-increase", "duration-decrease", "date-select", "payment-select"].includes(event)) return prefs.bookingSoundsEnabled;
  return prefs.buttonSoundsEnabled;
}

function hapticPattern(event: CustomerFeedbackEvent): number | number[] {
  if (event === "booking-success") return [15, 40, 25];
  if (event === "wallet-topup-success") return [8, 20, 14];
  if (event === "booking-failure" || event === "coupon-error") return [10, 18, 10];
  if (event === "station-select" || event === "payment-select") return 12;
  return 7;
}

export function triggerCustomerFeedback(event: CustomerFeedbackEvent) {
  if (typeof window === "undefined" || document.visibilityState === "hidden") return;
  const now = performance.now();
  const cooldown = event === "hover" ? 420 : event.endsWith("success") ? 700 : 72;
  const previous = lastPlayed.get(event) ?? Number.NEGATIVE_INFINITY;
  if (now - previous < cooldown) return;
  lastPlayed.set(event, now);

  const prefs = useExperienceStore.getState();
  if (event !== "booking-success" && prefs.hapticsEnabled && typeof navigator !== "undefined" && "vibrate" in navigator) {
    try { navigator.vibrate(hapticPattern(event)); } catch { /* Unsupported hardware stays silent. */ }
  }

  if (!soundAllowed(event)) return;
  if (event === "booking-success") {
    playBookingSignature();
    return;
  }
  const route = soundRoutes[event];
  try {
    if (route.engine === "uisfx") uiSfx.play(route.cue, { volume: route.level ?? 0.4, retrigger: "ignore" });
    else playFoley(route.cue, { volume: route.level ?? 0.4, pitch: route.pitch });
  } catch { /* Web Audio is a progressive enhancement; the visible interaction remains complete. */ }
}

export function scheduleBookingConfirmationHaptic() {
  if (typeof window === "undefined") return () => undefined;
  const prefs = useExperienceStore.getState();
  if (!prefs.hapticsEnabled || typeof navigator === "undefined" || !("vibrate" in navigator)) return () => undefined;
  const timer = window.setTimeout(() => {
    if (!useExperienceStore.getState().hapticsEnabled || document.visibilityState === "hidden") return;
    try { navigator.vibrate([15, 40, 25]); } catch { /* Unsupported hardware stays silent. */ }
  }, 650);
  return () => window.clearTimeout(timer);
}

export function previewCustomerSound() {
  const prefs = useExperienceStore.getState();
  const pack = sonicPacks[prefs.soundTheme === "silent" ? "minimal" : prefs.soundTheme];
  uiSfx.setPack(pack.ui);
  uiSfx.setVolume(prefs.soundVolume);
  uiSfx.setEnabled(true);
  void uiSfx.unlock().then((unlocked) => {
    if (unlocked) uiSfx.play("select", { volume: 0.65, retrigger: "restart" });
    window.setTimeout(applySoundPreferences, 500);
  }).catch(applySoundPreferences);
}

export function applyCustomerExperiencePreferences() {
  applySoundPreferences();
}
