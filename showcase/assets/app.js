/* ==========================================================================
   Logan Tucker Portfolio — Core UI Script
   Zero dependencies | Reduced-motion aware | Keyboard accessible
   ========================================================================== */

(() => {
  const MOTION_KEY = "lt_portfolio_motion";

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function applyMotionState(paused) {
    document.documentElement.setAttribute("data-motion", paused ? "paused" : "running");
    document.querySelectorAll("[data-motion-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      btn.setAttribute(
        "aria-label",
        paused ? "Resume looping synthetic previews" : "Pause looping synthetic previews"
      );
      const label = btn.querySelector(".motion-label");
      if (label) {
        label.textContent = paused ? "Previews paused" : "Pause previews";
      }
    });
  }

  function initMotionToggle() {
    let saved = null;
    try {
      saved = window.sessionStorage.getItem(MOTION_KEY);
    } catch (_) {
      saved = null;
    }

    let isPaused = saved ? saved === "paused" : prefersReducedMotion();
    applyMotionState(isPaused);

    document.querySelectorAll("[data-motion-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        isPaused = !isPaused;
        saved = isPaused ? "paused" : "running";
        try {
          window.sessionStorage.setItem(MOTION_KEY, saved);
        } catch (_) {
          // Ignore storage restrictions
        }
        applyMotionState(isPaused);
      });
    });

    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      try {
        saved = window.sessionStorage.getItem(MOTION_KEY);
      } catch (_) {
        return;
      }
      isPaused = saved ? saved === "paused" : prefersReducedMotion();
      applyMotionState(isPaused);
    });

    if (typeof window.matchMedia === "function") {
      const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
      const handleChange = (event) => {
        if (saved === null) {
          isPaused = event.matches;
          applyMotionState(isPaused);
        }
      };
      if (typeof mql.addEventListener === "function") {
        mql.addEventListener("change", handleChange);
      }
    }
  }

  function initMobileMenu() {
    const toggle = document.querySelector("[data-menu-toggle]");
    const nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        toggle.focus();
      }
    });
  }

  function initWorkflowTabs() {
    const root = document.querySelector("[data-workflow]");
    if (!root) return;

    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));

    function activate(targetIndex, moveFocus = false) {
      tabs.forEach((tab, idx) => {
        const selected = idx === targetIndex;
        tab.setAttribute("aria-selected", String(selected));
        tab.setAttribute("tabindex", selected ? "0" : "-1");
        if (selected && moveFocus) tab.focus();
      });
      panels.forEach((panel, idx) => {
        panel.hidden = idx !== targetIndex;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => activate(idx, false));
      tab.addEventListener("keydown", (event) => {
        let next = idx;
        if (event.key === "ArrowRight") next = (idx + 1) % tabs.length;
        else if (event.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;

        event.preventDefault();
        activate(next, true);
      });
    });
  }

  function initProjectFilters() {
    const bar = document.querySelector("[data-project-filters]");
    if (!bar) return;

    const buttons = Array.from(bar.querySelectorAll("[data-filter]"));
    const cards = Array.from(document.querySelectorAll("[data-project-grid] [data-category]"));
    const status = document.querySelector("[data-filter-status]");

    function applyFilter(cat) {
      let visibleCount = 0;
      cards.forEach((card) => {
        const match = cat === "all" || card.getAttribute("data-category") === cat;
        card.hidden = !match;
        // Keep full-width layout only in "all" view so filtered grids align evenly
        if (card.hasAttribute("data-wide-in-all")) {
          card.classList.toggle("project-card-wide", cat === "all");
        }
        if (match) visibleCount += 1;
      });

      buttons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-filter") === cat));
      });

      if (status) {
        const labelMap = {
          all: "all categories",
          websites: "Websites",
          apps: "Apps",
          other: "Other Work"
        };
        status.textContent = `Showing ${visibleCount} of ${cards.length} projects · ${labelMap[cat] || cat}`;
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.getAttribute("data-filter")));
    });

    applyFilter("all");
  }

  function initProjectReturn() {
    const returnKey = "lt_project_return_v1";
    const readyKey = "lt_project_return_ready_v1";
    const grid = document.querySelector("[data-project-grid]");
    const filters = document.querySelector("[data-project-filters]");
    function read(key) {
      try { return JSON.parse(sessionStorage.getItem(key)); }
      catch (_) { return null; }
    }
    function write(key, value) {
      try {
        if (value === null) sessionStorage.removeItem(key);
        else sessionStorage.setItem(key, JSON.stringify(value));
      } catch (_) { /* Native history navigation remains available. */ }
    }

    if (!grid) {
      document.querySelectorAll('a[href="../index.html#projects"]').forEach((link) => {
        link.addEventListener("click", (event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const origin = read(returnKey);
          if (origin?.path === location.pathname) write(readyKey, origin);
        });
      });
      return;
    }

    const cards = [...grid.querySelectorAll("a.project-card[href]")];
    grid.addEventListener("click", (event) => {
      const card = event.target.closest("a.project-card[href]");
      if (!card || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const state = {
        path: new URL(card.href).pathname,
        filter: filters?.querySelector('[aria-pressed="true"]')?.dataset.filter || "all",
        offset: card.getBoundingClientRect().top,
        scroll: window.scrollY,
        width: window.innerWidth
      };
      write(returnKey, state);
      history.replaceState({ ...history.state, portfolioReturn: state }, "");
    });

    function restore(state) {
      if (!state) return;
      const card = cards.find((item) => new URL(item.href).pathname === state.path);
      const filter = [...(filters?.querySelectorAll("[data-filter]") || [])]
        .find((item) => item.dataset.filter === state.filter);
      if (!card) return;
      if (filter?.getAttribute("aria-pressed") === "false") filter.click();
      const placeCard = () => {
        const top = state.width === window.innerWidth
          ? state.scroll
          : window.scrollY + card.getBoundingClientRect().top - state.offset;
        window.scrollTo({ top, behavior: "instant" });
      };
      requestAnimationFrame(() => {
        card.focus({ preventScroll: true });
        placeCard();
        requestAnimationFrame(placeCard);
      });
    }

    window.addEventListener("pageshow", (event) => {
      const pending = read(readyKey);
      const type = performance.getEntriesByType("navigation")[0]?.type;
      if (pending && location.hash === "#projects") {
        write(readyKey, null);
        restore(pending);
      } else if (event.persisted || type === "back_forward") {
        restore(history.state?.portfolioReturn);
      }
    });
  }

  function initCardSpotlight() {
    const cards = document.querySelectorAll(".project-card");
    if (!cards.length) return;
    cards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        if (document.documentElement.getAttribute("data-motion") === "paused") return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
      });
    });
  }

  function initCommandPalette() {
    const actions = document.querySelector(".header-actions");
    if (!actions) return;

    const inProjectsDir = /\/projects\/[^/]*$/.test(window.location.pathname.replace(/\\/g, "/"));
    const rootPrefix = inProjectsDir ? "../" : "";

    const ITEMS = [
      { title: "Portfolio Overview", sub: "Main landing page & project filters", group: "Page", color: "#22d3ee", href: `${rootPrefix}index.html` },
      { title: "Interactive DVH Demo", sub: "Cumulative dose-volume curves (Gy)", group: "Demo", color: "#a855f7", href: `${rootPrefix}index.html#interactive-lab` },
      { title: "AI-Assisted Workflow", sub: "Scoped changes, diffs, checks & verification", group: "Section", color: "#34d399", href: `${rootPrefix}index.html#workflow` },
      {title:"LockLab",sub:"iOS Sports Analytics",group:"Apps",color:"#62efd1",href:rootPrefix+"projects/locklab.html"},
{title:"THOTH Local AI",sub:"Local-first AI \u00b7 Knowledge architecture",group:"Other Work",color:"#80deff",href:rootPrefix+"projects/thoth-brain.html"},
{title:"PaqMap",sub:"Navigation \u00b7 CarPlay Work",group:"Apps",color:"#ffc773",href:rootPrefix+"projects/paqmap.html"},
{title:"Tracksmith",sub:"macOS \u00b7 Electron",group:"Apps",color:"#f6b977",href:rootPrefix+"projects/tracksmith.html"},
{title:"Test Coverage Dashboard",sub:"Scientific software \u00b7 Synthetic example",group:"Other Work",color:"#59e5bd",href:rootPrefix+"projects/testing-dashboard.html"},
{title:"LiviLens",sub:"iOS \u00b7 Field photography",group:"Apps",color:"#68dbdc",href:rootPrefix+"projects/livilens.html"},
{title:"Analytical Lab",sub:"Scientific visualization \u00b7 Synthetic example",group:"Other Work",color:"#b7a0ff",href:rootPrefix+"projects/analytical-lab.html"},
{title:"VibeForge",sub:"Next.js \u00b7 TypeScript",group:"Websites",color:"#82caff",href:rootPrefix+"projects/vibeforge.html"},
{title:"THOTH iOS",sub:"iOS Pairing \u00b7 Simulation",group:"Apps",color:"#a3dff7",href:rootPrefix+"projects/thoth-ios.html"},
{title:"Patriot Gutter Solutions LLC",sub:"Website \u00b7 Virginia Beach",group:"Websites",color:"#48e6ca",href:rootPrefix+"projects/patriot-gutter-solutions.html"},
{title:"MedQuery AI",sub:"JavaScript \u00b7 Search",group:"Websites",color:"#89e9da",href:rootPrefix+"projects/medquery.html"},
{title:"LockLab Engine",sub:"Data engineering \u00b7 Sports analytics",group:"Other Work",color:"#ffb668",href:rootPrefix+"projects/locklab-engine.html"},
{title:"Seedful",sub:"SwiftUI App \u00b7 Plant Care",group:"Apps",color:"#b5ee78",href:rootPrefix+"projects/seedful.html"},
{title:"Fantasy Football Hub",sub:"Full-stack \u00b7 League operations",group:"Apps",color:"#ffbd66",href:rootPrefix+"projects/fantasy-football.html"},
{title:"Control Board",sub:"Mac operations \u00b7 Service coordination",group:"Other Work",color:"#74ccff",href:rootPrefix+"projects/control-board.html"},
{title:"Cutout Studio",sub:"iOS & iPadOS \u00b7 Vision",group:"Apps",color:"#ff9bc2",href:rootPrefix+"projects/cutout.html"},
{title:"Brother App",sub:"iOS \u00b7 Personal planning",group:"Apps",color:"#a7b2ff",href:rootPrefix+"projects/brother-app.html"},
{title:"ExportMind",sub:"TypeScript \u00b7 Archive tools",group:"Other Work",color:"#edb574",href:rootPrefix+"projects/exportmind.html"},
{title:"Synthetic DVH Explorer",sub:"Scientific Dashboard \u00b7 Demo",group:"Other Work",color:"#bd9dff",href:rootPrefix+"projects/dvh-dashboard.html"},
{title:"Luma",sub:"iOS \u00b7 Feedback studio",group:"Apps",color:"#d8a4ff",href:rootPrefix+"projects/luma.html"},
{title:"LockLab Research",sub:"Evaluation \u00b7 Point-in-time data",group:"Other Work",color:"#e7a5fc",href:rootPrefix+"projects/locklab-research.html"},
{title:"Voice QA Lab",sub:"Python \u00b7 Speech evaluation",group:"Other Work",color:"#85e3cd",href:rootPrefix+"projects/voice-lab.html"},
{title:"Parking-Ticket Prototype",sub:"GitHub Classroom \u00b7 Public Repo",group:"Websites",color:"#99adff",href:rootPrefix+"projects/parking-ticket-prototype.html"},
{title:"BugBite",sub:"iOS \u00b7 Internal Beta",group:"Apps",color:"#ff9b97",href:rootPrefix+"projects/bugbite.html"},
{title:"LockLab Discord bot",sub:"Discord Workflow",group:"Other Work",color:"#9aa6ff",href:rootPrefix+"projects/locklab-discord.html"},
{title:"Sundara",sub:"HTML \u00b7 CSS \u00b7 JavaScript",group:"Websites",color:"#fecd8d",href:rootPrefix+"projects/sundara.html"},
{title:"Hunt the Wumpus",sub:"C++ \u00b7 Coursework",group:"Other Work",color:"#bda5ff",href:rootPrefix+"projects/wumpus.html"},
{title:"PAX Construction",sub:"Website Concept \u00b7 Bootstrap",group:"Websites",color:"#fd9a6c",href:rootPrefix+"projects/pax-construction.html"},
{ title: "Toggle looping previews", sub: "Pause or resume synthetic SVG animations", group: "Action", color: "#fbbf24", action: "toggle-motion" }
    ];

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "cmd-trigger";
    trigger.setAttribute("aria-label", "Open quick jump palette (Command K)");
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2.2"/>
        <path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
      <span class="cmd-label">Jump</span>
      <span class="cmd-kbd">⌘K</span>
    `;
    actions.insertBefore(trigger, actions.firstChild);

    const backdrop = document.createElement("div");
    backdrop.className = "cmd-backdrop";
    backdrop.hidden = true;
    backdrop.innerHTML = `
      <div class="cmd-dialog" role="dialog" aria-modal="true" aria-label="Quick jump portfolio palette">
        <div class="cmd-search-row">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="color:var(--cyan);flex-shrink:0;">
            <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2.2"/>
            <path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
          </svg>
          <input type="text" class="cmd-search" placeholder="Jump to project, demo, or action..." aria-label="Filter projects and actions" autocomplete="off" data-cmd-input>
          <button type="button" class="btn-mini" data-cmd-close aria-label="Close quick jump">Esc</button>
        </div>
        <ul class="cmd-list" role="listbox" aria-label="Quick jump results" data-cmd-list></ul>
        <div class="cmd-foot">
          <span>↑↓ navigate · Enter open · Esc close</span>
          <span>100% offline index</span>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const input = backdrop.querySelector("[data-cmd-input]");
    const list = backdrop.querySelector("[data-cmd-list]");
    const closeBtn = backdrop.querySelector("[data-cmd-close]");

    let activeIndex = 0;
    let filtered = ITEMS.slice();
    let prevFocus = null;

    function runItem(item) {
      close();
      if (item.action === "toggle-motion") {
        const motionBtn = document.querySelector("[data-motion-toggle]");
        if (motionBtn) motionBtn.click();
        return;
      }
      if (item.href) {
        window.location.href = item.href;
      }
    }

    function render() {
      const q = (input.value || "").trim().toLowerCase();
      filtered = ITEMS.filter((item) => {
        if (!q) return true;
        return `${item.title} ${item.sub} ${item.group}`.toLowerCase().includes(q);
      });
      if (activeIndex >= filtered.length) activeIndex = Math.max(0, filtered.length - 1);

      if (!filtered.length) {
        list.innerHTML = `<li style="padding:1rem;color:var(--text-muted);text-align:center;font-size:0.9rem;">No matching projects or actions.</li>`;
        return;
      }

      list.innerHTML = filtered.map((item, idx) => `
        <li role="option" aria-selected="${idx === activeIndex}">
          <button type="button" class="cmd-item" data-cmd-idx="${idx}" aria-selected="${idx === activeIndex}">
            <span class="cmd-item-left">
              <span class="cmd-dot" style="background:${item.color};box-shadow:0 0 8px ${item.color}99;"></span>
              <span>
                <span class="cmd-item-title">${item.title}</span>
                <span class="cmd-item-sub">${item.sub}</span>
              </span>
            </span>
            <span class="badge">${item.group}</span>
          </button>
        </li>
      `).join("");

      list.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filtered[parseInt(btn.getAttribute("data-cmd-idx"), 10)];
          if (item) runItem(item);
        });
      });

      const activeBtn = list.querySelector(`[data-cmd-idx="${activeIndex}"]`);
      if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
        activeBtn.scrollIntoView({ block: "nearest" });
      }
    }

    function open() {
      prevFocus = document.activeElement;
      backdrop.hidden = false;
      input.value = "";
      activeIndex = 0;
      render();
      input.focus();
    }

    function close() {
      backdrop.hidden = true;
      if (prevFocus && typeof prevFocus.focus === "function") prevFocus.focus();
    }

    trigger.addEventListener("click", open);
    closeBtn.addEventListener("click", close);
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) close();
    });

    input.addEventListener("input", () => {
      activeIndex = 0;
      render();
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (filtered.length) activeIndex = (activeIndex + 1) % filtered.length;
        render();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (filtered.length) activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
        render();
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (filtered[activeIndex]) runItem(filtered[activeIndex]);
      } else if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    });

    document.addEventListener("keydown", (event) => {
      const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      const isSlash = event.key === "/" && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey;

      if (isCmdK || isSlash) {
        event.preventDefault();
        if (backdrop.hidden) open();
        else close();
      } else if (event.key === "Escape" && !backdrop.hidden) {
        close();
      }
    });
  }

  initMotionToggle();
  initMobileMenu();
  initWorkflowTabs();
  initProjectFilters();
  initProjectReturn();
  initCardSpotlight();
  initCommandPalette();
})();
