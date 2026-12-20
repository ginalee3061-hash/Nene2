import asyncio
import hashlib
import json
import os
import edge_tts

VOICE_MAP = {
    "ja": "ja-JP-NanamiNeural",
    "ko": "ko-KR-SunHiNeural",
    "en": "en-US-JennyNeural",
}


def make_key(lang: str, text: str) -> str:
    return hashlib.sha1(f"{lang}:{text.strip()}".encode("utf-8")).hexdigest()[:12]


async def main():
    if not os.path.exists("tts_items.json"):
        print("tts_items.json not found, skipping.")
        return

    with open("tts_items.json", "r", encoding="utf-8") as f:
        items = json.load(f)

    os.makedirs("assets/audio", exist_ok=True)
    generated = 0
    skipped = 0

    for item in items:
        lang = str(item.get("lang", "en")).lower()
        if lang not in VOICE_MAP:
            lang = "en"
        text = str(item.get("text", "")).strip()
        if not text:
            continue

        out_path = os.path.join("assets", "audio", f"{lang}_{make_key(lang, text)}.mp3")
        if os.path.exists(out_path):
            skipped += 1
            continue

        voice = VOICE_MAP[lang]
        comm = edge_tts.Communicate(text, voice, rate="-5%")
        await comm.save(out_path)
        generated += 1
        print(f"Generated: {out_path}")

    print(f"Done. Generated: {generated}, Skipped (cached): {skipped}")


if __name__ == "__main__":
    asyncio.run(main())
