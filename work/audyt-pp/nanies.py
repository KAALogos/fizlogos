"""Weryfikuje odpowiedz GPT (odpowiedz_gpt.json) i nanosi poprawki na zrodla. --zapisz = zapis, bez tego tylko kontrola."""
import json, re, sys, pathlib, collections
ROOT = pathlib.Path(__file__).resolve().parents[2]; A = ROOT / 'work' / 'audyt-pp'
items = {i['id']: i for i in json.loads((A / 'fragmenty.json').read_text(encoding='utf-8'))}
ans = json.loads((A / 'odpowiedz_gpt.json').read_text(encoding='utf-8-sig'))
ids = [a['id'] for a in ans]
assert len(ids) == len(set(ids)), 'powtorzone ID'
print('fragmentow', len(items), 'odpowiedzi', len(ans), 'brakuje', sorted(set(items) - set(ids)), 'obce', sorted(set(ids) - set(items)))

def sig(t):  # to, czego redakcja nie moze ruszyc
    return (collections.Counter(re.findall(r'\d+(?:[,.]\d+)?', t)), t.count('**'), t.count('$'), t.count('\\'), t.count(':::'),
            collections.Counter(re.findall(r'[=<>≤≥]', t)), collections.Counter(re.findall(r'<[^>]+>', t)))

files = {}; ok = []; bad = []
for a in ans:
    if a.get('status') != 'poprawione' or a['id'] not in items: continue
    it = items[a['id']]; old = it['text']; new = a['tekst']
    src = files.setdefault(it['file'], (ROOT / it['file']).read_bytes().decode('utf-8'))
    nl = '\r\n' if '\r\n' in src else '\n'
    o = old.replace('\n', nl); n = new.replace('\n', nl)
    why = []
    if src.count(o) < 1: why.append('brak oryginalu w pliku')
    if src.count(o) > 1: why.append(f'oryginal wystepuje {src.count(o)}x')
    if sig(old) != sig(new): why.append('zmienione liczby/wzory/znaczniki')
    if not 0.55 < len(new) / len(old) < 1.15: why.append('duza zmiana dlugosci')
    if it['file'].endswith('.js') and re.search(r'["\'`\n]', new) and not re.search(r'["\'`]', old): why.append('cudzyslow w napisie JS')
    if why: bad.append((a['id'], why)); continue
    files[it['file']] = src.replace(o, n, 1); ok.append(a['id'])
print('do naniesienia', len(ok), 'odrzucone', len(bad))
for b in bad: print(' ', b[0], b[1], '\n    BYLO:', items[b[0]]['text'][:300], '\n    JEST:', next(a['tekst'] for a in ans if a['id'] == b[0])[:300])
if '--zapisz' in sys.argv:
    for f, s in files.items(): (ROOT / f).write_bytes(s.encode('utf-8'))
    print('zapisano', list(files))
