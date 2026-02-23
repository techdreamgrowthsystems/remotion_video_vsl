/**
 * Caption overlay — word-by-word animated subtitle system.
 *
 * Features:
 *  - Each word springs in independently (staggered onset)
 *  - powerWords: gold glow + scale overshoot bounce
 *  - highlight: teal colour (existing substring match)
 *  - align: left / center / right positioning
 *  - slot: bottom (default, above bars) or top (below top bar)
 *  - dramatic: no pill background, larger font + drop-shadow
 *
 * Frame boundaries (absolute):
 *   Hook       0 –  360   VO starts ~75f
 *   Dashboard 360 –  900   VO starts ~495f
 *   MoneyList 900 – 1800   VO starts ~930f
 *   Rebooking 1800 – 2400  VO starts ~1830f
 *   Proof     2400 – 3000  VO starts ~2415f
 *   CTA       3000 – 3600  VO starts ~3000f
 */
import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { FONT } from "../constants";

// ── Data types ────────────────────────────────────────────────

export interface CaptionEntry {
  from: number;
  to: number;
  text: string;
  highlight?: string;          // teal-coloured word-phrase (substring match per word)
  powerWords?: string[];       // gold glow + scale-bounce (exact token, no punctuation)
  align?: "left" | "center" | "right";  // default "center"
  slot?: "bottom" | "top";             // default "bottom"
  dramatic?: boolean;                   // no pill, 36px, drop-shadow
}

