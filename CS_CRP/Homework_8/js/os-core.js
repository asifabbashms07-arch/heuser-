/**
 * ============================================================================
 * OS Core — Spatial Window Manager & Environment Renderer
 * Handles opening, focusing, dragging, minimizing, and closing OS windows.
 * ============================================================================
 */

(function () {
  const data = window.DIGITAL_OS_DATA;
  const windowLayer = document.getElementById("window-layer");
  const minimizedTray = document.getElementById("minimized-tray");
  const nodeButtons = Array.from(document.querySelectorAll("[data-open-app]"));

  const APP_META = {
    about: { code: "01", title: "About Me" },
    projects: { code: "02", title: "Projects Directory" },
    skills: { code: "03", title: "Skills & Interests" },
    aspirations: { code: "04", title: "Aspirations" },
    hw7: { code: "05", title: "Homework 7 Portal" }
  };

  // Track active window DOM nodes and z-index stacking
  const openWindows = new Map();
  let topZ = 35;
  let activeProjectId = data.projects[0].id;
  let activeSkillFilter = "All";

  /**
   * Brings an open window to the top of the visual stack.
   */
  function focusWindow(appId) {
    const win = openWindows.get(appId);
    if (!win) return;

    topZ += 1;
    win.style.zIndex = String(topZ);
    openWindows.forEach((el, id) => {
      el.classList.toggle("is-focused", id === appId);
    });
  }

  /**
   * Synchronizes active visual indicators on the spatial folder nodes.
   */
  function syncNodeStates() {
    nodeButtons.forEach((btn) => {
      const id = btn.getAttribute("data-open-app");
      const win = openWindows.get(id);
      const isActive = Boolean(win && !win.hidden);
      btn.classList.toggle("is-open", isActive);
    });
  }

  /**
   * Renders the minimized window pills at the bottom center only when needed.
   */
  function renderMinimizedTray() {
    minimizedTray.innerHTML = "";
    openWindows.forEach((win, appId) => {
      if (!win.hidden) return;
      const meta = APP_META[appId];
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "minimized-chip";
      chip.innerHTML = `<span>${meta.code}</span><span>${meta.title}</span>`;
      chip.setAttribute("aria-label", `Restore ${meta.title}`);
      chip.addEventListener("click", () => {
        win.hidden = false;
        requestAnimationFrame(() => win.classList.add("is-visible"));
        focusWindow(appId);
        renderMinimizedTray();
        syncNodeStates();
      });
      minimizedTray.appendChild(chip);
    });
  }

  /**
   * Computes a balanced initial desktop position with staggered cascade offset.
   */
  function getInitialWindowPosition(index) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(680, vw - 48);
    const estHeight = Math.min(540, vh * 0.74);
    const offset = (index % 4) * 26;
    const left = Math.max(20, Math.round((vw - width) / 2 + offset - 32));
    const top = Math.max(20, Math.round((vh - estHeight) / 2 + offset - 24));
    return { left, top };
  }

  /**
   * Enables pointer dragging on desktop windows while keeping them within bounds.
   */
  function makeDraggable(win, handle) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    handle.addEventListener("pointerdown", (e) => {
      if (window.innerWidth <= 900) return;
      if (e.target.closest("button")) return;

      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origLeft = parseFloat(win.style.left) || win.getBoundingClientRect().left;
      origTop = parseFloat(win.style.top) || win.getBoundingClientRect().top;
      win.classList.add("is-dragging");
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const maxLeft = Math.max(12, window.innerWidth - win.offsetWidth - 12);
      const maxTop = Math.max(12, window.innerHeight - 64);

      const nextLeft = Math.min(maxLeft, Math.max(12, origLeft + dx));
      const nextTop = Math.min(maxTop, Math.max(12, origTop + dy));

      win.style.left = `${nextLeft}px`;
      win.style.top = `${nextTop}px`;
    });

    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      win.classList.remove("is-dragging");
    };

    handle.addEventListener("pointerup", stopDrag);
    handle.addEventListener("pointercancel", stopDrag);
  }

  /**
   * Builds inner HTML content for each environment window.
   */
  function renderWindowBody(appId, container) {
    if (appId === "about") {
      const specsMarkup = data.about.specs
        .map(
          (spec) => `
          <div class="spec-card">
            <span class="spec-label">${spec.label}</span>
            <span class="spec-value">${spec.value}</span>
          </div>`
        )
        .join("");

      const parasMarkup = data.about.paragraphs
        .map((p) => `<p class="env-intro">${p}</p>`)
        .join("");

      container.innerHTML = `
        <p class="env-lead">${data.about.lead}</p>
        ${parasMarkup}
        <div class="spec-grid">${specsMarkup}</div>
      `;
      return;
    }

    if (appId === "projects") {
      renderProjectsView(container);
      return;
    }

    if (appId === "skills") {
      renderSkillsView(container);
      return;
    }

    if (appId === "aspirations") {
      const itemsMarkup = data.aspirations
        .map(
          (item) => `
          <article class="aspiration-item">
            <div class="aspiration-num">${item.num}</div>
            <div>
              <h3 class="aspiration-title">${item.title}</h3>
              <p class="aspiration-desc">${item.desc}</p>
            </div>
          </article>`
        )
        .join("");

      container.innerHTML = `
        <p class="env-intro">Where my coursework, builds, and curiosity are heading next.</p>
        <div class="aspiration-list">${itemsMarkup}</div>
      `;
      return;
    }

    if (appId === "hw7") {
      const hw = data.homework7;
      const targetAttr = hw.isPlaceholder ? "" : 'target="_blank" rel="noopener noreferrer"';
      const labelText = hw.isPlaceholder
        ? "Open Homework 7 [Placeholder Link]"
        : "Launch Homework 7 Website";

      container.innerHTML = `
        <div class="hw7-portal-card">
          <span class="spec-label">Repository Connection · CS CRP</span>
          <h3 class="project-name" style="margin: 6px 0 10px;">Homework 7</h3>
          <p class="env-intro" style="margin-bottom: 12px;">${hw.description}</p>
          <div class="hw7-url-box">${hw.isPlaceholder ? hw.placeholderLabel : hw.url}</div>
          <a id="hw7-portal-link" class="hw7-link-btn" href="${hw.url}" ${targetAttr}>
            <span>${labelText}</span>
            <span aria-hidden="true">↗</span>
          </a>
          <p id="hw7-feedback" class="hw7-feedback" hidden></p>
        </div>
      `;

      const link = container.querySelector("#hw7-portal-link");
      const feedback = container.querySelector("#hw7-feedback");
      if (hw.isPlaceholder && link && feedback) {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          feedback.hidden = false;
          feedback.textContent =
            "Placeholder active: replace `homework7.url` and set `isPlaceholder: false` in js/data.js once your Homework 7 URL is added.";
        });
      }
    }
  }

  /**
   * Renders the interactive Projects folder directory + embedded live widgets.
   */
  function renderProjectsView(container) {
    const tabsMarkup = data.projects
      .map(
        (proj) => `
        <button type="button" class="folder-tab ${proj.id === activeProjectId ? "is-active" : ""}" data-project-tab="${proj.id}">
          <span>📁</span>
          <span>${proj.name}</span>
        </button>`
      )
      .join("");

    const project = data.projects.find((p) => p.id === activeProjectId) || data.projects[0];
    const tagsMarkup = project.tags.map((t) => `<span class="meta-tag">${t}</span>`).join("");

    let widgetMarkup = "";
    if (project.widget === "pomodoro") {
      widgetMarkup = `
        <div class="widget-box" id="pomodoro-widget">
          <div class="widget-header">
            <span class="widget-title">Interactive Module · Focus Timer</span>
            <span class="spec-label" id="pomo-mode-label" style="margin:0;">Focus · 25m</span>
          </div>
          <div class="pomodoro-clock" id="pomo-display">25:00</div>
          <div class="widget-btn-row">
            <button type="button" class="ui-btn ui-btn-accent" id="pomo-toggle">Start</button>
            <button type="button" class="ui-btn" id="pomo-reset">Reset</button>
            <button type="button" class="ui-btn" id="pomo-switch">Switch to 5m Break</button>
          </div>
        </div>
      `;
    } else if (project.widget === "pattern-memory") {
      widgetMarkup = `
        <div class="widget-box" id="memory-widget">
          <div class="widget-header">
            <span class="widget-title">Interactive Module · Mini Pattern Memory</span>
            <span class="spec-label" id="memory-status" style="margin:0;">Round 0 · Ready</span>
          </div>
          <div class="memory-grid" role="group" aria-label="Pattern Memory Pads">
            <button type="button" class="memory-pad" data-pad="0">01</button>
            <button type="button" class="memory-pad" data-pad="1">02</button>
            <button type="button" class="memory-pad" data-pad="2">03</button>
            <button type="button" class="memory-pad" data-pad="3">04</button>
          </div>
          <div class="widget-btn-row">
            <button type="button" class="ui-btn ui-btn-accent" id="memory-start">Start Sequence</button>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="project-folder-bar" role="tablist" aria-label="Project folders">${tabsMarkup}</div>
      <article class="project-stage-card">
        <div class="project-head">
          <h3 class="project-name">${project.name}</h3>
          <span class="status-badge ${project.badgeClass}">${project.badge}</span>
        </div>
        <p class="project-summary">${project.summary}</p>
        <div class="project-honesty-note">${project.honestyNote}</div>
        <div class="tag-row">${tagsMarkup}</div>
        ${widgetMarkup}
      </article>
    `;

    container.querySelectorAll("[data-project-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeProjectId = btn.getAttribute("data-project-tab");
        renderProjectsView(container);
      });
    });

    if (project.widget && window.DIGITAL_OS_WIDGETS) {
      window.DIGITAL_OS_WIDGETS.mount(project.widget, container);
    }
  }

  /**
   * Renders the filterable Skills & Interests studio.
   */
  function renderSkillsView(container) {
    const categories = ["All", ...new Set(data.skills.map((s) => s.category))];
    const filtersMarkup = categories
      .map(
        (cat) => `
        <button type="button" class="folder-tab ${cat === activeSkillFilter ? "is-active" : ""}" data-skill-filter="${cat}">
          ${cat}
        </button>`
      )
      .join("");

    const filtered =
      activeSkillFilter === "All"
        ? data.skills
        : data.skills.filter((s) => s.category === activeSkillFilter);

    const cardsMarkup = filtered
      .map(
        (skill) => `
        <article class="skill-card">
          <span class="skill-category">${skill.category}</span>
          <h3 class="skill-name">${skill.name}</h3>
          <p class="skill-desc">${skill.desc}</p>
        </article>`
      )
      .join("");

    container.innerHTML = `
      <p class="env-intro">Focused foundations and areas of curiosity—grounded directly in active coursework and builds.</p>
      <div class="filter-row">${filtersMarkup}</div>
      <div class="skills-grid">${cardsMarkup}</div>
    `;

    container.querySelectorAll("[data-skill-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSkillFilter = btn.getAttribute("data-skill-filter");
        renderSkillsView(container);
      });
    });
  }

  /**
   * Opens or focuses an application window by ID.
   */
  function openApp(appId) {
    if (!APP_META[appId]) return;

    // On mobile viewports, keep one sheet visible at a time for clean ergonomics
    if (window.innerWidth <= 900) {
      openWindows.forEach((_, existingId) => {
        if (existingId !== appId) closeApp(existingId);
      });
    }

    const existing = openWindows.get(appId);
    if (existing) {
      existing.hidden = false;
      requestAnimationFrame(() => existing.classList.add("is-visible"));
      focusWindow(appId);
      renderMinimizedTray();
      syncNodeStates();
      return;
    }

    const meta = APP_META[appId];
    const win = document.createElement("section");
    win.className = "os-window";
    win.setAttribute("role", "dialog");
    win.setAttribute("aria-label", meta.title);
    win.dataset.appId = appId;

    const pos = getInitialWindowPosition(openWindows.size);
    win.style.left = `${pos.left}px`;
    win.style.top = `${pos.top}px`;

    win.innerHTML = `
      <div class="window-bar">
        <div class="window-title-group">
          <span class="window-badge">${meta.code}</span>
          <h2 class="window-title">${meta.title}</h2>
        </div>
        <div class="window-controls">
          <button type="button" class="win-btn win-btn-minimize" aria-label="Minimize ${meta.title}" title="Minimize">−</button>
          <button type="button" class="win-btn win-btn-close" aria-label="Close ${meta.title}" title="Close">×</button>
        </div>
      </div>
      <div class="window-body"></div>
    `;

    const bar = win.querySelector(".window-bar");
    const body = win.querySelector(".window-body");
    const minBtn = win.querySelector(".win-btn-minimize");
    const closeBtn = win.querySelector(".win-btn-close");

    renderWindowBody(appId, body);
    makeDraggable(win, bar);

    win.addEventListener("pointerdown", () => focusWindow(appId));

    minBtn.addEventListener("click", () => {
      win.classList.remove("is-visible");
      win.hidden = true;
      renderMinimizedTray();
      syncNodeStates();
    });

    closeBtn.addEventListener("click", () => closeApp(appId));

    windowLayer.appendChild(win);
    openWindows.set(appId, win);

    requestAnimationFrame(() => {
      win.classList.add("is-visible");
      focusWindow(appId);
      syncNodeStates();
    });
  }

  /**
   * Closes and removes an application window.
   */
  function closeApp(appId) {
    const win = openWindows.get(appId);
    if (!win) return;
    win.classList.remove("is-visible");
    openWindows.delete(appId);
    setTimeout(() => win.remove(), 220);
    renderMinimizedTray();
    syncNodeStates();
  }

  /**
   * Closes the highest z-index visible window when Escape is pressed.
   */
  function closeTopWindow() {
    let topEl = null;
    let highest = -1;
    openWindows.forEach((win) => {
      if (win.hidden) return;
      const z = parseInt(win.style.zIndex || "0", 10);
      if (z > highest) {
        highest = z;
        topEl = win;
      }
    });
    if (topEl) {
      closeApp(topEl.dataset.appId);
      return true;
    }
    return false;
  }

  // Bind desktop spatial folder buttons
  nodeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const appId = btn.getAttribute("data-open-app");
      openApp(appId);
    });
  });

  // Expose public OS API for Spotlight and interactive helpers
  window.DIGITAL_OS = {
    openApp,
    closeApp,
    closeTopWindow,
    openProject: (projectId) => {
      activeProjectId = projectId;
      openApp("projects");
      const win = openWindows.get("projects");
      if (win) {
        renderProjectsView(win.querySelector(".window-body"));
      }
    }
  };
})();
