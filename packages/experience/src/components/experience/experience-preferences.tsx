"use client";

import { useSyncExternalStore } from "react";
import { Gamepad2, Volume2, Vibrate } from "lucide-react";
import { Switch } from "@nexus/ui/components/ui/switch";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

type PreferenceRowProps = { id: string; label: string; description: string; checked: boolean; onCheckedChange: (checked: boolean) => void; disabled?: boolean; icon: typeof Volume2 };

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

export function ExperiencePreferences({ compact = false }: { compact?: boolean }) {
  const sound = useExperienceStore((state) => state.soundEnabled);
  const haptics = useExperienceStore((state) => state.hapticsEnabled);
  const controller = useExperienceStore((state) => state.controllerNavigation);
  const setSound = useExperienceStore((state) => state.setSoundEnabled);
  const setHaptics = useExperienceStore((state) => state.setHapticsEnabled);
  const setController = useExperienceStore((state) => state.setControllerNavigation);
  const capabilities = useSyncExternalStore(subscribeCapabilities, getCapabilitySnapshot, getCapabilityServerSnapshot);
  const hapticsSupported = (capabilities & 1) !== 0;
  const controllerSupported = (capabilities & 2) !== 0;

  return (
    <section className={compact ? "" : "rounded-2xl border border-border bg-card p-4 sm:p-5"} aria-labelledby="experience-preferences-title">
      <div className="mb-2"><h2 id="experience-preferences-title" className="font-heading text-base font-bold">Interface feel</h2><p className="mt-1 text-[11px] leading-4 text-muted-foreground">Choose how NEXUS responds on this browser. Sound and vibration start off.</p></div>
      <div className="divide-y-0">
        <PreferenceRow id="nexus-sound" label="Signature sounds" description="Soft selection and booking tones, only after your tap." checked={sound} onCheckedChange={setSound} icon={Volume2} />
        <PreferenceRow id="nexus-haptics" label="Supported-device vibration" description={hapticsSupported ? "Short tactile pulses on supported Android browsers." : "Unavailable in this browser; the interface remains fully usable."} checked={haptics && hapticsSupported} onCheckedChange={setHaptics} disabled={!hapticsSupported} icon={Vibrate} />
        <PreferenceRow id="nexus-controller" label="Gamepad navigation" description={controllerSupported ? "Use the D-pad or stick to move focus and A to activate." : "This browser does not expose the Gamepad API."} checked={controller && controllerSupported} onCheckedChange={setController} disabled={!controllerSupported} icon={Gamepad2} />
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">Motion follows your device’s reduced-motion setting. Desktop lighting and magnetic controls use a fine pointer only.</p>
    </section>
  );
}
