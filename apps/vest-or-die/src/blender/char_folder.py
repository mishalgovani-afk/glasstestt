"""The woman with the folder: Brenda's build with everything cheerful taken off. Patches char_brenda.py instead of repeating it."""
from pathlib import Path
SWAP = [
    ("'#ff1f8f'", "'#23262f'"), ("'#ff5a4a'", "'#343846'"), ("'#c80f8a'", "'#191b22'"), ("'#d9ff2e', 130", "'#d8d4c6', 130"), ("'#19d6c0', 420", "'#4a4e5a', 420"), ("'#7a1fff', 260", "'#121318', 260"),
    ("nail='#ff1050'", "nail='#8a7a74'"), ("'#ff1050', 6", "'#8a7a74', 6"), ("'#e8a47c', '#d0604c'", "'#c9a896', '#96685c'"),
    ("'#f0a070', k", "'#cfae9c', k"), ("'#ffc39a'", "'#e2cbbb'"), ("'#d9764a'", "'#a8806e'"), ("lin('#ff2f7a'), .75", "lin('#b98478'), .4"), ("lin('#12c9c4'), .92", "lin('#7d7480'), .6"), ("'#12b9c4'", "'#8a808a'"),
    ("skin='#f0a070'", "skin='#c4a292'"), ("lin('#ff0a4a'), .97", "lin('#8a4a48'), .85"), ("'#5a1408'", "'#4a4644'"), ("lash=.42", "lash=.12"), ("'#3fbf4a', '#c9ff3a'", "'#5a6470', '#aab4bc'"),
    # hair pulled back so hard it has an opinion
    ("ell(q, (0, .575, -.045), (.205, .235, .185))", "ell(P, (0, .375, -.035), (.128, .135, .140))"), ("ell(q, (.03, .72, -.03), (.135, .135, .13))", "ell(P, (0, .47, -.10), (.055, .05, .055))"),
    ("ell(q, (.06, .845, -.01), (.058, .055, .06))", "ell(P, (0, .49, -.10), (.045, .04, .045))"), ("[.085, .065, .055, .046, .032, .014]", "[.030, .024, .018, .010, .006, .004]"),
    ("[(.135, .46, -.03), (.150, .30, -.04), (.140, .16, -.03), (.175, .075, -.015), (.225, .105, .005), (.222, .145, .01)]", "[(.095, .42, -.03), (.110, .32, -.05), (.105, .22, -.06), (.095, .18, -.07), (.085, .16, -.08), (.075, .15, -.09)]"),
    ("ell(P, (0, .25, .165), (.108, .185, .165))", "ell(P, (0, .25, .165), (.118, .205, .165))"), (".0125 * (np.abs", ".003 * (np.abs"),
    ("'#ff7a12', len(v)", "'#6e7278', len(v)"), ("'#ffc04a'", "'#a9adb2'"), ("'#7a12ff'", "'#15161c'"),
    ("Rig(base, .100, 4.6,", "Rig(base, .104, .6,"), ("rig.mouth(d, P, .021,", "rig.mouth(d, P, .004,"), ("rig.lipmask(v, .003)", "rig.lipmask(v, .0035)"), # and no smile at all
    ("'brenda'", "'folder'"), ("char-brenda", "char-folder"),
]
src = Path(__file__).with_name('char_brenda.py').read_text()
for a, b in SWAP:
    assert a in src, a
    src = src.replace(a, b)
exec(compile(src, 'char_folder', 'exec'))
