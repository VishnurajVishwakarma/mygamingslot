"use client";

import { useSyncExternalStore } from "react";
import { AudioLines, Gamepad2, RotateCcw, Sparkles, Volume2, VolumeX, Vibrate, Waves } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Switch } from "@nexus/ui/components/ui/switch";
import { useExperienceStore, type CustomerMotionIntensity, type CustomerSoundTheme } from "@nexus/experience/lib/experience-store";
import { previewCustomerSound, triggerCustomerFeedback, unlockCustomerAudio } from "@nexus/experience/lib/customer-feedback";

type PreferenceRowProps = {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  icon: typeof Volume2;
};

const subscribeCapabilities = () => () => undefined;
const getCapabilitySnapshot = () => (typeof navigator !== "undefined" && typeof navigator.vibrate === "function" ? 1 : 0)
  | (typeof navigator !== "undefined" && typeof navigator.getGamepads === "function" ? 2 : 0);
const getCapabilityServerSnapshot = () => 0;

function PreferenceRow({ id, label, description, checked, onCheckedChange, disabled, icon: Icon }: PreferenceRowProps) {
  return (
    <div className="flex items-center gap-3 border-b border-border/70 py-3 last:border-b-0">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary/15 text-secondary"><Icon size={16} /></span>
      <div className="min-w-0 flex-1"><label htmlFor={id} className="cursor-pointer text-sm font-semibold">{label}</label><p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{description}</p></div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} aria-label={label} />
    </div>
  );
}

const soundThemes: { id: CustomerSoundTheme; label: string; detail: string }[] = [
  { id: "cyberpunk", label: "Cyberpunk", detail: "Holographic digital tone" },
  { id: "mechanical", label: "Mechanical", detail: "Tactile switches and detents" },
  { id: "arcade", label: "Arcade", detail: "Playful, game-like feedback" },
  { id: "glass", label: "Glass", detail: "Bright, crystalline detail" },
  { id: "minimal", label: "Minimal", detail: "Quiet and precise" },
  { id: "silent", label: "Silent", detail: "Haptics and motion only" },
];

const motionOptions: { id: CustomerMotionIntensity; label: string }[] = [
  { id: "full", label: "Full motion" },
  { id: "reduced", label: "Reduced motion" },
  { id: "off", label: "Motion off" },
];

