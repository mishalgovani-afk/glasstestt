#!/usr/bin/env python3
"""Make every voice line: js/cine/script.js + js/content/act1.js -> assets/vo/<id>.mp3 and assets/vo/index.json

  python src/voice/make.py            only lines whose words, voice or time budget changed
  python src/voice/make.py c05a b01   just these, always
  python src/voice/make.py --check    decode every file and report problems

Needs: node, ffmpeg, and pip install onnxruntime numpy phonemizer-fork espeakng-loader
Kokoro-82M (Apache-2.0) is not in the repo. Point these at it:
  KOKORO_MODEL   the q8 .onnx (input_ids, style, speed)
  KOKORO_VOICES  folder of voice packs (*.bin)
"""
import hashlib, json, os, re, subprocess, sys
from pathlib import Path
import numpy as np

APP = Path(__file__).resolve().parents[2]
OUT = APP / 'assets/vo'
CACHE = Path(__file__).with_name('cache.json')   # id -> hash of what made it
MODEL = os.environ.get('KOKORO_MODEL', 'kokoro.onnx')
VOICES = os.environ.get('KOKORO_VOICES', 'voices')
SR = 24000
LUFS = -17.0

def pitch(ratio, formant=True):
    """formant=True moves the whole voice (bigger or smaller body); False keeps the throat the same size."""
    if formant:
        return f'asetrate={int(SR * ratio)},aresample={SR},atempo={1 / ratio:.4f}'
    return f'rubberband=pitch={ratio}:formant=preserved'

# voice may be a blend: {'pack': weight}
CAST = {
    'narrator': dict(voice={'bm_george': .7, 'bm_fable': .3}, speed=.83, fx='equalizer=f=160:t=q:w=1:g=2'),
    'ad':       dict(voice={'af_heart': .5, 'af_bella': .5}, speed=1.12,
                     fx=pitch(1.04) + ',highpass=f=140,equalizer=f=4200:t=q:w=1:g=3,acompressor=threshold=-22dB:ratio=5:attack=4:release=60:makeup=3'),
    'gorge':    dict(voice={'am_onyx': .6, 'am_fenrir': .4}, speed=.98,
                     fx=pitch(.86) + ',equalizer=f=110:t=q:w=1:g=4,volume=7dB,asoftclip=type=tanh:oversample=4,equalizer=f=2600:t=q:w=1.2:g=2'),
    'brenda':   dict(voice={'bf_emma': .7, 'bf_isabella': .3}, speed=1.06,
                     fx=pitch(1.03) + ',highpass=f=160,equalizer=f=3400:t=q:w=1.2:g=4'),
    'kevin':    dict(voice={'am_puck': 1}, speed=1.08, fx=pitch(1.08)),
    'dolores':  dict(voice={'bf_isabella': .5, 'af_kore': .5}, speed=.86,
                     fx=pitch(.87) + ',equalizer=f=220:t=q:w=1:g=2,tremolo=f=5.5:d=0.06'),
    'hr9000':   dict(voice={'af_nicole': .35, 'af_sky': .65}, speed=1.0,
                     fx="aeval='val(0)*(0.72+0.28*sin(2*PI*62*t))':c=same,acrusher=bits=9:samples=2:mix=0.35:mode=log,highpass=f=220,lowpass=f=6800,aecho=0.8:0.6:11:0.25"),
}
ALIAS = {'hr-9000': 'hr9000', 'hr': 'hr9000', 'pa': 'hr9000', 'system': 'narrator'}
BRITISH = {'narrator', 'brenda', 'gorge'}

# The Kokoro symbol table, in training order (index = id).
SYMBOLS = ('$;:,.!?¡¿—…"«»“” ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
           'ɑɐɒæɓʙβɔɕçɗɖðʤəɘɚɛɜɝɞɟʄɡɠɢʛɦɧħɥʜɨɪʝɭɬɫɮʟɱɯɰŋɳɲɴøɵɸθœɶʘɹɺɾɻʀʁɽʂʃʈʧʉʊʋⱱʌɣɤʍχʎʏʑʐʒʔʡʕʢǀǁǂǃˈˌːˑʼʴʰʱʲʷˠˤ˞↓↑→↗↘')
VOCAB = {c: i for i, c in enumerate(SYMBOLS)}
VOCAB['ᵻ'] = 177
for c in '¡¿«»': VOCAB.pop(c)

