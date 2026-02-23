#!/usr/bin/env python3
"""
Generate voiceover MP3s for Cevlara VSL (Script A).

Voice engine: edge-tts (Microsoft neural TTS — en-US-GuyNeural)
Post-processing: ffmpeg highpass → EQ → compressor → loudnorm (-16 LUFS)
Speed-fitting: ffmpeg atempo to match each scene's target duration
Silence: adelay prepended for visual-sync offsets (phone ring, pattern interrupt)
"""
import subprocess
import os
import json
import shutil

PROJECT_DIR  = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR      = os.path.join(PROJECT_DIR, "public", "vo")
_COMPOSITOR  = os.path.join(PROJECT_DIR, "node_modules", "@remotion", "compositor-linux-x64-gnu")
FFMPEG_BIN   = os.path.join(_COMPOSITOR, "ffmpeg")
FFPROBE_BIN  = os.path.join(_COMPOSITOR, "ffprobe")

# Neural voice — warm, authoritative, clear
VOICE = "en-US-GuyNeural"
RATE  = "-20%"   # deliberate, measured VSL delivery pace

# ffmpeg audio processing using only Remotion's bundled filter set.
# Remotion's stripped ffmpeg only includes: atempo, adelay, apad, loudnorm, volume.
# We use loudnorm to normalize to broadcast standard (-16 LUFS).
# Note: EQ/compression skipped — GuyNeural neural voice has built-in warmth/dynamics.
VOICE_AF = "loudnorm=I=-16:TP=-1.5:LRA=7"

# ── Scene definitions ──────────────────────────────────────────
# vo_offset: seconds of silence before VO starts
# (Hook has 2.5s for phone-ring SFX; Dashboard has 4.5s for pattern interrupt)
SCENES = [
    {
        # Hook: 12s total — 2.5s phone ring, 9.5s for voice
        # Target: ~18 words → fits at -20% rate without heavy speed-up
        "id": "hook",
        "target_sec": 12.0,
        "vo_offset": 2.5,
        "text": (
            "Someone called your clinic at 7:47 last night. "
            "Nobody picked up. "
            "By 7:52 — she'd already booked somewhere else."
        ),
    },
    {
        # Dashboard: 18s total — 4.5s pattern interrupt, 13.5s for voice
        # Target: ~28 words
        "id": "dashboard",
        "target_sec": 18.0,
        "vo_offset": 4.5,
        "text": (
            "This is a real clinic dashboard. "
            "Seven AI bookings this week. "
            "Three of them — after hours. "
            "While the owner was at dinner, "
            "her AI was filling the schedule."
        ),
    },
    {
        # Money List: 30s total — 1s offset, 29s for voice
        # Target: ~48 words
        "id": "money-list",
        "target_sec": 30.0,
        "vo_offset": 1.0,
        "text": (
            "Forty-seven patients in this clinic are overdue for treatment. "
            "That's thirty-eight thousand dollars — sitting in the database, doing nothing. "
            "The Daily Money List ranks every one by expected revenue. "
            "Not alphabetically. By revenue. "
            "One click. "
            "Twelve personalized texts go out — staggered so it reads "
            "like a real check-in, not a blast. "
            "Done."
        ),
    },
    {
        # Rebooking: 20s total — 1s offset, 19s for voice
        # Target: ~38 words
        "id": "rebooking",
        "target_sec": 20.0,
        "vo_offset": 1.0,
        "text": (
            "This isn't generic reminders. "
            "We built rebooking windows for a hundred and fifty med spa services — "
            "from FDA labels and clinical data. "
            "Your Botox patient at day seventy-five. "
            "That's when she's ready. "
            "Not day thirty. Not day one-twenty."
        ),
    },
    {
        # Proof: 20s total — 0.5s offset, 19.5s for voice
        # Target: ~40 words
        "id": "proof",
        "target_sec": 20.0,
        "vo_offset": 0.5,
        "text": (
            "Those texts turn into bookings — right here. "
            "Twenty-one hundred dollars in attributed revenue this week. "
            "Not estimates. Actual appointments, "
            "traced to the outreach that caused them. "
            "One clinic. Forty-three appointments in twenty-one days. "
            "Zero ad spend. Zero new leads."
        ),
    },
    {
        # CTA: 20s total — no offset, 20s for voice
        # Target: ~42 words
        "id": "cta",
        "target_sec": 20.0,
        "vo_offset": 0.0,
        "text": (
            "We plug into your existing workflow — no platform switch. "
            "Your calls and patient list get worked automatically. "
            "Book the Revenue Audit. "
            "Fifteen minutes — we'll show you the exact leaks "
            "and hand you the recovery plan. "
            "Even if you never use Cevlara. "
            "Link's below."
        ),
    },
]

# ── Helpers ────────────────────────────────────────────────────

def ffprobe_duration(path: str) -> float:
    r = subprocess.run(
        [FFPROBE_BIN, "-v", "quiet", "-print_format", "json", "-show_format", path],
        capture_output=True, text=True
    )
    data = json.loads(r.stdout)
    return float(data["format"]["duration"])


