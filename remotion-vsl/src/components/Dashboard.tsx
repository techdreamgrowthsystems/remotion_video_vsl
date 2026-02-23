import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT } from "../constants";
import { ScanLines, PulseBorder } from "./FX";

// ── Money Strip ───────────────────────────────────────────────
interface MoneyStripProps {
  bookings?: number;
  calls?: number;
  rate?: string;
  revenue?: string;
  animDelay?: number;
}

export const MoneyStrip: React.FC<MoneyStripProps> = ({
  bookings = 7,
  calls = 42,
  rate = "16%",
  revenue = "$2,100",
  animDelay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({
    frame: Math.max(0, frame - animDelay),
    fps,
    config: { damping: 16, stiffness: 90, mass: 0.9 },
  });

  const y = interpolate(appear, [0, 1], [30, 0]);
  const opacity = interpolate(appear, [0, 1], [0, 1]);

  const stats = [
    { label: "AI Bookings", value: String(bookings), color: COLORS.teal, icon: "🤖", glow: COLORS.teal },
    { label: "Calls Captured", value: String(calls), color: COLORS.dashGreen, icon: "📞", glow: COLORS.dashGreen },
    { label: "Booking Rate", value: rate, color: COLORS.goldGlow, icon: "📈", glow: COLORS.gold },
    { label: "Revenue Impacted", value: revenue, color: COLORS.tealLight, icon: "💰", glow: COLORS.teal },
  ];

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${y}px)`,
        display: "flex",
        gap: 2,
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      {stats.map((stat, i) => {
        const cardAppear = spring({
          frame: Math.max(0, frame - animDelay - i * 8),
          fps,
          config: { damping: 18, stiffness: 110 },
        });
        const cardScale = interpolate(cardAppear, [0, 1], [0.85, 1]);
        return (
          <div
            key={i}
            style={{
              flex: 1,
              background: `linear-gradient(145deg, ${COLORS.dashCard} 0%, #16202E 100%)`,
              padding: "24px 22px",
              display: "flex",
              flexDirection: "column",
              gap: 6,
              position: "relative",
              transform: `scale(${cardScale})`,
              border: `1px solid rgba(255,255,255,0.06)`,
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            {/* Top accent line */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 2,
                background: `linear-gradient(90deg, transparent, ${stat.glow}, transparent)`,
                opacity: 0.8,
              }}
            />
            <div
              style={{
                fontSize: 17,
                color: COLORS.dashMuted,
                fontFamily: FONT.family,
                fontWeight: FONT.medium,
                textTransform: "uppercase",
                letterSpacing: 1,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span style={{ fontSize: 20 }}>{stat.icon}</span>
              {stat.label}
            </div>
            <div
              style={{
                fontSize: 44,
                fontWeight: FONT.bold,
                color: stat.color,
                fontFamily: FONT.family,
                letterSpacing: -1,
                lineHeight: 1,
                textShadow: `0 0 30px ${stat.glow}80`,
              }}
            >
              {stat.value}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ── Patient Row ───────────────────────────────────────────────
interface PatientRowProps {
  rank: number;
  name: string;
  service: string;
  value: string;
  score: "Likely" | "Possible";
  daysAgo: number;
  isMoon?: boolean;
  animDelay?: number;
  highlight?: boolean;
}

export const PatientRow: React.FC<PatientRowProps> = ({
  rank,
  name,
  service,
  value,
  score,
  daysAgo,
  isMoon = false,
  animDelay = 0,
  highlight = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({
    frame: Math.max(0, frame - animDelay),
    fps,
    config: { damping: 18, stiffness: 100 },
  });

  const x = interpolate(appear, [0, 1], [-40, 0]);
  const opacity = interpolate(appear, [0, 1], [0, 1]);

  const scoreColor = score === "Likely" ? COLORS.dashGreen : COLORS.dashAmber;
  const scoreBg = score === "Likely" ? "rgba(16,185,129,0.15)" : "rgba(245,158,11,0.15)";

  return (
    <div
      style={{
        opacity,
        transform: `translateX(${x}px)`,
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "16px 20px",
        background: highlight
          ? "rgba(56,178,172,0.06)"
          : `linear-gradient(90deg, ${COLORS.dashCard} 0%, #16202E 100%)`,
        borderRadius: 10,
        border: `1px solid ${highlight ? "rgba(56,178,172,0.2)" : "rgba(255,255,255,0.05)"}`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Left accent */}
      {highlight && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 3,
            background: `linear-gradient(180deg, ${COLORS.teal}, ${COLORS.tealDark})`,
            borderRadius: "3px 0 0 3px",
          }}
        />
      )}

      {/* Rank */}
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: "50%",
          background: "rgba(56,178,172,0.12)",
          border: "1px solid rgba(56,178,172,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 15,
          fontWeight: FONT.bold,
          color: COLORS.teal,
          fontFamily: FONT.family,
          flexShrink: 0,
        }}
      >
        {rank}
      </div>

      {/* Name + service */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 18,
            fontWeight: FONT.semiBold,
            color: COLORS.dashText,
            fontFamily: FONT.family,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          {name}
          {isMoon && <span style={{ fontSize: 14, opacity: 0.7 }}>🌙</span>}
        </div>
        <div
          style={{
            fontSize: 15,
            color: COLORS.dashMuted,
            fontFamily: FONT.family,
            marginTop: 2,
          }}
        >
          {service} · {daysAgo}d ago
        </div>
      </div>

      {/* Score badge */}
      <div
        style={{
          background: scoreBg,
          border: `1px solid ${scoreColor}50`,
          borderRadius: 8,
          padding: "5px 14px",
          fontSize: 14,
          fontWeight: FONT.semiBold,
          color: scoreColor,
          fontFamily: FONT.family,
          flexShrink: 0,
          textShadow: `0 0 12px ${scoreColor}80`,
        }}
      >
        {score}
      </div>

      {/* Value */}
      <div
        style={{
          fontSize: 22,
          fontWeight: FONT.bold,
          color: COLORS.dashGreen,
          fontFamily: FONT.family,
          flexShrink: 0,
          minWidth: 72,
          textAlign: "right",
          textShadow: `0 0 16px rgba(16,185,129,0.5)`,
        }}
      >
        {value}
      </div>

      {/* Send button */}
      <div
        style={{
          background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDark})`,
          borderRadius: 8,
          padding: "8px 20px",
          fontSize: 15,
          fontWeight: FONT.semiBold,
          color: "#fff",
          fontFamily: FONT.family,
          flexShrink: 0,
          boxShadow: `0 4px 16px rgba(56,178,172,0.3)`,
        }}
      >
        Send
      </div>
    </div>
  );
};

// ── Dashboard Shell ───────────────────────────────────────────
interface DashboardShellProps {
  children: React.ReactNode;
  tab?: string;
  animDelay?: number;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  children,
  tab = "Dashboard",
  animDelay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({
    frame: Math.max(0, frame - animDelay),
    fps,
    config: { damping: 20, stiffness: 80, mass: 1.2 },
  });

  const opacity = interpolate(appear, [0, 1], [0, 1]);
  const y = interpolate(appear, [0, 1], [40, 0]);
  const scale = interpolate(appear, [0, 1], [0.97, 1]);

  const tabs = ["Dashboard", "Retention Center", "AI Calls", "Analytics"];

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${y}px) scale(${scale})`,
        width: "100%",
        height: "100%",
        background: `linear-gradient(160deg, #0D1117 0%, #0A0F1A 100%)`,
        borderRadius: 20,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        border: `1px solid rgba(255,255,255,0.08)`,
        boxShadow:
          "0 50px 150px rgba(0,0,0,0.7), 0 0 0 1px rgba(56,178,172,0.05), inset 0 1px 0 rgba(255,255,255,0.05)",
        position: "relative",
      }}
    >
      {/* Scan lines overlay */}
      <ScanLines opacity={0.04} />

      {/* Top bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "14px 24px",
          background: "rgba(0,0,0,0.4)",
          borderBottom: `1px solid rgba(255,255,255,0.06)`,
          flexShrink: 0,
          backdropFilter: "blur(10px)",
        }}
      >
        {/* Traffic lights */}
        {["#FF5F57", "#FFBD2E", "#28CA41"].map((c) => (
          <div
            key={c}
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: c,
              boxShadow: `0 0 8px ${c}80`,
            }}
          />
        ))}
        <div style={{ flex: 1 }} />
        {/* Brand */}
        <div
          style={{
            fontSize: 18,
            fontWeight: FONT.bold,
            color: COLORS.teal,
            fontFamily: FONT.family,
            letterSpacing: 3,
            textShadow: `0 0 20px ${COLORS.teal}60`,
          }}
        >
          CEVLARA
        </div>
        <div style={{ flex: 1 }} />
        {/* Clinic label */}
        <div
          style={{
            fontSize: 15,
            color: COLORS.dashMuted,
            fontFamily: FONT.family,
          }}
        >
          Your Med Spa · Live
        </div>
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: COLORS.dashGreen,
            marginLeft: 6,
            boxShadow: `0 0 10px ${COLORS.dashGreen}`,
            animation: "none",
          }}
        />
      </div>

      {/* Nav tabs */}
      <div
        style={{
          display: "flex",
          borderBottom: `1px solid rgba(255,255,255,0.06)`,
          background: "rgba(0,0,0,0.2)",
          flexShrink: 0,
        }}
      >
        {tabs.map((t) => (
          <div
            key={t}
            style={{
              padding: "13px 24px",
              fontSize: 16,
              fontFamily: FONT.family,
              fontWeight: t === tab ? FONT.semiBold : FONT.regular,
              color: t === tab ? COLORS.teal : COLORS.dashMuted,
              borderBottom: t === tab ? `2px solid ${COLORS.teal}` : "2px solid transparent",
              cursor: "pointer",
              textShadow: t === tab ? `0 0 16px ${COLORS.teal}60` : "none",
            }}
          >
            {t}
          </div>
        ))}
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          overflow: "hidden",
          padding: 24,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {children}
      </div>
    </div>
  );
};