SAY = [  # spelling -> how to read it
    (r'\bBreathe\s?(\+|Plus\b)', 'Breathe Plus'), (r'\bHR-?9000\b', 'H R nine thousand'), (r'\bHR\b', 'H R'),
    (r'\bOmniGorge\b', 'Omni Gorge'), (r'\bNappr\b', 'Napper'), (r'\bB7\b', 'B seven'), (r'\bCEO\b', 'C E O'),
    (r'\bGORG\b', 'Gorge'), (r'\bAIRR\b', 'Air'), (r'\bNAPP\b', 'Nap'), (r'\bDOOM\b', 'Doom'),
    (r'\bPUTs?\b', lambda m: m[0].lower()), (r'\bCALLs?\b', lambda m: m[0].lower()), (r'\bIII\b', 'the Third'),
    (r'\$([\d,.]+)( (?:hundred|thousand|million|billion))?', r'\1\2 dollars'), (r'(?<=\d),(?=\d)', ''),
    (r'%', ' percent'), (r'&', ' and '), (r'[‘’]', "'"), (r'\s*[–—]\s*', '—'), (r'\.\.\.', '…'), (r'[*_]', ''), (r'\s+', ' '),
]
PUNCT = re.compile(r'(\s*[;:,.!?—…"“”]+\s*)')
EMPHASIS = {'c08a': ('ɪz juː', 'ɪz jˈuː')}   # line id -> (phonemes, better phonemes)
_backend = {}

def phonemes(text, british):
    from phonemizer.backend import EspeakBackend
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    import espeakng_loader
    lang = 'en-gb' if british else 'en-us'
    if lang not in _backend:
        EspeakWrapper.set_library(espeakng_loader.get_library_path())
        EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        _backend[lang] = EspeakBackend(lang, with_stress=True, tie='^', language_switch='remove-flags')
    for a, b in SAY: text = re.sub(a, b, text)
    out = ''
    for part in PUNCT.split(text.strip()):
        if not part: continue
        out += part if PUNCT.fullmatch(part) else _backend[lang].phonemize([part], strip=True)[0]
    # espeak spelling -> the spelling Kokoro was trained on
    table = [('ʔˌn\u0329', 'tn'), ('ʔn\u0329', 'tn'), ('a^ɪ', 'I'), ('a^ʊ', 'W'), ('d^ʒ', 'ʤ'), ('e^ɪ', 'A'), ('t^ʃ', 'ʧ'), ('ɔ^ɪ', 'Y')]
    table += [('e^ə', 'ɛː'), ('i^ə', 'ɪə'), ('ə^ʊ', 'Q')] if british else [('o^ʊ', 'O'), ('ɜːɹ', 'ɜɹ'), ('ɜː', 'ɜɹ'), ('ɪə', 'iə'), ('ː', '')]
    table += [('^', ''), ('ʲ', ''), ('ɚ', 'əɹ'), ('r', 'ɹ'), ('x', 'k'), ('ç', 'k'), ('ɐ', 'ə'), ('ɬ', 'l'), ('e', 'A'), ('g', 'ɡ')]
    if not british: table += [('o', 'ɔ'), ('ɾ', 'T'), ('ʔ', 't')]
    for a, b in table: out = out.replace(a, b)
    lost = {c for c in out if c not in VOCAB} - {'\u0329', '\u0303'}
    if lost: print('  dropped symbols', lost, 'in', text)
    return ''.join(c for c in out if c in VOCAB)

_sess = None
def synth(ph, voice, speed):
    global _sess
    if _sess is None:
        import onnxruntime as ort
        o = ort.SessionOptions(); o.intra_op_num_threads = 2; o.log_severity_level = 3
        _sess = ort.InferenceSession(MODEL, o, providers=['CPUExecutionProvider'])
    ids = [VOCAB[c] for c in ph][:508]
    style = sum(w * np.fromfile(f'{VOICES}/{v}.bin', np.float32).reshape(-1, 1, 256)[min(len(ids), 509)] for v, w in voice.items())
    wav = _sess.run(None, dict(input_ids=np.array([[0, *ids, 0]], np.int64), style=style.astype(np.float32), speed=np.array([speed], np.float32)))[0].reshape(-1)
    if not np.isfinite(wav).all(): raise ValueError('model produced NaN')
    return trim(wav)

