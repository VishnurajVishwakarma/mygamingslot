import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CustomerSoundTheme = "cyberpunk" | "mechanical" | "arcade" | "glass" | "minimal" | "silent";
export type CustomerMotionIntensity = "full" | "reduced" | "off";

export type ExperiencePreferences = {
  soundEnabled: boolean;
  soundVolume: number;
  soundTheme: CustomerSoundTheme;
  buttonSoundsEnabled: boolean;
  hoverSoundsEnabled: boolean;
  notificationSoundsEnabled: boolean;
  bookingSoundsEnabled: boolean;
  hapticsEnabled: boolean;
  decorativeAnimationsEnabled: boolean;
  animationIntensity: CustomerMotionIntensity;
  controllerNavigation: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (volume: number) => void;
  setSoundTheme: (theme: CustomerSoundTheme) => void;
  setButtonSoundsEnabled: (enabled: boolean) => void;
  setHoverSoundsEnabled: (enabled: boolean) => void;
  setNotificationSoundsEnabled: (enabled: boolean) => void;
  setBookingSoundsEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setDecorativeAnimationsEnabled: (enabled: boolean) => void;
  setAnimationIntensity: (intensity: CustomerMotionIntensity) => void;
  setControllerNavigation: (enabled: boolean) => void;
  resetCustomerPreferences: () => void;
};

export const defaultCustomerPreferences = {
  soundEnabled: false,
  soundVolume: 0.35,
  soundTheme: "cyberpunk" as CustomerSoundTheme,
  buttonSoundsEnabled: true,
  hoverSoundsEnabled: false,
  notificationSoundsEnabled: true,
  bookingSoundsEnabled: true,
  hapticsEnabled: false,
  decorativeAnimationsEnabled: true,
  animationIntensity: "full" as CustomerMotionIntensity,
};

const serverStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

export const useExperienceStore = create<ExperiencePreferences>()(
  persist(
    (set) => ({
      ...defaultCustomerPreferences,
      controllerNavigation: false,
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setSoundVolume: (soundVolume) => set({ soundVolume: Math.max(0, Math.min(1, soundVolume)) }),
      setSoundTheme: (soundTheme) => set({ soundTheme }),
      setButtonSoundsEnabled: (buttonSoundsEnabled) => set({ buttonSoundsEnabled }),
      setHoverSoundsEnabled: (hoverSoundsEnabled) => set({ hoverSoundsEnabled }),
      setNotificationSoundsEnabled: (notificationSoundsEnabled) => set({ notificationSoundsEnabled }),
      setBookingSoundsEnabled: (bookingSoundsEnabled) => set({ bookingSoundsEnabled }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setDecorativeAnimationsEnabled: (decorativeAnimationsEnabled) => set({ decorativeAnimationsEnabled }),
      setAnimationIntensity: (animationIntensity) => set({ animationIntensity }),
      setControllerNavigation: (controllerNavigation) => set({ controllerNavigation }),
      resetCustomerPreferences: () => set(defaultCustomerPreferences),
    }),
    {
      name: "nexus-experience-preferences",
      storage: createJSONStorage(() => typeof window === "undefined" ? serverStorage : window.localStorage),
      skipHydration: true,
    },
  ),
);
