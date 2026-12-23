"""Audyt PP i jezyka fizLOGOS. Uruchomienie z dowolnego miejsca: python work/audyt-pp/audyt_pp.py (wymaga node)."""
import json, re, subprocess, pathlib, collections

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'work' / 'audyt-pp'
NODE = r'''
const fs=require('fs'),vm=require('vm');
const py=fs.readFileSync('build.py','utf8');
const files=[...new Set(py.match(/"(tasks[\w]*\.js|wzory\.js)"/g).map(s=>s.slice(1,-1)))];
const ctx={window:{},console};vm.createContext(ctx);
vm.runInContext(files.map(f=>fs.readFileSync('src/'+f,'utf8')).join('\n;\n')+'\n;globalThis.__b=bundles;',ctx);
for(const f of ['curriculum-levels.js','oer-pp-commercial.js']) vm.runInContext(fs.readFileSync('src/modules/'+f,'utf8'),ctx);
const scope=ctx.window.FizLevels.TOPIC_SCOPE, oer=ctx.window.FizOerCommercial||[];
console.log(JSON.stringify(ctx.__b.map(b=>{const s={};for(const k of Object.keys(b))if(/^(cke\d*|own)$/.test(k))s[k]=b[k].tasks.length;
return {code:b.code,title:b.title,scope:scope[b.code]||'?',sides:s,oer:oer.filter(o=>o.topic===b.code).length}})));
'''

# ---------- 1. pokrycie PP ----------
topics = json.loads(subprocess.run(['node', '-e', NODE], cwd=ROOT, capture_output=True, encoding='utf-8', check=True).stdout)
for t in topics:
    t['own'] = t['sides'].get('own', 0)
    t['cke'] = sum(v for k, v in t['sides'].items() if k != 'own')
    t['n'] = t['own'] + t['cke']
pp = sorted((t for t in topics if t['scope'] == 'pp'), key=lambda t: (t['n'], t['own'], t['code']))

# ---------- 2. metajezyk ----------
PATTERNS = {
    'egzamin': r'\b(?:na maturze|matur\w+|CKE|egzamin\w*|arkusz\w*|zasad\w+ oceniania|klucz\w* odpowiedzi|za (?:ten )?punkt|punktowan\w+|zdając\w+)',
    'autotematyczne': r'\b(?:w (?:tym|tej|następn\w+|poprzedni\w+) (?:temacie|dziale|rozdziale|sekcji|części|lekcji|planszy)|ta (?:sekcja|plansza|lekcja)|za chwilę|teraz (?:przejdziemy|zobaczymy|omówimy|czas)|jak (?:już )?(?:wspomni\w+|widzieliśmy|mówiliśmy)|omówimy|poznasz|nauczysz się|portal\w*|zbi[oó]r\w* 2015)',
    'wtret_redakcyjny': r'\b(?:warto (?:zauważyć|pamiętać|dodać|podkreślić|wiedzieć)|należy (?:pamiętać|podkreślić|zauważyć)|zwróć uwagę|pamiętaj\w*|typow\w+ (?:błąd|pułapk\w+)|częst\w+ (?:błąd|pomyłk\w+)|innymi słowy|mówiąc (?:krótko|inaczej|prościej)|w praktyce maturalnej|uwaga:)',
}
RX = {k: re.compile(v, re.I) for k, v in PATTERNS.items()}
PATTERNS_MD = {'do_czytelnika': r'\b(?:zauważ\w*|w zadani\w+|w poleceni\w+|łatwo (?:się )?(?:pomylić|przeoczyć)|często (?:myli\w*|pojawia)|kluczow\w+ jest|to ważne|ważne[,:]|zapamiętaj\w*|nie myl\b|sprawdź,? czy)'}
RX_MD = {k: re.compile(v, re.I) for k, v in PATTERNS_MD.items()}
def flags(text): return sorted({k for k, r in RX.items() if r.search(text)})

def md_blocks(path):
    head = ''; block = []; start = 0
    for i, line in enumerate(path.read_text(encoding='utf-8').splitlines() + [''], 1):
        if line.startswith('#') or not line.strip():
            if block: yield start, head, '\n'.join(block); block = []
            if line.startswith('#'): head = line.lstrip('# ').strip()
        else:
            if not block: start = i
            block.append(line)

STR = re.compile(r'''(["'`])((?:\\.|(?!\1)[^\\])*)\1''')
def js_strings(path):
    key = ''
    for i, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
        m = re.match(r'\s*(?:const\s+)?["\']?([\w:.\-]+)["\']?\s*[:=]\s*[\[{]', line)
        if m: key = m.group(1)
        for s in STR.finditer(line):
            v = s.group(2)
            if len(v) >= 30 and ' ' in v: yield i, key, v

