/**
 * VSL.tsx — Main composition.
 *
 * Global layers (rendered above all scenes):
 *   1. Background ambient music  (looped, vol 0.10)
 *   2. Whoosh SFX at each scene boundary
 *   3. Impact SFX at key emotional moments
 *   4. Riser SFX before CTA
 *   5. CinematicBars (letterbox top/bottom)
 *   6. CaptionOverlay (frame-synced subtitles)
 *
 * Per-scene KenBurns wrapping for subtle cinematic motion.
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, Series, staticFile, useCurrentFrame } from "remotion";
import {
  CTA_DURATION,
  DASHBOARD_DURATION,
  HOOK_DURATION,
  MONEY_LIST_DURATION,
  PROOF_DURATION,
  REBOOKING_DURATION,
} from "./constants";
import { HookScene }        from "./scenes/HookScene";
import { DashboardReveal }  from "./scenes/DashboardReveal";
import { MoneyListScene }   from "./scenes/MoneyListScene";
import { RebookingScene }   from "./scenes/RebookingScene";
import { ProofScene }       from "./scenes/ProofScene";
import { CTAScene }         from "./scenes/CTAScene";
import { KenBurns }         from "./components/KenBurns";
import { CinematicBars }    from "./components/FX";
import { CaptionOverlay }   from "./components/Caption";

// Absolute frame where each scene starts
const T_HOOK       = 0;
const T_DASHBOARD  = T_HOOK      + HOOK_DURATION;       //  360
const T_MONEY_LIST = T_DASHBOARD + DASHBOARD_DURATION;  //  900
const T_REBOOKING  = T_MONEY_LIST + MONEY_LIST_DURATION; // 1800
const T_PROOF      = T_REBOOKING + REBOOKING_DURATION;  // 2400
const T_CTA        = T_PROOF     + PROOF_DURATION;      // 3000

// SFX volumes
const VOL_WHOOSH  = 0.42;
const VOL_IMPACT  = 0.55;
const VOL_RISER   = 0.38;

/**
 * Dynamic music volume — builds gradually through the video.
 * Opens very soft (problem space), swells into solution/proof.
 * 30-frame ramps at each scene boundary for smooth bloom transitions.
 */
