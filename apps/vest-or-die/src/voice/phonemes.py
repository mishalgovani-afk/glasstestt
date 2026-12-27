"""Text -> the phonemes Kokoro was trained on.

Order: SAY (house spellings) -> OVERRIDE (names) and TAGS (homographs) -> misaki's dictionaries -> espeak.
Misaki is the G2P Kokoro-82M was trained with. Only its four dictionaries are read, as data; its code never runs.
espeak handles words the dictionaries lack, and prints a note so the word can go in OVERRIDE if it guessed badly.
"""
import importlib.util, json, os, re, zipfile
from functools import cache
from pathlib import Path

# Kokoro-82M v1.0 symbol table, from its config.json. Position = id, _ = unused.
SYMBOLS = ('_;:,.!?__—…"()“” \u0303ʣʥʦʨᵝꭧAI_____O_Q_ST__W_Yᵊabcdef_hijklmnopqrstuvwxyzɑɐɒæ__βɔɕç_ɖðʤə_ɚɛɜ__ɟ_ɡ______ɥ_ɨɪʝ______ɯɰŋɳɲɴø'
           '_ɸθœ__ɹ_ɾɻ_ʁɽʂʃʈʧ_ʊʋ_ʌɣɤ_χʎ___ʒʔ_______ˈˌː___ʰ_ʲ____↓_→↗↘___ᵻ')
VOCAB = {c: i for i, c in enumerate(SYMBOLS) if c != '_'}

SAY = [  # spelling -> how to read it
    (r'[‘’]', "'"), (r'\bBreathe\s?(\+|Plus\b)', 'Breathe Plus'), (r'\bHR-?9000\b', 'HR nine thousand'),
    (r'\bOmniGorge\b', 'Omni Gorge'), (r'\bNappr\b', 'Napper'), (r'\bB(\d)\b', r'B \1'), (r'\bGORG\b', 'Gorge'),
    (r'\bAIRR\b', 'Air'), (r'\bNAPP\b', 'Nap'), (r'\bDOOM\b', 'Doom'), (r'\b(PUT|CALL)(s?)\b', lambda m: m[0].lower()),
    (r'\bIII\b', 'the Third'), (r'(?<=\d),(?=\d)', ''), (r'\$1\b(?![.,]\d)', 'one dollar'),
    (r'\$(\d+(?:\.\d+)?)( (?:hundred|thousand|million|billion))?', r'\1\2 dollars'),
    (r'\d+(?:\.\d+)?', lambda m: spell(m[0])), (r'%', ' percent'), (r'&', ' and '), (r'\s*[–—]\s*', '—'), (r'\.\.\.', '…'),
    (r'(^|[\s—“])"', r'\1“'), (r'"', '”'), (r'[*_]', ''), (r'\s+', ' '),
]
OVERRIDE = {  # lower-case word -> (American, British)
    'kevin': ('kˈɛvən', 'kˈɛvɪn'), 'brenda': ('bɹˈɛndə', 'bɹˈɛndə'), 'dolores': ('dəlˈɔɹəs', 'dəlˈɔːɹɪs'), 'omni': ('ˈɑmni', 'ˈɒmni'),
    'marvellous': ('mˈɑɹvələs', 'mˈɑːvələs'), 'layoff': ('lˈAˌɔf', 'lˈAˌɒf'), 'amuse': ('əmjˈuz', 'əmjˈuːz'), 'trembly': ('tɹˈɛmbli', 'tɹˈɛmbli'),
    'drawer': ('dɹˈɔɹ', 'dɹˈɔː'), "nights'": ('nˈIts', 'nˈIts'), "who've": ('hˌuv', 'hˌuːv'), 'kev': ('kˈɛv', 'kˈɛv'),   # missing or wrong in the dictionary
}
TAGS = {  # line id -> {word: which entry of the dictionary}. Homographs the dictionary would read the default way.
}
PUNCT = re.compile(r'(\s*[;:,.!?—…“”]+\s*)')
VOWELS, CONSONANTS = set('AIOQWYaiuæɑɒɔəɛɜɪʊʌᵻɐ'), set('bdfhjklmnpstvwzðŋɡɹɾʃʒʤʧθT')
TAP = set('AIOWYiuæɑəɛɪɹʊʌ')   # American t after one of these taps: waiting, latter

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def spell(n):
    whole, _, part = n.partition('.')
    if part: return spell(whole) + ' point ' + ' '.join(ONES[int(d)] for d in part)
    n = int(whole)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + (' ' + ONES[n % 10] if n % 10 else '')
    for size, name in [(10 ** 9, 'billion'), (10 ** 6, 'million'), (1000, 'thousand'), (100, 'hundred')]:
        if n >= size: return f'{spell(str(n // size))} {name}' + (f" {'and ' if n % size < 100 else ''}{spell(str(n % size))}" if n % size else '')

