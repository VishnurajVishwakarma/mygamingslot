"use client";

import { useEffect, type ReactNode } from "react";
import { applyCustomerExperiencePreferences, unlockCustomerAudio } from "@nexus/experience/lib/customer-feedback";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

export function CustomerExperienceProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const setMotionPreference = () => {
      document.documentElement.dataset.customerMotion = useExperienceStore.getState().animationIntensity;
    };
    const sync = useExperienceStore.subscribe(() => {
      applyCustomerExperiencePreferences();
      setMotionPreference();
    });
    applyCustomerExperiencePreferences();
    setMotionPreference();

    const unlockOnGesture = (event: Event) => {
      if (!event.isTrusted || !useExperienceStore.getState().soundEnabled) return;
      unlockCustomerAudio();
    };
    window.addEventListener("pointerdown", unlockOnGesture, { capture: true, passive: true });
    window.addEventListener("keydown", unlockOnGesture, { capture: true });
    return () => {
      sync();
      window.removeEventListener("pointerdown", unlockOnGesture, true);
      window.removeEventListener("keydown", unlockOnGesture, true);
      delete document.documentElement.dataset.customerMotion;
    };
  }, []);

  return children;
}