// ── Caption timing data (AUTO-SYNCED via generate_captions.py) ──
export const CAPTIONS: CaptionEntry[] = [
  // ── Hook ─────────────────────────────────────────────────
  {
    from: 75, to: 185,
    text: "Someone called your clinic at 7:47 last night.",
    highlight: "7:47", powerWords: ["7:47"],
  },
  {
    from: 186, to: 245,
    text: "Nobody picked up.",
    powerWords: ["Nobody"], dramatic: true,
  },
  {
    from: 246, to: 362,
    text: "By 7:52 — she'd already booked somewhere else.",
    highlight: "already booked", powerWords: ["else"],
    align: "right",
  },

  // ── Dashboard Reveal ──────────────────────────────────────
  {
    from: 496, to: 585,
    text: "This is a real clinic dashboard.",
    powerWords: ["real"], dramatic: true,
  },
  {
    from: 586, to: 677,
    text: "Seven AI bookings this week.",
    highlight: "AI bookings", powerWords: ["Seven"],
  },
  {
    from: 678, to: 760,
    text: "Three of them — after hours.",
    powerWords: ["hours"],
  },
  {
    from: 761, to: 828,
    text: "While the owner was at dinner,",
    highlight: "AI was filling", powerWords: ["dinner"],
    align: "right",
  },
  {
    from: 829, to: 902,
    text: "her AI was filling the schedule.",
    highlight: "AI was filling",
    align: "right",
  },

  // ── Money List ────────────────────────────────────────────
  {
    from: 931, to: 993,
    text: "Forty-seven patients in this",
  },
  {
    from: 994, to: 1072,
    text: "clinic are overdue for treatment.",
    powerWords: ["overdue"],
  },
  {
    from: 1073, to: 1129,
    text: "That's thirty-eight thousand dollars",
    highlight: "thirty-eight thousand", powerWords: ["thirty-eight"],
    dramatic: true,
  },
  {
    from: 1130, to: 1200,
    text: "— sitting in the database, doing nothing.",
  },
  {
    from: 1230, to: 1296,
    text: "The Daily Money List ranks",
    highlight: "Daily Money List", powerWords: ["revenue"],
  },
  {
    from: 1297, to: 1363,
    text: "every one by expected revenue.",
    powerWords: ["revenue"],
  },
  {
    from: 1364, to: 1438,
    text: "Not alphabetically.",
  },
  {
    from: 1439, to: 1497,
    text: "By revenue.",
    powerWords: ["revenue"], dramatic: true,
  },
  {
    from: 1498, to: 1556,
    text: "One click.",
    powerWords: ["One"], dramatic: true,
  },
  {
    from: 1557, to: 1714,
    text: "Twelve personalized texts — staggered like a real check-in,",
    highlight: "real check-in",
    align: "right",
  },
  {
    from: 1715, to: 1748,
    text: "not a blast.",
  },
  {
    from: 1749, to: 1801,
    text: "Done.",
    powerWords: ["Done"], dramatic: true,
  },

  // ── Rebooking Engine ──────────────────────────────────────
  {
    from: 1830, to: 1913,
    text: "This isn't generic reminders.",
    powerWords: ["generic"],
  },
  {
    from: 1914, to: 2056,
    text: "We built rebooking windows for 150 med spa services.",
    highlight: "rebooking windows",
  },
  {
    from: 2057, to: 2108,
    text: "From FDA labels and clinical data.",
    highlight: "FDA labels",
  },
  {
    from: 2109, to: 2208,
    text: "Your Botox patient at day seventy-five.",
    highlight: "day seventy-five", powerWords: ["seventy-five"],
    dramatic: true, slot: "top",
  },
  {
    from: 2209, to: 2270,
    text: "That's when she's ready.",
    powerWords: ["ready"], dramatic: true,
  },
  {
    from: 2271, to: 2401,
    text: "Not day thirty. Not day one-twenty.",
    powerWords: ["thirty"],
  },

  // ── Proof ─────────────────────────────────────────────────
  {
    from: 2415, to: 2499,
    text: "Those texts turn into bookings — right here.",
    powerWords: ["bookings"],
  },
  {
    from: 2500, to: 2603,
    text: "Twenty-one hundred dollars in attributed revenue this week.",
    highlight: "Twenty-one hundred", powerWords: ["Twenty-one"],
    dramatic: true,
  },
  {
    from: 2604, to: 2653,
    text: "Not estimates.",
    powerWords: ["estimates"],
  },
  {
    from: 2654, to: 2758,
    text: "Actual appointments, traced to the outreach that caused them.",
    powerWords: ["Actual"], dramatic: true, slot: "top",
  },
  {
    from: 2759, to: 2889,
    text: "One clinic. Forty-three appointments in twenty-one days.",
    powerWords: ["Forty-three"], dramatic: true,
  },
  {
    from: 2890, to: 2943,
    text: "Zero ad spend.",
    highlight: "Zero ad spend", powerWords: ["Zero"],
  },
  {
    from: 2944, to: 3002,
    text: "Zero new leads.",
    powerWords: ["Zero"],
  },

  // ── CTA ───────────────────────────────────────────────────
  {
    from: 3000, to: 3123,
    text: "We plug into your existing workflow — no platform switch.",
    powerWords: ["no"],
  },
  {
    from: 3124, to: 3236,
    text: "Your calls and patient list get worked automatically.",
    powerWords: ["automatically"],
  },
  {
    from: 3237, to: 3305,
    text: "Book the Revenue Audit.",
    highlight: "Revenue Audit", powerWords: ["Revenue", "Audit"],
    dramatic: true,
  },
  {
    from: 3306, to: 3454,
    text: "Fifteen minutes — we'll show you the exact leaks.",
    powerWords: ["exact"],
  },
  {
    from: 3455, to: 3539,
    text: "Even if you never use Cevlara.",
    powerWords: ["never"], align: "right",
  },
  {
    from: 3540, to: 3601,
    text: "Link's below.",
    powerWords: ["Link"], dramatic: true,
  },
];

// ── Word token ────────────────────────────────────────────────

