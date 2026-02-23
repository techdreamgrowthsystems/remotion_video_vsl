import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT } from "../constants";

// Ripple ring that expands outward from the phone
const RippleRing: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - delay);
  const period = 55; // repeat every 55 frames
  const localT = t % period;

  const scale = interpolate(localT, [0, period * 0.8], [1, 2.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(localT, [0, period * 0.4, period * 0.8], [0.6, 0.3, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        width: 300,
        height: 600,
        borderRadius: 52,
        border: `2px solid ${COLORS.teal}`,
        transform: `scale(${scale})`,
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

// Missed call animation — red shockwave
const MissedCallFlash: React.FC<{ visible: boolean }> = ({ visible }) => {
  const frame = useCurrentFrame();
  const t = visible ? frame : 0;
  const scale = interpolate(t, [0, 20], [1, 3.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(t, [0, 5, 20], [0, 0.4, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (!visible) return null;
  return (
    <div
      style={{
        position: "absolute",
        width: 290,
        height: 580,
        borderRadius: 48,
        border: `3px solid ${COLORS.redAlert}`,
        transform: `scale(${scale})`,
        opacity,
        pointerEvents: "none",
        boxShadow: `0 0 40px ${COLORS.redAlert}`,
      }}
    />
  );
};

export const PhoneUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phone materializes (0–0:02)
  const phoneAppear = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 100, mass: 1 },
  });

  const phoneOpacity = interpolate(phoneAppear, [0, 1], [0, 1]);
  const phoneScale = interpolate(phoneAppear, [0, 1], [0.8, 1]);

  // Ring pulse (tight, phone-like)
  const ringPhase = (frame % 48) / 48;
  const ringPulse =
    ringPhase < 0.5
      ? interpolate(ringPhase, [0, 0.5], [1, 1.04])
      : interpolate(ringPhase, [0.5, 1], [1.04, 1]);

  // Missed call appears at frame 90 (3s)
  const missedCallOpacity = interpolate(frame, [88, 100], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const screenDim = interpolate(frame, [88, 115], [1, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const missedCallVisible = frame >= 88 && frame < 95;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
      }}
    >
      {/* Outer glow */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Ambient glow behind phone */}
        <div
          style={{
            position: "absolute",
            width: 400,
            height: 700,
            borderRadius: "50%",
            background: `radial-gradient(ellipse, rgba(56,178,172,0.12) 0%, transparent 70%)`,
            transform: `scale(${phoneScale})`,
          }}
        />

        {/* Ripple rings */}
        <div
          style={{
            position: "absolute",
            opacity: phoneOpacity,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <RippleRing delay={0} />
          <RippleRing delay={18} />
          <RippleRing delay={36} />
        </div>

        {/* Missed call shockwave */}
        <MissedCallFlash visible={missedCallVisible} />

        {/* iPhone-style phone */}
        <div
          style={{
            opacity: phoneOpacity,
            transform: `scale(${phoneScale * ringPulse})`,
            width: 300,
            height: 600,
            background: "linear-gradient(170deg, #1C1C2E 0%, #0A0A14 100%)",
            borderRadius: 50,
            border: "2px solid rgba(255,255,255,0.10)",
            boxShadow:
              "0 40px 100px rgba(0,0,0,0.8), 0 0 80px rgba(56,178,172,0.06), inset 0 1px 0 rgba(255,255,255,0.06)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Screen dimming overlay */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "#000",
              opacity: 1 - screenDim,
              borderRadius: 50,
              zIndex: 10,
            }}
          />

          {/* Notch */}
          <div
            style={{
              position: "absolute",
              top: 14,
              width: 120,
              height: 28,
              background: "#000",
              borderRadius: 20,
              zIndex: 11,
            }}
          />

          {/* Screen content */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
              padding: "0 28px",
              width: "100%",
              zIndex: 5,
            }}
          >
            {/* Time */}
            <div
              style={{
                fontSize: 68,
                fontWeight: FONT.bold,
                color: COLORS.white,
                fontFamily: FONT.family,
                letterSpacing: -2,
                lineHeight: 1,
              }}
            >
              7:47
            </div>
            <div
              style={{
                fontSize: 18,
                color: "rgba(255,255,255,0.35)",
                fontFamily: FONT.family,
              }}
            >
              PM
            </div>

            {/* Caller label */}
            <div
              style={{
                fontSize: 15,
                color: "rgba(255,255,255,0.4)",
                fontFamily: FONT.family,
                fontWeight: FONT.medium,
                letterSpacing: 3,
                textTransform: "uppercase",
              }}
            >
              Incoming Call
            </div>

            {/* Caller name */}
            <div
              style={{
                fontSize: 26,
                fontWeight: FONT.semiBold,
                color: COLORS.white,
                fontFamily: FONT.family,
                textAlign: "center",
                lineHeight: 1.3,
              }}
            >
              New Patient Inquiry
            </div>

            {/* Avatar */}
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #38B2AC, #2C7A7B)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 36,
                boxShadow: `0 8px 32px rgba(56,178,172,0.4)`,
              }}
            >
              👤
            </div>

            {/* Action buttons */}
            <div style={{ display: "flex", gap: 48 }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: "50%",
                  background: COLORS.redAlert,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28,
                  boxShadow: `0 6px 24px rgba(229,62,62,0.5)`,
                }}
              >
                📵
              </div>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: "50%",
                  background: "#22C55E",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28,
                  boxShadow: `0 6px 24px rgba(34,197,94,0.5)`,
                }}
              >
                📞
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Missed Call Badge */}
      <div
        style={{
          marginTop: 40,
          opacity: missedCallOpacity,
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: "rgba(229,62,62,0.12)",
          border: "1px solid rgba(229,62,62,0.5)",
          borderRadius: 14,
          padding: "14px 32px",
          boxShadow: `0 0 40px rgba(229,62,62,0.2)`,
        }}
      >
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: COLORS.redAlert,
            boxShadow: `0 0 16px ${COLORS.redAlert}`,
          }}
        />
        <span
          style={{
            color: COLORS.redAlert,
            fontFamily: FONT.family,
            fontWeight: FONT.bold,
            fontSize: 22,
            letterSpacing: 2,
            textTransform: "uppercase",
            textShadow: `0 0 20px rgba(229,62,62,0.6)`,
          }}
        >
          Missed Call
        </span>
      </div>
    </div>
  );
};
