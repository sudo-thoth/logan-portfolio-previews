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
        try {
          window.sessionStorage.setItem(MOTION_KEY, isPaused ? "paused" : "running");
        } catch (_) {
          // Ignore storage restrictions
        }
        applyMotionState(isPaused);
      });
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
      { title: "LockLab", sub: "iOS sports analytics · vetted capture & editable table", group: "Apps", color: "#34d399", href: `${rootPrefix}projects/locklab.html` },
      { title: "THOTH iOS", sub: "Two-phone pairing flow verified in simulation", group: "Apps", color: "#22d3ee", href: `${rootPrefix}projects/thoth-ios.html` },
      { title: "PaqMap", sub: "Phone navigation & CarPlay work", group: "Apps", color: "#fbbf24", href: `${rootPrefix}projects/paqmap.html` },
      { title: "BugBite", sub: "iOS internal beta & microphone QA", group: "Apps", color: "#fb7185", href: `${rootPrefix}projects/bugbite.html` },
      { title: "Seedful", sub: "SwiftUI plant companion & editable care log", group: "Apps", color: "#84cc16", href: `${rootPrefix}projects/seedful.html` },
      { title: "Patriot Gutter Solutions LLC", sub: "Virginia Beach site & house gutter visualizer", group: "Websites", color: "#2dd4bf", href: `${rootPrefix}projects/patriot-gutter-solutions.html` },
      { title: "PAX Construction", sub: "Contractor concept & local imagery chooser", group: "Websites", color: "#fb923c", href: `${rootPrefix}projects/pax-construction.html` },
      { title: "Parking-Ticket Prototype", sub: "GitHub Classroom flow audit & Bootstrap UI", group: "Websites", color: "#818cf8", href: `${rootPrefix}projects/parking-ticket-prototype.html` },
      { title: "LockLab Discord bot", sub: "Discord picks workflow · Forecast ≠ Settlement", group: "Other Work", color: "#60a5fa", href: `${rootPrefix}projects/locklab-discord.html` },
      { title: "Synthetic DVH Explorer", sub: "Full DVH workbench & metric formulas", group: "Other Work", color: "#a855f7", href: `${rootPrefix}projects/dvh-dashboard.html` },
      { title: "THOTH Local AI", sub: "Interactive workspace brain", group: "Projects", color: "#7ae6fc", href: `${rootPrefix}projects/thoth-brain.html` },
      { title: "LockLab Engine", sub: "Source feed to comparison", group: "Projects", color: "#7ae6fc", href: `${rootPrefix}projects/locklab-engine.html` },
      { title: "LockLab Research", sub: "Point-in-time evaluation", group: "Projects", color: "#7ae6fc", href: `${rootPrefix}projects/locklab-research.html` },
      { title: "Fantasy Football Hub", sub: "League, matchups and polls", group: "Projects", color: "#7ae6fc", href: `${rootPrefix}projects/fantasy-football.html` },
      { title: "Control Board", sub: "Sample host and storage operations", group: "Projects", color: "#7ae6fc", href: `${rootPrefix}projects/control-board.html` },
      { title: "Test Coverage Dashboard", sub: "Trace questions through test evidence", group: "Projects", color: "#7ae6fc", href: `${rootPrefix}projects/testing-dashboard.html` },
      { title: "Analytical Lab", sub: "3D geometry and dose sampling", group: "Projects", color: "#7ae6fc", href: `${rootPrefix}projects/analytical-lab.html` },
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
  initCardSpotlight();
  initCommandPalette();
})();
