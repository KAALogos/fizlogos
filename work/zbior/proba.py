from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]; target=(root/"fizLOGOS-termodynamika.html").as_uri(); S=root/"work/shots_zb"
edge="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=edge,headless=True); page=br.new_page(viewport={"width":1390,"height":1024},offline=True)
    err=[]; page.on("pageerror",lambda e:err.append(str(e)))
    page.goto(target+"#prad"); page.locator("#part-tabs button").first.wait_for()
    print("tematy:",page.locator("#toc .toc-topics > li").all_inner_texts()[:6])
    print("zadań:",page.evaluate("ORDER.filter(t=>sectionOf(t)==='Prąd elektryczny').reduce((n,t)=>n+sidesOf(bundles[t]).reduce((m,s)=>m+bundles[t][s].tasks.length,0),0)"))
    print("kroki P1:",page.locator("#part-tabs button").all_inner_texts())
    page.locator("#part-tabs button",has_text="Zbiór").click()
    page.wait_for_timeout(300); page.screenshot(path=str(S/"p1-zbior.png"),full_page=False)
    print("panel:",page.locator("#panels .panel h3").first.inner_text(), "| intro:",page.locator("#panels .panel .intro").first.inner_text()[:90])
    # zamknięte: wybór
    page.evaluate("1")
    t=page.locator("#toc summary",has_text="Opór przewodnika"); t.click(); page.wait_for_timeout(300)
    print("kroki P4:",page.locator("#part-tabs button").all_inner_texts())
    page.locator("#part-tabs button").last.click(); page.wait_for_timeout(300)
    page.screenshot(path=str(S/"p4.png"),full_page=False)
    print("błędy JS:",err)
    page.set_viewport_size({"width":390,"height":844}); page.wait_for_timeout(300); page.screenshot(path=str(S/"p4-tel.png"),full_page=False)
    print("overflow:",page.evaluate("document.documentElement.scrollWidth>innerWidth"))
