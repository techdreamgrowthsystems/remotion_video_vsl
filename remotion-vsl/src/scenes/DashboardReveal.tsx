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
import { DashboardShell, MoneyStrip, PatientRow } from "../components/Dashboard";
import {
  Vignette,
  GrainOverlay,
  Orb,
  ParticleField,
  LightStreak,
  ScreenFlash,
} from "../components/FX";

// Pattern interrupt — big, centered, cinematic
const PatternInterrupt: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(
    frame,
    [0, 12, 3.2 * fps, 4.0 * fps],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const scale = interpolate(frame, [0, 20], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        opacity,
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        {/* Thin accent line above */}
        <div
          style={{
            width: 60,
            height: 2,
            background: COLORS.teal,
            borderRadius: 1,
            boxShadow: `0 0 16px ${COLORS.teal}`,
          }}
        />
        <div
          style={{
            fontSize: 52,
            fontWeight: FONT.bold,
            color: COLORS.white,
            fontFamily: FONT.family,
            letterSpacing: -1,
            textShadow: "0 4px 40px rgba(255,255,255,0.15)",
          }}
        >
          This is a real clinic dashboard.
        </div>
        <div
          style={{
            fontSize: 30,
            color: COLORS.teal,
            fontFamily: FONT.family,
            fontWeight: FONT.medium,
            textShadow: `0 0 30px rgba(56,178,172,0.5)`,
          }}
        >
          Watch what happens when we click one button.
        </div>
        <div
          style={{
            width: 60,
            height: 2,
            background: COLORS.teal,
            borderRadius: 1,
            boxShadow: `0 0 16px ${COLORS.teal}`,
          }}
        />
      </div>
    </div>
  );
};

// AI Bookings popover
const BookingsPopover: React.FC<{ visible: boolean }> = ({ visible }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const delay = 9 * fps;
  const appear = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const opacity = visible ? interpolate(appear, [0, 1], [0, 1]) : 0;
  const scale = interpolate(appear, [0, 1], [0.88, 1]);
  const y = interpolate(appear, [0, 1], [20, 0]);

  const bookings = [
    { name: "Emma R.", service: "Botox Consult", amount: "$280", time: "9:15 AM", moon: false },
    { name: "Sarah K.", service: "HA Fillers", amount: "$650", time: "10:30 AM", moon: false },
    { name: "Jessica L.", service: "Laser Series", amount: "$420", time: "8:47 PM", moon: true },
    { name: "Michelle T.", service: "Botox 40u", amount: "$360", time: "9:12 PM", moon: true },
    { name: "Amanda P.", service: "PRP Facial", amount: "$390", time: "7:58 PM", moon: true },
  ];

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale}) translateY(${y}px)`,
        position: "absolute",
        top: 180,
        left: 90,
        width: 440,
        background: "linear-gradient(160deg, #1A2030, #111827)",
        borderRadius: 16,
        border: `1px solid rgba(56,178,172,0.25)`,
        boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 40px rgba(56,178,172,0.08)`,
        overflow: "hidden",
        zIndex: 50,
      }}
    >
      <div
        style={{
          padding: "16px 20px",
          borderBottom: `1px solid rgba(255,255,255,0.06)`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "rgba(56,178,172,0.05)",
        }}
      >
        <span style={{ fontSize: 18, fontWeight: FONT.semiBold, color: COLORS.dashText, fontFamily: FONT.family }}>
          7 AI Bookings This Week
        </span>
        <span style={{ fontSize: 15, color: COLORS.dashMuted, fontFamily: FONT.family }}>
          🌙 = after hours
        </span>
      </div>

      {bookings.map((b, i) => {
        const rowAppear = spring({
          frame: Math.max(0, frame - delay - i * 5),
          fps,
          config: { damping: 20, stiffness: 140 },
        });
        const rowOpacity = visible ? interpolate(rowAppear, [0, 1], [0, 1]) : 0;
        const rowX = interpolate(rowAppear, [0, 1], [20, 0]);

        return (
          <div
            key={i}
            style={{
              opacity: rowOpacity,
              transform: `translateX(${rowX}px)`,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "13px 20px",
              borderBottom: i < bookings.length - 1 ? `1px solid rgba(255,255,255,0.04)` : "none",
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: b.moon ? "rgba(212,175,55,0.15)" : "rgba(56,178,172,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                color: b.moon ? COLORS.gold : COLORS.teal,
                fontFamily: FONT.family,
                fontWeight: FONT.bold,
                flexShrink: 0,
              }}
            >
              {b.name[0]}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: FONT.semiBold, color: COLORS.dashText, fontFamily: FONT.family, display: "flex", alignItems: "center", gap: 6 }}>
                {b.name}
                {b.moon && <span style={{ fontSize: 13 }}>🌙</span>}
              </div>
              <div style={{ fontSize: 14, color: COLORS.dashMuted, fontFamily: FONT.family, marginTop: 2 }}>
                {b.service} · {b.time}
              </div>
            </div>
            <div style={{ fontSize: 18, fontWeight: FONT.bold, color: COLORS.dashGreen, fontFamily: FONT.family, textShadow: "0 0 12px rgba(16,185,129,0.5)" }}>
              {b.amount}
            </div>
          </div>
        );
      })}

      <div style={{ padding: "14px 20px", background: "rgba(56,178,172,0.06)", display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontSize: 15, color: COLORS.dashMuted, fontFamily: FONT.family }}>3 of 7 booked after hours</span>
        <span style={{ fontSize: 18, fontWeight: FONT.bold, color: COLORS.teal, fontFamily: FONT.family, textShadow: `0 0 16px rgba(56,178,172,0.5)` }}>Total: $2,100</span>
      </div>
    </div>
  );
};

