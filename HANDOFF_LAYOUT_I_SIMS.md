# Przekazanie dla Claude — Nowy layout, odświeżone ilustracje i symulacje fizyczne (`fizLOGOS`)

Ten dokument opisuje zmiany wdrożone w warstwie wizualnej, generatorach ilustracji, optymalizacji zasobów oraz interaktywnych symulacjach **przed dalszym dopisywaniem zadań**.

---

## 1. System wizualny i layout (`src/layout.html`, `src/style.css`, `src/app.js`)

- **Stylistyka „Monografia Naukowa”** zastąpiła dawną paletę granatowo-fioletowo-miętową.
- **3 motywy przełączane na żywo** w górnym pasku (`[data-theme-pick]`, zapisywane w `localStorage` pod osobnym kluczem `fizlogos.theme.v1`, bez ingerencji w `fizlogos.termolab.v1`):
  - `monografia` *(domyślny)*: archiwalny papier `#F6F3EC`, terakota cieplna `#B83B24`, pruski błękit CKE `#1B4D6E`, zieleń sosnowa fizLOGOS `#235C46`, ochra egzaminacyjna `#9A671F`.
  - `laboratorium`: techniczny jasny minimalizm (`#F3F3EF`, narożniki `2px`).
  - `antracyt`: ciepły tryb ciemny (`#141311`) z jasną podkładką `--paper-figure: #F3F0E8` pod rastry CKE, rysunki SVG i szkicowniki.
- **Naprawione problemy układu przy 4 działach**:
  - `.toc-sections` ma siatkę `2×2`, więc wszystkie 4 nazwy działów mieszczą się bez przycinania.
  - `#part-tabs` ma jednoliniowy stepper bez poziomego paska przewijania na desktopie nawet przy 6–7 krokach.
  - Dodano `#progress-fill` obok `#progress` oraz `.exam-banner` sterowany przez `body[data-mode="exam"]`.
- **Ważne niezmienniki dla testów (`tests/verify*.py`)**:
  1. `header.top` musi pozostać `position: static` — testy sprawdzają przyklejenie `#part-tabs` i `#toc` na wysokości `y < 20`.
  2. Nie ustawiaj `text-transform: uppercase` na elementach sprawdzanych przez `.inner_text()` (np. `.plain-brief strong`, bo `verify.py` sprawdza dokładny napis `"Co masz zrobić?"`).
  3. `#progress` musi zawierać wyłącznie tekst `${n} / ${keys.length} oddanych`.
  4. W renderowanym DOM wewnątrz `#topic-intro` i `main` nie mogą pojawiać się surowe znaki `_` ani `^{` (używaj `<sub>` / `<sup>` lub składni `_x` / `^{x}` w `intros.md` i `tasks*.js`).

---

## 2. Ilustracje wektorowe i optymalizacja PNG (`tools/`)

- **Odświeżona paleta i prymitywy w `tools/intro_figures.py`**, dziedziczone przez `mech_figures.py`, `bryla_figures.py`, `graw_figures.py`:
  - Nowe kolory: `INK="#171614"`, `ACC="#1B4D6E"`, `GREEN="#235C46"`, `GRID="#DDD6C9"`, `FILL="#EFEAE0"`, `HEAT="#B83B24"`, `STAR="#C98A1C"`.
  - Nowe `<defs>` w `svg()`: grot strzałki `#ar`, kreskowanie techniczne `url(#hatch)` (tłoki, ściany) i cieniowanie sferyczne `url(#sphere-grad)` (planety i kule w Grawitacji).
  - Regeneracja wszystkich schematów SVG:
    ```bash
    python -X utf8 tools/intro_figures.py
    python -X utf8 tools/mech_figures.py
    python -X utf8 tools/bryla_figures.py
    python -X utf8 tools/graw_figures.py
    python -X utf8 tools/intros_md.py
    ```
- **Kompresja wykresów PNG (`tools/optimize_pngs.py`) i wektoryzacja `own-1..4`**:
  - Skrypt Pillow (`MEDIANCUT` 64 kolory bez ditheringu + `compress_level=9`) odchudził 54 pozostałe arkuszowe `.png` CKE w `src/assets/` z ok. `3,04 MB` do ok. `1,04 MB` (`-66%`).
  - Wykresy autorskie Termodynamiki (`own-1.svg` .. `own-4.svg`) zostały przerysowane na czyste wektory SVG w `tools/render_charts.py` (z zachowaniem `width="495" height="274"` i ramki wykresu dla `.phase-window`).
  - Nowe wycinki PNG dla kolejnych zadań wystarczy wrzucić do `src/assets/` i uruchomić `python -X utf8 tools/optimize_pngs.py`.

---

## 3. Interaktywne symulacje Canvas (`src/sims.js`)

- Moduł `src/sims.js` wstrzykiwany jest przez `build.py` (`__SIMS__`) przed `src/app.js` do kontenera `<div id="sim-lab" class="sim-lab" hidden></div>` nad `#topic-intro`.
- Widoczny wyłącznie w kroku `theory` i poza trybem egzaminu (`!state.exam`).
- Wszystkie symulacje automatycznie dopasowują paletę do aktywnego motywu (`Monografia` / `Laboratorium` / `Antracyt`) poprzez `redrawSimLab()` i poprawnie zwalniają `requestAnimationFrame` przez `cleanupSimLab()`.
- Obecnie podpięte **8 symulacji** (po 2 na każdy dział) w mapie `SIMS` (indeksy tematów z `bundles`):
  - `0`: Termodynamika 1 — krzywa ogrzewania `T(t)` (0–340 s, zgodna z `own-2.svg`) + model mikroskopowy (24 cząsteczki)
  - `1`: Termodynamika 2 — tłok w cylindrze + pole pod krzywą `p(V)` (`W_g`, `W`, `ΔU`, `Q`)
  - `3`: Termodynamika 4 — silnik cieplny i pompa ciepła (przepływ energii i granica Carnota `η_max` / `EPC_max`)
  - `4`: Mechanika 1 — rzut ukośny/poziomy z rozkładem wektorów prędkości i wykresem `v_y(t)`
  - `6`: Mechanika 3 — ruch po okręgu (wektory `v`, `a_d`, `a_s`, `a`)
  - `9`: Bryła sztywna 1 — dźwignia, ramię siły `d = r sin α`, składowa `F_⊥` i moment `M`
  - `11`: Bryła sztywna 3 — toczenie bez poślizgu, cykloida oraz prędkości `0 / v / 2v`
  - `13`: Grawitacja 2 — II prawo Keplera (równe pola w równych czasach) i bilans `E_k + E_p`

### Jak dopisać kolejną symulację dla nowego działu/tematu
1. Dopisz funkcję `mountNazwaSim(root)` w `src/sims.js` zwracającą `{ stop, redraw }`.
2. Zarejestruj ją pod indeksem tematu w obiekcie `const SIMS = { ... }`.
3. Pamiętaj o HiDPI (`fitCanvas(canvas, height)`), czytaniu kolorów przez `simPalette()` oraz stosowaniu `<sub>`/`<sup>` zamiast `_` i `^{` w HTML.

---

## 4. Pipeline budowania i testów

```bash
python build.py
python tests/verify.py
python tests/verify_mech.py
python tests/verify_bryla.py
python tests/verify_graw.py
```

Po `python build.py` wynikowy [index.html](index.html) ma ok. `2,41 MB` (wobec `5,12 MB` przed optymalizacją).
