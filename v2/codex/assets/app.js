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

  initMotionToggle();
  initMobileMenu();
  initWorkflowTabs();
})();
