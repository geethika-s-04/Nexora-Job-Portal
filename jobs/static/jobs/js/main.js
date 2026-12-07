/* ==========================================================================
   Roster — vanilla JavaScript. No jQuery, no plugins.
   One function per feature. Guard clauses. IntersectionObserver.
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------- Sticky + mobile nav */
  function initNav() {
    var nav = document.getElementById("siteNav");
    var toggle = document.getElementById("navToggle");
    var links = document.getElementById("navLinks");
    if (!nav) return;

    var onScroll = function () {
      nav.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!toggle || !links) return;
    var setOpen = function (open) {
      nav.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    toggle.addEventListener("click", function () {
      setOpen(!nav.classList.contains("nav-open"));
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* --------------------------------------------------- Scroll reveal */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* --------------------------------------------------- Count-up stats */
  function initCountUp() {
    var nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;

    var format = function (n, suffix) {
      return n.toLocaleString("en-US") + (suffix || "");
    };
    var run = function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      if (reduceMotion) { el.textContent = format(target, suffix); return; }
      var dur = 1400, start = null;
      var step = function (ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = format(Math.round(target * eased), suffix);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (!("IntersectionObserver" in window)) {
      nums.forEach(function (el) { run(el); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { io.observe(el); });
  }

  /* --------------------------------------------------- How-it-works tabs */
  function initFlowTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".flow-tab"));
    if (!tabs.length) return;

    var select = function (tab) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.setAttribute("tabindex", selected ? "0" : "-1");
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) {
          panel.classList.toggle("is-hidden", !selected);
          if (selected) { panel.removeAttribute("hidden"); }
          else { panel.setAttribute("hidden", ""); }
        }
      });
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab); });
      tab.addEventListener("keydown", function (e) {
        var idx = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") idx = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") idx = (i - 1 + tabs.length) % tabs.length;
        if (idx !== null) { e.preventDefault(); tabs[idx].focus(); select(tabs[idx]); }
      });
    });

    // Sync initial state (JS on): hide the inactive panel via the hidden attribute.
    var current = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    select(current);
  }

  /* --------------------------------------------------- Newsletter / alerts */
  function initAlertForm() {
    var form = document.getElementById("alertForm");
    if (!form) return;
    var input = document.getElementById("alertEmail");
    var msg = document.getElementById("alertMsg");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!input) return;

      var email = input.value.trim();

      if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        input.focus();
        input.setAttribute("aria-invalid", "true");
      return;
      }
      input.removeAttribute("aria-invalid");
      if (msg) msg.classList.add("show");
      form.reset();
    });
    if (input) input.addEventListener("input", function () {
      input.removeAttribute("aria-invalid");
      if (msg) msg.classList.remove("show");
    });
  }

  /* --------------------------------------------------- Job filtering (both pages) */
  function initJobFilter() {
    var list = document.getElementById("jobList");
    if (!list) return;
    var jobs = Array.prototype.slice.call(list.querySelectorAll(".job"));
    jobs.forEach(function (job) {
    job.classList.remove("is-hidden");
});

    var kw = document.getElementById("fKeyword");
    var catSelect = document.getElementById("fCategory");
    var typeSelect = document.getElementById("fType");
    var catChecks = Array.prototype.slice.call(document.querySelectorAll(".f-cat"));
    var typeChecks = Array.prototype.slice.call(document.querySelectorAll(".f-type"));
    var salary = document.getElementById("fSalary");
    var salaryVal = document.getElementById("salaryVal");
    var remote = document.getElementById("fRemote");
    var sortBy = document.getElementById("sortBy");
    var countEl = document.getElementById("resultCount");
    var noRes = document.getElementById("noResults");
    var loadMore = document.getElementById("loadMore");
    var expanded = false;

    var activeCats = function () {
      if (catChecks.length) return catChecks.filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (catSelect && catSelect.value) return [catSelect.value];
      return [];
    };
    var activeTypes = function () {
      if (typeChecks.length) return typeChecks.filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (typeSelect && typeSelect.value) return [typeSelect.value];
      return [];
    };

    var anyFilter = function () {
      return (kw && kw.value.trim()) || activeCats().length || activeTypes().length ||
        (salary && Number(salary.value) > 0) || (remote && remote.checked);
    };

    var apply = function () {
      var q = kw ? kw.value.trim().toLowerCase() : "";
      var cats = activeCats();
      var types = activeTypes();
      var minSal = salary ? Number(salary.value) : 0;
      var remoteOnly = remote ? remote.checked : false;
      var visible = 0;

      jobs.forEach(function (job) {
        var keys = job.getAttribute("data-keywords") || "";
        var jc = job.getAttribute("data-category");
        var jt = job.getAttribute("data-type");
        var sal = parseInt(job.getAttribute("data-salary") || "0", 10);
        var ok = true;
        if (q && keys.indexOf(q) === -1) ok = false;
        if (cats.length && cats.indexOf(jc) === -1) ok = false;
        if (types.length && types.indexOf(jt) === -1) ok = false;
        if (remoteOnly && jt !== "remote") ok = false;
        if (minSal && sal < minSal) ok = false;
        job.classList.toggle("is-hidden", !ok);
        if (ok) visible++;
      });

      // On the index page, "Load more" collapses extra cards until expanded
      // or until a filter is active (so filtered matches are never hidden).
      if (list.classList.contains("is-collapsed") || loadMore) {
        if (anyFilter() || expanded) {
          list.classList.remove("is-collapsed");
          if (loadMore) loadMore.style.display = "none";
        } else {
          list.classList.add("is-collapsed");
          if (loadMore) loadMore.style.display = "";
        }
      }

      if (countEl) countEl.textContent = visible;
      if (noRes) noRes.classList.toggle("show", visible === 0);
    };

    var sort = function () {
      if (!sortBy) return;
      var mode = sortBy.value;
      jobs.sort(function (a, b) {
        if (mode === "salary") {
          return parseInt(b.getAttribute("data-salary") || "0", 10) - parseInt(a.getAttribute("data-salary") || "0", 10);
        }
        return parseInt(a.getAttribute("data-posted") || "0", 10) - parseInt(b.getAttribute("data-posted") || "0", 10);
      });
      jobs.forEach(function (job) { list.appendChild(job); });
    };

    // wire controls
    if (kw) kw.addEventListener("input", apply);
    if (catSelect) catSelect.addEventListener("change", apply);
    if (typeSelect) typeSelect.addEventListener("change", apply);
    catChecks.forEach(function (c) { c.addEventListener("change", apply); });
    typeChecks.forEach(function (c) { c.addEventListener("change", apply); });
    if (remote) remote.addEventListener("change", apply);
    if (salary) salary.addEventListener("input", function () {
      if (salaryVal) salaryVal.textContent = "$" + salary.value + "k";
      apply();
    });
    if (sortBy) sortBy.addEventListener("change", function () { sort(); apply(); });

    // Prevent implicit form submission (Enter in the keyword field) from reloading.
    var filterForm = document.getElementById("filterBar");
    if (filterForm) filterForm.addEventListener("submit", function (e) { e.preventDefault(); });

    if (loadMore) loadMore.addEventListener("click", function () {
      expanded = true;
      list.classList.remove("is-collapsed");
      loadMore.style.display = "none";
    });

    // Clear all (sidebar)
    var clearBtn = document.getElementById("clearFilters");
    if (clearBtn) clearBtn.addEventListener("click", function () {
      if (kw) kw.value = "";
      if (catSelect) catSelect.value = "";
      if (typeSelect) typeSelect.value = "";
      catChecks.forEach(function (c) { c.checked = false; });
      typeChecks.forEach(function (c) { c.checked = false; });
      if (remote) remote.checked = false;
      if (salary) { salary.value = 0; if (salaryVal) salaryVal.textContent = "$0k"; }
      apply();
    });

    // Pre-fill from URL (?cat= / ?type=) when arriving from category cards
    var params = new URLSearchParams(window.location.search);
    var pCat = params.get("cat");
    var pType = params.get("type");
    if (pCat) {
      if (catSelect) catSelect.value = pCat;
      catChecks.forEach(function (c) { if (c.value === pCat) c.checked = true; });
    }
    if (pType) {
      if (typeSelect) typeSelect.value = pType;
      typeChecks.forEach(function (c) { if (c.value === pType) c.checked = true; });
      if (pType === "remote" && remote) remote.checked = true;
    }

    // expose for hero search / chips on the index page
    window.__rosterFilter = { apply: apply, kw: kw, catSelect: catSelect, typeSelect: typeSelect };

    apply();
  }

  /* --------------------------------------------------- Hero search + chips (index) */
  function initHeroSearch() {
    var form = document.getElementById("heroSearch");
    var goToJobs = function (keyword, category) {
      var f = window.__rosterFilter;
      if (f && document.getElementById("jobList")) {
        if (keyword != null && f.kw) f.kw.value = keyword;
        if (category != null && f.catSelect) f.catSelect.value = category;
        f.apply();
        var target = document.getElementById("jobs");
        if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      } else {
        var qs = [];
        if (category) qs.push("cat=" + encodeURIComponent(category));
        const jobsUrl = document.getElementById("jobsUrl")?.dataset.url || "/jobs/";
        window.location.href = jobsUrl + (qs.length ? "?" + qs.join("&") : "");
      }
    };

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var data = new FormData(form);
        goToJobs((data.get("keyword") || "").toString(), (data.get("category") || "").toString());
      });
    }

    var chips = document.querySelectorAll(".search-chips .chip");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var text = chip.textContent.trim();
        var typeMap = { "Remote": "remote", "Full-time": "full-time", "Contract": "contract" };
        if (typeMap[text]) {
          var f = window.__rosterFilter;
          if (f && f.typeSelect) f.typeSelect.value = typeMap[text];
          goToJobs("", "");
        } else {
          goToJobs(text, "");
        }
      });
    });
  }

  /* --------------------------------------------------- Category cards -> board */
  function initCategoryCards() {
    var cards = document.querySelectorAll(".cat-card[href]");
    cards.forEach(function (card) {
      card.addEventListener("click", function (e) {
        var cat = card.getAttribute("data-cat");
        var type = card.getAttribute("data-type");
        if (!cat && !type) return;
        e.preventDefault();
        var qs = cat ? "cat=" + encodeURIComponent(cat) : "type=" + encodeURIComponent(type);
        const jobsUrl = document.getElementById("jobsUrl")?.dataset.url || "/jobs/";
        window.location.href = jobsUrl + "?" + qs;
      });
    });
  }

  /* --------------------------------------------------- Mobile filters toggle (board) */
  function initFiltersToggle() {
    var btn = document.getElementById("filtersToggle");
    var panel = document.getElementById("filtersPanel");
    if (!btn || !panel) return;
    btn.addEventListener("click", function () {
      var open = panel.classList.toggle("is-collapsed") === false;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* --------------------------------------------------- Boot */
  function init() {
    initNav();
    initReveal();
    initCountUp();
    initFlowTabs();
    initAlertForm();
    initJobFilter();
    initHeroSearch();
    initCategoryCards();
    initFiltersToggle();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
