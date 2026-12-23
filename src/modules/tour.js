/* =====================================================================
   fizLOGOS — Interaktywny przewodnik Spotlight Tour (src/modules/tour.js)
   ===================================================================== */

var startTour = (() => {
  const TOUR_KEY = "fizlogos.tour.seen.v1";

  const STEPS = [
    {
      title: "Start i szybki powrót",
      text: "Logo φ fizLOGOS oraz przycisk „Start” w każdej chwili zabiorą Cię z powrotem na ekran główny z kaflami działów, symulacji i ogólnym postępem kursu.",
      prepare() {
        if (typeof openHome === "function" && state.view !== "home") openHome({ push: false });
      },
      target() {
        return document.getElementById("brand-home");
      },
    },
    {
      title: "Działy i tematy jak w podręczniku",
      text: "Wybierz jeden z 12 działów podstawy programowej. Wewnątrz działów tematy ułożone są w logicznej kolejności podręcznikowej — ze statusem ukończenia i liczbą symulacji.",
      prepare() {
        if (typeof openHome === "function" && state.view !== "home") openHome({ push: false });
      },
      target() {
        return document.querySelector(".home-sections-list, .home-sections-grid") || document.getElementById("toc");
      },
    },
    {
      title: "Ścieżka nauki w każdym temacie",
      text: "Ten pasek prowadzi Cię krok po kroku: od teorii i symulacji, przez oryginalne arkusze CKE i Zbiór 2015, aż po zadania autorskie fizLOGOS.",
      prepare() {
        const m1 = typeof topicOf === "function" ? topicOf("M1") : 0;
        if (typeof openCourse === "function") openCourse(m1, "theory", { scroll: false, push: false });
      },
      target() {
        return document.getElementById("part-tabs");
      },
    },
    {
      title: "Symulacje i dwa style plansz",
      text: "W teorii uruchomisz interaktywne doświadczenia (z przełącznikiem „Animacja | Statyczna”) oraz przełączysz styl ilustracji między Quanta a Feynman.",
      prepare() {
        const m1 = typeof topicOf === "function" ? topicOf("M1") : 0;
        if (typeof openCourse === "function" && (state.view !== "course" || state.topic !== m1 || partOf(m1) !== "theory")) {
          openCourse(m1, "theory", { scroll: false, push: false });
        }
      },
      target() {
        const sim = document.getElementById("sim-lab");
        if (sim && !sim.hidden && sim.getBoundingClientRect().height > 20) return sim;
        return document.querySelector("#topic-intro .fig-style-bar") || document.getElementById("topic-intro");
      },
    },
    {
      title: "Karta wzorów i próbna matura",
      text: "Tu otworzysz wyszukiwarkę wzorów CKE z opisami symboli oraz generator próbnych arkuszy z zegarem i kolejką zadań „Do poprawy”.",
      prepare() {
        if (typeof openCourse === "function" && state.view !== "course") {
          const m1 = typeof topicOf === "function" ? topicOf("M1") : state.topic;
          openCourse(m1, "theory", { scroll: false, push: false });
        }
      },
      target() {
        return document.querySelector(".workspace-head .controls") || document.getElementById("formulas-open");
      },
    },
    {
      title: "Tryb nauki i tryb egzaminu",
      text: "Przełączaj swobodnie między nauką z podpowiedziami a trybem egzaminu, który ukrywa teorię, wskazówki i rozwiązania. W górnym pasku zmienisz też motyw (jasny, laboratoryjny lub ciemny).",
      prepare() {
        if (typeof openCourse === "function" && state.view !== "course") {
          const m1 = typeof topicOf === "function" ? topicOf("M1") : state.topic;
          openCourse(m1, "theory", { scroll: false, push: false });
        }
      },
      target() {
        return document.getElementById("mode");
      },
    },
  ];

  let active = false;
  let index = 0;
  let root = null;
  let spot = null;
  let card = null;
  let returnView = null;
  let returnTopic = null;
  let returnPart = null;
  let prevFocus = null;
  let repositionTimer = null;

  function markSeen() {
    try { localStorage.setItem(TOUR_KEY, "1"); } catch {/* plik lokalny */}
  }

  function createUi() {
    if (root) return;
    root = document.createElement("div");
    root.className = "tour-root";
    root.id = "tour-overlay";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-labelledby", "tour-step-title");
    root.innerHTML = `
      <div class="tour-backdrop-click" data-tour-skip></div>
      <div class="tour-spotlight" aria-hidden="true"></div>
      <div class="tour-card">
        <div class="tour-card-top">
          <span class="tour-step-badge"></span>
          <button type="button" class="tour-close" data-tour-skip aria-label="Zamknij przewodnik">×</button>
        </div>
        <h3 class="tour-title" id="tour-step-title"></h3>
        <p class="tour-text"></p>
        <div class="tour-dots" aria-hidden="true"></div>
        <div class="tour-actions">
          <button type="button" class="tour-btn tour-btn-skip" data-tour-skip>Pomiń</button>
          <div class="tour-nav-btns">
            <button type="button" class="tour-btn" data-tour-prev>← Wstecz</button>
            <button type="button" class="tour-btn tour-btn-primary" data-tour-next>Dalej →</button>
          </div>
        </div>
      </div>
    `;
    spot = root.querySelector(".tour-spotlight");
    card = root.querySelector(".tour-card");

    root.addEventListener("click", event => {
      if (event.target.closest("[data-tour-skip]")) {
        stop(true);
        return;
      }
      if (event.target.closest("[data-tour-prev]")) {
        if (index > 0) { index--; renderStep(); }
        return;
      }
      if (event.target.closest("[data-tour-next]")) {
        if (index < STEPS.length - 1) { index++; renderStep(); }
        else stop(true);
      }
    });

    document.body.appendChild(root);
  }

  function isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function positionStep() {
    if (!active || !root) return;
    const step = STEPS[index];
    const target = step.target();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 8;

    let rect = null;
    if (isVisible(target)) {
      const r = target.getBoundingClientRect();
      // Clamp extremely tall spotlight targets so card stays readable on screen
      const top = Math.max(4, r.top - pad);
      const left = Math.max(4, r.left - pad);
      const width = Math.min(vw - left - 4, r.width + pad * 2);
      const height = Math.min(Math.min(vh * 0.56, r.height + pad * 2), vh - top - 4);
      rect = { top, left, width: Math.max(36, width), height: Math.max(32, height) };
    } else {
      rect = { top: vh / 2 - 20, left: vw / 2 - 20, width: 40, height: 40 };
    }

    spot.style.top = `${rect.top}px`;
    spot.style.left = `${rect.left}px`;
    spot.style.width = `${rect.width}px`;
    spot.style.height = `${rect.height}px`;

    // Measure card after content update
    const cw = Math.min(360, vw - 20);
    card.style.width = `${cw}px`;
    const ch = card.offsetHeight || 220;
    const margin = 12;

    let cardLeft = rect.left + rect.width / 2 - cw / 2;
    cardLeft = Math.max(10, Math.min(vw - cw - 10, cardLeft));

    let cardTop = rect.top + rect.height + margin;
    if (cardTop + ch > vh - 10) {
      // Try above spotlight
      const above = rect.top - ch - margin;
      if (above >= 10) cardTop = above;
      else cardTop = Math.max(10, vh - ch - 10);
    }

    card.style.left = `${cardLeft}px`;
    card.style.top = `${cardTop}px`;
  }

  function renderStep() {
    if (!active) return;
    const step = STEPS[index];
    step.prepare?.();

    root.querySelector(".tour-step-badge").textContent = `Krok ${index + 1} z ${STEPS.length}`;
    root.querySelector(".tour-title").textContent = step.title;
    root.querySelector(".tour-text").textContent = step.text;
    root.querySelector(".tour-dots").innerHTML = STEPS.map((_, i) =>
      `<span class="tour-dot${i === index ? " is-active" : ""}"></span>`
    ).join("");

    const prevBtn = root.querySelector("[data-tour-prev]");
    const nextBtn = root.querySelector("[data-tour-next]");
    prevBtn.disabled = index === 0;
    nextBtn.textContent = index === STEPS.length - 1 ? "Zakończ ✓" : "Dalej →";

    const target = step.target();
    if (target) {
      target.scrollIntoView({ behavior: "instant", block: "center", inline: "nearest" });
    }
    requestAnimationFrame(() => {
      positionStep();
      nextBtn.focus({ preventScroll: true });
    });
  }

  function onKey(event) {
    if (!active) return;
    if (event.key === "Escape") { event.preventDefault(); stop(true); }
    else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (index < STEPS.length - 1) { index++; renderStep(); }
      else stop(true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (index > 0) { index--; renderStep(); }
    }
  }

  function onReposition() {
    if (!active) return;
    clearTimeout(repositionTimer);
    repositionTimer = setTimeout(positionStep, 40);
  }

  function start(startIndex = 0) {
    if (active) stop(false);
    // Close any open dialogs or mobile TOC first
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    if (typeof setToc === "function") setToc(false);

    returnView = state.view;
    returnTopic = state.topic;
    returnPart = partOf(state.topic);
    prevFocus = document.activeElement;
    active = true;
    index = Math.max(0, Math.min(STEPS.length - 1, Number(startIndex) || 0));

    createUi();
    root.hidden = false;
    document.body.classList.add("tour-active");
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, { passive: true });
    renderStep();
  }

  function stop(completed = false) {
    if (!active) return;
    active = false;
    if (completed) markSeen();
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("resize", onReposition);
    window.removeEventListener("scroll", onReposition);
    clearTimeout(repositionTimer);
    if (root) {
      root.remove();
      root = null;
      spot = null;
      card = null;
    }
    document.body.classList.remove("tour-active");

    if (returnView === "home" && typeof openHome === "function") {
      openHome({ push: false });
    } else if (returnView === "course" && typeof openCourse === "function") {
      openCourse(returnTopic, returnPart, { scroll: false, push: false });
    }
    prevFocus?.focus?.({ preventScroll: true });
  }

  document.addEventListener("click", event => {
    const trigger = event.target.closest("#tour-open, [data-start-tour]");
    if (!trigger) return;
    event.preventDefault();
    start(0);
  });

  return start;
})();
