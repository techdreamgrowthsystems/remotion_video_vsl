#!/usr/bin/env python3
"""
Generate SFX audio files for the Cevlara VSL.
Synthesizes audio using Python's math/struct/wave modules,
then converts to MP3 using Remotion's bundled ffmpeg.

Outputs:
  public/sfx/impact.mp3   — sharp bass transient for key hits
  public/sfx/whoosh.mp3   — upward freq sweep for scene transitions
  public/sfx/riser.mp3    — rising tension before CTA
  public/sfx/music-bg.mp3 — subtle ambient pad loop (32s, use with loop=true)
"""
import math
import struct
import wave
import subprocess
import os
import pathlib
import random

SAMPLE_RATE = 44100
FFMPEG = "node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg"
OUT_DIR = pathlib.Path("public/sfx")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def normalize(samples: list, target: float = 0.88) -> list:
    """Peak-normalize samples to target amplitude."""
    peak = max(abs(s) for s in samples) if samples else 1.0
    if peak < 1e-9:
        return samples
    factor = target / peak
    return [s * factor for s in samples]


def samples_to_wav(path: str, samples: list) -> None:
    """Write float samples [-1..1] to a mono 16-bit WAV."""
    packed = b"".join(
        struct.pack("<h", max(-32767, min(32767, int(s * 32767))))
        for s in samples
    )
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(packed)


def wav_to_mp3(wav_path: str, mp3_path: str, bitrate: str = "192k") -> None:
    subprocess.run(
        [FFMPEG, "-y", "-i", wav_path, "-b:a", bitrate, mp3_path],
        check=True,
        capture_output=True,
    )
    os.remove(wav_path)


# ── Sound generators ──────────────────────────────────────────

def make_impact(duration: float = 0.55) -> list:
    """Sharp cinematic bass hit — used at key reveals."""
    n = int(SAMPLE_RATE * duration)
    rng = random.Random(42)
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        # Fast exponential decay envelope
        env = math.exp(-t * 22)
        # Sub-bass thump (55 Hz) + mid punch (160 Hz) + noise click
        sub  = math.sin(2 * math.pi * 55  * t) * 0.65
        mid  = math.sin(2 * math.pi * 160 * t) * 0.22
        high = math.sin(2 * math.pi * 480 * t) * 0.10
        noise = (rng.random() * 2 - 1) * 0.12 * math.exp(-t * 60)
        samples.append(env * (sub + mid + high + noise))
    return normalize(samples, 0.85)


def make_whoosh(duration: float = 0.85) -> list:
    """Ascending frequency sweep — scene transitions."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        progress = t / duration
        # Smooth bell envelope: rises then falls off quickly at tail
        env = math.sin(math.pi * progress) ** 0.6 * 0.75
        # Exponential frequency rise: 120 Hz → 2800 Hz
        freq = 120.0 * math.exp(progress * math.log(2800.0 / 120.0))
        phase += 2 * math.pi * freq / SAMPLE_RATE
        # Mix: primary tone + slight air (detuned 2nd)
        air_phase = phase * 1.004
        s = env * (math.sin(phase) * 0.75 + math.sin(air_phase) * 0.25)
        samples.append(s)
    return normalize(samples, 0.72)


def make_riser(duration: float = 2.5) -> list:
    """Tension riser — used ~2s before the CTA section."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    p1 = p2 = p3 = p_sub = 0.0
    rng = random.Random(7)
    for i in range(n):
        t = i / SAMPLE_RATE
        progress = t / duration
        # Slow exponential amplitude rise
        env = (progress ** 1.4) * 0.62
        # Rising base frequency: 90 → 280 Hz
        base = 90.0 * math.exp(progress * math.log(280.0 / 90.0))
        dp1 = 2 * math.pi * base / SAMPLE_RATE
        dp2 = 2 * math.pi * (base * 1.5) / SAMPLE_RATE
        dp3 = 2 * math.pi * (base * 2.01) / SAMPLE_RATE
        dp_sub = 2 * math.pi * (base * 0.5) / SAMPLE_RATE
        p1 += dp1; p2 += dp2; p3 += dp3; p_sub += dp_sub
        tone = (
            math.sin(p1) * 0.50
            + math.sin(p2) * 0.28
            + math.sin(p3) * 0.16
            + math.sin(p_sub) * 0.20
            + (rng.random() * 2 - 1) * 0.08 * progress
        )
        samples.append(env * tone)
    return normalize(samples, 0.70)


