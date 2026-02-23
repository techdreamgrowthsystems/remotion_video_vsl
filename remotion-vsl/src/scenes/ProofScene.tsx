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
import {
  Vignette,
  GrainOverlay,
  Orb,
  ParticleField,
  GlowLine,
  LightStreak,
  RollCounter,
  ScreenFlash,
} from "../components/FX";

// Attribution bar chart
const AttributionBanner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const opacity = interpolate(appear, [0, 1], [0, 1]);
  const y = interpolate(appear, [0, 1], [30, 0]);

  const dailyData = [320, 480, 180, 640, 420, 580, 480];
  const maxVal = Math.max(...dailyData);

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${y}px)`,
        background: "linear-gradient(135deg, rgba(16,185,129,0.08), rgba(16,185,129,0.03))",
        border: "1px solid rgba(16,185,129,0.2)",
        borderRadius: 18,
        padding: "28px 32px",
        display: "flex",
        gap: 40,
        alignItems: "flex-start",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top glow */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${COLORS.dashGreen}, transparent)` }} />

      {/* Left: big number */}
      <div style={{ flexShrink: 0 }}>
        <div style={{ fontSize: 18, color: COLORS.dashMuted, fontFamily: FONT.family, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 4 }}>
          Revenue Attributed (7 days)
        </div>
        <div style={{ fontSize: 72, fontWeight: FONT.bold, color: COLORS.dashGreen, fontFamily: FONT.family, letterSpacing: -3, lineHeight: 1, textShadow: `0 0 50px rgba(16,185,129,0.6)` }}>
          <RollCounter to={2100} prefix="$" startFrame={5} durationFrames={55} />
        </div>
        <div style={{ fontSize: 18, color: "rgba(16,185,129,0.5)", fontFamily: FONT.family, marginTop: 8, fontStyle: "italic" }}>
          Not estimated. Actual bookings traced to outreach.
        </div>

        {/* Attribution chain */}
        <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontFamily: FONT.family, flexWrap: "wrap" }}>
          {["Text sent", "→", "Link opened", "→", "Booking confirmed"].map((s, i) => (
            <span key={i} style={{ color: i % 2 === 0 ? COLORS.teal : COLORS.dashMuted, fontWeight: i % 2 === 0 ? FONT.semiBold : FONT.regular, textShadow: i % 2 === 0 ? `0 0 12px rgba(56,178,172,0.4)` : "none" }}>
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Right: Bar chart */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 16, color: COLORS.dashMuted, fontFamily: FONT.family, marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>
          Daily attribution trend
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 100 }}>
          {dailyData.map((val, i) => {
            const barProgress = interpolate(frame, [i * 5 + 5, i * 5 + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const height = (val / maxVal) * 100 * barProgress;
            const isLast = i === dailyData.length - 1;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    width: "100%",
                    height,
                    background: isLast
                      ? `linear-gradient(180deg, ${COLORS.tealLight}, ${COLORS.teal})`
                      : "rgba(56,178,172,0.25)",
                    borderRadius: "4px 4px 0 0",
                    boxShadow: isLast ? `0 0 20px rgba(56,178,172,0.4)` : "none",
                  }}
                />
                <div style={{ fontSize: 13, color: COLORS.dashMuted, fontFamily: FONT.family }}>
                  {["M", "T", "W", "T", "F", "S", "S"][i]}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Big proof card — 43 / 21 / $0
const ProofCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const delay = 7 * fps;
  const appear = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 14, stiffness: 80, mass: 1.2 } });
  const opacity = interpolate(appear, [0, 1], [0, 1]);
  const scale = interpolate(appear, [0, 1], [0.9, 1]);

  const stats = [
    { value: 43, display: "43", label: "Appointments", sub: "booked", color: COLORS.teal },
    { value: 21, display: "21", label: "Days", sub: "total", color: COLORS.tealLight },
    { value: 0, display: "$0", label: "Ad Spend", sub: "no new leads", color: COLORS.dashGreen },
  ];

  const tealPulse = 0.6 + Math.sin(frame * 0.08) * 0.25;

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        background: "linear-gradient(135deg, rgba(56,178,172,0.08), rgba(56,178,172,0.03))",
        border: `1px solid rgba(56,178,172,${0.15 + tealPulse * 0.1})`,
        borderRadius: 18,
        padding: "32px 40px",
        position: "relative",
        overflow: "hidden",
        boxShadow: `0 0 80px rgba(56,178,172,${tealPulse * 0.1})`,
      }}
    >
      {/* Top glow line */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, rgba(56,178,172,${tealPulse}), transparent)` }} />

      <ScreenFlash triggerFrame={delay + 2} color="rgba(56,178,172,0.06)" />

      <div style={{ fontSize: 18, color: COLORS.dashMuted, fontFamily: FONT.family, textTransform: "uppercase", letterSpacing: 2, marginBottom: 24, textAlign: "center" }}>
        Real clinic · First reactivation campaign
      </div>

      <div style={{ display: "flex" }}>
        {stats.map((s, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              textAlign: "center",
              padding: "24px 20px",
              background: i === 1 ? "rgba(56,178,172,0.07)" : "transparent",
              borderRadius: 12,
              borderRight: i < 2 ? "1px solid rgba(255,255,255,0.05)" : "none",
            }}
          >
            <div
              style={{
                fontSize: 96,
                fontWeight: FONT.bold,
                color: s.color,
                fontFamily: FONT.family,
                letterSpacing: -4,
                lineHeight: 1,
                textShadow: `0 0 50px ${s.color}60`,
              }}
            >
              {s.display}
            </div>
            <div style={{ fontSize: 24, fontWeight: FONT.semiBold, color: COLORS.white, fontFamily: FONT.family, marginTop: 10 }}>
              {s.label}
            </div>
            <div style={{ fontSize: 18, color: COLORS.dashMuted, fontFamily: FONT.family, marginTop: 4 }}>
              {s.sub}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 24,
          paddingTop: 20,
          borderTop: "1px solid rgba(56,178,172,0.1)",
          textAlign: "center",
          fontSize: 20,
          color: "rgba(255,255,255,0.4)",
          fontFamily: FONT.family,
          fontStyle: "italic",
          opacity: interpolate(frame, [delay + 20, delay + 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        From their{" "}
        <span style={{ color: COLORS.teal, fontWeight: FONT.semiBold, fontStyle: "normal", textShadow: `0 0 20px rgba(56,178,172,0.5)` }}>
          existing patient list
        </span>{" "}
        — zero new leads, zero ad budget
      </div>
    </div>
  );
};

export const ProofScene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{ background: "linear-gradient(160deg, #050E0A 0%, #08100E 100%)", overflow: "hidden" }}
    >
      <Audio src={staticFile("vo/proof.mp3")} />
      <Orb x={20} y={20} size={400} color="rgba(16,185,129,0.06)" speed={0.5} />
      <Orb x={80} y={80} size={350} color="rgba(56,178,172,0.05)" speed={0.8} delay={20} />
      <ParticleField count={20} color="rgba(16,185,129,0.7)" opacity={0.35} />
      <GrainOverlay opacity={0.03} />
      <Vignette strength={0.6} />

      <LightStreak y={20} color="rgba(16,185,129,0.3)" delay={0} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "50px 100px",
          gap: 28,
        }}
      >
        {/* Header */}
        <div style={{ opacity: interpolate(frame, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <div style={{ fontSize: 18, color: COLORS.teal, fontFamily: FONT.family, fontWeight: FONT.semiBold, textTransform: "uppercase", letterSpacing: 3, marginBottom: 6, textShadow: `0 0 20px rgba(56,178,172,0.5)` }}>
            Proof
          </div>
          <div style={{ fontSize: 56, fontWeight: FONT.bold, color: COLORS.white, fontFamily: FONT.family, letterSpacing: -2, lineHeight: 1.1, textShadow: "0 4px 40px rgba(255,255,255,0.1)" }}>
            Not projections. Actual bookings.
          </div>
          <div style={{ fontSize: 24, color: "rgba(255,255,255,0.35)", fontFamily: FONT.family, marginTop: 6 }}>
            Traced back to the exact touchpoint that caused them.
          </div>
          <div style={{ marginTop: 12 }}>
            <GlowLine color={COLORS.dashGreen} delay={8} />
          </div>
        </div>

        <AttributionBanner />
        <ProofCard />
      </div>
    </AbsoluteFill>
  );
};
