# Wdrożenie odpowiedzi GPT karta_opisy.md: zmiany działów (część B) i opisy symboli (część A) w src/wzory.js
import re
from pathlib import Path
root = Path(__file__).resolve().parents[2]
md = (root / "work/wzory/gpt/karta_opisy.md").read_text("utf8")
src = root / "src/wzory.js"; s = src.read_text("utf8")
changes = re.findall(r"^- `([\w-]+)`: `([^`]+)` → `([^`]+)`", md, re.M)
assert len(changes) == 21, len(changes)
for fid, old, new in changes:
    pat = f'["{fid}",'
    line = next(l for l in s.splitlines() if l.strip().startswith(pat))
    assert f'"{old}"' in line, (fid, old)
    s = s.replace(line, line.replace(f'"{old}"', f'"{new}"', 1))
js = re.search(r"```js\n(.*?)\n```", md, re.S).group(1)
# poprawka merytoryczna: na karcie CKE s to liczba współrzędnych opisujących położenie cząsteczki (dla sztywnej dwuatomowej 5), nie tylko ruch postępowy
old_esr = re.search(r'"te-esr":\{.*?\}\s*,\s*\n', js, re.S).group(0)
js = js.replace(old_esr, '"te-esr":{symbole:[["E_{śr}","średnia energia ruchu cząsteczki","J"],["s","liczba współrzędnych opisujących położenie cząsteczki w przestrzeni",""],["k_{B}","stała Boltzmanna","J/K"],["T","temperatura bezwzględna","K"]],warunki:"Dla gazu doskonałego w równowadze termicznej. Dla cząsteczki jednoatomowej s = 3, dla sztywnej cząsteczki dwuatomowej s = 5 (trzy współrzędne środka masy i dwie orientacji); drgań wewnętrznych cząsteczek się nie uwzględnia."},\n')
marker = "const KARTA_OPISY = {};"
assert marker in s and "Object.assign(KARTA_OPISY" not in s
s = s.replace(marker, marker + "\n// Opisy: odpowiedź GPT z 13.12.2026 (work/wzory/gpt/karta_opisy.md); poprawka te-esr według definicji s z karty CKE\n" + js)
src.write_text(s, "utf8")
print("zmian działów:", len(changes))