def trim(x, head=.03, tail=.12):
    n = SR // 100
    e = np.sqrt(np.mean(x[:len(x) // n * n].reshape(-1, n) ** 2, 1))
    on = np.flatnonzero(e > max(e.max() * .012, 1e-4))
    a, b = max(0, on[0] * n - int(head * SR)), min(len(x), (on[-1] + 1) * n + int(tail * SR))
    x = x[a:b].copy(); f = SR // 100
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    return x

def ff(args, data=None):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin' if data is None else '-y', *args], input=data, capture_output=True)
    if r.returncode: raise RuntimeError(r.stderr.decode()[-800:])
    return r

RAW = ['-f', 'f32le', '-ar', str(SR), '-ac', '1']
def fx(x, chain):
    return np.frombuffer(ff([*RAW, '-i', '-', '-af', chain, *RAW, '-'], x.astype(np.float32).tobytes()).stdout, np.float32)

def loudness(x):
    x = np.tile(x, max(1, int(np.ceil(3 * SR / len(x)))))   # the meter needs a few seconds
    err = ff([*RAW, '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], x.astype(np.float32).tobytes()).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])

def make(line, budget):
    c = CAST[line['who']]
    ph = phonemes(line['text'], line['who'] in BRITISH)
    ph = ph.replace(*EMPHASIS.get(line['id'], ('', '')))
    speed = c['speed']
    for _ in range(4):
        x = trim(fx(synth(ph, c['voice'], speed), c['fx']))
        secs = len(x) / SR
        if not budget or secs <= budget: break
        speed *= min(1.12, secs / budget * 1.02)
    x = fx(x, f'volume={LUFS - loudness(x):.2f}dB,alimiter=limit=0.8:attack=2:release=50:level=0')
    ff([*RAW, '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k', '-map_metadata', '-1', '-id3v2_version', '0', str(OUT / f"{line['id']}.mp3")], x.tobytes())
    return secs, speed, ph

def read_js(path, expr):
    if not path.exists(): return []
    code = f"const m=await import({json.dumps(path.as_uri())});console.log(JSON.stringify({expr}))"
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', code], check=True, capture_output=True, text=True).stdout)

def lines():
    """[(line, seconds available or None)]"""
    out = []
    durs = dict(re.findall(r'^\| (\d) \| .*?\| (\d+) \|', (APP / 'DESIGN.md').read_text(), re.M))
    for shot, ls in read_js(APP / 'js/cine/script.js', 'Object.entries(m.SCRIPT)'):
        end = float(durs.get(str(int(shot[1:3])), 0)) or None
        for i, l in enumerate(ls):
            stop = ls[i + 1]['at'] if i + 1 < len(ls) else end
            out.append((l, round(stop - l['at'] - .3, 2) if stop else None))
    out += [(l, None) for l in read_js(APP / 'js/content/act1.js', 'm.LINES||[]')]
    seen = set()
    for l, _ in out:
        l['who'] = ALIAS.get(l['who'].lower(), l['who'].lower())
        if l['id'] in seen: raise SystemExit(f"two lines share the id {l['id']}")
        seen.add(l['id'])
    return out

def check():
    idx, bad, total = json.loads((OUT / 'index.json').read_text()), 0, 0
    for l, budget in lines():
        f = OUT / f"{l['id']}.mp3"
        if not f.exists(): print('MISSING', l['id'], l['who']); bad += 1; continue
        x = np.frombuffer(ff(['-i', str(f), *RAW, '-']).stdout, np.float32)
        s, total = len(x) / SR, total + f.stat().st_size
        cps, peak, rms = len(l['text']) / s, np.abs(x).max(), np.sqrt(np.mean(x ** 2))
        why = [w for w, t in [('NaN', not np.isfinite(x).all()), ('clips', peak >= .999), ('quiet', rms < .03),
               ('too short for its words', cps > 26), ('too long for its words', cps < 5 and s > 2.5),
               ('index is wrong', abs(idx.get(l['id'], 0) - s) > .15), ('overruns its slot', budget and s > budget + .25)] if t]
        bad += bool(why)
        print(f"{l['id']:14}{l['who']:9}{s:6.2f}s /{budget or '-':>6}  peak {peak:.2f}  rms {rms:.3f}  {cps:4.1f} ch/s  {' + '.join(why)}")
    print(f'{total / 1024:.0f} KB, {bad} problems'); return bad

def main():
    args = sys.argv[1:]
    if '--check' in args: sys.exit(1 if check() else 0)
    OUT.mkdir(parents=True, exist_ok=True)
    cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    index = json.loads((OUT / 'index.json').read_text()) if (OUT / 'index.json').exists() else {}
    todo = lines(); ids = {l['id'] for l, _ in todo}
    for l, budget in todo:
        if l['who'] not in CAST: print('no voice for', l['who'], '-', l['id']); continue
        h = hashlib.sha1(json.dumps([l['text'], CAST[l['who']], budget, LUFS, EMPHASIS.get(l['id'])]).encode()).hexdigest()[:12]
        f = OUT / f"{l['id']}.mp3"
        if l['id'] not in args and (args or (cache.get(l['id']) == h and f.exists() and l['id'] in index)): continue
        secs, speed, ph = make(l, budget)
        index[l['id']], cache[l['id']] = round(secs, 2), h
        print(f"{l['id']:14}{secs:6.2f}s x{speed:.2f}  {ph}" + ('   OVER BUDGET' if budget and secs > budget else ''), flush=True)
        CACHE.write_text(json.dumps(cache, indent=1, sort_keys=True) + '\n')
        (OUT / 'index.json').write_text(json.dumps({k: index[k] for k in sorted(index) if k in ids}) + '\n')
    stale = [p.name for p in OUT.glob('*.mp3') if p.stem not in ids]
    if stale: print('no longer in any script (delete by hand):', *stale)

if __name__ == '__main__': main()