export const DashboardReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dashAppear = spring({
    frame,
    fps,
    config: { damping: 22, stiffness: 65, mass: 1.5 },
  });
  const dashY = interpolate(dashAppear, [0, 1], [80, 0]);
  const dashOpacity = interpolate(dashAppear, [0, 1], [0, 1]);
  const dashScale = interpolate(dashAppear, [0, 1], [0.95, 1]);

  const popoverVisible = frame >= 9 * fps;

  // Background teal glow grows as we reveal the solution
  const tealGlow = interpolate(frame, [0, 15 * fps], [0, 0.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, #060A10 0%, #0D1117 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Ambient orbs — teal (solution space) */}
      <Orb x={80} y={20} size={400} color={`rgba(56,178,172,${tealGlow})`} speed={0.5} />
      <Orb x={20} y={80} size={300} color="rgba(56,178,172,0.04)" speed={0.7} delay={20} />

      {/* Particles — teal */}
      <ParticleField count={18} color="rgba(56,178,172,0.7)" opacity={0.35} />

      <GrainOverlay opacity={0.035} />
      <Vignette strength={0.65} />

      {/* Voiceover — silence pre-baked for 4.5s pattern interrupt */}
      <Audio src={staticFile("vo/dashboard.mp3")} />

      {/* Pattern interrupt */}
      <PatternInterrupt />

      {/* Screen flash on dashboard reveal */}
      <ScreenFlash triggerFrame={4 * fps} color="rgba(56,178,172,0.08)" />

      {/* Light streak as dashboard reveals */}
      <LightStreak y={42} color="rgba(56,178,172,0.25)" delay={4 * fps} />

      {/* Dashboard */}
      <div
        style={{
          opacity: interpolate(frame, [3.5 * fps, 4.5 * fps], [0, dashOpacity], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `translateY(${dashY}px) scale(${dashScale})`,
          position: "absolute",
          inset: "50px 70px",
        }}
      >
        <DashboardShell tab="Dashboard">
          {/* Section label */}
          <div
            style={{
              fontSize: 17,
              color: COLORS.dashMuted,
              fontFamily: FONT.family,
              textTransform: "uppercase",
              letterSpacing: 2,
              opacity: interpolate(frame, [5 * fps, 5.5 * fps], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            This week's performance
          </div>

          {/* Money Strip */}
          <MoneyStrip animDelay={5 * fps} />

          {/* While you were away */}
          <div
            style={{
              opacity: interpolate(frame, [5.5 * fps, 6.5 * fps], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <div
              style={{
                fontSize: 17,
                color: COLORS.dashMuted,
                fontFamily: FONT.family,
                textTransform: "uppercase",
                letterSpacing: 2,
                marginBottom: 10,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>🌙</span> While You Were Away — 3 after-hours bookings
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <PatientRow rank={1} name="Jessica L." service="Laser Series" value="$420" score="Likely" daysAgo={82} isMoon animDelay={5.5 * fps + 10} highlight />
              <PatientRow rank={2} name="Michelle T." service="Botox 40u" value="$360" score="Likely" daysAgo={91} isMoon animDelay={5.5 * fps + 20} />
              <PatientRow rank={3} name="Amanda P." service="PRP Facial" value="$390" score="Possible" daysAgo={67} isMoon animDelay={5.5 * fps + 30} />
            </div>
          </div>
        </DashboardShell>

        {/* Bookings popover */}
        <BookingsPopover visible={popoverVisible} />
      </div>
    </AbsoluteFill>
  );
};
