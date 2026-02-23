/**
 * Shared visual-effects primitives.
 * All animations MUST be driven by useCurrentFrame() — no CSS transitions.
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

// ── Vignette ─────────────────────────────────────────────────
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.7 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: "none",
      zIndex: 200,
    }}
  />
);

// ── Animated grain / noise overlay ───────────────────────────
export const GrainOverlay: React.FC<{ opacity?: number }> = ({ opacity = 0.035 }) => {
  const frame = useCurrentFrame();
  // shift the background-position every frame to simulate noise flicker
  const ox = (frame * 37) % 200;
  const oy = (frame * 53) % 200;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        backgroundSize: "200px 200px",
        backgroundPosition: `${ox}px ${oy}px`,
        pointerEvents: "none",
        zIndex: 199,
        mixBlendMode: "overlay",
      }}
    />
  );
};

// ── CRT scan-line overlay ─────────────────────────────────────
export const ScanLines: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundImage:
        "repeating-linear-gradient(0deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 1px, rgba(0,0,0,1) 1px, rgba(0,0,0,1) 2px)",
      backgroundSize: "100% 4px",
      opacity,
      pointerEvents: "none",
      zIndex: 198,
    }}
  />
);

// ── Animated ambient orbs ─────────────────────────────────────
interface OrbProps {
  x: number; // % from left
  y: number; // % from top
  size: number; // px radius
  color: string;
  speed?: number; // oscillation speed multiplier
  delay?: number; // frame offset
}
export const Orb: React.FC<OrbProps> = ({ x, y, size, color, speed = 1, delay = 0 }) => {
  const frame = useCurrentFrame();
  const t = (frame + delay) * 0.008 * speed;
  const dx = Math.sin(t) * 3; // gentle drift in %
  const dy = Math.cos(t * 1.3) * 2;
  const pulse = 0.85 + Math.sin(t * 2) * 0.15;
  return (
    <div
      style={{
        position: "absolute",
        left: `${x + dx}%`,
        top: `${y + dy}%`,
        width: size * 2,
        height: size * 2,
        transform: "translate(-50%, -50%)",
        borderRadius: "50%",
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        opacity: pulse,
        pointerEvents: "none",
        zIndex: 1,
      }}
    />
  );
};

// ── Floating particle dots ────────────────────────────────────
interface ParticleFieldProps {
  count?: number;
  color?: string;
  opacity?: number;
}
export const ParticleField: React.FC<ParticleFieldProps> = ({
  count = 28,
  color = "rgba(56,178,172,0.6)",
  opacity = 0.5,
}) => {
  const frame = useCurrentFrame();
  const particles = React.useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: ((i * 137.508) % 100),
        y: ((i * 73.1) % 100),
        size: 1.5 + (i % 4) * 0.8,
        speed: 0.3 + (i % 5) * 0.15,
        phase: i * 2.4,
      })),
    [count]
  );

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
      {particles.map((p) => {
        const t = (frame * p.speed + p.phase) * 0.01;
        const px = p.x + Math.sin(t) * 2;
        const py = p.y + Math.cos(t * 0.7) * 2;
        const particleOpacity = (0.3 + Math.sin(t * 1.5 + p.phase) * 0.3) * opacity;
        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: `${px}%`,
              top: `${py}%`,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              background: color,
              opacity: particleOpacity,
              boxShadow: `0 0 ${p.size * 3}px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
};

// ── Animated horizontal light streak ─────────────────────────
export const LightStreak: React.FC<{ y?: number; color?: string; delay?: number }> = ({
  y = 50,
  color = "rgba(56,178,172,0.3)",
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - delay);
  const x = interpolate(t, [0, 60], [-10, 110], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(t, [0, 5, 50, 60], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        top: `${y}%`,
        left: `${x}%`,
        width: "30%",
        height: 1,
        background: `linear-gradient(90deg, transparent 0%, ${color} 40%, ${color} 60%, transparent 100%)`,
        opacity,
        pointerEvents: "none",
        zIndex: 3,
      }}
    />
  );
};

// ── Glowing divider line ──────────────────────────────────────
export const GlowLine: React.FC<{
  color?: string;
  delay?: number;
  width?: string;
  horizontal?: boolean;
}> = ({ color = "#38B2AC", delay = 0, width = "100%", horizontal = true }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - delay);
  const scaleX = interpolate(t, [0, 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(t, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        width: horizontal ? width : 1,
        height: horizontal ? 1 : width,
        background: `linear-gradient(${horizontal ? "90deg" : "180deg"}, transparent 0%, ${color} 30%, ${color} 70%, transparent 100%)`,
        boxShadow: `0 0 12px ${color}, 0 0 24px ${color}40`,
        opacity,
        transform: horizontal ? `scaleX(${scaleX})` : `scaleY(${scaleX})`,
        transformOrigin: "left center",
        flexShrink: 0,
      }}
    />
  );
};

// ── "Data typing" text reveal ─────────────────────────────────
export const TypeReveal: React.FC<{
  text: string;
  delay?: number;
  speed?: number; // chars per frame
  style?: React.CSSProperties;
}> = ({ text, delay = 0, speed = 2, style }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - delay);
  const chars = Math.min(text.length, Math.floor(t * speed));
  return (
    <span style={style}>
      {text.slice(0, chars)}
      {chars < text.length && (
        <span style={{ opacity: frame % 4 < 2 ? 1 : 0, color: "#38B2AC" }}>|</span>
      )}
    </span>
  );
};

// ── Screen flash (for "click" moments) ───────────────────────
export const ScreenFlash: React.FC<{ triggerFrame: number; color?: string }> = ({
  triggerFrame,
  color = "rgba(56,178,172,0.12)",
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [triggerFrame, triggerFrame + 3, triggerFrame + 12],
    [0, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: color,
        opacity,
        pointerEvents: "none",
        zIndex: 201,
      }}
    />
  );
};

// ── Animated border glow (for cards at key moments) ──────────
export const PulseBorder: React.FC<{
  color?: string;
  delay?: number;
  borderRadius?: number;
}> = ({ color = "#38B2AC", delay = 0, borderRadius = 12 }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - delay);
  const pulse = 0.4 + Math.sin(t * 0.12) * 0.3;
  return (
    <div
      style={{
        position: "absolute",
        inset: -1,
        borderRadius,
        border: `1px solid ${color}`,
        opacity: pulse,
        boxShadow: `0 0 20px ${color}40, inset 0 0 20px ${color}10`,
        pointerEvents: "none",
        zIndex: 5,
      }}
    />
  );
};

// ── Cinematic letterbox bars ──────────────────────────────────
export const CinematicBars: React.FC<{ height?: number }> = ({ height = 44 }) => (
  <>
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height,
        background: "#000",
        zIndex: 300,
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height,
        background: "#000",
        zIndex: 300,
        pointerEvents: "none",
      }}
    />
  </>
);

// ── Counter with animated rollup ─────────────────────────────
export const RollCounter: React.FC<{
  from?: number;
  to: number;
  prefix?: string;
  suffix?: string;
  startFrame?: number;
  durationFrames?: number;
  style?: React.CSSProperties;
}> = ({ from = 0, to, prefix = "", suffix = "", startFrame = 0, durationFrames = 45, style }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - startFrame);
  const eased = Math.min(1, t / durationFrames);
  const easedOut = 1 - Math.pow(1 - eased, 3);
  const value = Math.round(from + (to - from) * easedOut);
  const opacity = interpolate(t, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <span style={{ opacity, ...style }}>
      {prefix}{value.toLocaleString()}{suffix}
    </span>
  );
};
