import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ExperiencePreferences = {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  controllerNavigation: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setControllerNavigation: (enabled: boolean) => void;
};

const serverStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

export const useExperienceStore = create<ExperiencePreferences>()(
  persist(
    (set) => ({
      soundEnabled: false,
      hapticsEnabled: false,
      controllerNavigation: false,
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setControllerNavigation: (controllerNavigation) => set({ controllerNavigation }),
    }),
    {
      name: "nexus-experience-preferences",
      storage: createJSONStorage(() => typeof window === "undefined" ? serverStorage : window.localStorage),
      skipHydration: true,
    },
  ),
);
