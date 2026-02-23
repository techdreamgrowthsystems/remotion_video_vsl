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
import { COLORS, FONT, FPS } from "../constants";
import {
  Vignette,
  GrainOverlay,
  Orb,
  ParticleField,
  GlowLine,
  LightStreak,
  ScreenFlash,
  PulseBorder,
} from "../components/FX";

export const CTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 1: objection killer (0–5s)
  const objOpacity = interpolate(frame, [0, 14, 4.2 * fps, 5.0 * fps], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phase 2: CTA (5s+)
  const ctaDelay = 5 * fps;
  const ctaAppear = spring({ frame: Math.max(0, frame - ctaDelay), fps, config: { damping: 20, stiffness: 75, mass: 1.2 } });
  const ctaOpacity = interpolate(ctaAppear, [0, 1], [0, 1]);
  const ctaY = interpolate(ctaAppear, [0, 1], [50, 0]);

  // Button pulsing glow after 12s
  const btnPulse = frame >= 12 * fps
    ? 1 + Math.sin((frame - 12 * fps) * 0.12) * 0.04
    : 1;
  const btnGlowOpacity = frame >= 12 * fps
    ? 0.3 + Math.sin((frame - 12 * fps) * 0.12) * 0.15
    : 0.3;

  const btnDelay = ctaDelay + 12;
  const btnAppear = spring({ frame: Math.max(0, frame - btnDelay), fps, config: { damping: 16, stiffness: 100 } });
  const btnOpacity = interpolate(btnAppear, [0, 1], [0, 1]);
  const btnScale = interpolate(btnAppear, [0, 1], [0.85, 1]);

  const btn2Appear = spring({ frame: Math.max(0, frame - btnDelay - 12), fps, config: { damping: 16, stiffness: 100 } });
  const btn2Opacity = interpolate(btn2Appear, [0, 1], [0, 1]);
  const btn2Scale = interpolate(btn2Appear, [0, 1], [0.85, 1]);

  const subtextDelay = btnDelay + 25;
  const subtextOpacity = interpolate(frame, [subtextDelay, subtextDelay + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const checklistItems = [
    "No platform switch required",
    "We plug into your existing workflow",
    "Setup done for you",
  ];

  // Teal ambient grows over time (bright ending)
  const ambientGrow = interpolate(frame, [ctaDelay, 18 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ background: `linear-gradient(160deg, #05101A 0%, #080E18 100%)`, overflow: "hidden" }}
    >
      {/* Orbs — bigger, brighter for the payoff */}
      <Audio src={staticFile("vo/cta.mp3")} />
      <Orb x={50} y={50} size={600} color={`rgba(56,178,172,${ambientGrow * 0.1})`} speed={0.3} />
      <Orb x={20} y={30} size={300} color="rgba(56,178,172,0.04)" speed={0.7} delay={10} />
      <Orb x={80} y={70} size={250} color="rgba(56,178,172,0.04)" speed={0.9} delay={25} />
      <ParticleField count={24} color="rgba(56,178,172,0.8)" opacity={ambientGrow * 0.5} />
      <GrainOverlay opacity={0.03} />
      <Vignette strength={0.55} />

      <LightStreak y={35} color="rgba(56,178,172,0.2)" delay={ctaDelay + 5} />
      <LightStreak y={65} color="rgba(56,178,172,0.15)" delay={ctaDelay + 25} />
      <ScreenFlash triggerFrame={ctaDelay} color="rgba(56,178,172,0.06)" />

      {/* ── OBJECTION KILLER (0–5s) ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: objOpacity,
          padding: "0 180px",
          flexDirection: "column",
          gap: 28,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 58,
            fontWeight: FONT.bold,
            color: COLORS.white,
            fontFamily: FONT.family,
            letterSpacing: -1.5,
            lineHeight: 1.3,
            textShadow: "0 4px 40px rgba(255,255,255,0.12)",
          }}
        >
          We're not replacing your CRM
          <br />
          or booking system.
        </div>

        <GlowLine color={COLORS.teal} delay={10} width="300px" />

        <div
          style={{
            fontSize: 32,
            color: "rgba(255,255,255,0.45)",
            fontFamily: FONT.family,
            lineHeight: 1.6,
            maxWidth: 820,
          }}
        >
          We plug into your existing workflow — no platform switch required — and your calls and patient list get worked automatically.
        </div>

        {/* Existing tool logos */}
        <div style={{ display: "flex", gap: 16, alignItems: "center", justifyContent: "center", opacity: 0.35, flexWrap: "wrap" }}>
          {["GHL", "Zenoti", "MindBody", "Jane App", "OptiMantra"].map((name) => (
            <div
              key={name}
              style={{
                fontSize: 15,
                fontFamily: FONT.family,
                color: COLORS.dashMuted,
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8,
                padding: "8px 16px",
              }}
            >
              {name}
            </div>
          ))}
        </div>
      </div>

      {/* ── CTA SCREEN (5s+) ── */}
      <div
        style={{
          opacity: ctaOpacity,
          transform: `translateY(${ctaY}px)`,
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          {/* Wordmark */}
          <div
            style={{
              fontSize: 64,
              fontWeight: FONT.bold,
              color: COLORS.white,
              fontFamily: FONT.family,
              letterSpacing: 8,
              textTransform: "uppercase",
              textShadow: "0 4px 40px rgba(255,255,255,0.1)",
            }}
          >
            <span style={{ color: COLORS.teal, textShadow: `0 0 40px rgba(56,178,172,0.7)` }}>C</span>evlara
          </div>

          <GlowLine color={COLORS.teal} delay={ctaDelay + 2} width="80px" />

          <div
            style={{
              fontSize: 22,
              color: "rgba(255,255,255,0.3)",
              fontFamily: FONT.family,
              letterSpacing: 5,
              textTransform: "uppercase",
              fontWeight: FONT.medium,
            }}
          >
            AI Patient Retention
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          {/* Primary */}
          <div
            style={{
              opacity: btnOpacity,
              transform: `scale(${btnScale * btnPulse})`,
              position: "relative",
            }}
          >
            <div
              style={{
                background: `linear-gradient(135deg, ${COLORS.teal} 0%, #2C9E9A 100%)`,
                borderRadius: 16,
                padding: "22px 56px",
                fontSize: 28,
                fontWeight: FONT.bold,
                color: "#fff",
                fontFamily: FONT.family,
                boxShadow: `0 12px 48px rgba(56,178,172,${btnGlowOpacity}), 0 0 80px rgba(56,178,172,${btnGlowOpacity * 0.5})`,
                textAlign: "center",
                letterSpacing: -0.5,
              }}
            >
              Get My Revenue Leak Report
            </div>
            {/* Animated border ring */}
            <PulseBorder color={COLORS.teal} delay={btnDelay} borderRadius={16} />
          </div>

          {/* Secondary */}
          <div
            style={{
              opacity: btn2Opacity,
              transform: `scale(${btn2Scale})`,
            }}
          >
            <div
              style={{
                background: "transparent",
                border: `1.5px solid rgba(56,178,172,0.4)`,
                borderRadius: 16,
                padding: "21px 48px",
                fontSize: 26,
                fontWeight: FONT.medium,
                color: "rgba(255,255,255,0.6)",
                fontFamily: FONT.family,
                textAlign: "center",
              }}
            >
              Watch It Work
            </div>
          </div>
        </div>

        {/* Subtext block */}
        <div
          style={{
            opacity: subtextOpacity,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 26, color: "rgba(255,255,255,0.45)", fontFamily: FONT.family }}>
            15-minute audit — leave with your numbers.
          </div>
          <div style={{ fontSize: 22, color: "rgba(255,255,255,0.2)", fontFamily: FONT.family, fontStyle: "italic" }}>
            Even if you never use Cevlara.
          </div>

          <div style={{ marginTop: 10, display: "flex", gap: 28, justifyContent: "center" }}>
            {checklistItems.map((item) => (
              <div
                key={item}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 20,
                  color: "rgba(255,255,255,0.28)",
                  fontFamily: FONT.family,
                }}
              >
                <span style={{ color: COLORS.teal, fontSize: 14, textShadow: `0 0 10px rgba(56,178,172,0.6)` }}>✓</span>
                {item}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 8, fontSize: 24, color: COLORS.teal, fontFamily: FONT.family, letterSpacing: 1, textShadow: `0 0 20px rgba(56,178,172,0.4)` }}>
            cevlara.com/audit
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
