# Zadania ze zbioru CKE 2015 w dziale Prąd: spójność danych, renderowanie tabel i rysunków, ocena poprawnej odpowiedzi
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
target = (root / "index.html").as_uri()
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None), headless=True)
    page = browser.new_page(viewport={"width": 1390, "height": 1024}, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(target + "#prad")
    page.locator("#part-tabs button").first.wait_for()
    rep = page.evaluate("""()=>{const out=[];let n=0;
      for(const [t,b] of bundles.entries()) if(b.section==="Prąd elektryczny") for(const s of sidesOf(b)){ if(!b[s].tasks.some(x=>x.zbior))continue;
        for(const x of b[s].tasks){n++;
          if(!x.pp)out.push(x.id+": brak wymagań"); if(!x.hint)out.push(x.id+": brak wskazówki"); if(!x.key)out.push(x.id+": brak rozwiązania");
          for(const f of [...x.leadFigs,...x.promptFigs,...x.keyFigs]) if(!ART[f.key])out.push(x.id+": brak rysunku "+f.key);
          if(x.correct){const ch=x.rowChoices||x.correct.map(()=>x.choices||["P","F"]);
            x.correct.forEach((c,i)=>{if(!ch[i].includes(c))out.push(x.id+": odpowiedź "+c+" spoza wyboru");});
            if(evaluate(x,{values:x.correct}).count!==x.correct.length)out.push(x.id+": ocena poprawnej odpowiedzi");}
          else { for(const f of x.fields) if(!Number.isFinite(f.expected)||!(f.tol>0))out.push(x.id+": pole "+f.label);
            if(!x.fields.length&&!x.checks.length)out.push(x.id+": brak kryteriów"); }
          if(/\\[znak do sprawdzenia\\]|\\$|\\\\frac|[₀-₉]/.test(JSON.stringify(x)))out.push(x.id+": znaki z ekstrakcji");
        }}
      return {n,out};}""")
    assert rep["n"] == 58, rep["n"]  # 57 z rozdziału 1.6 i 92.2 z rozdziału 1.4
    assert not rep["out"], rep["out"]
    page.locator("#toc summary", has_text="Prawa Kirchhoffa").click()
    page.locator("#part-tabs button", has_text="Zbiór 2015").click()
    panel = page.locator("#panels .panel").first
    assert panel.locator(".intro-table table tr").count() == 9  # tabela pomiarów z zad. 144
    assert panel.locator(".points").count() == 0
    page.locator("#toc summary", has_text="Opór przewodnika").click()
    page.locator("#part-tabs button", has_text="Zbiór").click()
    panel = page.locator("#panels .panel").first
    assert panel.locator("button.diagram").count() >= 2  # rysunek wstępu i warianty 145.1
    panel.locator("fieldset.choice-row label", has_text="C").first.click()
    panel.locator("[data-action=check]").click()
    assert "1/1 poprawnych" in panel.locator("[data-message]").inner_text()
    assert not errors, errors
    print("OK zbiór CKE 2015 w dziale Prąd: 58 podzadań, P1–P3 + P4 i P5, tabele, rysunki, ocena")