items = []; scanned = collections.Counter()
for name, gen in (('src/intros.md', md_blocks), ('src/intros_kurs.md', md_blocks), ('src/coaching.js', js_strings)):
    for line, ctx, text in gen(ROOT / name):
        scanned[name] += 1
        f = flags(text)
        if name.endswith('.md'): f = sorted(set(f) | {k for k, r in RX_MD.items() if r.search(text)})
        if f:
            items.append(dict(id=f'{pathlib.Path(name).stem}-{len(items)+1:03d}', file=name, line=line, context=ctx, flags=f, text=text))

# ---------- 3. paczki ----------
HEAD = """Jesteś redaktorem polskiego wykładu z fizyki dla liceum. Poniżej są fragmenty z numerami ID.
W każdym usuń metajęzyk: wtręty redakcyjne i egzaminacyjne w środku wykładu (matura, CKE, punktacja, „warto zauważyć”, „pamiętaj”, „w tej sekcji”).
Zasady: zostaw całą treść fizyczną, liczby, jednostki, wzory, znaczniki LaTeX/Markdown/HTML i ukośniki dokładnie jak w oryginale. Niczego nie dopisuj, nie skracaj wyjaśnień, nie dawaj sloganów ani tytułów reklamowych. Po polsku.
Jeśli wzmianka jest merytorycznie potrzebna (np. ostrzeżenie o konkretnym błędzie fizycznym), zachowaj jej sens w zwykłym zdaniu wykładowym.
Odpowiedz wyłącznie jednym blokiem kodu z JSON-em: [{"id":"…","status":"bez zmian"|"poprawione","tekst":"…"}]. Przy "bez zmian" pomiń pole "tekst".

FRAGMENTY:
"""
LIMIT = 9000  # znakow tresci na paczke (darmowy czat)
packs = [[]]; size = 0
for it in items:
    chunk = f"\n=== {it['id']} ===\n{it['text']}\n"
    if size + len(chunk) > LIMIT and packs[-1]: packs.append([]); size = 0
    packs[-1].append(chunk); size += len(chunk)
pdir = OUT / 'paczki'; pdir.mkdir(parents=True, exist_ok=True)
for old in pdir.glob('paczka_*.txt'): old.unlink()
for i, p in enumerate(packs, 1):
    if p: (pdir / f'paczka_{i:02d}.txt').write_text(HEAD + ''.join(p), encoding='utf-8')
(OUT / 'fragmenty.json').write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding='utf-8')

# ---------- raport ----------
r = ['# fizLOGOS — luki PP i metajęzyk', '', 'Wygenerowane przez `audyt_pp.py`. Zakres PP wg `curriculum-levels.js` (status draft-pp2024, niezatwierdzony).', '',
     f'Tematy: {len(topics)}, w tym PP: {len(pp)}. Podzadania: {sum(t["n"] for t in topics)}, w tematach PP: {sum(t["n"] for t in pp)}.',
     'Liczone są podzadania z banków `tasks*.js`; pakiet OER PP podany osobno. Generator zadań nie jest liczony.', '',
     '## Tematy PP od najsłabszego', '', '| # | Kod | Temat | Razem | CKE | Własne | OER PP |', '|---:|---|---|---:|---:|---:|---:|']
r += [f'| {i} | {t["code"]} | {t["title"]} | {t["n"]} | {t["cke"]} | {t["own"]} | {t["oer"]} |' for i, t in enumerate(pp, 1)]
r += ['', '## Metajęzyk (kandydaci z wyrażeń regularnych, nie werdykty)', '', '| Plik | Przeskanowane fragmenty | Oznaczone |', '|---|---:|---:|']
per = collections.Counter(i['file'] for i in items)
r += [f'| {f} | {scanned[f]} | {per[f]} |' for f in scanned]
cnt = collections.Counter(f for i in items for f in i['flags'])
r += ['', 'Kategorie: ' + ', '.join(f'{k}: {v}' for k, v in cnt.items()) + '.', f'Paczek w `paczki/`: {sum(1 for p in packs if p)}.']
(OUT / 'RAPORT_PP.md').write_text('\n'.join(r) + '\n', encoding='utf-8')
print('\n'.join(r[:6])); print('\n'.join(r[7:17])); print('\n'.join(r[-8:]))
sizes = [len(p.read_text(encoding='utf-8')) for p in sorted(pdir.glob('*.txt'))]; print('rozmiary paczek', sizes)
for f in scanned:
    ex = [i for i in items if i['file'] == f]
    for i in ex[::max(1, len(ex)//3)][:3]: print('PRZYKLAD', i['id'], i['flags'], i['text'][:220].replace('\n', ' '))
