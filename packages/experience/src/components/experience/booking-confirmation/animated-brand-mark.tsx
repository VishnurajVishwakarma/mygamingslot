"use client";

import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

type Props = { stage: number; intensity: "full" | "reduced" | "off"; decorative: boolean };

const playShape = [[27, 20], [47, 32], [27, 44], [27, 20], [27, 20], [27, 20]] as const;
const checkShape = [[15, 31], [24, 40], [47, 17], [42, 12], [24, 29], [20, 25]] as const;

function interpolateShape(progress: number) {
  const points = playShape.map(([x, y], index) => {
    const [toX, toY] = checkShape[index];
    return [x + (toX - x) * progress, y + (toY - y) * progress];
  });
  return `M${points[0][0]} ${points[0][1]} ${points.slice(1).map(([x, y]) => `L${x} ${y}`).join(" ")} Z`;
}

export function AnimatedBrandMark({ stage, intensity, decorative }: Props) {
  const morph = useMotionValue(0);
  const prefersMinimal = intensity === "reduced";
  const morphShape = useTransform(morph, interpolateShape);
  const morphFill = useTransform(morph, [0, 1], ["#E8DFD2", "#D39B79"]);

  useEffect(() => {
    if (stage === 0) {
      morph.set(0);
      return;
    }

    if (stage >= 2 || intensity === "off") {
      morph.set(1);
      return;
    }

    const controls = animate(morph, 1, {
      duration: prefersMinimal ? 0.2 : 0.5,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [intensity, morph, prefersMinimal, stage]);

  const inset = stage === 1 && intensity === "full" ? 2.5 : 0;
  const motionEnabled = intensity === "full";
  const confirmed = stage >= 2;

  return (
    <motion.div
      className="relative mx-auto grid size-[168px] place-items-center overflow-hidden rounded-[24px] border border-[#355760] bg-[#19333C] shadow-[0_18px_50px_rgba(5,22,27,.34)] sm:size-[184px]"
      animate={motionEnabled ? { scale: confirmed ? 1.04 : 1 } : undefined}
      transition={{ type: "spring", stiffness: 380, damping: 22 }}
    >
      {decorative && confirmed && motionEnabled ? (
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          <motion.circle
            cx="32"
            cy="32"
            fill="none"
            stroke="#BD7955"
            strokeWidth="0.6"
            initial={{ r: 17, opacity: 0.45 }}
            animate={{ r: 31, opacity: 0 }}
            transition={{ duration: 0.72, ease: "easeOut" }}
          />
        </motion.svg>
      ) : null}

      <motion.svg
        role="img"
        aria-label={confirmed ? "MyGamingSlot play symbol transformed into a confirmation check" : "MyGamingSlot play symbol"}
        viewBox="0 0 64 64"
        className="size-[132px] overflow-visible sm:size-[148px]"
        fill="none"
      >
        <motion.path
          d="M7 8h19v7H14v12H7V8Z"
          fill="#52737A"
          animate={motionEnabled ? { x: inset, y: inset } : undefined}
          transition={{ duration: 0.24, ease: "easeOut" }}
        />
        <motion.path
          d="M57 8H38v7h12v12h7V8Z"
          fill="#52737A"
          animate={motionEnabled ? { x: -inset, y: inset } : undefined}
          transition={{ duration: 0.24, ease: "easeOut" }}
        />
        <motion.path
          d="M7 56h19v-7H14V37H7v19Z"
          fill="#52737A"
          animate={motionEnabled ? { x: inset, y: -inset } : undefined}
          transition={{ duration: 0.24, ease: "easeOut" }}
        />
        <motion.path
          d="M57 56H38v-7h12V37h7v19Z"
          fill="#D39B79"
          animate={motionEnabled ? { x: -inset, y: -inset } : undefined}
          transition={{ duration: 0.24, ease: "easeOut" }}
        />
        <motion.path d={morphShape} fill={morphFill} />
      </motion.svg>
    </motion.div>
  );
}
