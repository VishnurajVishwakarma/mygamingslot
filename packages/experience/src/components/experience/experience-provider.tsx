"use client";

import { useEffect, type ReactNode } from "react";
import { playInteractionCue, type ExperienceSurface, type InteractionCue } from "@nexus/experience/lib/experience-effects";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

function GamepadBridge() {
  const enabled = useExperienceStore((state) => state.controllerNavigation);

  useEffect(() => {
    if (!enabled || typeof navigator.getGamepads !== "function") return;
    let frame = 0;
    let previous = new Map<number, boolean>();
    let previousDirection = "";

    const moveFocus = (direction: string) => {
      const focusable = Array.from(document.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]',
      )).filter((element) => element.getClientRects().length > 0);
      const current = focusable.indexOf(document.activeElement as HTMLElement);
      const offset = direction === "left" || direction === "up" ? -1 : 1;
      const next = current < 0 ? (offset > 0 ? 0 : focusable.length - 1) : (current + offset + focusable.length) % focusable.length;
      focusable[next]?.focus();
    };

    const poll = () => {
      const pad = Array.from(navigator.getGamepads()).find((gamepad) => gamepad?.connected);
      if (pad) {
        const buttons = pad.buttons.map((button) => Boolean(button?.pressed));
        if (buttons[0] && !previous.get(0)) (document.activeElement as HTMLElement | null)?.click?.();
        const axisX = pad.axes[0] ?? 0;
        const axisY = pad.axes[1] ?? 0;
        const direction = buttons[14] || axisX < -0.65 ? "left" : buttons[15] || axisX > 0.65 ? "right" : buttons[12] || axisY < -0.65 ? "up" : buttons[13] || axisY > 0.65 ? "down" : "";
        if (direction && direction !== previousDirection) moveFocus(direction);
        previous = new Map(buttons.map((pressed, index) => [index, pressed]));
        previousDirection = direction;
      }
      frame = window.requestAnimationFrame(poll);
    };

    frame = window.requestAnimationFrame(poll);
    return () => window.cancelAnimationFrame(frame);
  }, [enabled]);

  return null;
}

export function ExperienceProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    void useExperienceStore.persist.rehydrate();
    const handleInteractionCue = (event: Event) => {
      const detail = (event as CustomEvent<{ cue?: string; surface?: string }>).detail;
      if (!detail || !["tap", "select", "confirm"].includes(detail.cue ?? "")) return;
      if (detail.surface !== "consumer" && detail.surface !== "studio") return;
      playInteractionCue(detail.cue as InteractionCue, detail.surface as ExperienceSurface);
    };
    window.addEventListener("nexus:interaction-cue", handleInteractionCue);
    return () => window.removeEventListener("nexus:interaction-cue", handleInteractionCue);
  }, []);

  return <><GamepadBridge />{children}</>;
}
