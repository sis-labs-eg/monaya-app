#!/usr/bin/env python3
"""يولّد بنك جمل Leda ويقبل/يرفض كل ملف بالتفريغ النصي.

الاستخدام: python3 scripts/bank_pipeline.py [حد أقصى للتوليد في الدورة]
- bank_v2.json: [{key, tts}] — key نص التطبيق (اللي بيتدوّر عليه)، tts نص التوليد بالتشكيل.
- الملفات بتتحفظ في public/audio/leda-<hash>.mp3 ومفاتيحها في src/lib/clips.json.
- كل ملف بيتفرّغ عبر /stt ويتقارن: الاسم لازم يتفرّغ «منايا»، وتغطية الكلمات >= ٦٠٪.
"""
import json, base64, hashlib, os, re, struct, subprocess, sys, time, urllib.request

TTS = "https://monaya-review.sis-support-eg.workers.dev/tts"
STT = "https://monaya-review.sis-support-eg.workers.dev/stt"
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLIPS = os.path.join(HERE, "src/lib/clips.json")
AUDIO = os.path.join(HERE, "public/audio")
DIAC = re.compile(r"[\u064B-\u0652\u0670]")

def post(url, obj, timeout=30):
    req = urllib.request.Request(url, data=json.dumps(obj).encode(),
                                 headers={"content-type": "application/json", "user-agent": "Mozilla/5.0"})
    return urllib.request.urlopen(req, timeout=timeout)

def gen(text):
    r = post(TTS, {"text": text}, 45)
    data = r.read()
    if not r.headers.get("content-type", "").startswith("audio"):
        raise RuntimeError("not audio: " + data[:80].decode("utf-8", "ignore"))
    if data[:4] != b"RIFF":
        n = len(data)
        data = (b"RIFF" + struct.pack("<I", 36 + n) + b"WAVEfmt " +
                struct.pack("<IHHIIHH", 16, 1, 1, 24000, 48000, 2, 16) + b"data" + struct.pack("<I", n) + data)
    return data

def transcribe(path):
    b = base64.b64encode(open(path, "rb").read()).decode()
    try:
        return json.load(post(STT, {"audio": b, "mime": "audio/mpeg"}, 45)).get("text", "")
    except Exception as e:
        return "ERR " + str(e)[:60]

def words(t):
    return DIAC.sub("", re.sub(r"[^\u0600-\u06FF\s]", " ", t)).split()

def gate(key, path):
    tr = transcribe(path)
    if tr.startswith("ERR"):
        return False, tr
    said = DIAC.sub("", tr).replace(" ", "")
    needs_name = "منايا" in DIAC.sub("", key).replace(" ", "")
    name_ok = (not needs_name) or ("منايا" in said) or ("منيا" in said)
    a, b = set(words(key)), set(words(tr))
    cover = len(a & b) / max(1, len(a))
    return (name_ok and cover >= 0.6), f"name_ok={name_ok} cover={cover:.2f} :: {tr[:90]}"

def main():
    budget = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    pairs = json.load(open(os.path.join(HERE, "scripts/bank_v2.json")))
    clips = json.load(open(CLIPS))
    made = 0
    for p in pairs:
        key, tts = p["key"], p["tts"]
        h = hashlib.md5(key.encode()).hexdigest()[:8]
        fn = f"leda-{h}.mp3"
        out = os.path.join(AUDIO, fn)
        if clips.get(key) == fn and os.path.exists(out):
            ok, why = gate(key, out)
            if ok:
                print("keep", fn, why)
                continue
            print("regen (failed gate)", fn, why)
            os.remove(out)
            clips.pop(key, None)
        if made >= budget:
            print("budget reached")
            break
        try:
            data = gen(tts)
        except Exception as e:
            print("gen failed:", str(e)[:90]); time.sleep(1); continue
        open("/tmp/w.wav", "wb").write(data)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "/tmp/w.wav", "-ac", "1", "-ar", "24000",
                        "-b:a", "64k", out], check=True)
        ok, why = gate(key, out)
        if not ok:
            print("REJECT", fn, why)
            os.remove(out)
            continue
        clips[key] = fn
        json.dump(clips, open(CLIPS, "w"), ensure_ascii=False, indent=0)
        made += 1
        print("ok", fn, why)
    json.dump(clips, open(CLIPS, "w"), ensure_ascii=False, indent=0)
    print("generated", made, "| clips", len(clips), "| target", len(pairs))

if __name__ == "__main__":
    main()