const WordToken: React.FC<{
  word: string;
  localFrame: number;
  fps: number;
  isHighlight: boolean;
  isPower: boolean;
  isDramatic: boolean;
}> = ({ word, localFrame, fps, isHighlight, isPower, isDramatic }) => {
  const springCfg = isPower
    ? { damping: 11, stiffness: 420, mass: 0.45 }
    : { damping: 18, stiffness: 280, mass: 0.62 };

  const progress = spring({ frame: localFrame, fps, config: springCfg });

  const opacity   = interpolate(progress, [0, 1], [0, 1]);
  const yShift    = interpolate(progress, [0, 1], [20, 0]);

  // Power words: overshoot scale (1.0 → 1.18 → 0.94 → 1.0)
  const scale = isPower
    ? interpolate(progress, [0, 0.55, 0.78, 1.0], [0.65, 1.18, 0.94, 1.0])
    : interpolate(progress, [0, 1], [0.7, 1.0]);

  const color = isHighlight
    ? "#4FD1C5"
    : isPower
      ? (isDramatic ? "#FFFFFF" : "#F6D860")
      : "rgba(255,255,255,0.92)";

  const glow = isHighlight
    ? "0 0 18px rgba(79,209,197,0.65)"
    : isPower
      ? "0 0 30px rgba(246,216,96,0.75), 0 0 60px rgba(246,216,96,0.3)"
      : isDramatic
        ? "0 2px 10px rgba(0,0,0,0.9)"
        : "none";

  return (
    <span
      style={{
        display: "inline-block",
        opacity,
        transform: `translateY(${yShift}px) scale(${scale})`,
        color,
        fontWeight: isPower || isHighlight ? 700 : 500,
        textShadow: glow,
        fontSize: isDramatic ? 52 : 36,
        fontFamily: FONT.family,
        lineHeight: 1.35,
        letterSpacing: isDramatic ? -0.5 : 0.2,
        marginRight: isDramatic ? "0.28em" : "0.20em",
      }}
    >
      {word}
    </span>
  );
};

// ── Caption overlay ───────────────────────────────────────────

export const CaptionOverlay: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const { fps } = useVideoConfig();

  const entry = CAPTIONS.find(
    (c) => globalFrame >= c.from && globalFrame <= c.to
  );
  if (!entry) return null;

  const frameInCaption = globalFrame - entry.from;
  const captionDuration = entry.to - entry.from;

  // Whole-caption fade-out
  const fadeOut = interpolate(
    frameInCaption,
    [captionDuration - 10, captionDuration],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const isDramatic = entry.dramatic ?? false;
  const words = entry.text.split(" ");

  // Dynamic word delay: faster for fewer words, slower for more words
  const wordDelay = Math.min(14, Math.max(5, Math.floor(captionDuration / words.length)));

  // Build per-word onset offsets; insert a 3-frame pre-pause before power words
  let running = 0;
  const offsets: number[] = [];
  for (const w of words) {
    const clean = w.replace(/[.,!?—;:]+$/, "");
    if (entry.powerWords?.includes(clean)) running += 3;
    offsets.push(running);
    running += wordDelay;
  }

  // Highlight word matching: check if each word belongs to the highlight phrase
  const hlWords = new Set(
    (entry.highlight ?? "")
      .split(" ")
      .map((w) => w.replace(/[.,!?—;:]+$/, "").toLowerCase())
  );

  // Positioning
  const justify =
    entry.align === "left" ? "flex-start" :
    entry.align === "right" ? "flex-end" :
    "center";
  const isTop = entry.slot === "top";

  return (
    <div
      style={{
        position: "absolute",
        [isTop ? "top" : "bottom"]: 60,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: justify,
        paddingLeft: 80,
        paddingRight: 80,
        opacity: fadeOut,
        zIndex: 250,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: isDramatic ? "transparent" : "rgba(0,0,0,0.74)",
          backdropFilter: isDramatic ? "none" : "blur(6px)",
          borderRadius: isDramatic ? 0 : 8,
          padding: isDramatic ? "0" : "10px 26px",
          maxWidth: entry.align && entry.align !== "center" ? "58%" : "78%",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: justify,
          alignItems: "baseline",
          rowGap: 4,
        }}
      >
        {words.map((word, i) => {
          const clean = word.replace(/[.,!?—;:]+$/, "").toLowerCase();
          return (
            <WordToken
              key={i}
              word={word}
              localFrame={Math.max(0, frameInCaption - offsets[i])}
              fps={fps}
              isHighlight={entry.highlight !== undefined && hlWords.has(clean)}
              isPower={entry.powerWords?.includes(word.replace(/[.,!?—;:]+$/, "")) ?? false}
              isDramatic={isDramatic}
            />
          );
        })}
      </div>
    </div>
  );
};