def ffmpeg(*args) -> int:
    r = subprocess.run(
        [FFMPEG_BIN] + list(args),
        capture_output=True, text=True
    )
    if r.returncode != 0:
        print(f"    ffmpeg error:\n{r.stderr[-600:]}")
    return r.returncode


def build_atempo_chain(ratio: float) -> str:
    filters = []
    r = ratio
    while r > 2.0:
        filters.append("atempo=2.0")
        r /= 2.0
    while r < 0.5:
        filters.append("atempo=0.5")
        r /= 0.5
    filters.append(f"atempo={r:.5f}")
    return ",".join(filters)


def edge_tts_generate(text: str, voice: str, rate: str, out_path: str) -> None:
    """Run edge-tts CLI. Binary installed at ~/.local/bin/edge-tts."""
    edge_bin = os.path.expanduser("~/.local/bin/edge-tts")
    if not os.path.exists(edge_bin):
        # Try PATH fallback
        edge_bin = shutil.which("edge-tts") or "edge-tts"

    # Pass rate with '=' to avoid argparse treating '-10%' as a flag
    r = subprocess.run(
        [edge_bin, "--voice", voice, f"--rate={rate}", "--text", text, "--write-media", out_path],
        capture_output=True, text=True
    )
    if r.returncode != 0:
        raise RuntimeError(f"edge-tts failed:\n{r.stderr[-600:]}")


# ── Main generation ────────────────────────────────────────────

def generate(scene: dict) -> dict:
    sid       = scene["id"]
    target    = scene["target_sec"]
    offset    = scene["vo_offset"]
    available = target - offset

    raw      = os.path.join(OUT_DIR, f"{sid}_raw.mp3")
    enhanced = os.path.join(OUT_DIR, f"{sid}_enh.mp3")
    sped     = os.path.join(OUT_DIR, f"{sid}_sped.mp3")
    out      = os.path.join(OUT_DIR, f"{sid}.mp3")

    # 1. Edge-TTS neural voice → raw MP3
    print(f"\n[{sid}] Generating voice (edge-tts / {VOICE}) …")
    edge_tts_generate(scene["text"], VOICE, RATE, raw)

    # 2. Audio post-processing: highpass + EQ + compressor + loudnorm
    print(f"  Post-processing …")
    rc = ffmpeg("-y", "-i", raw, "-af", VOICE_AF,
                "-codec:a", "libmp3lame", "-q:a", "2", enhanced)
    if rc != 0:
        print("  Warning: post-processing failed, using raw TTS")
        shutil.copy(raw, enhanced)

    # 3. Measure enhanced duration and speed-fit to available window
    enh_dur = ffprobe_duration(enhanced)
    ratio   = enh_dur / available
    print(f"  duration={enh_dur:.2f}s  available={available:.2f}s  ratio={ratio:.3f}x")

    if abs(ratio - 1.0) > 0.03:  # only adjust if >3% off
        af = build_atempo_chain(ratio)
        print(f"  atempo: {af}")
        rc = ffmpeg("-y", "-i", enhanced, "-af", af,
                    "-codec:a", "libmp3lame", "-q:a", "2", sped)
        if rc != 0:
            shutil.copy(enhanced, sped)
    else:
        shutil.copy(enhanced, sped)

    # 4. Prepend silence for visual offset
    if offset > 0:
        silence_ms = int(offset * 1000)
        rc2 = ffmpeg(
            "-y", "-i", sped,
            "-af", f"adelay={silence_ms}|{silence_ms},apad=pad_dur=0",
            "-codec:a", "libmp3lame", "-q:a", "2", out
        )
        if rc2 != 0:
            shutil.copy(sped, out)
    else:
        shutil.copy(sped, out)

    # 5. Trim to exactly target_sec
    trim = out.replace(".mp3", "_trim.mp3")
    ffmpeg("-y", "-i", out, "-t", str(target),
           "-codec:a", "libmp3lame", "-q:a", "2", trim)
    if os.path.exists(trim):
        os.replace(trim, out)

    final_dur = ffprobe_duration(out)
    print(f"  final={final_dur:.2f}s / target={target:.2f}s  ✓")

    # Cleanup
    for f in [raw, enhanced, sped]:
        if os.path.exists(f):
            os.remove(f)

    return {
        "id":            sid,
        "file":          f"vo/{sid}.mp3",
        "target_sec":    target,
        "final_sec":     round(final_dur, 2),
        "offset_frames": int(offset * 30),
    }


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    results = []
    for scene in SCENES:
        info = generate(scene)
        results.append(info)

    manifest = os.path.join(OUT_DIR, "manifest.json")
    with open(manifest, "w") as f:
        json.dump(results, f, indent=2)

    print("\n\n=== SYNC MANIFEST ===")
    for r in results:
        print(f"  {r['id']:15s}  {r['final_sec']:.2f}s / {r['target_sec']:.2f}s  "
              f"offset={r['offset_frames']}f  → public/{r['file']}")
    print(f"\nDone ✓  manifest → {manifest}")


if __name__ == "__main__":
    main()
