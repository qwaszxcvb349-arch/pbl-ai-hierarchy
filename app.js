/* =========================================================
   حركة الموقع + الوضع الليلي + الأسماء
   ========================================================= */
(function () {
  "use strict";
  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) html.classList.add("no-motion");
  if (/[?&]print=1/.test(location.search)) document.body.classList.add("print-mode");

  /* ---------- theme ---------- */
  var KEY = "pbl-theme";
  function setTheme(t) {
    html.setAttribute("data-theme", t);
    try { localStorage.setItem(KEY, t); } catch (e) {}
    var btn = document.getElementById("themeBtn");
    if (btn) btn.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
  }
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  setTheme(saved || "dark");
  var tb = document.getElementById("themeBtn");
  if (tb) tb.addEventListener("click", function () {
    setTheme(html.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });
  /* ---------- print / deck mode: fit every section to one 16:9 slide ---------- */
  function fitSlides() {
    var slides = document.querySelectorAll(".slide");
    slides.forEach(function (s) {
      var wrap = s.querySelector(".wrap");
      if (!wrap) return;
      s.style.setProperty("--fit", "1");
      var cs = getComputedStyle(s);
      var avail = s.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      var need = wrap.scrollHeight;
      var f = need > avail && need > 0 ? Math.max(0.6, Math.floor((avail / need) * 100) / 100) : 1;
      s.style.setProperty("--fit", f);
    });
  }
  function goPrint() {
    document.body.classList.add("print-mode");
    fitSlides();
    setTimeout(function () { window.print(); }, 120);
  }
  document.querySelectorAll("#printBtn, [data-print]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); goPrint(); });
  });
  window.addEventListener("beforeprint", function () {
    document.body.classList.add("print-mode");
    fitSlides();
  });
  window.addEventListener("afterprint", function () {
    if (!/[?&]print=1/.test(location.search)) {
      document.body.classList.remove("print-mode");
      document.querySelectorAll(".slide").forEach(function (s) { s.style.setProperty("--fit", "1"); });
    }
  });
  if (document.body.classList.contains("print-mode")) {
    fitSlides();
    window.addEventListener("load", fitSlides);
  }

  /* ---------- names ---------- */
  var NK = "pbl-names";
  var stored = null;
  try { stored = JSON.parse(localStorage.getItem(NK) || "null"); } catch (e) {}
  var names = (stored && stored.length === 5 && stored.some(function (n) { return n; })) ? stored
            : (window.GROUP && GROUP.names) || ["", "", "", "", ""];

  function renderNames() {
    document.querySelectorAll("[data-names]").forEach(function (box) {
      var chips = box.querySelectorAll(".name-chip");
      chips.forEach(function (chip) {
        var i = parseInt(chip.getAttribute("data-i"), 10) - 1;
        var v = (names[i] || "").trim();
        var out = chip.querySelector(".v");
        if (!out) return;
        out.textContent = v || "اسم الطالب " + (i + 1);
        chip.classList.toggle("filled", !!v);
      });
    });
    document.querySelectorAll("[data-name-slot]").forEach(function (el) {
      var i = parseInt(el.getAttribute("data-name-slot"), 10) - 1;
      var v = (names[i] || "").trim();
      el.textContent = v || "اسم الطالب " + (i + 1);
      el.classList.toggle("empty", !v);
    });
  }
  renderNames();

  /* ---------- group meta (school / class / year / project) ---------- */
  if (window.GROUP) {
    document.querySelectorAll("[data-group]").forEach(function (el) {
      var k = el.getAttribute("data-group");
      if (GROUP[k]) el.textContent = GROUP[k];
    });
  }

  var editBtn = document.getElementById("namesEdit");
  var form = document.getElementById("namesForm");
  if (editBtn && form) {
    editBtn.addEventListener("click", function () {
      var open = !form.hasAttribute("hidden");
      if (open) { form.setAttribute("hidden", ""); editBtn.setAttribute("aria-expanded", "false"); return; }
      form.querySelectorAll("input").forEach(function (inp) {
        inp.value = names[parseInt(inp.name.replace("n", ""), 10) - 1] || "";
      });
      form.removeAttribute("hidden");
      editBtn.setAttribute("aria-expanded", "true");
      var f = form.querySelector("input");
      if (f) f.focus();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var next = [];
      form.querySelectorAll("input").forEach(function (inp) { next.push(inp.value.trim()); });
      names = next;
      try { localStorage.setItem(NK, JSON.stringify(names)); } catch (err) {}
      renderNames();

  /* ---------- group meta (school / class / year / project) ---------- */
  if (window.GROUP) {
    document.querySelectorAll("[data-group]").forEach(function (el) {
      var k = el.getAttribute("data-group");
      if (GROUP[k]) el.textContent = GROUP[k];
    });
  }
      form.setAttribute("hidden", "");
      editBtn.setAttribute("aria-expanded", "false");
    });
    var reset = document.getElementById("namesReset");
    if (reset) reset.addEventListener("click", function () {
      try { localStorage.removeItem(NK); } catch (err) {}
      names = (window.GROUP && GROUP.names) || ["", "", "", "", ""];
      renderNames();

  /* ---------- group meta (school / class / year / project) ---------- */
  if (window.GROUP) {
    document.querySelectorAll("[data-group]").forEach(function (el) {
      var k = el.getAttribute("data-group");
      if (GROUP[k]) el.textContent = GROUP[k];
    });
  }
      form.setAttribute("hidden", "");
      editBtn.setAttribute("aria-expanded", "false");
    });
  }

  /* ---------- sticky bar shadow ---------- */
  var bar = document.querySelector(".topbar");
  var pbar = document.getElementById("progressBar");
  function onScroll() {
    var y = window.scrollY || 0;
    if (bar) bar.classList.toggle("is-scrolled", y > 8);
    if (pbar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      pbar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + "%";
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- scroll reveal ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("in");
        io.unobserve(el);
        if (el.matches("[data-type]")) typeCode(el);
        if (el.classList.contains("flow")) el.classList.add("in");
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    items.forEach(function (el, i) {
      if (!el.style.getPropertyValue("--d")) {
        var d = el.getAttribute("data-d");
        el.style.setProperty("--d", (d ? parseInt(d, 10) : 0) + "ms");
      }
      io.observe(el);
    });
  }

  /* ---------- typing code block ---------- */
  function typeCode(pre) {
    if (pre.dataset.done) return;
    pre.dataset.done = "1";
    var finalHTML = pre.innerHTML;
    var text = pre.textContent;
    if (reduce) return;
    pre.textContent = "";
    var caret = document.createElement("span");
    caret.className = "caret";
    pre.appendChild(caret);
    var i = 0, step = 1;
    (function tick() {
      if (i >= text.length) {
        pre.innerHTML = finalHTML;
        return;
      }
      i = Math.min(text.length, i + step);
      pre.textContent = text.slice(0, i);
      pre.appendChild(caret);
      var ch = text.charAt(i - 1);
      var wait = ch === "\n" ? 90 : 9 + Math.random() * 14;
      setTimeout(tick, wait);
    })();
  }

  /* ---------- scrollspy ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  var targets = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  if (targets.some(Boolean) && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a, i) { a.classList.toggle("is-current", targets[i] === en.target); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach(function (t) { if (t) spy.observe(t); });
  }

  /* ---------- diagram: neural edges light up ---------- */
  var net = document.querySelector(".netbox");
  if (net && !reduce) {
    var edges = net.querySelectorAll(".e");
    edges.forEach(function (e, i) {
      e.style.transitionDelay = (i % 12) * 40 + "ms";
    });
    if ("IntersectionObserver" in window) {
      var nio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) {
          edges.forEach(function (e) { e.classList.add("lit"); });
          setTimeout(function () { edges.forEach(function (e) { e.classList.remove("lit"); }); }, 2400);
          nio.disconnect();
        }
      }, { threshold: 0.35 });
      nio.observe(net);
    }
  }
})();
