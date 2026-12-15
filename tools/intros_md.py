"""Zamienia src/intros.md na src/intros.js (tablica HTML wstępów, jeden na temat).

Format źródła:
  ## Temat KOD <nagłówek>   – początek wstępu dla tematu o polu code = KOD (np. 01, M1, FO03) w src/tasks*.js
  ### <nagłówek sekcji>
  akapity, listy "1." i "-", tabele Markdown, **pogrubienie**
  :::dlaczego <etykieta> … :::   – rozwijane wyjaśnienie
  :::pytanie … Odpowiedź: … ::: – pytanie z odpowiedzią do odsłonięcia
  :::rysunek <klucz> [szeroki] … ::: – SVG z src/figures/<klucz>.svg, treść = tekst alternatywny
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCES = [ROOT / "src" / name for name in ("intros.md", "intros_kurs.md")]
OUT = ROOT / "src" / "intros.js"


SUB = re.compile(r"_\{([^}]+)\}|_([A-Za-z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+)")


SUP = re.compile(r"\^\{([^}]+)\}")


def plain(text):
    text = SUP.sub(lambda m: "^" + (m.group(1) if len(m.group(1)) == 1 else f"({m.group(1)})"), text)
    return SUB.sub(lambda m: m.group(1) or m.group(2), text)


def inline(text):
    text = html.escape(text, quote=False)
    text = SUB.sub(lambda m: f"<sub>{m.group(1) or m.group(2)}</sub>", text)
    text = SUP.sub(r"<sup>\1</sup>", text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    return text


def blocks(lines):
    out, i = [], 0
    while i < len(lines):
        line = lines[i].rstrip()
        if not line.strip():
            i += 1
            continue
        if line.startswith(":::"):
            kind, _, label = line[3:].partition(" ")
            j = i + 1
            while j < len(lines) and lines[j].strip() != ":::":
                j += 1
            if j == len(lines):
                raise ValueError(f"Niezamknięty blok {line!r}")
            body = lines[i + 1 : j]
            if kind == "dlaczego":
                out.append(f'<details class="intro-why"><summary>{inline(label or "Dlaczego?")}</summary>{blocks(body)}</details>')
            elif kind == "pytanie":
                k = next((n for n, b in enumerate(body) if b.strip().startswith("Odpowiedź:")), None)
                if k is None:
                    raise ValueError("Pytanie bez wiersza 'Odpowiedź:'")
                first = body[k].strip()[len("Odpowiedź:"):].strip()
                answer = ([first] if first else []) + body[k + 1 :]
                out.append(f'<div class="intro-question">{blocks(body[:k])}<details><summary>Odpowiedź</summary>{blocks(answer)}</details></div>')
            elif kind == "rysunek":
                key, _, layout = label.strip().partition(" ")
                if layout not in ("", "szeroki"):
                    raise ValueError(f"Nieznany układ rysunku {layout!r}")
                alt = plain(" ".join(b.strip() for b in body if b.strip()))
                art = (ROOT / "src" / "figures" / f"{key}.svg").read_text("utf8")
                art = art.replace("<svg ", f'<svg aria-label="{html.escape(alt)}" ', 1)
                figure = ('class="intro-figure intro-figure-wide" tabindex="0"'
                          ' aria-label="Plansza z przewijaniem poziomym"' if layout
                          else 'class="intro-figure"')
                out.append(f'<figure {figure}>{art}</figure>')
            else:
                raise ValueError(f"Nieznany blok {kind!r}")
            i = j + 1
            continue
        if line.startswith("### "):
            out.append(f"<h4>{inline(line[4:].strip())}</h4>")
            i += 1
            continue
        if line.lstrip().startswith("|") and i + 1 < len(lines) and re.fullmatch(r"\s*\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{0,}:?\s*\|?\s*", lines[i + 1]):
            rows = []
            while i < len(lines) and lines[i].lstrip().startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-{2,}:?", c) for c in cells):
                    rows.append(cells)
                i += 1
            head, *body_rows = rows
            out.append('<div class="intro-table"><table><thead><tr>' + "".join(f"<th>{inline(c)}</th>" for c in head)
                       + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body_rows)
                       + "</tbody></table></div>")
            continue
        m = re.match(r"\s*(\d+\.|-)\s+", line)
        if m:
            tag = "ol" if m.group(1) != "-" else "ul"
            items = []
            while i < len(lines) and (mm := re.match(r"\s*(\d+\.|-)\s+(.*)", lines[i])) and ((mm.group(1) == "-") == (tag == "ul")):
                items.append(mm.group(2).strip())
                i += 1
                while i < len(lines) and lines[i].startswith("   ") and lines[i].strip() and not re.match(r"\s*(\d+\.|-)\s+", lines[i]):
                    items[-1] += " " + lines[i].strip()
                    i += 1
            out.append(f"<{tag}>" + "".join(f"<li>{inline(t)}</li>" for t in items) + f"</{tag}>")
            continue
        para = [line.strip()]
        i += 1
        while i < len(lines) and lines[i].strip() and not re.match(r"(###|:::|\s*(\d+\.|-)\s)", lines[i]):
            para.append(lines[i].strip())
            i += 1
        out.append(f"<p>{inline(' '.join(para))}</p>")
    return "".join(out)


def convert(text):
    """Zwraca słownik {kod tematu: wstęp}. Nagłówek „## Temat M1 Tytuł” wiąże wstęp z polem code tematu
    w src/tasks*.js – nie z pozycją tematu, więc kolejność tematów można zmieniać."""
    parts = re.split(r"^## Temat (\S+)[ \t]*(.*)$", text, flags=re.M)
    intros = {}
    for code, title, body in zip(parts[1::3], parts[2::3], parts[3::3]):
        if code in intros:
            raise ValueError(f"Powtórzony kod tematu {code}")
        intros[code] = {"title": title.strip(), "html": blocks(body.splitlines())}
    return intros


if __name__ == "__main__":
    data = convert("\n".join(path.read_text("utf8") for path in SOURCES))
    figs = {f.stem: f.read_text("utf8") for f in sorted((ROOT / "src" / "figures").glob("lekcja-*.svg"))}
    OUT.write_text("const INTROS_BY_CODE = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n"
                   + "const intros = bundles.map(b => INTROS_BY_CODE[b.code] ?? null);\n"
                   + "const lessonFigures = " + json.dumps(figs, ensure_ascii=False) + ";\n", encoding="utf8")
    print("tematy:", list(data), file=sys.stderr)