export function ExperiencePreferences({ compact = false }: { compact?: boolean }) {
  const sound = useExperienceStore((state) => state.soundEnabled);
  const volume = useExperienceStore((state) => state.soundVolume);
  const theme = useExperienceStore((state) => state.soundTheme);
  const buttonSounds = useExperienceStore((state) => state.buttonSoundsEnabled);
  const hoverSounds = useExperienceStore((state) => state.hoverSoundsEnabled);
  const notificationSounds = useExperienceStore((state) => state.notificationSoundsEnabled);
  const bookingSounds = useExperienceStore((state) => state.bookingSoundsEnabled);
  const haptics = useExperienceStore((state) => state.hapticsEnabled);
  const decorativeAnimations = useExperienceStore((state) => state.decorativeAnimationsEnabled);
  const motion = useExperienceStore((state) => state.animationIntensity);
  const controller = useExperienceStore((state) => state.controllerNavigation);
  const setSound = useExperienceStore((state) => state.setSoundEnabled);
  const setVolume = useExperienceStore((state) => state.setSoundVolume);
  const setTheme = useExperienceStore((state) => state.setSoundTheme);
  const setButtonSounds = useExperienceStore((state) => state.setButtonSoundsEnabled);
  const setHoverSounds = useExperienceStore((state) => state.setHoverSoundsEnabled);
  const setNotificationSounds = useExperienceStore((state) => state.setNotificationSoundsEnabled);
  const setBookingSounds = useExperienceStore((state) => state.setBookingSoundsEnabled);
  const setHaptics = useExperienceStore((state) => state.setHapticsEnabled);
  const setDecorativeAnimations = useExperienceStore((state) => state.setDecorativeAnimationsEnabled);
  const setMotion = useExperienceStore((state) => state.setAnimationIntensity);
  const setController = useExperienceStore((state) => state.setControllerNavigation);
  const resetPreferences = useExperienceStore((state) => state.resetCustomerPreferences);
  const capabilities = useSyncExternalStore(subscribeCapabilities, getCapabilitySnapshot, getCapabilityServerSnapshot);
  const hapticsSupported = (capabilities & 1) !== 0;
  const controllerSupported = (capabilities & 2) !== 0;

  function updateSound(enabled: boolean) {
    setSound(enabled);
    if (enabled) unlockCustomerAudio();
  }

  function updateToggle(change: (enabled: boolean) => void, enabled: boolean) {
    triggerCustomerFeedback("settings-toggle");
    change(enabled);
  }

  function reset() {
    resetPreferences();
    triggerCustomerFeedback("settings-toggle");
  }

  return (
    <section className={compact ? "" : "rounded-2xl border border-border bg-card p-4 sm:p-5"} aria-labelledby="experience-preferences-title">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div><h2 id="experience-preferences-title" className="font-heading text-base font-bold">Interface feel</h2><p className="mt-1 max-w-md text-[11px] leading-4 text-muted-foreground">Make every selection feel right. Sound starts off and only unlocks after you ask for it.</p></div>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Waves size={17} /></span>
      </div>

      <div className="rounded-xl border border-border/70 bg-background/50 px-3">
        <PreferenceRow id="nexus-sound" label="Interface sounds" description="Enable your chosen mygamingslot sound theme" checked={sound} onCheckedChange={updateSound} icon={sound ? Volume2 : VolumeX} />
        <PreferenceRow id="nexus-button-sounds" label="Button and selection sounds" description="Tactile feedback when you press or choose an option" checked={buttonSounds} onCheckedChange={(enabled) => updateToggle(setButtonSounds, enabled)} disabled={!sound} icon={AudioLines} />
        <PreferenceRow id="nexus-hover-sounds" label="Hover sounds" description="Quiet pointer feedback on important controls; off by default" checked={hoverSounds} onCheckedChange={(enabled) => updateToggle(setHoverSounds, enabled)} disabled={!sound} icon={Waves} />
        <PreferenceRow id="nexus-notification-sounds" label="Notification sounds" description="A short cue when a useful update arrives" checked={notificationSounds} onCheckedChange={(enabled) => updateToggle(setNotificationSounds, enabled)} disabled={!sound} icon={AudioLines} />
        <PreferenceRow id="nexus-booking-sounds" label="Booking feedback" description="Selection, checkout and confirmed session cues" checked={bookingSounds} onCheckedChange={(enabled) => updateToggle(setBookingSounds, enabled)} disabled={!sound} icon={Gamepad2} />
        <PreferenceRow id="nexus-haptics" label="Supported-device vibration" description={hapticsSupported ? "Short tactile pulses, independent from sound" : "Unavailable in this browser; the interface remains fully usable"} checked={haptics && hapticsSupported} onCheckedChange={(enabled) => updateToggle(setHaptics, enabled)} disabled={!hapticsSupported} icon={Vibrate} />
        <PreferenceRow id="nexus-decorative-motion" label="Decorative animations" description="Enable the slot-to-check booking flourish" checked={decorativeAnimations} onCheckedChange={(enabled) => updateToggle(setDecorativeAnimations, enabled)} icon={Sparkles} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nexus-sound-theme" className="text-xs font-semibold">Sound theme</label>
          <select id="nexus-sound-theme" value={theme} onChange={(event) => { setTheme(event.target.value as CustomerSoundTheme); if (sound) triggerCustomerFeedback("select"); }} className="mt-2 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-primary">
            {soundThemes.map((option) => <option key={option.id} value={option.id}>{option.label} · {option.detail}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="nexus-animation-intensity" className="text-xs font-semibold">Animation intensity</label>
          <select id="nexus-animation-intensity" value={motion} onChange={(event) => setMotion(event.target.value as CustomerMotionIntensity)} className="mt-2 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-primary">
            {motionOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-border/70 bg-background/50 p-3">
        <div className="flex items-center justify-between gap-3"><label htmlFor="nexus-volume" className="text-xs font-semibold">Master volume</label><output htmlFor="nexus-volume" className="font-mono text-xs tabular-nums text-muted-foreground">{Math.round(volume * 100)}%</output></div>
        <input id="nexus-volume" type="range" min="0" max="1" step="0.01" value={volume} disabled={!sound} onChange={(event) => setVolume(Number(event.target.value))} className="mt-3 h-2 w-full cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-40" aria-label="Master sound volume" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] text-muted-foreground">Your browser’s system volume remains in control.</p>
          <Button type="button" variant="outline" size="sm" onClick={previewCustomerSound} className="h-8 rounded-lg border-border bg-card text-xs text-foreground hover:bg-muted">Preview sound</Button>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-border/70 bg-background/50 px-3">
        <PreferenceRow id="nexus-controller" label="Gamepad navigation" description={controllerSupported ? "Use the D-pad or stick to move focus and A to activate" : "This browser does not expose the Gamepad API"} checked={controller && controllerSupported} onCheckedChange={setController} disabled={!controllerSupported} icon={Gamepad2} />
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <p className="max-w-sm text-[10px] leading-4 text-muted-foreground">Motion follows your reduced-motion setting. Sound reinforces visible feedback and never carries meaning on its own.</p>
        <Button type="button" variant="ghost" size="sm" onClick={reset} className="h-8 shrink-0 rounded-lg px-2 text-[11px] text-muted-foreground hover:text-foreground"><RotateCcw size={13} /> Reset</Button>
      </div>
    </section>
  );
}
