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
import { DashboardShell, PatientRow } from "../components/Dashboard";
import {
  Vignette,
  GrainOverlay,
  Orb,
  ParticleField,
  ScreenFlash,
  GlowLine,
  RollCounter,
} from "../components/FX";

// Revenue at risk header
const RevenueAtRiskHeader: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  const opacity = interpolate(appear, [0, 1], [0, 1]);
  const y = interpolate(appear, [0, 1], [30, 0]);

  return (
    <div style={{ opacity, transform: `translateY(${y}px)`, display: "flex", gap: 16 }}>
      {/* Revenue at Risk */}
      <div
        style={{
          flex: 1,
          background: "linear-gradient(135deg, rgba(239,68,68,0.1), rgba(239,68,68,0.04))",
          border: "1px solid rgba(239,68,68,0.25)",
          borderRadius: 14,
          padding: "20px 24px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, transparent, #EF4444, transparent)" }} />
        <div style={{ fontSize: 16, color: COLORS.dashMuted, fontFamily: FONT.family, textTransform: "uppercase", letterSpacing: 1.5 }}>
          Revenue at Risk
        </div>
        <div style={{ fontSize: 52, fontWeight: FONT.bold, color: COLORS.dashRed, fontFamily: FONT.family, letterSpacing: -2, marginTop: 6, lineHeight: 1, textShadow: "0 0 40px rgba(239,68,68,0.5)" }}>
          <RollCounter to={38400} prefix="$" startFrame={5} durationFrames={50} />
        </div>
        <div style={{ fontSize: 16, color: "rgba(239,68,68,0.5)", fontFamily: FONT.family, marginTop: 6 }}>
          In your database — unworked
        </div>
      </div>

      {/* Patients needing action */}
      <div
        style={{
          flex: 1,
          background: "linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.04))",
          border: "1px solid rgba(245,158,11,0.25)",
          borderRadius: 14,
          padding: "20px 24px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, transparent, #F59E0B, transparent)" }} />
        <div style={{ fontSize: 16, color: COLORS.dashMuted, fontFamily: FONT.family, textTransform: "uppercase", letterSpacing: 1.5 }}>
          Patients Needing Action
        </div>
        <div style={{ fontSize: 52, fontWeight: FONT.bold, color: COLORS.dashAmber, fontFamily: FONT.family, letterSpacing: -2, marginTop: 6, lineHeight: 1, textShadow: "0 0 40px rgba(245,158,11,0.5)" }}>
          <RollCounter to={47} startFrame={5} durationFrames={40} />
        </div>
        <div style={{ fontSize: 16, color: "rgba(245,158,11,0.5)", fontFamily: FONT.family, marginTop: 6 }}>
          Past their treatment window
        </div>
      </div>
    </div>
  );
};

