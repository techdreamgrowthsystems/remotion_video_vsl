#!/usr/bin/env python3
"""
generate_captions.py — 100% sync caption generator.

Pipeline per scene:
  1. edge-tts --write-subtitles  → VTT with exact phrase timestamps from TTS engine
  2. ffprobe raw duration        → compute atempo ratio (same as generate_vo.py)
  3. Adjust timestamps:  T_final = (T_vtt / ratio) + offset_sec
  4. Convert to absolute frames: F = scene_start + round(T_final * 30)
  5. Split phrases > MAX_WORDS proportionally
  6. Apply per-phrase powerWords / highlight / dramatic styling
  7. Write captions_generated.ts  →  paste CAPTIONS block into Caption.tsx
"""
import subprocess, os, re, json, shutil

PROJECT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FFPROBE_BIN = os.path.join(PROJECT_DIR, "node_modules", "@remotion",
                            "compositor-linux-x64-gnu", "ffprobe")
EDGE_BIN    = os.path.expanduser("~/.local/bin/edge-tts")
if not os.path.exists(EDGE_BIN):
    EDGE_BIN = shutil.which("edge-tts") or "edge-tts"

VOICE     = "en-US-GuyNeural"
RATE      = "-20%"
FPS       = 30
EARLY     = 2   # frames caption leads speech (read-ahead)
LINGER    = 3   # extra frames caption stays after phrase ends
MAX_WORDS = 8   # max words before splitting a phrase in two

