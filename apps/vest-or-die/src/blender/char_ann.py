"""Ann, from the pumps: Dolores's skull and coat pattern, six days without air. Patches char_dolores.py instead of repeating it."""
from pathlib import Path
SWAP = [
    # a boiler suit the colour of the pipes, no braid, no buttons
    ("'#a80f2e'", "'#4c5148'"), ("'#d42a3a'", "'#6b6a55'"), ("'#3a0f3a'", "'#40443c'"), ("'skin': sk, 'gold': gold}, kids=hands", "'skin': sk}, kids=hands"),
    ("'#e2ab94', '#b8503f', nail='#c8102e'", "'#a39c90', '#6f5a54', nail='#3a3630'"),
    # half a face of sleep: grey, sunken, no lipstick
    ("(.168, .165, .155)", "(.138, .175, .150)"), ("(.140, .105, .130)", "(.120, .112, .122)"), ("A(.170, .195, -.02)", "A(.142, .195, -.02)"),
    ("'#eab69c'", "'#aaa398'"), ("'#ffd9c2'", "'#c4bdae'"), ("'#c9806c'", "'#7f7268'"), ("'#c4453a'", "'#8a5a52'"), ("'#e8406a'", "'#7d6a66'"), ("lin('#c8102e'), .92", "lin('#7a544e'), .7"),
    ("lin('#7a4fd0'), .8", "lin('#4a4048'), .8"), ("'#8a5fd8'", "'#6a6068'"), ("'#e0a08a'", "'#9a9086'"), ("lash=.30", "lash=.06"), ("'#5a7f9a', '#a8d8e8'", "'#5a4a2c', '#b8965a'"),
    # hair hacked short with whatever was in the room
    ("ell(q, (0, .50, -.045), (.172, .275, .165))", "ell(q, (0, .345, -.045), (.158, .115, .150))"), ("ell(q, (0, .70, -.045), (.105, .115, .10))", "ell(q, (.03, .415, -.03), (.085, .045, .08))"),
    ("(.178, .165, .135)", "(.152, .165, .130)"), ("(.156, .192, .150)", "(.132, .172, .150)"), ("'#aab4d0'", "'#2e2a26'"), ("'#f4f6ff'", "'#6a6258'"), ("'#6a5f96'", "'#171412'"),
    ("{'plastic': join(pr), 'gold': join(gd)}", "{}"),
    # the spanner she kept time with
    ("ms['plastic'] = pipe([q - dr * .06, q - dr * .02, q + dr * .10], [.0045, .006, .0065], '#14060f', 7); ms['gold'] = pipe([q + dr * .10, q + dr * .125, q + dr * .135], [.0075, .009, .0095], '#ffffff', 8)",
     "ms['chrome'] = join([pipe([q - dr * .09, q, q + dr * .16], [.012, .010, .012], '#ffffff', 8), ball(q + dr * .18, (.030, .030, .012), '#ffffff', 12, 8), ball(q - dr * .10, (.024, .024, .011), '#ffffff', 12, 8)])"),
    ("'dolores'", "'ann'"), ("char-dolores", "char-ann"),
]
src = Path(__file__).with_name('char_dolores.py').read_text()
for a, b in SWAP:
    assert a in src, a
    src = src.replace(a, b)
exec(compile(src, 'char_ann', 'exec'))
