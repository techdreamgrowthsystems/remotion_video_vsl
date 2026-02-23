/**
 * KenBurns — slow cinematic zoom/pan wrapper.
 * Driven entirely by useCurrentFrame() — no CSS transitions.
 */
import React from "react";
import { useCurrentFrame } from "remotion";

export const KenBurns: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  startScale?: number;
  endScale?: number;
  startX?: number;
  endX?: number;
  startY?: number;
  endY?: number;
}> = ({
  children,
  durationInFrames,
  startScale = 1.0,
  endScale = 1.035,
  startX = 0,
  endX = -14,
  startY = 0,
  endY = 8,
}) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, frame / Math.max(1, durationInFrames));

  // Linear interpolation — subtle and smooth
  const scale = startScale + (endScale - startScale) * progress;
  const x = startX + (endX - startX) * progress;
  const y = startY + (endY - startY) * progress;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        transform: `scale(${scale}) translate(${x}px, ${y}px)`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </div>
  );
};