@cache
def dictionary(british):
    """[gold, silver], from $MISAKI (the wheel, or an unpacked folder) or an installed misaki."""
    where = os.environ.get('MISAKI')
    if not where:
        spec = importlib.util.find_spec('misaki')
        if not spec: raise SystemExit('No misaki dictionaries: see "Needs" at the top of make.py')
        where = Path(spec.origin).parents[1]
    names = [f"misaki/data/{'gb' if british else 'us'}_{k}.json" for k in ('gold', 'silver')]
    if Path(where).is_dir(): return [json.loads((Path(where) / n).read_text('utf8')) for n in names]
    with zipfile.ZipFile(where) as z: return [json.loads(z.read(n)) for n in names]

def restress(ph, how):
    """'weak': main stress -> side stress. 'some': make sure there is any. 'main': make sure there is a main one."""
    if how == 'weak': return ph.replace('ˌ', '').replace('ˈ', 'ˌ')
    if 'ˈ' in ph or (how == 'some' and 'ˌ' in ph): return ph
    if 'ˌ' in ph: return ph.replace('ˌ', 'ˈ', 1)
    i = next((i for i, c in enumerate(ph) if c in VOWELS), None)
    return ph if i is None else ph[:i] + ('ˈ' if how == 'main' else 'ˌ') + ph[i:]

def entry(word, british, tag, final):
    if word in OVERRIDE: return OVERRIDE[word][british]
    for d in dictionary(british):
        e = d.get(word) or d.get(word.capitalize())
        if isinstance(e, dict): e = e.get(tag) or (final and e.get('None')) or e['DEFAULT']
        if e: return e.replace('əː', 'ɜː') if british else e

def inflected(word, british, tag, final):
    """The word itself, else its stem plus -s, -ed or -ing the way misaki adds them."""
    get = lambda w: entry(w, british, tag, final) if len(w) > 1 else None
    if (e := entry(word, british, tag, final)) or word.endswith("s'") and (e := get(word[:-2] + "'s")): return e
    i = 'ɪ' if british else 'ᵻ'
    stems = [word[:-2]] if word.endswith("'s") else [word[:-1].rstrip("'")] if re.search(r"[^s']s$|s'$", word) else []
    if word.endswith('es'): stems.append(word[:-2])
    if word.endswith('ies'): stems.append(word[:-3] + 'y')
    for e in filter(None, map(get, stems)):
        return e + ('s' if e[-1] in 'ptkfθ' else i + 'z' if e[-1] in 'szʃʒʧʤ' else 'z')
    tap = lambda e: e[:-1] + 'ɾ' if not british and len(e) > 1 and e[-1] == 't' and e[-2] in TAP else e
    if word.endswith('ed'):
        for e in filter(None, map(get, [word[:-1], word[:-2], word[:-3] if word[-3:-2] == word[-4:-3] else '', word[:-3] + 'y' if word.endswith('ied') else ''])):
            return tap(e) + i + 'd' if e[-1] in 'td' else e + ('t' if e[-1] in 'pkfθʃsʧ' else 'd')
    if word.endswith('ing'):
        for e in filter(None, map(get, [word[:-3], word[:-3] + 'e', word[:-4] if word[-4:-3] == word[-5:-4] else ''])):
            return tap(e) + ('ɹ' if british and e[-1] in 'əː' else '') + 'ɪŋ'

