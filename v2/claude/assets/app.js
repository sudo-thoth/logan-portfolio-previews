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

  function initProjectFilter() {
    const bar = document.querySelector("[data-project-filter]");
    const grid = document.querySelector("[data-project-grid]");
    if (!bar || !grid) return;

    const buttons = Array.from(bar.querySelectorAll("[data-filter]"));
    const cards = Array.from(grid.querySelectorAll("[data-category]"));
    const countEl = bar.querySelector("[data-filter-count]");

    function apply(category) {
      let visible = 0;
      cards.forEach((card) => {
        const match = category === "all" || card.getAttribute("data-category") === category;
        card.classList.toggle("is-filtered-out", !match);
        if (match) visible += 1;
      });
      if (countEl) {
        countEl.textContent = `Showing ${visible} of ${cards.length}`;
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        apply(btn.getAttribute("data-filter"));
      });
    });

    apply("all");
  }

  /* --------------------------------------------------------------------
     Accessible info buttons: keyboard (Enter/Space/Escape) + touch (tap)
     toggleable popovers, used for DVH table columns and sandbox legends.
     -------------------------------------------------------------------- */
  function initInfoPopovers() {
    function closeAll(except) {
      document.querySelectorAll('[data-info-toggle][aria-expanded="true"]').forEach((btn) => {
        if (btn === except) return;
        btn.setAttribute("aria-expanded", "false");
        const panelId = btn.getAttribute("aria-describedby");
        const panel = panelId && document.getElementById(panelId);
        if (panel) panel.hidden = true;
      });
    }

    document.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-info-toggle]");
      if (btn) {
        const panelId = btn.getAttribute("aria-describedby");
        const panel = panelId && document.getElementById(panelId);
        const willOpen = btn.getAttribute("aria-expanded") !== "true";
        closeAll(willOpen ? btn : null);
        if (panel) panel.hidden = !willOpen;
        btn.setAttribute("aria-expanded", String(willOpen));
        event.stopPropagation();
        return;
      }
      if (!event.target.closest(".info-popover")) {
        closeAll(null);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeAll(null);
    });
  }

  initMotionToggle();
  initMobileMenu();
  initWorkflowTabs();
  initProjectFilter();
  initInfoPopovers();
})();
