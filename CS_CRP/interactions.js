/**
 * ============================================================================
 * OS Interactions — Ambient Lighting, Clock, Spotlight, Lightbox & Widgets
 * ============================================================================
 */

(function () {
  const clockEl = document.getElementById("os-clock");
  const portraitBtn = document.getElementById("portrait-trigger");
  const lightbox = document.getElementById("portrait-lightbox");
  const lightboxClose = document.getElementById("lightbox-close");

  const spotlight = document.getElementById("spotlight-overlay");
  const spotlightTrigger = document.getElementById("spotlight-trigger");
  const spotlightInput = document.getElementById("spotlight-input");
  const spotlightList = document.getElementById("spotlight-list");

  const COMMANDS = [
    { label: "01 · About Me", meta: "Environment", action: () => window.DIGITAL_OS.openApp("about") },
    { label: "02 · Projects Directory", meta: "Environment", action: () => window.DIGITAL_OS.openApp("projects") },
    { label: "03 · Skills & Interests", meta: "Environment", action: () => window.DIGITAL_OS.openApp("skills") },
    { label: "04 · Aspirations", meta: "Environment", action: () => window.DIGITAL_OS.openApp("aspirations") },
    { label: "05 · Homework 7 Portal", meta: "Link", action: () => window.DIGITAL_OS.openApp("hw7") },
    { label: "Project · JARVIS AI (Python)", meta: "In Progress", action: () => window.DIGITAL_OS.openProject("jarvis") },
    { label: "Project · Driftwear Apparel", meta: "Concept", action: () => window.DIGITAL_OS.openProject("driftwear") },
    { label: "Project · Pattern Memory Game", meta: "Playable Demo", action: () => window.DIGITAL_OS.openProject("pattern-memory") },
    { label: "Project · Pomodoro Timer", meta: "Live Utility", action: () => window.DIGITAL_OS.openProject("pomodoro") },
    { label: "Inspect Full-Frame Portrait", meta: "Media", action: () => openLightbox() }
  ];

  let selectedIndex = 0;
  let filteredCommands = [...COMMANDS];

  /* ------------------------------------------------------------------------
     1. Live OS Clock
     ------------------------------------------------------------------------ */
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ------------------------------------------------------------------------
     2. Subtle Ambient Radial Lighting Following Pointer
     ------------------------------------------------------------------------ */
  window.addEventListener("pointermove", (e) => {
    const x = ((e.clientX / window.innerWidth) * 100).toFixed(2);
    const y = ((e.clientY / window.innerHeight) * 100).toFixed(2);
    document.documentElement.style.setProperty("--mx", `${x}%`);
    document.documentElement.style.setProperty("--my", `${y}%`);
  });

  /* ------------------------------------------------------------------------
     3. Full-Frame Portrait Lightbox
     ------------------------------------------------------------------------ */
  function openLightbox() {
    if (!lightbox) return;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  if (portraitBtn) portraitBtn.addEventListener("click", openLightbox);
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* ------------------------------------------------------------------------
     4. Spotlight Quick Command Palette
     ------------------------------------------------------------------------ */
  function renderSpotlightList() {
    if (!spotlightList) return;
    spotlightList.innerHTML = "";
    filteredCommands.forEach((cmd, idx) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `spotlight-item ${idx === selectedIndex ? "is-selected" : ""}`;
      btn.innerHTML = `<span>${cmd.label}</span><span class="spotlight-item-meta">${cmd.meta}</span>`;
      btn.addEventListener("click", () => {
        closeSpotlight();
        cmd.action();
      });
      li.appendChild(btn);
      spotlightList.appendChild(li);
    });
  }

  function openSpotlight() {
    if (!spotlight || !spotlightInput) return;
    spotlight.classList.add("is-open");
    spotlight.setAttribute("aria-hidden", "false");
    spotlightInput.value = "";
    filteredCommands = [...COMMANDS];
    selectedIndex = 0;
    renderSpotlightList();
    requestAnimationFrame(() => spotlightInput.focus());
  }

  function closeSpotlight() {
    if (!spotlight) return;
    spotlight.classList.remove("is-open");
    spotlight.setAttribute("aria-hidden", "true");
  }

  if (spotlightTrigger) {
    spotlightTrigger.addEventListener("click", openSpotlight);
  }

  if (spotlight) {
    spotlight.addEventListener("click", (e) => {
      if (e.target === spotlight) closeSpotlight();
    });
  }

  if (spotlightInput) {
    spotlightInput.addEventListener("input", () => {
      const q = spotlightInput.value.trim().toLowerCase();
      filteredCommands = COMMANDS.filter(
        (c) => c.label.toLowerCase().includes(q) || c.meta.toLowerCase().includes(q)
      );
      selectedIndex = 0;
      renderSpotlightList();
    });

    spotlightInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filteredCommands.length) {
          selectedIndex = (selectedIndex + 1) % filteredCommands.length;
          renderSpotlightList();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filteredCommands.length) {
          selectedIndex = (selectedIndex - 1 + filteredCommands.length) % filteredCommands.length;
          renderSpotlightList();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = filteredCommands[selectedIndex];
        if (chosen) {
          closeSpotlight();
          chosen.action();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Global Keyboard Shortcuts (Ctrl+K, /, Esc, Number Keys 1-5)
     ------------------------------------------------------------------------ */
  window.addEventListener("keydown", (e) => {
    const isTyping = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName);

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (spotlight?.classList.contains("is-open")) {
        closeSpotlight();
      } else {
        openSpotlight();
      }
      return;
    }

    if (!isTyping && e.key === "/") {
      e.preventDefault();
      openSpotlight();
      return;
    }

    if (e.key === "Escape") {
      if (spotlight?.classList.contains("is-open")) {
        closeSpotlight();
      } else if (lightbox?.classList.contains("is-open")) {
        closeLightbox();
      } else {
        window.DIGITAL_OS?.closeTopWindow();
      }
      return;
    }

    if (!isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const keyMap = {
        "1": "about",
        "2": "projects",
        "3": "skills",
        "4": "aspirations",
        "5": "hw7"
      };
      if (keyMap[e.key]) {
        window.DIGITAL_OS?.openApp(keyMap[e.key]);
      }
    }
  });

  /* ------------------------------------------------------------------------
     6. Embedded Project Widgets (Live Pomodoro Timer & Mini Pattern Memory)
     ------------------------------------------------------------------------ */
  const pomoState = {
    mode: "focus", // "focus" (25m) | "break" (5m)
    secondsLeft: 25 * 60,
    running: false,
    intervalId: null,
    onTick: null
  };

  function formatClock(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function mountPomodoro(root) {
    const display = root.querySelector("#pomo-display");
    const modeLabel = root.querySelector("#pomo-mode-label");
    const toggleBtn = root.querySelector("#pomo-toggle");
    const resetBtn = root.querySelector("#pomo-reset");
    const switchBtn = root.querySelector("#pomo-switch");
    if (!display || !toggleBtn || !resetBtn || !switchBtn) return;

    function syncUI() {
      if (!document.body.contains(display)) return;
      display.textContent = formatClock(pomoState.secondsLeft);
      modeLabel.textContent = pomoState.mode === "focus" ? "Focus · 25m" : "Break · 05m";
      toggleBtn.textContent = pomoState.running ? "Pause" : "Start";
      switchBtn.textContent =
        pomoState.mode === "focus" ? "Switch to 5m Break" : "Switch to 25m Focus";
    }

    pomoState.onTick = syncUI;

    function stopTimer() {
      if (pomoState.intervalId) {
        clearInterval(pomoState.intervalId);
        pomoState.intervalId = null;
      }
      pomoState.running = false;
    }

    toggleBtn.addEventListener("click", () => {
      if (pomoState.running) {
        stopTimer();
        syncUI();
        return;
      }

      pomoState.running = true;
      pomoState.intervalId = setInterval(() => {
        if (pomoState.secondsLeft > 0) {
          pomoState.secondsLeft -= 1;
        } else {
          stopTimer();
        }
        if (pomoState.onTick) pomoState.onTick();
      }, 1000);
      syncUI();
    });

    resetBtn.addEventListener("click", () => {
      stopTimer();
      pomoState.secondsLeft = pomoState.mode === "focus" ? 25 * 60 : 5 * 60;
      syncUI();
    });

    switchBtn.addEventListener("click", () => {
      stopTimer();
      pomoState.mode = pomoState.mode === "focus" ? "break" : "focus";
      pomoState.secondsLeft = pomoState.mode === "focus" ? 25 * 60 : 5 * 60;
      syncUI();
    });

    syncUI();
  }

  function mountPatternMemory(root) {
    const pads = Array.from(root.querySelectorAll(".memory-pad"));
    const startBtn = root.querySelector("#memory-start");
    const statusEl = root.querySelector("#memory-status");
    if (!pads.length || !startBtn || !statusEl) return;

    let sequence = [];
    let playerStep = 0;
    let acceptingInput = false;

    function setPadsDisabled(disabled) {
      pads.forEach((p) => {
        p.disabled = disabled;
      });
    }

    function flashPad(index, cls = "is-lit", duration = 360) {
      return new Promise((resolve) => {
        const pad = pads[index];
        if (!pad) return resolve();
        pad.classList.add(cls);
        setTimeout(() => {
          pad.classList.remove(cls);
          setTimeout(resolve, 140);
        }, duration);
      });
    }

    async function playRound() {
      acceptingInput = false;
      setPadsDisabled(true);
      sequence.push(Math.floor(Math.random() * 4));
      statusEl.textContent = `Round ${sequence.length} · Watch`;

      for (const idx of sequence) {
        if (!document.body.contains(statusEl)) return;
        await flashPad(idx, "is-lit", 360);
      }

      playerStep = 0;
      acceptingInput = true;
      setPadsDisabled(false);
      statusEl.textContent = `Round ${sequence.length} · Your Turn`;
    }

    setPadsDisabled(true);

    startBtn.addEventListener("click", () => {
      sequence = [];
      startBtn.textContent = "Restart Sequence";
      playRound();
    });

    pads.forEach((pad) => {
      pad.addEventListener("click", async () => {
        if (!acceptingInput) return;
        const idx = Number(pad.getAttribute("data-pad"));
        const expected = sequence[playerStep];

        if (idx === expected) {
          await flashPad(idx, "is-correct", 200);
          playerStep += 1;
          if (playerStep === sequence.length) {
            acceptingInput = false;
            statusEl.textContent = `Round ${sequence.length} · Cleared`;
            setTimeout(() => {
              if (document.body.contains(statusEl)) playRound();
            }, 520);
          }
        } else {
          acceptingInput = false;
          setPadsDisabled(true);
          await flashPad(idx, "is-wrong", 420);
          statusEl.textContent = `Missed on Round ${sequence.length} · Press Restart`;
        }
      });
    });
  }

  window.DIGITAL_OS_WIDGETS = {
    mount(widgetId, root) {
      if (widgetId === "pomodoro") mountPomodoro(root);
      if (widgetId === "pattern-memory") mountPatternMemory(root);
    }
  };
})();