_backend = {}
def espeak(word, british):
    from phonemizer.backend import EspeakBackend
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    import espeakng_loader
    if british not in _backend:
        EspeakWrapper.set_library(espeakng_loader.get_library_path())
        EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        _backend[british] = EspeakBackend('en-gb' if british else 'en-us', with_stress=True, tie='^', language_switch='remove-flags')
    out = _backend[british].phonemize([word], strip=True)[0]
    table = [('ʔˌn\u0329', 'tn'), ('ʔn\u0329', 'tn'), ('ʔ', 't'), ('a^ɪ', 'I'), ('a^ʊ', 'W'), ('d^ʒ', 'ʤ'), ('e^ɪ', 'A'), ('t^ʃ', 'ʧ'), ('ɔ^ɪ', 'Y'), ('ə^l', 'ᵊl')]
    table += [('e^ə', 'ɛː'), ('i^ə', 'ɪə'), ('ə^ʊ', 'Q'), ('ᵻ', 'ɪ')] if british else [('o^ʊ', 'O'), ('ɚɹ', 'əɹ'), ('ɜːɹ', 'ɜɹ'), ('ɜː', 'ɜɹ'), ('ɪə', 'iə'), ('ː', '')]
    table += [('^', ''), ('ʲ', ''), ('ɚ', 'əɹ'), ('r', 'ɹ'), ('x', 'k'), ('ç', 'k'), ('ɐ', 'ə'), ('ɬ', 'l'), ('e', 'A'), ('g', 'ɡ'), ('o', 'ɔ'), ('\u0303', '')]
    for a, b in table: out = out.replace(a, b)
    out = re.sub('(\\S)\u0329', r'ᵊ\1', out)
    print(f"  not in the dictionary, espeak's guess: {word} -> {out}")
    return out

def say_word(word, british, after, tags):
    """`after`: does the next word start with a vowel? None = a pause follows."""
    low = word.lower()
    if low == 'a' and word != 'A' or low == 'an': return 'ɐ' + low[1:]
    if low == 'a' and after is not None: return 'ɐ'
    if word == 'I': return 'ˌI'
    if low == 'the': return 'ði' if after else 'ðə'
    if low == 'to' and after is not None: return 'tʊ' if after else 'tə'
    caps = len(word) > 1 and word.isupper()
    ph = inflected(low, british, tags.get(low), after is None)
    if caps and not ph:   # initials: each letter, the last one strongest
        return ''.join(restress(entry(c, british, None, False), 'weak') for c in low[:-1]) + entry(low[-1], british, None, False)
    if not ph and '-' in word:
        parts = [say_word(w, british, False, tags) for w in word.split('-') if w]
        return parts[0] + ''.join(restress(p, 'weak') if len(parts) == 2 else p for p in parts[1:])
    ph = ph or espeak(word, british)
    return restress(ph, 'main') if caps else restress(ph, 'some') if word != low else ph

def phonemes(text, british, line=None):
    for a, b in SAY: text = re.sub(a, b, text)
    out, after = [], None          # right to left, because a, the and to depend on the next word
    for part in reversed([p for p in PUNCT.split(text.strip()) if p]):
        if PUNCT.fullmatch(part):
            out.append(part)
            if re.search(r'[^“”\s]', part): after = None
            continue
        words = []
        for w in reversed(re.findall(r"[A-Za-z][A-Za-z'-]*", part)):
            words.append(say_word(w.strip("'-") if not w.endswith("s'") else w, british, after, TAGS.get(line, {})))
            after = next((c in VOWELS for c in words[-1] if c in VOWELS | CONSONANTS), after)
        out.append(' '.join(reversed(words)))
    out = ''.join(reversed(out)).replace('ɾ', 'T')   # Kokoro v1.0 writes the American tap as T
    if lost := {c for c in out if c not in VOCAB}: raise ValueError(f'{lost} is not in the Kokoro symbol table: {text}')
    return out
