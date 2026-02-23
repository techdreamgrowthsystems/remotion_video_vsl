import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT } from "../constants";
import { DashboardShell } from "../components/Dashboard";
import {
  Vignette,
  GrainOverlay,
  Orb,
  ParticleField,
  GlowLine,
  PulseBorder,
} from "../components/FX";

const TierBadge: React.FC<{ tier: "DUE SOON" | "DUE" | "OVERDUE" | "LAPSED" }> = ({ tier }) => {
  const map = {
    "DUE SOON": { bg: "rgba(16,185,129,0.15)", color: COLORS.dashGreen, glow: COLORS.dashGreen },
    DUE: { bg: "rgba(245,158,11,0.15)", color: COLORS.dashAmber, glow: COLORS.dashAmber },
    OVERDUE: { bg: "rgba(239,68,68,0.15)", color: COLORS.dashRed, glow: COLORS.dashRed },
    LAPSED: { bg: "rgba(107,114,128,0.12)", color: COLORS.dashGray, glow: COLORS.dashGray },
  };
  const s = map[tier];
  return (
    <div
      style={{
        background: s.bg,
        border: `1px solid ${s.color}40`,
        borderRadius: 8,
        padding: "5px 14px",
        fontSize: 13,
        fontWeight: FONT.bold,
        color: s.color,
        fontFamily: FONT.family,
        letterSpacing: 0.5,
        flexShrink: 0,
        textShadow: `0 0 12px ${s.glow}60`,
      }}
    >
      {tier}
    </div>
  );
};

