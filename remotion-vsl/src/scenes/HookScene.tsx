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
import { PhoneUI } from "../components/PhoneUI";
import {
  Vignette,
  GrainOverlay,
  Orb,
  ParticleField,
  LightStreak,
  GlowLine,
  RollCounter,
} from "../components/FX";

// Single revenue leak row — big, punchy
const LeakStat: React.FC<{
  label: string;
  value: string;
  delay: number;
  isTotal?: boolean;
}> = ({ label, value, delay, isTotal = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 12, stiffness: 80, mass: 1.1 },
  });
  const y = interpolate(appear, [0, 1], [50, 0]);
  const opacity = interpolate(appear, [0, 1], [0, 1]);
  const scale = interpolate(appear, [0, 1], [0.88, 1]);

  if (isTotal) {
    return (
      <div
        style={{
          opacity,
          transform: `translateY(${y}px) scale(${scale})`,
          marginTop: 8,
          padding: "28px 44px",
          background: "linear-gradient(135deg, rgba(56,178,172,0.12), rgba(56,178,172,0.04))",
          border: `1px solid rgba(56,178,172,0.4)`,
          borderRadius: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 0 60px rgba(56,178,172,0.12)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${COLORS.teal}, transparent)`,
          }}
        />
        <div>
          <div
            style={{
              fontSize: 24,
              color: COLORS.teal,
              fontFamily: FONT.family,
              fontWeight: FONT.semiBold,
              textTransform: "uppercase",
              letterSpacing: 2,
            }}
          >
            Estimated Recoverable — Per Year
          </div>
          <div
            style={{
              fontSize: 18,
              color: "rgba(255,255,255,0.3)",
              fontFamily: FONT.family,
              marginTop: 4,
              fontStyle: "italic",
            }}
          >
            Based on your call volume + rebook rate
          </div>
        </div>
        <div
          style={{
            fontSize: 56,
            fontWeight: FONT.bold,
            color: COLORS.tealLight,
            fontFamily: FONT.family,
            letterSpacing: -2,
            textShadow: `0 0 40px rgba(56,178,172,0.6)`,
          }}
        >
          {value}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${y}px) scale(${scale})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "20px 36px",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: 12,
        width: "100%",
        position: "relative",
      }}
    >
      {/* Red drip dot */}
      <div
        style={{
          position: "absolute",
          left: 16,
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: COLORS.leakRed,
          boxShadow: `0 0 16px ${COLORS.leakRed}, 0 0 32px ${COLORS.leakRed}40`,
        }}
      />
      <div
        style={{
          fontSize: 26,
          color: "rgba(255,255,255,0.6)",
          fontFamily: FONT.family,
          fontWeight: FONT.medium,
          paddingLeft: 24,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 46,
          fontWeight: FONT.bold,
          color: COLORS.leakRed,
          fontFamily: FONT.family,
          letterSpacing: -1,
          textShadow: `0 0 24px rgba(252,64,64,0.5)`,
        }}
      >
        {value}
      </div>
    </div>
  );
};

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneVisible = frame < 5.5 * fps;
  const taglineDelay = 3.0 * fps;
  const statsStart = 5.5 * fps;

  const taglineAppear = spring({
    frame: Math.max(0, frame - taglineDelay),
    fps,
    config: { damping: 14, stiffness: 80 },
  });
  const taglineOpacity = interpolate(taglineAppear, [0, 1], [0, 1]);
  const taglineY = interpolate(taglineAppear, [0, 1], [60, 0]);

  const leaksLabelOpacity = interpolate(
    frame,
    [10.5 * fps, 11.2 * fps],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 30% 30%, #0D1117 0%, #060608 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Voiceover — silence pre-baked for 2.5s phone ring */}
      <Audio src={staticFile("vo/hook.mp3")} />
      {/* ── Ambient orbs ── */}
      <Orb x={15} y={20} size={320} color="rgba(229,62,62,0.07)" speed={0.6} delay={0} />
      <Orb x={85} y={75} size={280} color="rgba(56,178,172,0.05)" speed={0.8} delay={30} />
      <Orb x={70} y={15} size={200} color="rgba(229,62,62,0.04)" speed={1.1} delay={10} />

      {/* Particles — red for problem space */}
      <ParticleField count={22} color="rgba(229,62,62,0.8)" opacity={0.4} />

      {/* Grain */}
      <GrainOverlay opacity={0.04} />

      {/* Vignette */}
      <Vignette strength={0.75} />

      {/* ── PHONE PHASE ── */}
      {phoneVisible && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: interpolate(frame, [4.5 * fps, 5.5 * fps], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <div style={{ width: 440, height: 760 }}>
            <PhoneUI />
          </div>
        </div>
      )}

      {/* ── TAGLINE ── */}
      {frame >= taglineDelay && frame < statsStart + 5 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 140px",
            opacity: interpolate(
              frame,
              [statsStart, statsStart + 8],
              [taglineOpacity, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            ) || taglineOpacity,
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                transform: `translateY(${taglineY}px)`,
                fontSize: 90,
                fontWeight: FONT.bold,
                color: COLORS.white,
                fontFamily: FONT.family,
                letterSpacing: -4,
                lineHeight: 1.15,
                textShadow: "0 4px 40px rgba(255,255,255,0.1)",
              }}
            >
              "She just booked at the
            </div>
            <div
              style={{
                transform: `translateY(${taglineY}px)`,
                fontSize: 90,
                fontWeight: FONT.bold,
                color: COLORS.leakRed,
                fontFamily: FONT.family,
                letterSpacing: -4,
                lineHeight: 1.15,
                textShadow: `0 0 60px rgba(252,64,64,0.5), 0 0 120px rgba(252,64,64,0.25)`,
              }}
            >
              clinic down the street."
            </div>
          </div>
        </div>
      )}

      {/* ── STATS PHASE ── */}
      {frame >= statsStart && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            padding: "0 160px",
          }}
        >
          {/* Section header */}
          <div
            style={{
              opacity: interpolate(frame, [statsStart, statsStart + 18], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
              marginBottom: 8,
              width: "100%",
            }}
          >
            <div
              style={{
                fontSize: 28,
                color: "rgba(255,255,255,0.3)",
                fontFamily: FONT.family,
                fontWeight: FONT.medium,
                textTransform: "uppercase",
                letterSpacing: 5,
              }}
            >
              The Invisible Leak
            </div>
            <GlowLine color={COLORS.leakRed} delay={statsStart + 10} width="50%" />
          </div>

          {/* Light streak FX */}
          <LightStreak y={30} color="rgba(229,62,62,0.4)" delay={statsStart} />

          <LeakStat
            label="After-hours calls → voicemail"
            value="$20,400 / yr"
            delay={statsStart + 5}
          />
          <LeakStat
            label="Leads with no follow-up in 48h"
            value="$15,600 / yr"
            delay={statsStart + 22}
          />
          <LeakStat
            label="Overdue patients not rebooked"
            value="$11,200 / yr"
            delay={statsStart + 39}
          />

          <LeakStat
            label="Estimated recoverable — per year"
            value="$18,400 – $52,600"
            delay={statsStart + 60}
            isTotal
          />

          {/* "Same three leaks. Every clinic." */}
          <div
            style={{
              opacity: leaksLabelOpacity,
              fontSize: 30,
              color: "rgba(255,255,255,0.3)",
              fontFamily: FONT.family,
              fontWeight: FONT.medium,
              fontStyle: "italic",
              letterSpacing: 1,
              marginTop: 4,
            }}
          >
            Same three leaks. Every clinic.
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