const musicVolume = (frame: number): number =>
  interpolate(
    frame,
    [
       0,   360, 390,   // Hook → (ramp) → Dashboard starts
     900,   930,        // Dashboard → (ramp) → MoneyList starts
    1800,  1830,        // MoneyList → (ramp) → Rebooking starts
    2400,  2430,        // Rebooking → (ramp) → Proof starts
    3000,  3030,  3600, // Proof → (ramp) → CTA → end
    ],
    [
    0.07,  0.07, 0.09,
    0.09,  0.11,
    0.11,  0.12,
    0.12,  0.14,
    0.14,  0.17, 0.17,
    ],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

export const VSL: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: "#0A0A0F" }}>

      {/* ══ GLOBAL AUDIO ══════════════════════════════════════════ */}

      {/* Ambient music — looped, volume builds through the video */}
      <Audio
        src={staticFile("sfx/music-bg.mp3")}
        loop
        volume={musicVolume}
      />

      {/* Whoosh: Hook → Dashboard */}
      <Sequence from={T_DASHBOARD - 8} durationInFrames={35}>
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={VOL_WHOOSH} />
      </Sequence>

      {/* Whoosh: Dashboard → MoneyList */}
      <Sequence from={T_MONEY_LIST - 8} durationInFrames={35}>
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={VOL_WHOOSH} />
      </Sequence>

      {/* Whoosh: MoneyList → Rebooking */}
      <Sequence from={T_REBOOKING - 8} durationInFrames={35}>
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={VOL_WHOOSH} />
      </Sequence>

      {/* Whoosh: Rebooking → Proof */}
      <Sequence from={T_PROOF - 8} durationInFrames={35}>
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={VOL_WHOOSH} />
      </Sequence>

      {/* Whoosh: Proof → CTA */}
      <Sequence from={T_CTA - 8} durationInFrames={35}>
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={VOL_WHOOSH} />
      </Sequence>

      {/* Phone ring: fills the 2.5s VO silence in Hook — syncs with PhoneUI ripple */}
      <Sequence from={T_HOOK + 0} durationInFrames={46}>
        <Audio src={staticFile("sfx/phone-ring.mp3")} volume={0.52} />
      </Sequence>

      {/* Impact: missed-call flash fires at frame 88 in PhoneUI */}
      <Sequence from={T_HOOK + 88} durationInFrames={25}>
        <Audio src={staticFile("sfx/impact.mp3")} volume={VOL_IMPACT} />
      </Sequence>

      {/* Cash chime × 4 — each LeakStat row appears in HookScene */}
      {/* statsStart = 5.5*30 = 165; delays: +5, +22, +39, +60 */}
      <Sequence from={T_HOOK + 170} durationInFrames={18}>
        <Audio src={staticFile("sfx/cash.mp3")} volume={0.38} />
      </Sequence>
      <Sequence from={T_HOOK + 187} durationInFrames={18}>
        <Audio src={staticFile("sfx/cash.mp3")} volume={0.38} />
      </Sequence>
      <Sequence from={T_HOOK + 204} durationInFrames={18}>
        <Audio src={staticFile("sfx/cash.mp3")} volume={0.38} />
      </Sequence>
      {/* Total recovery stat — slightly louder */}
      <Sequence from={T_HOOK + 225} durationInFrames={18}>
        <Audio src={staticFile("sfx/cash.mp3")} volume={0.55} />
      </Sequence>

      {/* Impact: Dashboard pattern-interrupt title appears */}
      <Sequence from={T_DASHBOARD + 4} durationInFrames={25}>
        <Audio src={staticFile("sfx/impact.mp3")} volume={VOL_IMPACT * 0.7} />
      </Sequence>

      {/* Notification: BookingsPopover appears in DashboardReveal at 9*fps */}
      <Sequence from={T_DASHBOARD + 9 * 30} durationInFrames={15}>
        <Audio src={staticFile("sfx/notification.mp3")} volume={0.45} />
      </Sequence>

      {/* Cash: $38,400 RollCounter starts in MoneyList */}
      <Sequence from={T_MONEY_LIST + 5} durationInFrames={18}>
        <Audio src={staticFile("sfx/cash.mp3")} volume={0.50} />
      </Sequence>

      {/* Typing: RunButton clicked in MoneyListScene at 22*fps */}
      <Sequence from={T_MONEY_LIST + 22 * 30} durationInFrames={37}>
        <Audio src={staticFile("sfx/typing.mp3")} volume={0.32} />
      </Sequence>

      {/* Notification: success confirmation in MoneyList (23*fps) */}
      <Sequence from={T_MONEY_LIST + 23 * 30} durationInFrames={15}>
        <Audio src={staticFile("sfx/notification.mp3")} volume={0.35} />
      </Sequence>

      {/* Heartbeat × 2 — opens Rebooking scene, builds tension */}
      <Sequence from={T_REBOOKING + 2} durationInFrames={22}>
        <Audio src={staticFile("sfx/heartbeat.mp3")} volume={0.42} />
      </Sequence>
      <Sequence from={T_REBOOKING + 44} durationInFrames={22}>
        <Audio src={staticFile("sfx/heartbeat.mp3")} volume={0.36} />
      </Sequence>

      {/* Tick × 3 — countdown before Day 75 headline (8*30 = 240f) */}
      <Sequence from={T_REBOOKING + 232} durationInFrames={8}>
        <Audio src={staticFile("sfx/tick.mp3")} volume={0.55} />
      </Sequence>
      <Sequence from={T_REBOOKING + 238} durationInFrames={8}>
        <Audio src={staticFile("sfx/tick.mp3")} volume={0.60} />
      </Sequence>
      <Sequence from={T_REBOOKING + 244} durationInFrames={8}>
        <Audio src={staticFile("sfx/tick.mp3")} volume={0.68} />
      </Sequence>

      {/* Impact: ProofCard numbers drop (delay = 7*fps in ProofScene) */}
      <Sequence from={T_PROOF + 7 * 30 + 2} durationInFrames={25}>
        <Audio src={staticFile("sfx/impact.mp3")} volume={VOL_IMPACT * 0.8} />
      </Sequence>

      {/* Success chime: ProofCard fully reveals */}
      <Sequence from={T_PROOF + 7 * 30 + 18} durationInFrames={28}>
        <Audio src={staticFile("sfx/success.mp3")} volume={0.48} />
      </Sequence>

      {/* Riser: 2.5s before CTA section */}
      <Sequence from={T_CTA - 75} durationInFrames={85}>
        <Audio src={staticFile("sfx/riser.mp3")} volume={VOL_RISER} />
      </Sequence>

      {/* ══ SCENES WITH KENBURNS ══════════════════════════════════ */}

      <Series>
        {/* ACT 1 — HOOK (0:00–0:12) — slow left drift */}
        <Series.Sequence durationInFrames={HOOK_DURATION} premountFor={30}>
          <KenBurns
            durationInFrames={HOOK_DURATION}
            startScale={1.0}
            endScale={1.03}
            startX={0}
            endX={-12}
            startY={0}
            endY={6}
          >
            <HookScene />
          </KenBurns>
        </Series.Sequence>

        {/* ACT 2 — DASHBOARD REVEAL (0:12–0:30) — slow upward drift */}
        <Series.Sequence durationInFrames={DASHBOARD_DURATION} premountFor={30}>
          <KenBurns
            durationInFrames={DASHBOARD_DURATION}
            startScale={1.0}
            endScale={1.025}
            startX={0}
            endX={8}
            startY={4}
            endY={-8}
          >
            <DashboardReveal />
          </KenBurns>
        </Series.Sequence>

        {/* ACT 3A — MONEY LIST (0:30–1:00) — very subtle zoom */}
        <Series.Sequence durationInFrames={MONEY_LIST_DURATION} premountFor={30}>
          <KenBurns
            durationInFrames={MONEY_LIST_DURATION}
            startScale={1.0}
            endScale={1.02}
            startX={0}
            endX={-6}
            startY={0}
            endY={4}
          >
            <MoneyListScene />
          </KenBurns>
        </Series.Sequence>

        {/* ACT 3B — REBOOKING ENGINE (1:00–1:20) — right drift */}
        <Series.Sequence durationInFrames={REBOOKING_DURATION} premountFor={30}>
          <KenBurns
            durationInFrames={REBOOKING_DURATION}
            startScale={1.0}
            endScale={1.028}
            startX={0}
            endX={10}
            startY={0}
            endY={-6}
          >
            <RebookingScene />
          </KenBurns>
        </Series.Sequence>

        {/* ACT 4A — PROOF (1:20–1:40) — left drift */}
        <Series.Sequence durationInFrames={PROOF_DURATION} premountFor={30}>
          <KenBurns
            durationInFrames={PROOF_DURATION}
            startScale={1.0}
            endScale={1.022}
            startX={0}
            endX={-10}
            startY={0}
            endY={5}
          >
            <ProofScene />
          </KenBurns>
        </Series.Sequence>

        {/* ACT 4B — CTA (1:40–2:00) — no KenBurns (static, focused) */}
        <Series.Sequence durationInFrames={CTA_DURATION} premountFor={30}>
          <CTAScene />
        </Series.Sequence>
      </Series>

      {/* ══ GLOBAL OVERLAYS (above scenes, below bars) ═══════════ */}

      {/* Captions — synchronized to VO */}
      <CaptionOverlay globalFrame={frame} />

      {/* Cinematic letterbox bars — always on top */}
      <CinematicBars height={44} />

    </AbsoluteFill>
  );
};
