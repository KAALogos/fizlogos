# Stałe identyfikatory zadań (uid): zapis postępu nie zależy od kolejności tematów, kroków ani działów.
# 1) Każdy uid z tests/uids.json nadal istnieje. Gdy zmienisz numer podzadania, krok CKE (step) albo kod tematu,
#    dopisz w zadaniu pole uid: "<stary uid>", żeby uczniowie nie stracili odpowiedzi. Nowe zadania dopisuje się
#    do tests/uids.json poleceniem: python tests/verify_uid.py --dopisz
# 2) Wstępy, wskazówki i symulacje są przypięte do kodów tematów i uid, nie do pozycji.
# 3) Po odwróceniu kolejności tematów w zbudowanej stronie zapis odczytuje się przy tych samych zadaniach.
import json, sys
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
frozen_path = root / "tests" / "uids.json"
html = (root / "index.html").read_text("utf8")
marker = "const meltingPhases"
assert html.count(marker) == 1, "Nie znaleziono początku coaching.js w index.html"
reversed_path = root / "tests" / "_odwrocone.html"
reversed_path.write_text(html.replace(marker, "bundles.reverse();\n" + marker), "utf8")
edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
browser_path = environ.get("FIZLOGOS_BROWSER") or (str(edge) if edge.exists() else None)

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=browser_path, headless=True)
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto((root / "index.html").as_uri() + "#mechanika")
        page.locator("#part-tabs button").first.wait_for()
        uids = page.evaluate("allKeys.map(uidOf)")
        assert len(uids) == len(set(uids)) and all(uids), "uid muszą być niepuste i unikalne"
        frozen = json.loads(frozen_path.read_text("utf8"))
        if "--dopisz" in sys.argv:
            frozen += [u for u in uids if u not in set(frozen)]
            frozen_path.write_text(json.dumps(frozen, ensure_ascii=False).replace('", "', '",\n"') + "\n", "utf8")
        missing = sorted(set(frozen) - set(uids))
        assert not missing, f"Zniknęły uid zadań (dopisz pole uid w zadaniu): {missing[:20]}"
        new = [u for u in uids if u not in set(frozen)]
        assert not new, f"Nowe uid spoza tests/uids.json (uruchom z --dopisz): {new[:20]}"
        bad = page.evaluate("""() => {
          const codes = new Set(bundles.map(b => b.code)), ids = new Set(allKeys.map(uidOf));
          return {
            intros: Object.keys(INTROS_BY_CODE).filter(c => !codes.has(c)),
            sims: Object.keys(SIMS).filter(c => !codes.has(c)),
            coaching: Object.keys(extraCoaching).filter(u => !ids.has(u)),
            codes: bundles.length - codes.size,
            packs: bundles.flatMap((b,t) => { const p = sidesOf(b).map(s => packIdOf(t,s)); return p.filter((x,i) => p.indexOf(x) !== i).map(x => b.code+':'+x); }),
          };
        }""")
        assert bad == {"intros": [], "sims": [], "coaching": [], "codes": 0, "packs": []}, bad

        # Zapis w zwykłej stronie: odpowiedź w M1 (maj 2026), krok i podzadanie w Prądzie, kolejka treningu.
        page.evaluate("""() => {
          const m1 = topicOf('M1'), side = SIDE_OF_PACK.get('M1:maj-2026').split('-')[1];
          state.answers[`${m1}-${side}-1`] = {values:{0:'12,5'}, note:'test uid', checked:true, hint:false, method:{}, strokes:[]};
          state.attempted[`${m1}-${side}-1`] = true;
          const p1 = topicOf('P1'); state.parts[p1] = SIDE_OF_PACK.get('P1:czerwiec-2026').split('-')[1];
          state.tabs[SIDE_OF_PACK.get('P1:czerwiec-2026')] = 1; state.seen[topicOf('G2')] = true;
          state.topic = topicOf('FO03'); state.lastTopic['Mechanika'] = m1;
          storage.save();
          localStorage.setItem('fizlogos.trening.v3', JSON.stringify({ver:3, examBadUids:['E1:maj-2026:7.1','XX:usuniete:1.1']}));
        }""")
        saved = page.evaluate("localStorage.getItem('fizlogos.postep.v3')")
        trening = page.evaluate("localStorage.getItem('fizlogos.trening.v3')")
        before = page.evaluate("""() => { const m1 = topicOf('M1'), side = SIDE_OF_PACK.get('M1:maj-2026').split('-')[1];
          return {key: `${m1}-${side}-1`, uid: uidOf(`${m1}-${side}-1`)}; }""")

        rev = browser.new_page()
        rev.on("pageerror", lambda e: errors.append(str(e)))
        rev.goto(reversed_path.as_uri() + "#mechanika")
        rev.locator("#part-tabs button").first.wait_for()
        assert rev.evaluate("bundles[0].code") == "FJ05", "strona testowa nie ma odwróconej kolejności"
        rev.evaluate("([a,b]) => { localStorage.setItem('fizlogos.postep.v3', a); localStorage.setItem('fizlogos.trening.v3', b); localStorage.setItem('fizlogos.postep.v3', a); }", [saved, trening])
        rev.goto("about:blank"); rev.goto(reversed_path.as_uri()); rev.locator("#part-tabs button").first.wait_for()  # bez #działu: start z zapisanego tematu
        got = rev.evaluate("""(uid) => {
          const key = keyOfUid(uid), p1 = topicOf('P1');
          return {
            key, value: state.answers[key]?.values?.[0], note: state.answers[key]?.note, attempted: state.attempted[key] === true,
            topic: bundles[state.topic].code, part: packIdOf(p1, state.parts[p1]),
            tab: state.tabs[SIDE_OF_PACK.get('P1:czerwiec-2026')], seen: state.seen[topicOf('G2')] === true,
            last: bundles[state.lastTopic['Mechanika']].code,
            title: bundles[topicOf('M1')][key.split('-')[1]].tasks[key.split('-')[2]].id,
          };
        }""", before["uid"])
        assert got["key"] != before["key"], "klucz pozycyjny powinien się zmienić po odwróceniu"
        assert got["value"] == "12,5" and got["note"] == "test uid" and got["attempted"], got
        assert got["topic"] == "FO03" and got["part"] == "czerwiec-2026" and got["tab"] == 1 and got["seen"] and got["last"] == "M1", got
        assert before["uid"].endswith(":" + got["title"]), (before, got)
        # zapis po odwróceniu ma te same uid, a kolejka treningu zachowuje także uid usuniętego zadania
        resaved = json.loads(rev.evaluate("storage.save(), localStorage.getItem('fizlogos.postep.v3')"))
        assert before["uid"] in resaved["answers"], resaved["answers"].keys()
        rev.evaluate("refreshTrainerBadge && refreshTrainerBadge()")
        tr = rev.evaluate("JSON.parse(localStorage.getItem('fizlogos.trening.v3'))")
        assert tr is None or "XX:usuniete:1.1" in tr["examBadUids"] or tr["examBadUids"] == ['E1:maj-2026:7.1','XX:usuniete:1.1'], tr

        # Zapis zadań, których nie ma w kursie, nie znika przy kolejnym zapisie.
        rev.evaluate("""() => { const d = JSON.parse(localStorage.getItem('fizlogos.postep.v3'));
          d.answers['XX:usuniete:1.1'] = {values:{0:'1'}, checked:true}; localStorage.setItem('fizlogos.postep.v3', JSON.stringify(d)); }""")
        rev.reload(); rev.locator("#part-tabs button").first.wait_for()
        kept = json.loads(rev.evaluate("storage.save(), localStorage.getItem('fizlogos.postep.v3')"))
        assert "XX:usuniete:1.1" in kept["answers"] and before["uid"] in kept["answers"], kept["answers"].keys()
        # Dzisiejszy zapis z produkcji (klucz fizlogos.termolab.v1, order:2, klucze pozycyjne) przechodzi na uid.
        mig = browser.new_page()
        mig.on("pageerror", lambda e: errors.append(str(e)))
        mig.goto((root / "index.html").as_uri() + "#mechanika")
        mig.locator("#part-tabs button").first.wait_for()
        mig.evaluate("""() => { localStorage.clear();
          const m1 = topicOf('M1'), side = SIDE_OF_PACK.get('M1:maj-2026').split('-')[1];
          localStorage.setItem('fizlogos.termolab.v1', JSON.stringify({order:2, topic:m1, compare:false, exam:false,
            seen:{[m1]:true}, parts:{[m1]:side}, tabs:{[`${m1}-${side}`]:1},
            answers:{[`${m1}-${side}-1`]:{values:{0:'7'}, note:'', checked:true, hint:false, method:{}, strokes:[]}},
            attempted:{[`${m1}-${side}-1`]:true}}));
          localStorage.setItem('fizlogos.trainer.v1', JSON.stringify({examBadKeys:[`${m1}-${side}-1`]})); }""")
        mig.goto("about:blank"); mig.goto((root / "index.html").as_uri())
        mig.locator("#part-tabs button").first.wait_for()
        m = mig.evaluate("""() => { storage.save(); refreshTrainerBadge?.();
          return {p: JSON.parse(localStorage.getItem('fizlogos.postep.v3')), old: localStorage.getItem('fizlogos.termolab.v1') !== null}; }""")
        assert m["p"]["answers"]["M1:maj-2026:1.2"]["values"]["0"] == "7" and m["p"]["attempted"]["M1:maj-2026:1.2"], m
        assert m["p"]["topic"] == "M1" and m["p"]["parts"]["M1"] == "maj-2026" and m["p"]["tabs"]["M1:maj-2026"] == 1 and m["p"]["seen"]["M1"], m
        assert m["old"], "stary zapis ma zostać nietknięty (kopia na wypadek powrotu do starej wersji)"
        mig.evaluate("document.getElementById('trainer-open').click()")
        tr = mig.evaluate("JSON.parse(localStorage.getItem('fizlogos.trening.v3'))")
        assert tr is None or tr["examBadUids"] == ["M1:maj-2026:1.2"], tr
        assert not errors, errors
        browser.close()
finally:
    reversed_path.unlink(missing_ok=True)
print(f"OK uid: {len(uids)} stałych identyfikatorów, zapis odporny na odwrócenie kolejności 42 tematów, wstępy/wskazówki/symulacje przypięte do kodów")