const ServiceRow: React.FC<{
  name: string;
  service: string;
  days: number;
  dueWindow: string;
  tier: "DUE SOON" | "DUE" | "OVERDUE" | "LAPSED";
  delay: number;
  isHighlighted?: boolean;
}> = ({ name, service, days, dueWindow, tier, delay, isHighlighted = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 100 } });
  const x = interpolate(appear, [0, 1], [-30, 0]);
  const opacity = interpolate(appear, [0, 1], [0, 1]);

  const glowPulse = isHighlighted
    ? 0.5 + Math.sin(frame * 0.1) * 0.3
    : 0;

  return (
    <div
      style={{
        opacity,
        transform: `translateX(${x}px)`,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "14px 18px",
        background: isHighlighted
          ? "linear-gradient(90deg, rgba(212,175,55,0.08), rgba(212,175,55,0.03))"
          : "linear-gradient(90deg, rgba(31,41,55,0.8), rgba(20,28,40,0.6))",
        borderRadius: 10,
        border: isHighlighted
          ? `1px solid rgba(212,175,55,${0.2 + glowPulse * 0.2})`
          : `1px solid rgba(255,255,255,0.05)`,
        boxShadow: isHighlighted ? `0 0 30px rgba(212,175,55,${glowPulse * 0.12})` : "none",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Gold accent bar for highlighted */}
      {isHighlighted && (
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: `linear-gradient(180deg, ${COLORS.gold}, ${COLORS.goldGlow})`, boxShadow: `0 0 12px ${COLORS.gold}` }} />
      )}

      {/* Avatar */}
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: isHighlighted ? "rgba(212,175,55,0.15)" : "rgba(56,178,172,0.1)",
          border: `1px solid ${isHighlighted ? "rgba(212,175,55,0.3)" : "rgba(56,178,172,0.15)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 16,
          fontWeight: FONT.bold,
          color: isHighlighted ? COLORS.gold : COLORS.teal,
          fontFamily: FONT.family,
          flexShrink: 0,
          textShadow: isHighlighted ? `0 0 16px ${COLORS.gold}` : "none",
        }}
      >
        {name[0]}
      </div>

      {/* Name + service */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 18, fontWeight: FONT.semiBold, color: isHighlighted ? COLORS.gold : COLORS.dashText, fontFamily: FONT.family, textShadow: isHighlighted ? `0 0 16px ${COLORS.gold}60` : "none" }}>
          {name}
        </div>
        <div style={{ fontSize: 15, color: COLORS.dashMuted, fontFamily: FONT.family, marginTop: 2 }}>
          {service}
        </div>
      </div>

      <div style={{ fontSize: 16, color: COLORS.dashMuted, fontFamily: FONT.family, minWidth: 100 }}>
        Last: {days}d ago
      </div>
      <div style={{ fontSize: 16, color: isHighlighted ? COLORS.goldGlow : "rgba(255,255,255,0.3)", fontFamily: FONT.family, minWidth: 130, fontWeight: isHighlighted ? FONT.semiBold : FONT.regular, textShadow: isHighlighted ? `0 0 20px ${COLORS.gold}80` : "none" }}>
        Due: {dueWindow}
      </div>
      <TierBadge tier={tier} />
    </div>
  );
};

// The key centerpiece — Day 75 clinical timeline
const Day75Timeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const delay = 11 * fps;
  const appear = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 80 } });
  const opacity = interpolate(appear, [0, 1], [0, 1]);
  const y = interpolate(appear, [0, 1], [40, 0]);

  const goldPulse = 0.7 + Math.sin(frame * 0.1) * 0.3;

  const points = [
    { label: "Day 30", sub: "Too early", active: false },
    { label: "Day 75", sub: "She's ready ✓", active: true },
    { label: "Day 120", sub: "Too late", active: false },
  ];

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${y}px)`,
        background: "linear-gradient(135deg, rgba(212,175,55,0.06), rgba(0,0,0,0.3))",
        border: "1px solid rgba(212,175,55,0.15)",
        borderRadius: 16,
        padding: "24px 32px",
        position: "relative",
        overflow: "hidden",
        boxShadow: `0 0 60px rgba(212,175,55,${goldPulse * 0.08})`,
      }}
    >
      {/* Top accent */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, rgba(212,175,55,${goldPulse * 0.8}), transparent)` }} />

      <div style={{ fontSize: 16, color: "rgba(255,255,255,0.3)", fontFamily: FONT.family, textTransform: "uppercase", letterSpacing: 2, marginBottom: 24 }}>
        Botox · Clinical rebooking window · FDA-sourced
      </div>

      {/* Timeline */}
      <div style={{ display: "flex", alignItems: "flex-start", position: "relative", gap: 0 }}>
        {/* Connecting line */}
        <div style={{ position: "absolute", top: 20, left: "16%", right: "16%", height: 3, background: `linear-gradient(90deg, rgba(107,114,128,0.2) 0%, rgba(212,175,55,${goldPulse * 0.8}) 50%, rgba(107,114,128,0.2) 100%)`, borderRadius: 2, boxShadow: `0 0 20px rgba(212,175,55,${goldPulse * 0.3})` }} />

        {points.map((p, i) => (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, position: "relative" }}>
            {/* Dot */}
            <div
              style={{
                width: p.active ? 40 : 24,
                height: p.active ? 40 : 24,
                borderRadius: "50%",
                background: p.active ? `rgba(212,175,55,${goldPulse * 0.9})` : "rgba(107,114,128,0.25)",
                border: p.active ? `2px solid rgba(212,175,55,${goldPulse})` : "2px solid rgba(107,114,128,0.2)",
                boxShadow: p.active ? `0 0 ${goldPulse * 30}px rgba(212,175,55,0.6), 0 0 ${goldPulse * 60}px rgba(212,175,55,0.3)` : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1,
                flexShrink: 0,
              }}
            >
              {p.active && <div style={{ width: 14, height: 14, borderRadius: "50%", background: COLORS.gold }} />}
            </div>

            {/* Labels */}
            <div style={{ textAlign: "center" }}>
              <div style={{
                fontSize: p.active ? 32 : 22,
                fontWeight: p.active ? FONT.bold : FONT.medium,
                color: p.active ? COLORS.gold : "rgba(255,255,255,0.25)",
                fontFamily: FONT.family,
                letterSpacing: p.active ? -1 : 0,
                textShadow: p.active ? `0 0 30px rgba(212,175,55,${goldPulse * 0.8})` : "none",
              }}>
                {p.label}
              </div>
              <div style={{
                fontSize: p.active ? 18 : 15,
                color: p.active ? COLORS.goldGlow : "rgba(255,255,255,0.2)",
                fontFamily: FONT.family,
                marginTop: 6,
                fontWeight: p.active ? FONT.semiBold : FONT.regular,
                textShadow: p.active ? `0 0 20px rgba(246,216,96,0.5)` : "none",
              }}>
                {p.sub}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* "No other system has this" badge */}
      <div
        style={{
          marginTop: 20,
          paddingTop: 16,
          borderTop: "1px solid rgba(212,175,55,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          opacity: interpolate(frame, [14 * fps, 15 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <div style={{ fontSize: 16, color: "rgba(255,255,255,0.25)", fontFamily: FONT.family, fontStyle: "italic" }}>
          Sourced from FDA labels, manufacturer guidelines, and published clinical data · 150+ services
        </div>
        <div
          style={{
            fontSize: 16,
            color: COLORS.teal,
            fontFamily: FONT.family,
            fontWeight: FONT.semiBold,
            background: "rgba(56,178,172,0.1)",
            border: "1px solid rgba(56,178,172,0.2)",
            borderRadius: 6,
            padding: "4px 14px",
            whiteSpace: "nowrap",
            textShadow: `0 0 16px rgba(56,178,172,0.5)`,
          }}
        >
          No other system has this
        </div>
      </div>
    </div>
  );
};

export const RebookingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rows = [
    { name: "Emma R.", service: "Botox 40u", days: 75, dueWindow: "Day 75–90", tier: "DUE" as const, delay: 2 * fps, isHighlighted: true },
    { name: "Sarah M.", service: "HA Fillers", days: 285, dueWindow: "Month 9–12", tier: "DUE SOON" as const, delay: 2 * fps + 12 },
    { name: "Lisa W.", service: "Laser Resurfacing", days: 38, dueWindow: "Month 2–3", tier: "OVERDUE" as const, delay: 2 * fps + 24 },
    { name: "Jennifer K.", service: "IPL Photofacial", days: 52, dueWindow: "Month 2", tier: "DUE SOON" as const, delay: 2 * fps + 36 },
    { name: "Chris P.", service: "Kybella", days: 134, dueWindow: "Month 4–6", tier: "LAPSED" as const, delay: 2 * fps + 48 },
  ];

  const headlineOpacity = interpolate(frame, [8 * fps, 9 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{ background: "linear-gradient(160deg, #080B10 0%, #0A1015 100%)", overflow: "hidden" }}
    >
      <Audio src={staticFile("vo/rebooking.mp3")} />
      <Orb x={50} y={50} size={500} color={`rgba(212,175,55,0.04)`} speed={0.4} />
      <Orb x={85} y={85} size={250} color="rgba(56,178,172,0.04)" speed={0.7} delay={15} />
      <ParticleField count={14} color="rgba(212,175,55,0.8)" opacity={0.3} />
      <GrainOverlay opacity={0.03} />
      <Vignette strength={0.65} />

      <div style={{ position: "absolute", inset: "50px 70px" }}>
        <DashboardShell tab="Retention Center">
          {/* Sub-tabs */}
          <div style={{ display: "flex", gap: 2, borderBottom: `1px solid rgba(255,255,255,0.06)`, flexShrink: 0 }}>
            {["Daily Money List", "Rebooking", "Lead Follow-Up"].map((t, i) => (
              <div key={t} style={{ padding: "10px 18px", fontSize: 16, fontFamily: FONT.family, fontWeight: i === 1 ? FONT.semiBold : FONT.regular, color: i === 1 ? COLORS.teal : COLORS.dashMuted, borderBottom: i === 1 ? `2px solid ${COLORS.teal}` : "2px solid transparent" }}>
                {t}
              </div>
            ))}
          </div>

          {/* Tier legend */}
          <div style={{ display: "flex", gap: 16, opacity: interpolate(frame, [1 * fps, 2 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            {(["DUE SOON", "DUE", "OVERDUE", "LAPSED"] as const).map((t) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: t === "DUE SOON" ? COLORS.dashGreen : t === "DUE" ? COLORS.dashAmber : t === "OVERDUE" ? COLORS.dashRed : COLORS.dashGray, boxShadow: `0 0 8px currentColor` }} />
                <span style={{ fontSize: 15, color: COLORS.dashMuted, fontFamily: FONT.family }}>{t}</span>
              </div>
            ))}
          </div>

          {/* Rows */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {rows.map((r) => <ServiceRow key={r.name} {...r} />)}
          </div>

          {/* "Day 75. That's when she's ready." */}
          {frame >= 8 * fps && (
            <div
              style={{
                opacity: headlineOpacity,
                display: "flex",
                alignItems: "center",
                gap: 12,
                justifyContent: "center",
                padding: "6px 0",
              }}
            >
              <GlowLine color={COLORS.gold} delay={8 * fps} width="80px" />
              <span style={{ fontSize: 28, fontWeight: FONT.bold, color: COLORS.gold, fontFamily: FONT.family, letterSpacing: -0.5, textShadow: `0 0 30px rgba(212,175,55,0.7)` }}>
                Day 75.
              </span>
              <span style={{ fontSize: 24, color: "rgba(255,255,255,0.5)", fontFamily: FONT.family }}>
                That's when she's ready.
              </span>
              <GlowLine color={COLORS.gold} delay={8 * fps} width="80px" />
            </div>
          )}

          {/* Day 75 Timeline */}
          <Day75Timeline />
        </DashboardShell>
      </div>
    </AbsoluteFill>
  );
};
