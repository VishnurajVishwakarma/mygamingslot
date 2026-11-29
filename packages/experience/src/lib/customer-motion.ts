import type { CustomerMotionIntensity } from "@nexus/experience/lib/experience-store";

export const customerMotionPresets = {
  press: { scale: 0.975, transition: { duration: 0.1, ease: "easeOut" as const } },
  select: { scale: [0.985, 1] as number[], transition: { type: "spring" as const, stiffness: 420, damping: 26 } },
  favorite: { scale: [1, 1.2, 1] as number[], transition: { duration: 0.28, ease: "easeOut" as const } },
  dialogEnter: { opacity: 1, y: 0, scale: 1 },
  dialogExit: { opacity: 0, y: 8, scale: 0.985 },
  success: { opacity: 1, scale: 1, transition: { type: "spring" as const, stiffness: 240, damping: 18 } },
};

export function motionDuration(baseSeconds: number, intensity: CustomerMotionIntensity) {
  if (intensity === "off") return 0;
  return intensity === "reduced" ? Math.min(baseSeconds, 0.16) : baseSeconds;
}
