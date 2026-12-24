import asyncio
import hashlib
import json
import os
import re
import edge_tts

ROOT = r'c:\Users\Juan\Desktop\HNH chill'
DATA_JS = os.path.join(ROOT, 'js', 'data.js')
AUDIO_DIR = os.path.join(ROOT, 'assets', 'audio')
MANIFEST_PATH = os.path.join(AUDIO_DIR, 'manifest.json')

VOICE_DEFAULT = 'ja-JP-NanamiNeural'
VOICE_SENSEI = 'ja-JP-KeitaNeural'

def extract_texts():
    with open(DATA_JS, 'r', encoding='utf-8') as f:
        src = f.read()

    texts = set()
    # Extract reading: '...' and spoken: '...'
    for m in re.finditer(r"(?:reading|spoken)\s*:\s*'([^']+)'", src):
        texts.add(m.group(1).strip())

    # Extract kun: [...] and on: [...] single readings
    for m in re.finditer(r"(?:kun|on)\s*:\s*\[([^\]]*)\]", src):
        for s in re.findall(r"'([^']+)'", m.group(1)):
            clean = s.replace('-', '').strip()
            if clean:
                texts.add(s.strip())
                texts.add(clean)

    # Extra Kuro-Sensei Japanese cheer clips
    sensei_clips = [
        'いらっしゃいませ！',
        'すごい！',
        'かんぺき！',
        'だいじょうぶ！',
        'おめでとうございます！',
    ]
    return sorted(texts), sensei_clips

def clean_for_tts(text):
    # Normalize slashes and hyphens so TTS pronounces naturally
    t = text.replace(' / ', '、').replace('/', '、').replace('-', '')
    return t.strip()

def file_key(text):
    h = hashlib.md5(text.encode('utf-8')).hexdigest()[:10]
    return f'ja_{h}.mp3'

async def generate_one(sem, text, voice, rate='-8%'):
    fname = file_key(text)
    fpath = os.path.join(AUDIO_DIR, fname)
    rel = f'assets/audio/{fname}'
    if os.path.exists(fpath) and os.path.getsize(fpath) > 500:
        return text, rel
    spoken = clean_for_tts(text)
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(spoken, voice=voice, rate=rate)
                await comm.save(fpath)
                if os.path.exists(fpath) and os.path.getsize(fpath) > 300:
                    return text, rel
            except Exception as e:
                if attempt == 2:
                    print(f'FAILED [{text}]: {e}')
                    return text, None
                await asyncio.sleep(0.6 * (attempt + 1))
    return text, None

async def main():
    os.makedirs(AUDIO_DIR, exist_ok=True)
    texts, sensei_clips = extract_texts()
    print(f'Generating {len(texts)} Japanese vocabulary/sentence clips + {len(sensei_clips)} Sensei clips...')
    sem = asyncio.Semaphore(8)

    tasks = [generate_one(sem, t, VOICE_DEFAULT, rate='-8%') for t in texts]
    tasks += [generate_one(sem, t, VOICE_SENSEI, rate='+2%') for t in sensei_clips]

    results = await asyncio.gather(*tasks)
    manifest = {}
    ok = 0
    for text, rel in results:
        if rel:
            manifest[text] = rel
            ok += 1

    with open(MANIFEST_PATH, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f'Done! Generated {ok}/{len(results)} MP3 clips. Manifest saved to {MANIFEST_PATH}')

if __name__ == '__main__':
    asyncio.run(main())
