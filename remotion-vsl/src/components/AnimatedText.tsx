import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT } from "../constants";

interface AnimatedTextProps {
  text: string;
  delay?: number; // frames
  style?: React.CSSProperties;
  animation?: "fadeUp" | "fadeIn" | "scale";
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  delay = 0,
  style,
  animation = "fadeUp",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);

  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.8 },
  });

  const opacity = interpolate(localFrame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let transform = "none";
  if (animation === "fadeUp") {
    const y = interpolate(progress, [0, 1], [40, 0]);
    transform = `translateY(${y}px)`;
  } else if (animation === "scale") {
    const scale = interpolate(progress, [0, 1], [0.8, 1]);
    transform = `scale(${scale})`;
  }

  return (
    <div
      style={{
        opacity,
        transform,
        fontFamily: FONT.family,
        color: COLORS.white,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

// Counter that animates from 0 to target
interface AnimatedCounterProps {
  target: number;
  prefix?: string;
  suffix?: string;
  delay?: number;
  duration?: number; // frames
  style?: React.CSSProperties;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  target,
  prefix = "",
  suffix = "",
  delay = 0,
  duration = 60,
  style,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - delay);

  const value = Math.round(
    interpolate(localFrame, [0, duration], [0, target], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: (t) => 1 - Math.pow(1 - t, 3), // ease-out cubic
    })
  );

  const opacity = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <span style={{ opacity, fontFamily: FONT.family, ...style }}>
      {prefix}
      {value.toLocaleString()}
      {suffix}
    </span>
  );
};