def make_music_bg(duration: float = 32.0) -> list:
    """
    Subtle ambient chord pad — 32s loop at volume ~10%.
    A-minor palette: Am → Fmaj → C → G, 8s each.
    """
    n = int(SAMPLE_RATE * duration)
    samples = []

    # Chord frequency sets (Hz) — Am, Fmaj, Cmaj, Gmaj
    chord_sets = [
        [110.00, 130.81, 164.81, 220.00],   # Am  (A2, C3, E3, A3)
        [87.31,  110.00, 130.81, 174.61],   # Fmaj (F2, A2, C3, F3)
        [130.81, 164.81, 196.00, 261.63],   # Cmaj (C3, E3, G3, C4)
        [98.00,  123.47, 146.83, 196.00],   # Gmaj (G2, B2, D3, G3)
    ]
    chord_dur = 8.0  # seconds per chord

    # Persistent phase accumulators for all harmonics
    max_tones = max(len(c) for c in chord_sets) * 3
    phases = [0.0] * max_tones

    for i in range(n):
        t = i / SAMPLE_RATE
        chord_idx = int(t / chord_dur) % len(chord_sets)
        chord = chord_sets[chord_idx]
        chord_pos = (t % chord_dur) / chord_dur

        # Per-chord envelope: gentle attack + release
        attack  = min(chord_pos / 0.18, 1.0)
        release = min((1.0 - chord_pos) / 0.12, 1.0)
        master_env = attack * release * 0.11   # keep it very subtle

        s = 0.0
        tone_idx = 0
        for freq in chord:
            # Fundamental
            phases[tone_idx] += 2 * math.pi * freq / SAMPLE_RATE
            s += math.sin(phases[tone_idx]) * 0.55
            tone_idx += 1
            # 2nd harmonic (softer)
            phases[tone_idx] += 2 * math.pi * (freq * 2.0) / SAMPLE_RATE
            s += math.sin(phases[tone_idx]) * 0.18
            tone_idx += 1
            # 3rd harmonic (very soft)
            phases[tone_idx] += 2 * math.pi * (freq * 3.0) / SAMPLE_RATE
            s += math.sin(phases[tone_idx]) * 0.07
            tone_idx += 1

        s /= len(chord)
        samples.append(master_env * s)

    # Apply a gentle low-pass feel by blending neighboring samples
    smoothed = []
    for i in range(len(samples)):
        prev = samples[i - 1] if i > 0 else samples[i]
        nxt  = samples[i + 1] if i < len(samples) - 1 else samples[i]
        smoothed.append(0.15 * prev + 0.70 * samples[i] + 0.15 * nxt)

    return normalize(smoothed, 0.60)


# ── New SFX: phone ring, notification ping, typing clicks ──────

def make_phone_ring(duration: float = 1.5) -> list:
    """3-ring mobile tone: 740Hz + 587Hz dual tone, 0.3s on / 0.2s off × 3."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    ring_on  = 0.30   # seconds each ring is audible
    ring_off = 0.20   # silence between rings
    cycle    = ring_on + ring_off  # 0.5s per ring
    for i in range(n):
        t = i / SAMPLE_RATE
        pos = t % cycle
        if pos < ring_on:
            rel = pos / ring_on
            # Bell envelope — flat top, short attack/release edges
            env = math.sin(math.pi * rel) ** 0.4 * 0.80
            s = (
                math.sin(2 * math.pi * 740.0 * t) * 0.65
                + math.sin(2 * math.pi * 587.0 * t) * 0.35
                + math.sin(2 * math.pi * 1174.0 * t) * 0.12  # 2nd harmonic
            )
            samples.append(env * s)
        else:
            samples.append(0.0)
    return normalize(samples, 0.78)


def make_notification_ping(duration: float = 0.42) -> list:
    """Bright chime: C6 (1046Hz) + E6 (1318Hz) major third, fast decay."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 9.0)
        s = (
            math.sin(2 * math.pi * 1046.5 * t) * 0.68
            + math.sin(2 * math.pi * 1318.5 * t) * 0.28
            + math.sin(2 * math.pi * 2093.0 * t) * 0.10 * math.exp(-t * 18.0)
        )
        samples.append(env * s)
    return normalize(samples, 0.75)