# ── Scene definitions (must match generate_vo.py exactly) ────────
SCENES = [
    {
        "id":          "hook",
        "scene_start": 0,
        "target_sec":  12.0,
        "vo_offset":   2.5,
        "text": (
            "Someone called your clinic at 7:47 last night. "
            "Nobody picked up. "
            "By 7:52 — she'd already booked somewhere else."
        ),
    },
    {
        "id":          "dashboard",
        "scene_start": 360,
        "target_sec":  18.0,
        "vo_offset":   4.5,
        "text": (
            "This is a real clinic dashboard. "
            "Seven AI bookings this week. "
            "Three of them — after hours. "
            "While the owner was at dinner, her AI was filling the schedule."
        ),
    },
    {
        "id":          "money-list",
        "scene_start": 900,
        "target_sec":  30.0,
        "vo_offset":   1.0,
        "text": (
            "Forty-seven patients in this clinic are overdue for treatment. "
            "That's thirty-eight thousand dollars — sitting in the database, doing nothing. "
            "The Daily Money List ranks every one by expected revenue. "
            "Not alphabetically. By revenue. "
            "One click. "
            "Twelve personalized texts go out — staggered so it reads like a real check-in, not a blast. "
            "Done."
        ),
    },
    {
        "id":          "rebooking",
        "scene_start": 1800,
        "target_sec":  20.0,
        "vo_offset":   1.0,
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
        "id":          "proof",
        "scene_start": 2400,
        "target_sec":  20.0,
        "vo_offset":   0.5,
        "text": (
            "Those texts turn into bookings — right here. "
            "Twenty-one hundred dollars in attributed revenue this week. "
            "Not estimates. "
            "Actual appointments, traced to the outreach that caused them. "
            "One clinic. Forty-three appointments in twenty-one days. "
            "Zero ad spend. Zero new leads."
        ),
    },
    {
        "id":          "cta",
        "scene_start": 3000,
        "target_sec":  20.0,
        "vo_offset":   0.0,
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

# ── Styling rules: (phrase_contains, style_dict) — first match wins ─
STYLE_RULES: dict[str, list] = {
    "hook": [
        ("7:47",              {"powerWords": ["7:47"],  "highlight": "7:47"}),
        ("Nobody picked up",  {"powerWords": ["Nobody"], "dramatic": True}),
        ("already booked",    {"powerWords": ["else"], "highlight": "already booked", "align": "right"}),
        ("7:52",              {"powerWords": ["7:52"]}),
    ],
    "dashboard": [
        ("real clinic dashboard",  {"powerWords": ["real"], "dramatic": True}),
        ("AI bookings",            {"powerWords": ["Seven"], "highlight": "AI bookings"}),
        ("after hours",            {"powerWords": ["hours"]}),
        ("filling the schedule",   {"powerWords": ["dinner"], "highlight": "AI was filling", "align": "right"}),
        ("While the owner",        {"powerWords": ["dinner"], "highlight": "AI was filling", "align": "right"}),
    ],
    "money-list": [
        ("thirty-eight thousand",  {"powerWords": ["thirty-eight"], "highlight": "thirty-eight thousand", "dramatic": True}),
        ("overdue for treatment",  {"powerWords": ["overdue"]}),
        ("Daily Money List",       {"powerWords": ["revenue"], "highlight": "Daily Money List"}),
        ("Not alphabetically",     {"powerWords": ["revenue"]}),
        ("One click",              {"powerWords": ["One"], "dramatic": True}),
        ("real check-in",          {"highlight": "real check-in", "align": "right"}),
        ("Twelve personalized",    {"highlight": "real check-in", "align": "right"}),
        ("Done",                   {"powerWords": ["Done"], "dramatic": True}),
    ],
    "rebooking": [
        ("generic reminders",      {"powerWords": ["generic"]}),
        ("FDA labels",             {"highlight": "FDA labels"}),
        ("rebooking windows",      {"highlight": "rebooking windows"}),
        ("day seventy-five",       {"powerWords": ["seventy-five"], "highlight": "day seventy-five", "dramatic": True, "slot": "top"}),
        ("seventy-five",           {"powerWords": ["seventy-five"], "dramatic": True, "slot": "top"}),
        ("when she's ready",       {"powerWords": ["ready"], "dramatic": True}),
        ("Not day thirty",         {"powerWords": ["thirty"]}),
    ],
    "proof": [
        ("right here",             {"powerWords": ["bookings"]}),
        ("Twenty-one hundred",     {"powerWords": ["Twenty-one"], "highlight": "Twenty-one hundred", "dramatic": True}),
        ("Not estimates",          {"powerWords": ["estimates"]}),
        ("Actual appointments",    {"powerWords": ["Actual"], "dramatic": True, "slot": "top"}),
        ("traced to the outreach", {"powerWords": ["Actual"], "dramatic": True, "slot": "top"}),
        ("Forty-three",            {"powerWords": ["Forty-three"], "dramatic": True}),
        ("Zero ad spend",          {"powerWords": ["Zero"], "highlight": "Zero ad spend"}),
        ("Zero new leads",         {"powerWords": ["Zero"]}),
    ],
    "cta": [
        ("no platform switch",     {"powerWords": ["no"]}),
        ("worked automatically",   {"powerWords": ["automatically"]}),
        ("Revenue Audit",          {"powerWords": ["Revenue", "Audit"], "highlight": "Revenue Audit", "dramatic": True}),
        ("exact leaks",            {"powerWords": ["exact"]}),
        ("recovery plan",          {"powerWords": ["plan"]}),
        ("Even if you never",      {"powerWords": ["never"], "align": "right"}),
        ("Link's below",           {"powerWords": ["Link"], "dramatic": True}),
    ],
}


# ── Helpers ──────────────────────────────────────────────────────

def ffprobe_duration(path: str) -> float:
    r = subprocess.run(
        [FFPROBE_BIN, "-v", "quiet", "-print_format", "json", "-show_format", path],
        capture_output=True, text=True,
    )
    return float(json.loads(r.stdout)["format"]["duration"])


def run_edge_tts(text: str, mp3_out: str, vtt_out: str) -> None:
    r = subprocess.run(
        [EDGE_BIN, "--voice", VOICE, f"--rate={RATE}",
         "--text", text,
         "--write-media", mp3_out,
         "--write-subtitles", vtt_out],
        capture_output=True, text=True,
    )
    if r.returncode != 0:
        raise RuntimeError(f"edge-tts failed:\n{r.stderr}")


def parse_vtt(vtt_path: str) -> list[tuple[float, float, str]]:
    """Parse edge-tts SRT-style VTT → list of (start_s, end_s, text)."""
    with open(vtt_path) as f:
        content = f.read()

    def t2s(ts: str) -> float:
        ts = ts.replace(",", ".")
        h, m, s = ts.split(":")
        return int(h) * 3600 + int(m) * 60 + float(s)

    entries = []
    for block in re.split(r"\n\s*\n", content.strip()):
        lines = [l.strip() for l in block.strip().splitlines() if l.strip()]
        time_line = None
        text_parts = []
        for line in lines:
            if re.match(r"\d+:\d+:\d+[,\.]\d+\s*-->", line):
                time_line = line
            elif not re.match(r"^\d+$", line) and time_line:
                text_parts.append(line)
        if not time_line or not text_parts:
            continue
        m = re.match(r"(\d+:\d+:\d+[,\.]\d+)\s*-->\s*(\d+:\d+:\d+[,\.]\d+)", time_line)
        if not m:
            continue
        entries.append((t2s(m.group(1)), t2s(m.group(2)), " ".join(text_parts)))
    return entries


def split_phrase(start_s: float, end_s: float, text: str) -> list[tuple]:
    """Recursively split phrases > MAX_WORDS at natural punctuation boundaries."""
    words = text.split()
    if len(words) <= MAX_WORDS:
        return [(start_s, end_s, text)]

    mid = len(words) // 2
    split_at = mid
    # Prefer breaking after punctuation near midpoint
    for delta in range(0, 5):
        for cand in [mid - delta, mid + delta]:
            if 0 < cand < len(words):
                if re.search(r"[,\.!;—–]$", words[cand - 1].rstrip("—–")):
                    split_at = cand
                    break
        else:
            continue
        break

    part1 = " ".join(words[:split_at])
    part2 = " ".join(words[split_at:])
    t_mid = start_s + (end_s - start_s) * split_at / len(words)

    return split_phrase(start_s, t_mid, part1) + split_phrase(t_mid, end_s, part2)


def get_style(scene_id: str, text: str) -> dict:
    for phrase, style in STYLE_RULES.get(scene_id, []):
        if phrase.lower() in text.lower():
            return dict(style)
    return {}


# ── Per-scene processor ──────────────────────────────────────────

def process_scene(scene: dict) -> list[dict]:
    sid       = scene["id"]
    t_start   = scene["scene_start"]
    offset    = scene["vo_offset"]
    available = scene["target_sec"] - offset

    raw_mp3 = f"/tmp/cap_{sid}.mp3"
    raw_vtt = f"/tmp/cap_{sid}.vtt"

    print(f"\n[{sid}] Generating TTS + VTT …", flush=True)
    run_edge_tts(scene["text"], raw_mp3, raw_vtt)

    raw_dur = ffprobe_duration(raw_mp3)
    ratio   = raw_dur / available
    print(f"  raw={raw_dur:.2f}s  available={available:.2f}s  ratio={ratio:.3f}×")

    # Parse phrase timestamps from VTT
    phrases = parse_vtt(raw_vtt)
    print(f"  VTT phrases: {len(phrases)}")
    for s, e, t in phrases:
        print(f"    {s:.2f}s–{e:.2f}s  \"{t[:60]}\"")

    # Split long phrases
    segments: list[tuple] = []
    for s, e, txt in phrases:
        segments.extend(split_phrase(s, e, txt))

    # Build caption entries with precise frame positions
    captions = []
    for i, (s, e, txt) in enumerate(segments):
        adj_start = s / ratio + offset
        adj_end   = e / ratio + offset

        from_f = t_start + max(0, round(adj_start * FPS) - EARLY)
        to_f   = t_start + round(adj_end * FPS) + LINGER

        # Clamp: don't let caption bleed into next segment's lead-in
        if i + 1 < len(segments):
            next_start = t_start + max(0, round((segments[i + 1][0] / ratio + offset) * FPS) - EARLY)
            to_f = min(to_f, next_start - 1)

        style = get_style(sid, txt)
        captions.append({"from": from_f, "to": to_f, "text": txt, **style})

    # Cleanup
    for f in [raw_mp3, raw_vtt]:
        if os.path.exists(f):
            os.remove(f)

    return captions


# ── TypeScript emitter ───────────────────────────────────────────

def caption_to_ts(c: dict) -> str:
    lines = [f"    from: {c['from']}, to: {c['to']},"]
    lines.append(f"    text: \"{c['text']}\",")
    if c.get("highlight"):
        lines.append(f"    highlight: \"{c['highlight']}\",")
    if c.get("powerWords"):
        pws = ", ".join(f'"{w}"' for w in c["powerWords"])
        lines.append(f"    powerWords: [{pws}],")
    if c.get("align"):
        lines.append(f"    align: \"{c['align']}\",")
    if c.get("slot"):
        lines.append(f"    slot: \"{c['slot']}\",")
    if c.get("dramatic"):
        lines.append(f"    dramatic: true,")
    return "  {\n" + "\n".join("  " + l for l in lines) + "\n  },"


# ── Main ─────────────────────────────────────────────────────────

def main():
    all_captions: list[dict] = []
    for scene in SCENES:
        all_captions.extend(process_scene(scene))

    ts_entries = "\n".join(caption_to_ts(c) for c in all_captions)
    output = (
        "// AUTO-GENERATED by scripts/generate_captions.py — do not edit manually\n"
        "// Paste this CAPTIONS block into src/components/Caption.tsx\n\n"
        f"export const CAPTIONS: CaptionEntry[] = [\n{ts_entries}\n];\n"
    )

    out_path = os.path.join(PROJECT_DIR, "scripts", "captions_generated.ts")
    with open(out_path, "w") as f:
        f.write(output)

    print(f"\n\n{'='*60}")
    print(f"Generated {len(all_captions)} caption entries → {out_path}")
    print(f"{'='*60}")
    print("\nCaption map:")
    for c in all_captions:
        style_tags = []
        if c.get("dramatic"):      style_tags.append("DRAMATIC")
        if c.get("powerWords"):    style_tags.append(f"POWER:{c['powerWords']}")
        if c.get("highlight"):     style_tags.append(f"HL:\"{c['highlight']}\"")
        tag_str = "  " + "  ".join(style_tags) if style_tags else ""
        print(f"  [{c['from']:4d}–{c['to']:4d}]  \"{c['text'][:55]}\"{tag_str}")


if __name__ == "__main__":
    main()
