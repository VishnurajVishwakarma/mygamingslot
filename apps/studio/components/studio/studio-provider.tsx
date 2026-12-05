"use client";

import { useEffect, type ReactNode } from "react";
import { useStudioStore } from "@/lib/studio-store";

export function StudioProvider({ children }: { children: ReactNode }) {
  const theme = useStudioStore((state) => state.theme);
  const toast = useStudioStore((state) => state.toast);
  const setToast = useStudioStore((state) => state.setToast);

  useEffect(() => {
    useStudioStore.getState().syncCurrentDate(new Date());
  }, []);

  useEffect(() => {
    const previous = document.documentElement.dataset.studioTheme;
    document.documentElement.dataset.studioTheme = theme;
    return () => {
      if (previous) document.documentElement.dataset.studioTheme = previous;
      else delete document.documentElement.dataset.studioTheme;
    };
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [setToast, toast]);

  return <>{children}</>;
}
