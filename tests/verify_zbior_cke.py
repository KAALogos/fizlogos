# Zbiór CKE 2015 w działach Partii 1 (Metody, Magnetyzm, Fale i optyka, Fizyka atomowa, Fizyka jądrowa):
# liczby podzadań, niezmienione indeksy tematów, kompletność danych, rysunki, ocena poprawnych odpowiedzi, widok kroku
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
OCZEKIWANE = {"Termodynamika": 58, "Mechanika": 87, "Bryła sztywna": 28, "Grawitacja": 24, "Drgania": 32, "Elektrostatyka": 12,
              "Prąd elektryczny": 58, "Metody i pomiary": 54, "Magnetyzm": 20, "Fale i optyka": 64, "Fizyka atomowa": 17, "Fizyka jądrowa": 25}  # Partia 1 + Partia 2 = 479
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None), headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 1024}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#metody")
    page.locator("#part-tabs button").first.wait_for()
    rep = page.evaluate("""()=>{const out=[],n={};
      const idx=Object.fromEntries(bundles.map((b,i)=>[b.code,i]));
      for(const [t,b] of bundles.entries()) for(const s of sidesOf(b)){ if(!b[s].tasks.some(x=>x.zbior))continue;
        if(!b[s].book)out.push(b.code+": brak opisu zbioru");
        for(const x of b[s].tasks){const sec=b.section||"Termodynamika";n[sec]=(n[sec]||0)+1;
          if(!x.zbior)out.push(x.id+": zadanie spoza zbioru w kroku zbioru");
          if(!x.pp)out.push(x.id+": brak wymagań"); if(!x.hint)out.push(x.id+": brak wskazówki"); if(!x.key)out.push(x.id+": brak rozwiązania");
          for(const f of [...x.leadFigs,...x.promptFigs,...x.keyFigs]) if(!ART[f.key])out.push(x.id+": brak rysunku "+f.key);
          if(x.correct){const ch=x.rowChoices||x.correct.map(()=>x.choices||["P","F"]);
            x.correct.forEach((c,i)=>{if(!ch[i].includes(c))out.push(x.id+": odpowiedź "+c+" spoza wyboru");});
            if(evaluate(x,{values:x.correct}).count!==x.correct.length)out.push(x.id+": ocena poprawnej odpowiedzi");}
          else { for(const f of x.fields) if(!Number.isFinite(f.expected)||!(f.tol>0))out.push(x.id+": pole "+f.label);
            if(!x.fields.length&&!x.checks.length)out.push(x.id+": brak kryteriów"); }
          if(/\\[znak do sprawdzenia\\]|\\$|\\\\(frac|cdot|mathrm)|[₀-₉]/.test(JSON.stringify(x)))out.push(x.id+": znaki z ekstrakcji");
        }}
      return {n,out,idx,len:bundles.length,zb:allKeys.filter(k=>/-cke\\d*-/.test(k)&&bundles[+k.split('-')[0]][k.split('-')[1]].book).length};}""")
    assert rep["n"] == OCZEKIWANE, rep["n"]
    assert not rep["out"], rep["out"]
    # indeksy istniejących tematów bez zmian (zapisany postęp, symulacje); nowy temat FJ05 na końcu
    i = rep["idx"]
    assert (i["W01"], i["MG01"], i["FO01"], i["FA01"], i["FJ04"], i["P4"], i["P5"], i["FJ05"], rep["len"]) == (24, 26, 29, 33, 38, 39, 40, 41, 42), (i, rep["len"])
    assert rep["zb"] == sum(OCZEKIWANE.values())
    # W01 nie miał zadań CKE: krok zbioru jako pierwsza strona, nazwa „Zbiór CKE 2015”
    tabs = page.locator("#part-tabs button").all_text_contents()
    assert any("Zbiór" in t for t in tabs), tabs
    page.locator("#part-tabs button", has_text="Zbiór").first.click()
    panel = page.locator("#panels .panel").first
    assert "Zbiór zadań (CKE 2015)" in page.locator("#panels").inner_text()
    assert panel.locator(".points").count() == 0
    # Fizyka jądrowa: nowy temat FJ05 w spisie i ocena zadania zamkniętego
    page.evaluate("goTo(bundles.findIndex(b=>b.code==='FJ05'),'cke',{scroll:false})")
    assert page.locator("#section-title").inner_text() == "Fizyka jądrowa"
    assert page.locator("#topic-title").inner_text() == "Promieniowanie jonizujące"
    assert "Promieniowanie jonizujące" in page.locator("#toc").inner_text()
    ok = page.evaluate("""()=>{const b=bundles.find(b=>b.code==="FJ05");return b.cke.tasks.filter(x=>x.correct).length}""")
    assert ok >= 1
    assert not errors, errors
    print("OK zbiór CKE 2015, Partie 1–2:", ", ".join(f"{k} {v}" for k, v in OCZEKIWANE.items() if k != "Prąd elektryczny"),
          "· indeksy tematów 0–40 bez zmian, FJ05 dopisany na końcu · rysunki, wymagania, wskazówki, klucze, ocena")
