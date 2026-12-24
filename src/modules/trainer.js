/* =====================================================================
   fizLOGOS — Trening i próbna matura (src/modules/trainer.js)
   ===================================================================== */

var refreshTrainerBadge = (() => {
  /* Kolejka „Do poprawy” jest zapisana po stałych uid zadań (jak postęp w app.js);
     stary klucz z identyfikatorami pozycyjnymi odczytujemy raz i przepisujemy. */
  const TRAINER_STORAGE = "fizlogos.trening.v3";
  const TRAINER_STORAGE_OLD = "fizlogos.trainer.v1";
  const PRESETS = [
    { id: "mini", label: "Mini", count: 5, minutes: 15 },
    { id: "quiz", label: "Kartkówka", count: 10, minutes: 30 },
    { id: "half", label: "Pół arkusza", count: 15, minutes: 60 },
    { id: "full", label: "Pełna matura", count: 25, minutes: 180 },
  ];

  function loadStore() {
    const strings = list => Array.isArray(list) ? list.filter(k => typeof k === "string") : [];
    try {
      const raw = JSON.parse(localStorage.getItem(TRAINER_STORAGE) || "null");
      if (raw && typeof raw === "object") {
        const uids = strings(raw.examBadUids);
        return { examBadKeys: uids.map(keyOfUid).filter(Boolean), orphanUids: uids.filter(u => !keyOfUid(u)) };
      }
      const old = JSON.parse(localStorage.getItem(TRAINER_STORAGE_OLD) || "{}");
      return { examBadKeys: strings(old.examBadKeys), orphanUids: [] };
    } catch {
      return { examBadKeys: [], orphanUids: [] };
    }
  }

  let store = loadStore();
  function saveStore() {
    try {
      const uids = store.examBadKeys.map(uidOf).filter(Boolean);
      localStorage.setItem(TRAINER_STORAGE, JSON.stringify({ ver: 3, examBadUids: [...new Set([...store.orphanUids, ...uids])] }));
    } catch {
      /* plik lokalny */
    }
  }

  function parseKey(key) {
    const parts = String(key).split("-");
    if (parts.length !== 3) return null;
    const topic = Number(parts[0]);
    const side = parts[1];
    const index = Number(parts[2]);
    const bundle = bundles[topic];
    const task = bundle?.[side]?.tasks?.[index];
    if (!bundle || !task) return null;
    return { key, topic, side, index, bundle, pack: bundle[side], task, section: sectionOf(topic) };
  }

  function isAutoGraded(task) {
    return Boolean(task.correct || (task.fields && task.fields.length));
  }

  function sourceLabel(item) {
    if (item.pack.book) return "Zbiór CKE 2015";
    if (item.side === "own") return "fizLOGOS";
    return item.pack.source || "CKE";
  }

  function solutionText(task) {
    if (task.key) return task.key;
    if (task.correct && task.explanations) {
      return task.correct.map((c, i) => `${task.single ? "" : `${i + 1}. `}${c} — ${task.explanations[i] || ""}`).join(" ");
    }
    return "";
  }

  function formatMmSs(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function reviewKeys() {
    const set = new Set();
    for (const k of allKeys) {
      if (taskStatus(k) === "bad") set.add(k);
    }
    const validExtra = [];
    for (const k of store.examBadKeys) {
      if (!parseKey(k)) continue;
      if (taskStatus(k) === "ok") continue;
      set.add(k);
      validExtra.push(k);
    }
    if (validExtra.length !== store.examBadKeys.length) {
      store.examBadKeys = validExtra;
      saveStore();
    }
    return allKeys.filter(k => set.has(k));
  }

  function refreshBadge() {
    const btn = $("trainer-open");
    if (!btn) return;
    const count = reviewKeys().length;
    let badge = btn.querySelector(".trainer-badge");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "trainer-badge";
      btn.appendChild(badge);
    }
    badge.textContent = String(count);
    badge.hidden = count === 0;
    btn.setAttribute("aria-label", count > 0 ? `Trening i matura (${count} do poprawy)` : "Trening i matura");
    const tabCount = $("trainer")?.querySelector(".tr-tab-count");
    if (tabCount) {
      tabCount.textContent = String(count);
      tabCount.hidden = count === 0;
    }
  }

  const tr = {
    tab: "exam",
    view: "setup",
    selectedSections: new Set(availableSections.map(s => s.name)),
    source: "all",
    autoOnly: true,
    presetId: "mini",
    untimed: false,
    exam: null,
    timerId: null,
    reviewIndex: 0,
    reviewDrafts: {},
    reviewChecked: {},
    reviewHint: {},
    reviewNotice: "",
  };

  function stopTimer() {
    if (tr.timerId) {
      clearInterval(tr.timerId);
      tr.timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (!tr.exam || tr.exam.untimed || tr.view !== "active") return;
    tr.timerId = setInterval(() => {
      if (!tr.exam || tr.view !== "active" || tr.exam.paused) return;
      tr.exam.remainingSec = Math.max(0, tr.exam.remainingSec - 1);
      tr.exam.elapsedSec += 1;
      const timerEl = $("trainer")?.querySelector(".tr-timer");
      if (timerEl) {
        timerEl.textContent = formatMmSs(tr.exam.remainingSec);
        timerEl.dataset.low = tr.exam.remainingSec <= 120 ? "true" : "false";
      }
      if (tr.exam.remainingSec <= 0) {
        finishExam(true);
      }
    }, 1000);
  }

  function matchingKeys(sectionSet, sourceMode, autoOnly) {
    return allKeys.filter(k => {
      const parsed = parseKey(k);
      if (!parsed || !sectionSet.has(parsed.section)) return false;
      if (sourceMode === "cke" && parsed.side === "own") return false;
      if (sourceMode === "own" && parsed.side !== "own") return false;
      if (autoOnly && !isAutoGraded(parsed.task)) return false;
      return true;
    });
  }

  function sampleBalancedKeys(pool, count) {
    const bySec = new Map();
    for (const k of pool) {
      const sec = sectionOf(Number(k.split("-")[0]));
      if (!bySec.has(sec)) bySec.set(sec, []);
      bySec.get(sec).push(k);
    }
    const buckets = shuffle([...bySec.values()].map(list => shuffle(list)));
    const picked = [];
    while (picked.length < count) {
      let progressed = false;
      for (const b of buckets) {
        if (b.length && picked.length < count) {
          picked.push(b.pop());
          progressed = true;
        }
      }
      if (!progressed) break;
    }
    return picked;
  }

  function hasAnyResponse(task, ans) {
    if (!ans) return false;
    if (task.correct) {
      return task.correct.some((_, i) => ans.values[i] !== undefined && String(ans.values[i]).trim() !== "");
    }
    if (task.fields && task.fields.length) {
      return task.fields.some((_, i) => String(ans.values[i] ?? "").trim() !== "");
    }
    return String(ans.note ?? "").trim().length > 0;
  }

  function renderTaskBody(item, ans, radioPrefix) {
    const { task, pack, bundle } = item;
    const leadHtml = task.zbior ? blocksHtml(task.lead, "intro") : (pack.intro ? `<p class="intro">${rich(pack.intro)}</p>` : "");
    const leadFigs = task.zbior ? figList(task.leadFigs) : (pack.img ? diagram(pack.img, pack.alt) : "");
    const promptHtml = task.promptBlocks ? blocksHtml(task.promptBlocks, "prompt") : `<p class="prompt">${rich(task.prompt)}</p>`;
    const promptFigs = task.zbior && !isChoiceFigTask(task) ? figList(task.promptFigs) : "";
    const extraFig = task.extra ? diagram(task.extra, task.extraAlt || "Rysunek do podzadania.", "task-extra") : "";
    let inputsHtml = "";
    if (task.correct) {
      inputsHtml = choicesMarkup(task, ans, radioPrefix);
    } else if (task.fields && task.fields.length) {
      inputsHtml = fieldsMarkup(task, ans);
    } else {
      inputsHtml = `<label class="notes">Tok rozumowania<textarea data-tr-note placeholder="Zapisz użyte zależności i wnioski.">${esc(ans.note || "")}</textarea></label>`;
    }
    return `
      <div class="tr-task-meta">
        <span><strong>${esc(item.section)}</strong> · ${rich(bundle.title)} · ${esc(sourceLabel(item))}</span>
        ${task.noPoints ? "" : `<span class="points">0–${task.max} pkt</span>`}
      </div>
      <h4>${rich(task.title || `Zadanie ${task.id}`)}</h4>
      ${leadHtml}${leadFigs}${promptHtml}${promptFigs}${extraFig}${inputsHtml}
    `;
  }

  function startExam() {
    const preset = PRESETS.find(p => p.id === tr.presetId) || PRESETS[0];
    const pool = matchingKeys(tr.selectedSections, tr.source, tr.autoOnly);
    if (!pool.length) return;
    const keys = sampleBalancedKeys(pool, preset.count);
    const durationSec = tr.untimed ? 0 : preset.minutes * 60;
    tr.exam = {
      keys,
      index: 0,
      answers: keys.map(() => ({ values: {}, note: "" })),
      untimed: tr.untimed,
      durationSec,
      remainingSec: durationSec,
      elapsedSec: 0,
      startedAt: Date.now(),
      paused: false,
      timedOut: false,
      addedWrongCount: 0,
      results: null,
    };
    tr.view = "active";
    render();
    startTimer();
  }

  function gradeExamItem(key, ans) {
    const item = parseKey(key);
    const { task } = item;
    const answered = hasAnyResponse(task, ans);
    if (!isAutoGraded(task)) {
      return { item, answered, status: "manual", maxPts: null, pts: null, expectedSummary: solutionText(task) };
    }
    if (!answered) {
      const expected = task.correct
        ? task.correct.join(", ")
        : task.fields.map(f => `${f.label}: ${String(f.expected).replace(".", ",")} ${f.unit || ""}`).join(" · ");
      return { item, answered: false, status: "empty", maxPts: task.noPoints ? 1 : task.max, pts: 0, expectedSummary: expected };
    }
    const ev = evaluate(task, { ...ans, values: ans.values ?? [] });
    const graded = ev.matches.filter(m => m !== null);
    const ok = graded.length > 0 && graded.every(Boolean);
    const maxPts = task.noPoints ? 1 : task.max;
    const pts = ev.score !== null ? ev.score : (ok ? maxPts : 0);
    const expected = task.correct
      ? task.correct.join(", ")
      : task.fields.map(f => `${f.label}: ${String(f.expected).replace(".", ",")} ${f.unit || ""}`).join(" · ");
    return { item, answered: true, status: ok ? "ok" : "bad", maxPts, pts, ev, expectedSummary: expected };
  }

  function finishExam(timedOut = false) {
    if (!tr.exam || tr.view !== "active") return;
    stopTimer();
    if (!tr.exam.untimed && tr.exam.elapsedSec === 0) {
      tr.exam.elapsedSec = Math.max(0, Math.round((Date.now() - tr.exam.startedAt) / 1000));
    } else if (tr.exam.untimed) {
      tr.exam.elapsedSec = Math.max(0, Math.round((Date.now() - tr.exam.startedAt) / 1000));
    }
    tr.exam.timedOut = timedOut;
    const results = tr.exam.keys.map((key, i) => gradeExamItem(key, tr.exam.answers[i]));
    tr.exam.results = results;

    let added = 0;
    const badSet = new Set(store.examBadKeys);
    for (const r of results) {
      if (r.status === "bad" && !badSet.has(r.item.key)) {
        badSet.add(r.item.key);
        added++;
      }
    }
    store.examBadKeys = [...badSet];
    saveStore();
    tr.exam.addedWrongCount = added;
    tr.view = "report";
    refreshBadge();
    render();
  }

  function answerSummary(item, ans) {
    const { task } = item;
    if (!hasAnyResponse(task, ans)) return "brak odpowiedzi";
    if (task.correct) return task.correct.map((_, i) => ans.values[i] || "—").join(", ");
    if (task.fields && task.fields.length) {
      return task.fields.map((f, i) => `${plain(f.label)}: ${ans.values[i] || "—"} ${f.unit || ""}`).join(" · ");
    }
    return ans.note || "zapisano notatkę";
  }

  function renderSetup() {
    const preset = PRESETS.find(p => p.id === tr.presetId) || PRESETS[0];
    const pool = matchingKeys(tr.selectedSections, tr.source, tr.autoOnly);
    const drawCount = Math.min(preset.count, pool.length);

    const secRows = availableSections.map(sec => {
      const cnt = matchingKeys(new Set([sec.name]), tr.source, tr.autoOnly).length;
      const checked = tr.selectedSections.has(sec.name);
      return `<label class="tr-sec-item${cnt === 0 ? " is-empty" : ""}">
        <span class="tr-sec-name"><input type="checkbox" data-tr-sec="${esc(sec.name)}" ${checked ? "checked" : ""}><span>${esc(sec.dzial)}. ${esc(sec.name)}</span></span>
        <small>${cnt}</small>
      </label>`;
    }).join("");

    const presetButtons = PRESETS.map(p => `
      <button type="button" class="tr-preset" data-tr-preset="${p.id}" aria-pressed="${p.id === tr.presetId}">
        <strong>${esc(p.label)} · ${p.count} zadań</strong>
        <span>${p.minutes} min</span>
      </button>
    `).join("");

    return `
      <p class="tr-lead">Losowy arkusz próbny z wybranego zakresu działów. W trakcie rozwiązywania zegar odlicza czas, a wskazówki i rozwiązania są ukryte — po zakończeniu dostaniesz diagnozę działową.</p>
      <div class="tr-setup-grid">
        <div class="tr-card">
          <div class="tr-card-head">
            <h3>Zakres działów</h3>
            <div class="tr-quick">
              <button type="button" data-tr-sec-all>Wszystkie</button>
              <button type="button" data-tr-sec-current>Bieżący dział</button>
              <button type="button" data-tr-sec-none>Wyczyść</button>
            </div>
          </div>
          <div class="tr-sec-list">${secRows}</div>
        </div>

        <div class="tr-card">
          <div class="tr-option-group">
            <span class="tr-option-title">Źródło zadań</span>
            <div class="tr-radio-col">
              <label><input type="radio" name="tr-source" value="all" ${tr.source === "all" ? "checked" : ""}><span>Wszystkie (CKE, Zbiór 2015, fizLOGOS)</span></label>
              <label><input type="radio" name="tr-source" value="cke" ${tr.source === "cke" ? "checked" : ""}><span>Tylko CKE i Zbiór CKE 2015</span></label>
              <label><input type="radio" name="tr-source" value="own" ${tr.source === "own" ? "checked" : ""}><span>Tylko zadania fizLOGOS</span></label>
            </div>
          </div>

          <div class="tr-option-group">
            <label class="tr-check-line"><input type="checkbox" data-tr-auto ${tr.autoOnly ? "checked" : ""}><span>Tylko zadania z automatyczną oceną</span></label>
          </div>

          <div class="tr-option-group">
            <span class="tr-option-title">Długość i czas</span>
            <div class="tr-presets">${presetButtons}</div>
          </div>

          <div class="tr-option-group">
            <label class="tr-check-line"><input type="checkbox" data-tr-untimed ${tr.untimed ? "checked" : ""}><span>Bez limitu czasu (swobodny trening)</span></label>
          </div>
        </div>
      </div>

      <div class="tr-start-bar">
        <span class="tr-start-info">Dostępnych zadań: <strong>${pool.length}</strong> · do wylosowania: <strong>${drawCount}</strong></span>
        <button type="button" class="tr-btn-primary" data-tr-start ${pool.length === 0 ? "disabled" : ""}>Rozpocznij arkusz (${drawCount}) →</button>
      </div>
    `;
  }

  function renderActiveExam() {
    const ex = tr.exam;
    const i = ex.index;
    const item = parseKey(ex.keys[i]);
    const ans = ex.answers[i];

    const pills = ex.keys.map((k, idx) => {
      const pItem = parseKey(k);
      const answered = hasAnyResponse(pItem.task, ex.answers[idx]);
      return `<button type="button" class="tr-nav-pill" data-tr-q="${idx}" aria-current="${idx === i ? "step" : "false"}" data-answered="${answered}">${idx + 1}</button>`;
    }).join("");

    const timerHtml = ex.untimed
      ? `<span class="tr-timer" data-low="false">Bez limitu</span>`
      : `<span class="tr-timer" data-low="${ex.remainingSec <= 120}">${formatMmSs(ex.remainingSec)}</span>
         <button type="button" class="tr-btn-quiet" data-tr-pause>${ex.paused ? "Wznów zegar" : "Pauza"}</button>`;

    return `
      <div class="tr-exam-bar">
        <div><strong>Zadanie ${i + 1} z ${ex.keys.length}</strong></div>
        <div class="tr-timer-wrap">
          ${timerHtml}
          <button type="button" class="tr-btn-primary" data-tr-finish>Zakończ i oceń arkusz</button>
        </div>
      </div>

      <div class="tr-nav-strip" aria-label="Numery zadań w arkuszu">${pills}</div>

      ${ex.paused
        ? `<div class="tr-paused-banner"><h4>Arkusz wstrzymany</h4><p>Zegar zatrzymany. Kliknij „Wznów zegar”, aby kontynuować.</p></div>`
        : `<article class="tr-task-card" data-tr-key="${esc(item.key)}">${renderTaskBody(item, ans, `tr-ex-${i}`)}</article>`}

      <div class="tr-exam-foot">
        <button type="button" class="tr-btn-quiet" data-tr-prev ${i === 0 ? "disabled" : ""}>← Poprzednie</button>
        <button type="button" class="tr-btn-quiet" data-tr-next ${i === ex.keys.length - 1 ? "disabled" : ""}>Następne →</button>
      </div>
    `;
  }

  function renderReport() {
    const ex = tr.exam;
    const results = ex.results;
    const autoItems = results.filter(r => r.status !== "manual");
    const okCount = autoItems.filter(r => r.status === "ok").length;
    const badCount = autoItems.filter(r => r.status === "bad").length;
    const manualCount = results.length - autoItems.length;
    const pct = autoItems.length ? Math.round((okCount / autoItems.length) * 100) : 0;

    const bySection = new Map();
    for (const r of results) {
      const sec = r.item.section;
      if (!bySection.has(sec)) bySection.set(sec, { sec, ok: 0, autoTotal: 0, manual: 0 });
      const row = bySection.get(sec);
      if (r.status === "manual") row.manual++;
      else {
        row.autoTotal++;
        if (r.status === "ok") row.ok++;
      }
    }
    const diagRows = [...bySection.values()]
      .sort((a, b) => {
        const pa = a.autoTotal ? a.ok / a.autoTotal : 1;
        const pb = b.autoTotal ? b.ok / b.autoTotal : 1;
        return pa - pb || a.sec.localeCompare(b.sec);
      })
      .map(d => {
        const dpct = d.autoTotal ? Math.round((d.ok / d.autoTotal) * 100) : 100;
        const tier = dpct >= 75 ? "good" : dpct >= 45 ? "mid" : "weak";
        return `
          <div class="tr-diag-row">
            <div class="tr-diag-top">
              <strong>${esc(d.sec)} · ${d.autoTotal ? `${d.ok}/${d.autoTotal} (${dpct}%)` : `${d.manual} do samooceny`}</strong>
              <button type="button" class="tr-btn-quiet" data-tr-jump-sec="${esc(d.sec)}">Przejdź do działu →</button>
            </div>
            <div class="tr-bar-track"><div class="tr-bar-fill" data-tier="${tier}" style="width:${dpct}%"></div></div>
          </div>
        `;
      }).join("");

    const reviewCards = results.map((r, idx) => {
      const statusMap = {
        ok: ["✓ Poprawnie", "is-ok"],
        bad: ["✗ Błędnie", "is-bad"],
        empty: ["○ Bez odpowiedzi", "is-empty"],
        manual: ["✎ Do samooceny", "is-manual"],
      };
      const [stText, stCls] = statusMap[r.status];
      const sol = solutionText(r.item.task);
      return `
        <article class="tr-review-item ${stCls}">
          <div class="tr-review-item-head">
            <span><strong>${idx + 1}.</strong> ${esc(r.item.section)} · ${rich(r.item.bundle.title)} (${esc(r.item.task.id)})</span>
            <span class="tr-status-pill ${stCls}">${stText}</span>
          </div>
          <p class="tr-compare-ans"><strong>Twoja odpowiedź:</strong> ${rich(answerSummary(r.item, ex.answers[idx]))}${r.status !== "manual" ? ` · <strong>Klucz:</strong> ${rich(r.expectedSummary)}` : ""}</p>
          <details class="solution">
            <summary>Rozwiązanie</summary>
            <p>${rich(sol)}</p>
            ${r.item.task.zbior ? figList(r.item.task.keyFigs) : ""}
          </details>
          <div style="margin-top:8px"><button type="button" class="tr-btn-quiet" data-tr-open-task="${esc(r.item.key)}">Otwórz w kursie →</button></div>
        </article>
      `;
    }).join("");

    return `
      ${ex.timedOut ? `<div class="tr-notice">Czas na rozwiązanie arkusza upłynął — odpowiedzi zostały automatycznie ocenione.</div>` : ""}
      ${badCount > 0 ? `<div class="tr-notice is-good">
        <span>Błędne zadania (${badCount}) są dostępne w kolejce „Do poprawy”${ex.addedWrongCount ? ` (dodano ${ex.addedWrongCount} nowych)` : ""}.</span>
        <button type="button" class="tr-btn-quiet" data-tr-tab="review">Otwórz kolejkę „Do poprawy” →</button>
      </div>` : ""}

      <div class="tr-summary-grid">
        <div class="tr-stat"><small>Wynik automatyczny</small><strong>${autoItems.length ? `${okCount} / ${autoItems.length} (${pct}%)` : "brak"}</strong></div>
        <div class="tr-stat"><small>Czas pracy</small><strong>${formatMmSs(ex.elapsedSec)}</strong></div>
        <div class="tr-stat"><small>Błędne / otwarte</small><strong>${badCount} błędnych${manualCount ? ` · ${manualCount} otw.` : ""}</strong></div>
      </div>

      <h3>Diagnoza według działów</h3>
      <div class="tr-diag-list">${diagRows}</div>

      <div class="tr-card-head">
        <h3>Przegląd zadań i rozwiązań</h3>
        <button type="button" class="tr-btn-primary" data-tr-new>Nowy arkusz</button>
      </div>
      <div class="tr-review-list">${reviewCards}</div>
    `;
  }

  function renderReviewQueue() {
    const keys = reviewKeys();
    const banner = tr.reviewNotice
      ? `<div class="tr-notice is-good"><span>${rich(tr.reviewNotice)}</span></div>`
      : "";

    if (!keys.length) {
      return `
        ${banner}
        <div class="tr-empty-state">
          <h3>Kolejka „Do poprawy” jest pusta</h3>
          <p>Świetnie — nie masz aktualnie żadnych błędnie sprawdzonych zadań z kursu ani z próbnych matur.</p>
          <button type="button" class="tr-btn-primary" data-tr-tab="exam">Uruchom próbną maturę →</button>
        </div>
      `;
    }

    if (tr.reviewIndex >= keys.length) tr.reviewIndex = keys.length - 1;
    if (tr.reviewIndex < 0) tr.reviewIndex = 0;

    const currentKey = keys[tr.reviewIndex];
    const item = parseKey(currentKey);
    const { task } = item;
    if (!tr.reviewDrafts[currentKey]) {
      const saved = state.answers[currentKey];
      tr.reviewDrafts[currentKey] = {
        values: saved?.values ? { ...saved.values } : {},
        note: saved?.note || "",
      };
    }
    const ans = tr.reviewDrafts[currentKey];
    const checkedErr = tr.reviewChecked[currentKey] || "";
    const showHint = Boolean(tr.reviewHint[currentKey]);
    const secsCount = new Set(keys.map(k => sectionOf(Number(k.split("-")[0])))).size;

    const pills = keys.map((k, idx) => {
      const it = parseKey(k);
      return `<button type="button" class="tr-nav-pill" data-tr-rev-q="${idx}" aria-current="${idx === tr.reviewIndex ? "step" : "false"}">${idx + 1} · ${esc(it.task.id)}</button>`;
    }).join("");

    let diagHtml = "";
    if (checkedErr === "__INVALID__") {
      diagHtml = `<div class="response error">Uzupełnij wszystkie pola odpowiedzi, zanim rozpoczniesz sprawdzanie.</div>`;
    } else if (checkedErr === "__BAD__") {
      if (task.correct) {
        const ev = evaluate(task, { ...ans, values: ans.values ?? [] });
        diagHtml = `<div class="response"><strong>${ev.count}/${ev.matches.length} poprawnych wskazań</strong><ul>${ev.matches.map((ok, idx) =>
          `<li><strong>${task.single ? "Wybór" : `Wiersz ${idx + 1}`}</strong> · ${ok ? "Poprawnie" : `Sprawdź jeszcze raz. ${rich(task.explanations?.[idx] || "")}`}</li>`
        ).join("")}</ul></div>`;
      } else {
        const ev = evaluate(task, { ...ans, values: ans.values ?? [] });
        const list = ev.matches.map((ok, idx) => {
          if (ok === null) return "";
          const field = task.fields[idx];
          const read = readAnswer(ans.values[idx], field), n = read.number;
          const scale = field.scales?.find(s => matchesExpected(field, n / s.factor));
          return `<li><strong>${rich(field.label)}</strong> · ${ok ? "Wynik jest poprawny." : rich(read.unit === "other" && !scale ? unitMessage(field, read.typed) : diagnose(field, n, scale))}</li>`;
        }).join("");
        diagHtml = `<div class="response"><strong>${ev.count}/${ev.matches.filter(m => m !== null).length} poprawnych wyników</strong><ul>${list}</ul></div>`;
      }
    }

    const sol = solutionText(task);
    return `
      ${banner}
      <div class="tr-exam-bar">
        <div><strong>Do poprawy: ${keys.length} zadań</strong> z ${secsCount} działów</div>
        <button type="button" class="tr-btn-quiet" data-tr-open-task="${esc(currentKey)}">Otwórz w kursie →</button>
      </div>
      <div class="tr-nav-strip" aria-label="Zadania do poprawy">${pills}</div>
      <article class="tr-task-card" data-tr-key="${esc(currentKey)}">
        ${renderTaskBody(item, ans, `tr-rev-${tr.reviewIndex}`)}
        <div class="actions" style="margin-top:12px">
          <button type="button" class="check" data-tr-rev-check>Sprawdź odpowiedź</button>
          ${task.hint ? `<button type="button" class="quiet" data-tr-rev-hint>${showHint ? "Ukryj wskazówkę" : "Wskazówka"}</button>` : ""}
        </div>
        ${diagHtml}
        ${showHint && task.hint ? `<div class="hint"><strong>Wskazówka.</strong> ${rich(task.hint)}</div>` : ""}
        ${sol ? `<details class="solution" style="margin-top:10px"><summary>Rozwiązanie</summary><p>${rich(sol)}</p>${task.zbior ? figList(task.keyFigs) : ""}</details>` : ""}
      </article>
    `;
  }

  function render() {
    const dlg = $("trainer");
    if (!dlg) return;
    const revCount = reviewKeys().length;
    const bodyHtml = tr.tab === "graph"
      ? `<div id="graph-lab-root"></div>`
      : tr.tab === "gen"
        ? `<div id="problem-gen-root"></div>`
        : tr.tab === "challenges"
          ? `<div id="challenges-root"></div>`
        : tr.tab === "review"
          ? renderReviewQueue()
          : tr.view === "active"
            ? renderActiveExam()
            : tr.view === "report"
              ? renderReport()
              : renderSetup();

    dlg.innerHTML = `
      <header class="tr-head">
        <div class="tr-head-left">
          <h2 id="trainer-title">Trening i próbna matura</h2>
          <div class="tr-tabs" role="tablist" aria-label="Tryby treningu">
            <button type="button" role="tab" data-tr-tab="exam" aria-selected="${tr.tab === "exam"}">Próbna matura</button>
            <button type="button" role="tab" data-tr-tab="review" aria-selected="${tr.tab === "review"}">Do poprawy <span class="tr-tab-count" ${revCount === 0 ? "hidden" : ""}>${revCount}</span></button>
            <button type="button" role="tab" data-tr-tab="graph" aria-selected="${tr.tab === "graph"}">Wykresy CKE</button>
            <button type="button" role="tab" data-tr-tab="gen" aria-selected="${tr.tab === "gen"}">Generator zadań</button>
            <button type="button" role="tab" data-tr-tab="challenges" aria-selected="${tr.tab === "challenges"}">Wyzwania i paradoksy</button>
          </div>
        </div>
        <div class="tr-head-actions">
          <button type="button" class="tr-btn-quiet" data-tr-formulas>Karta wzorów</button>
          <button type="button" class="close" data-tr-close aria-label="Zamknij trening i próbną maturę">×</button>
        </div>
      </header>
      <div class="tr-body">${bodyHtml}</div>
    `;
    if (tr.tab === "graph" && typeof mountGraphLab === "function") {
      mountGraphLab(dlg.querySelector("#graph-lab-root"));
    }
    if (tr.tab === "gen" && typeof mountProblemGen === "function") {
      mountProblemGen(dlg.querySelector("#problem-gen-root"));
    }
    if (tr.tab === "challenges" && typeof mountChallenges === "function") {
      mountChallenges(dlg.querySelector("#challenges-root"));
    }
    if (typeof fitFigGrids === "function") fitFigGrids(dlg);
    refreshBadge();
  }

  function handleReviewCheck() {
    const keys = reviewKeys();
    const key = keys[tr.reviewIndex];
    if (!key) return;
    const item = parseKey(key);
    const { task } = item;
    const draft = tr.reviewDrafts[key] || { values: {}, note: "" };

    const size = task.correct?.length ?? task.fields.length;
    const entries = Array.from({ length: size }, (_, i) => String(draft.values[i] ?? "").trim());
    if (size > 0 && (task.anyField ? entries.every(v => !v) : entries.some(v => !v))) {
      tr.reviewChecked[key] = "__INVALID__";
      render();
      return;
    }
    if (task.fields?.length && entries.some((val, i) => val && !Number.isFinite(readAnswer(val, task.fields[i]).number))) {
      tr.reviewChecked[key] = "__INVALID__";
      render();
      return;
    }

    const prev = state.answers[key] || {};
    state.answers[key] = {
      ...prev,
      values: { ...draft.values },
      note: draft.note ?? prev.note ?? "",
      checked: true,
    };
    state.attempted[key] = true;
    const status = taskStatus(key);
    if (status === "ok") {
      store.examBadKeys = store.examBadKeys.filter(k => k !== key);
      saveStore();
      delete tr.reviewDrafts[key];
      delete tr.reviewChecked[key];
      tr.reviewNotice = `✓ Poprawnie! Zadanie (${item.task.id} · ${item.bundle.title}) zostało zaliczone i usunięte z kolejki.`;
      update();
      render();
    } else {
      tr.reviewChecked[key] = "__BAD__";
      tr.reviewNotice = "";
      update();
      render();
    }
  }

  function bindDialog() {
    const openBtn = $("trainer-open");
    const dlg = $("trainer");
    if (!openBtn || !dlg) return;

    openBtn.addEventListener("click", () => {
      tr.reviewNotice = "";
      render();
      dlg.showModal();
      if (tr.view === "active" && tr.exam && !tr.exam.untimed) startTimer();
    });

    dlg.addEventListener("close", () => {
      stopTimer();
    });

    dlg.addEventListener("input", event => {
      if (tr.tab === "graph" || tr.tab === "gen" || tr.tab === "challenges") return;
      const node = event.target;
      if (tr.tab === "exam" && tr.view === "active" && tr.exam) {
        const ans = tr.exam.answers[tr.exam.index];
        if (node.hasAttribute("data-value")) {
          ans.values[node.dataset.value] = node.value;
          const pill = dlg.querySelector(`[data-tr-q="${tr.exam.index}"]`);
          if (pill) pill.dataset.answered = String(hasAnyResponse(parseKey(tr.exam.keys[tr.exam.index]).task, ans));
        } else if (node.hasAttribute("data-tr-note")) {
          ans.note = node.value;
          const pill = dlg.querySelector(`[data-tr-q="${tr.exam.index}"]`);
          if (pill) pill.dataset.answered = String(hasAnyResponse(parseKey(tr.exam.keys[tr.exam.index]).task, ans));
        }
        return;
      }
      if (tr.tab === "review") {
        const keys = reviewKeys();
        const key = keys[tr.reviewIndex];
        if (!key) return;
        const draft = tr.reviewDrafts[key] ??= { values: {}, note: "" };
        if (node.hasAttribute("data-value")) {
          draft.values[node.dataset.value] = node.value;
        } else if (node.hasAttribute("data-tr-note")) {
          draft.note = node.value;
        }
      }
    });

    dlg.addEventListener("change", event => {
      if (tr.tab === "graph" || tr.tab === "gen" || tr.tab === "challenges") return;
      const node = event.target;
      if (node.hasAttribute("data-tr-sec")) {
        const sec = node.dataset.trSec;
        if (node.checked) tr.selectedSections.add(sec);
        else tr.selectedSections.delete(sec);
        render();
        return;
      }
      if (node.name === "tr-source") {
        tr.source = node.value;
        render();
        return;
      }
      if (node.hasAttribute("data-tr-auto")) {
        tr.autoOnly = node.checked;
        render();
        return;
      }
      if (node.hasAttribute("data-tr-untimed")) {
        tr.untimed = node.checked;
        render();
      }
    });

    dlg.addEventListener("click", event => {
      if (event.target === dlg || event.target.closest("[data-tr-close]")) {
        dlg.close();
        return;
      }
      const zoomBtn = event.target.closest("[data-zoom]");
      if (zoomBtn) {
        const key = zoomBtn.dataset.zoom;
        const z = $("zoom"), img = z.querySelector("img");
        img.src = ART[key];
        img.alt = zoomBtn.querySelector("img")?.alt || zoomBtn.dataset.alt || "";
        z.showModal();
        return;
      }
      if (event.target.closest("[data-tr-formulas]")) {
        $("formulas-open").click();
        return;
      }
      const tabBtn = event.target.closest("[data-tr-tab]");
      if (tabBtn) {
        tr.tab = tabBtn.dataset.trTab;
        if (tr.tab !== "review") tr.reviewNotice = "";
        render();
        return;
      }
      if (event.target.closest("[data-tr-sec-all]")) {
        tr.selectedSections = new Set(availableSections.map(s => s.name));
        render();
        return;
      }
      if (event.target.closest("[data-tr-sec-current]")) {
        tr.selectedSections = new Set([sectionOf(state.topic)]);
        render();
        return;
      }
      if (event.target.closest("[data-tr-sec-none]")) {
        tr.selectedSections.clear();
        render();
        return;
      }
      const presetBtn = event.target.closest("[data-tr-preset]");
      if (presetBtn) {
        tr.presetId = presetBtn.dataset.trPreset;
        render();
        return;
      }
      if (event.target.closest("[data-tr-start]")) {
        startExam();
        dlg.querySelector(".tr-body").scrollTop = 0;
        return;
      }
      const qBtn = event.target.closest("[data-tr-q]");
      if (qBtn && tr.exam) {
        tr.exam.index = Number(qBtn.dataset.trQ);
        render();
        dlg.querySelector(".tr-body").scrollTop = 0;
        return;
      }
      if (event.target.closest("[data-tr-prev]") && tr.exam && tr.exam.index > 0) {
        tr.exam.index--;
        render();
        dlg.querySelector(".tr-body").scrollTop = 0;
        return;
      }
      if (event.target.closest("[data-tr-next]") && tr.exam && tr.exam.index < tr.exam.keys.length - 1) {
        tr.exam.index++;
        render();
        dlg.querySelector(".tr-body").scrollTop = 0;
        return;
      }
      if (event.target.closest("[data-tr-pause]") && tr.exam) {
        tr.exam.paused = !tr.exam.paused;
        render();
        return;
      }
      if (event.target.closest("[data-tr-finish]")) {
        finishExam(false);
        dlg.querySelector(".tr-body").scrollTop = 0;
        return;
      }
      if (event.target.closest("[data-tr-new]")) {
        stopTimer();
        tr.exam = null;
        tr.view = "setup";
        render();
        return;
      }
      const jumpSecBtn = event.target.closest("[data-tr-jump-sec]");
      if (jumpSecBtn) {
        const sec = jumpSecBtn.dataset.trJumpSec;
        dlg.close();
        const t = topicsIn(sec)[0];
        if (t !== undefined) goTo(t, entryPart(t));
        return;
      }
      const openTaskBtn = event.target.closest("[data-tr-open-task]");
      if (openTaskBtn) {
        const item = parseKey(openTaskBtn.dataset.trOpenTask);
        dlg.close();
        if (item) {
          state.tabs[`${item.topic}-${item.side}`] = item.index;
          goTo(item.topic, item.side);
        }
        return;
      }
      const revQBtn = event.target.closest("[data-tr-rev-q]");
      if (revQBtn) {
        tr.reviewIndex = Number(revQBtn.dataset.trRevQ);
        tr.reviewNotice = "";
        render();
        return;
      }
      if (event.target.closest("[data-tr-rev-check]")) {
        handleReviewCheck();
        return;
      }
      if (event.target.closest("[data-tr-rev-hint]")) {
        const keys = reviewKeys();
        const key = keys[tr.reviewIndex];
        if (key) tr.reviewHint[key] = !tr.reviewHint[key];
        render();
      }
    });
  }

  window.reloadTrainerStore = () => {
    store = loadStore();
    refreshBadge();
  };

  bindDialog();
  refreshBadge();
  return refreshBadge;
})();