// Run Today's List button
const RunButton: React.FC<{ visible: boolean }> = ({ visible }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({ frame: Math.max(0, frame - 18 * fps), fps, config: { damping: 16, stiffness: 100 } });
  const opacity = visible ? interpolate(appear, [0, 1], [0, 1]) : 0;

  const isClicked = frame >= 22 * fps;
  const isSuccess = frame >= 23 * fps;

  // Glow pulse on success
  const successGlow = isSuccess
    ? 0.5 + Math.sin((frame - 23 * fps) * 0.15) * 0.3
    : 0;

  return (
    <div style={{ opacity, display: "flex", flexDirection: "column", gap: 14 }}>
      <ScreenFlash triggerFrame={22 * fps} color="rgba(16,185,129,0.1)" />

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 16, alignItems: "center" }}>
        <div
          style={{
            padding: "18px 44px",
            background: isSuccess
              ? `linear-gradient(135deg, ${COLORS.dashGreen}, #059669)`
              : `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDark})`,
            borderRadius: 12,
            fontSize: 20,
            fontWeight: FONT.bold,
            color: "#fff",
            fontFamily: FONT.family,
            transform: `scale(${isClicked && !isSuccess ? 0.95 : 1})`,
            boxShadow: isSuccess
              ? `0 0 40px rgba(16,185,129,${successGlow}), 0 8px 32px rgba(16,185,129,0.4)`
              : `0 8px 32px rgba(56,178,172,0.35)`,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          {isSuccess ? (
            <>
              <span style={{ fontSize: 22 }}>✓</span>
              <span>Sent — 12 patients · $5,400</span>
            </>
          ) : (
            <>
              <span style={{ fontSize: 18 }}>▶</span>
              <span>Run Today's List</span>
            </>
          )}
        </div>
      </div>

      {isSuccess && (
        <div
          style={{
            opacity: interpolate(frame, [23 * fps, 23 * fps + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            background: "rgba(16,185,129,0.07)",
            border: "1px solid rgba(16,185,129,0.2)",
            borderRadius: 10,
            padding: "14px 20px",
            fontSize: 18,
            color: COLORS.dashGreen,
            fontFamily: FONT.family,
            textAlign: "right",
            textShadow: "0 0 20px rgba(16,185,129,0.4)",
          }}
        >
          12 personalized texts staggered over the next hour — reads like a real check-in, not a blast
        </div>
      )}
    </div>
  );
};

export const MoneyListScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const patients = [
    { rank: 1, name: "Sarah M.", service: "HA Fillers", value: "$650", score: "Likely" as const, daysAgo: 285, delay: 5 * fps, highlight: true },
    { rank: 2, name: "Emma R.", service: "Botox 40u", value: "$450", score: "Likely" as const, daysAgo: 91, delay: 5 * fps + 12 },
    { rank: 3, name: "Lisa W.", service: "Laser Resurfacing", value: "$520", score: "Likely" as const, daysAgo: 38, delay: 5 * fps + 24 },
    { rank: 4, name: "Jennifer K.", service: "PRP Treatment", value: "$390", score: "Possible" as const, daysAgo: 52, delay: 5 * fps + 36 },
    { rank: 5, name: "Michelle P.", service: "Botox 20u", value: "$280", score: "Possible" as const, daysAgo: 78, delay: 5 * fps + 48 },
    { rank: 6, name: "Amanda T.", service: "Chemical Peel", value: "$320", score: "Possible" as const, daysAgo: 44, delay: 5 * fps + 60 },
  ];

  return (
    <AbsoluteFill
      style={{ background: "linear-gradient(160deg, #080D14 0%, #0D1020 100%)", overflow: "hidden" }}
    >
      <Audio src={staticFile("vo/money-list.mp3")} />
      <Orb x={85} y={15} size={360} color="rgba(56,178,172,0.06)" speed={0.6} />
      <Orb x={10} y={85} size={280} color="rgba(245,158,11,0.04)" speed={0.9} delay={20} />
      <ParticleField count={16} color="rgba(56,178,172,0.6)" opacity={0.3} />
      <GrainOverlay opacity={0.03} />
      <Vignette strength={0.6} />

      <div style={{ position: "absolute", inset: "50px 70px" }}>
        <DashboardShell tab="Retention Center">
          <RevenueAtRiskHeader />

          {/* Sub-tabs */}
          <div style={{ display: "flex", gap: 2, borderBottom: `1px solid rgba(255,255,255,0.06)`, flexShrink: 0, marginTop: -8 }}>
            {["Daily Money List", "Rebooking", "Lead Follow-Up"].map((t, i) => (
              <div key={t} style={{ padding: "10px 18px", fontSize: 16, fontFamily: FONT.family, fontWeight: i === 0 ? FONT.semiBold : FONT.regular, color: i === 0 ? COLORS.teal : COLORS.dashMuted, borderBottom: i === 0 ? `2px solid ${COLORS.teal}` : "2px solid transparent" }}>
                {t}
              </div>
            ))}
          </div>

          {/* Column headers */}
          <div
            style={{
              opacity: interpolate(frame, [4.5 * fps, 5 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "0 20px",
              fontSize: 15,
              color: COLORS.dashMuted,
              fontFamily: FONT.family,
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            <div style={{ width: 36 }}>#</div>
            <div style={{ flex: 1 }}>Patient · Service</div>
            <div style={{ width: 80 }}>Score</div>
            <div style={{ width: 70, textAlign: "right" }}>Value</div>
            <div style={{ width: 80 }} />
          </div>

          {/* Patient rows */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, overflow: "hidden" }}>
            {patients.map((p) => (
              <PatientRow key={p.rank} animDelay={p.delay} {...p} />
            ))}
          </div>

          {/* Run button */}
          <RunButton visible={frame >= 18 * fps} />
        </DashboardShell>
      </div>

      {/* Accent glow line at bottom when success */}
      {frame >= 23 * fps && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 3,
            background: `linear-gradient(90deg, transparent 0%, ${COLORS.dashGreen} 30%, ${COLORS.dashGreen} 70%, transparent 100%)`,
            opacity: interpolate(frame, [23 * fps, 23 * fps + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            boxShadow: `0 0 20px ${COLORS.dashGreen}`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