def make_typing_clicks(duration: float = 1.2, n_clicks: int = 14) -> list:
    """14 keyboard clicks with slight human jitter over 1.2s."""
    n = int(SAMPLE_RATE * duration)
    samples = [0.0] * n
    rng = random.Random(99)

    avg_gap = duration / n_clicks
    click_times: list = []
    t = 0.0
    for _ in range(n_clicks):
        click_times.append(max(0.0, t))
        t += avg_gap + rng.uniform(-0.012, 0.012)

    click_dur = 0.018   # 18ms per click
    click_n   = int(SAMPLE_RATE * click_dur)

    for ct in click_times:
        start = int(ct * SAMPLE_RATE)
        for j in range(click_n):
            if start + j >= n:
                break
            tj = j / SAMPLE_RATE
            # Mechanical noise transient at 2800Hz
            env   = math.exp(-tj * 280.0)
            noise = rng.random() * 2 - 1
            tone  = math.sin(2 * math.pi * 2800 * tj)
            samples[start + j] += env * (noise * 0.6 + tone * 0.4) * 0.55

    return normalize(samples, 0.62)


# ── Emotional hit SFX: cash, tick, success, heartbeat ─────────

def make_cash(duration: float = 0.45) -> list:
    """Metallic coin-ching for revenue reveals — A5 bell tone."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 13)
        # Warm bell: A5 (880Hz) fundamental + harmonics
        s = (
            math.sin(2 * math.pi * 880.0 * t) * 0.55
            + math.sin(2 * math.pi * 1760.0 * t) * 0.28
            + math.sin(2 * math.pi * 2640.0 * t) * 0.12
            + math.sin(2 * math.pi * 440.0  * t) * 0.18  # sub-octave warmth
        )
        samples.append(env * s)
    return normalize(samples, 0.70)


def make_tick(duration: float = 0.08) -> list:
    """Ultra-short clock tick — sharp transient for countdown urgency."""
    n = int(SAMPLE_RATE * duration)
    rng = random.Random(13)
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 200.0)
        noise = rng.random() * 2 - 1
        tone  = math.sin(2 * math.pi * 3500 * t)
        samples.append(env * (noise * 0.45 + tone * 0.55))
    return normalize(samples, 0.58)


def make_success(duration: float = 0.88) -> list:
    """Two-note ascending chime: E5 then G5 — warm, satisfying."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    # (onset_s, frequency_Hz, length_s)
    notes = [(0.00, 659.25, 0.38), (0.28, 783.99, 0.60)]
    for i in range(n):
        t = i / SAMPLE_RATE
        s = 0.0
        for (onset, freq, length) in notes:
            if t >= onset:
                tl = t - onset
                if tl > length:
                    continue
                rel = tl / length
                env = (1 - rel) ** 1.8 * min(tl / 0.015, 1.0)
                s += env * (
                    math.sin(2 * math.pi * freq       * t) * 0.62
                    + math.sin(2 * math.pi * freq * 2 * t) * 0.24
                    + math.sin(2 * math.pi * freq * 3 * t) * 0.08
                ) * 0.52
        samples.append(s)
    return normalize(samples, 0.76)


def make_heartbeat(duration: float = 0.60) -> list:
    """Single lub-dub bass pulse for tension moments."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    beats = [(0.00, 0.85), (0.22, 0.55)]  # (onset_s, amplitude)
    for i in range(n):
        t = i / SAMPLE_RATE
        s = 0.0
        for (onset, amp) in beats:
            tl = t - onset
            if 0 <= tl < 0.14:
                env = math.exp(-tl * 28) * amp
                s += env * (
                    math.sin(2 * math.pi * 52 * t) * 0.65
                    + math.sin(2 * math.pi * 80 * t) * 0.25
                    + math.sin(2 * math.pi * 110 * t) * 0.10
                )
        samples.append(s)
    return normalize(samples, 0.68)


# ── Main ──────────────────────────────────────────────────────

def generate(name: str, samples: list) -> None:
    wav = str(OUT_DIR / f"{name}.wav")
    mp3 = str(OUT_DIR / f"{name}.mp3")
    samples_to_wav(wav, samples)
    wav_to_mp3(wav, mp3)
    print(f"  ✓  {mp3}  ({len(samples) / SAMPLE_RATE:.2f}s)")


if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    print("Generating SFX audio files...")

    generate("impact",       make_impact(0.55))
    generate("whoosh",       make_whoosh(0.85))
    generate("riser",        make_riser(2.5))
    generate("music-bg",     make_music_bg(32.0))
    generate("phone-ring",   make_phone_ring(1.5))
    generate("notification", make_notification_ping(0.42))
    generate("typing",       make_typing_clicks(1.2, 14))
    generate("cash",         make_cash(0.45))
    generate("tick",         make_tick(0.08))
    generate("success",      make_success(0.88))
    generate("heartbeat",    make_heartbeat(0.60))

    print("\nAll SFX generated → public/sfx/")
