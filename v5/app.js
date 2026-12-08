/* =========================================================
   حركة الموقع + الوضع الليلي + الأسماء
   ========================================================= */
(function () {
  "use strict";
  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) html.classList.add("no-motion");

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
  /* ---------- print: A4 portrait, one section per page ---------- */
  function goPrint() { finishTyping(); window.print(); }
  document.querySelectorAll("#printBtn, [data-print]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); goPrint(); });
  });
  window.addEventListener("beforeprint", finishTyping);
  if (/[?&]print=1/.test(location.search)) setTimeout(goPrint, 700);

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
  var typed = [];
  function finishTyping() {
    typed.forEach(function (o) { o.el.innerHTML = o.html; });
  }
  window.__pblFinishTyping = finishTyping;
  function typeCode(pre) {
    if (pre.dataset.done) return;
    pre.dataset.done = "1";
    var finalHTML = pre.innerHTML;
    typed.push({ el: pre, html: finalHTML });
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

/* ================= v4: premium motion layer ================= */
(function () {
  "use strict";
  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* cursor glow (desktop only, decorative) */
  if (!reduce && window.matchMedia("(hover:hover) and (min-width:901px)").matches) {
    var glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    document.body.appendChild(glow);
    document.addEventListener("pointermove", function (e) {
      html.style.setProperty("--mx", e.clientX + "px");
      html.style.setProperty("--my", e.clientY + "px");
    }, { passive: true });
  }

  if (reduce) return;

  /* type-on for the hero kicker (visual only, text stays in the DOM) */
  var kicker = document.querySelector(".hero .eyebrow");
  if (kicker) kicker.classList.add("typing");

  /* scroll direction + per-section progress */
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var last = window.scrollY, ticking = false;
  function onFrame() {
    var vh = window.innerHeight;
    slides.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.bottom < -240 || r.top > vh + 240) return;
      var p = (vh - r.top) / (vh + r.height);
      s.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    if (Math.abs(y - last) > 6) {
      html.classList.toggle("dir-up", y < last);
      html.classList.toggle("dir-down", y > last);
      last = y;
    }
    if (!ticking) { ticking = true; requestAnimationFrame(onFrame); }
  }, { passive: true });
  onFrame();

  /* team cards: tap to open on touch, swipe feedback in both directions */
  document.querySelectorAll(".team-row").forEach(function (row) {
    var cards = Array.prototype.slice.call(row.querySelectorAll(".tcard"));
    var touch = window.matchMedia("(hover:none)").matches;
    cards.forEach(function (c) {
      c.addEventListener("click", function (e) {
        if (touch && !c.classList.contains("is-open")) {
          e.preventDefault();
          cards.forEach(function (o) { o.classList.remove("is-open"); });
          c.classList.add("is-open");
          c.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
    });
    var sx = null, sy = null;
    row.addEventListener("touchstart", function (e) {
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    row.addEventListener("touchmove", function (e) {
      if (sx === null) return;
      var dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      if (Math.abs(dx) < Math.abs(dy)) return;
      row.classList.toggle("swipe-r", dx > 10);
      row.classList.toggle("swipe-l", dx < -10);
    }, { passive: true });
    row.addEventListener("touchend", function () {
      row.classList.remove("swipe-r", "swipe-l"); sx = null; sy = null;
    });
  });
})();

/* ================= v4: opening screen ================= */
(function () {
  "use strict";
  var el = document.getElementById("intro");
  if (!el) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var title = document.getElementById("introTitle");
  var txt = title ? title.getAttribute("data-text") || "" : "";
  function close() {
    el.classList.add("is-out");
    document.body.classList.remove("intro-open");
    try { sessionStorage.setItem("pbl-intro", "1"); } catch (e) {}
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 620);
  }
  if (document.documentElement.classList.contains("no-intro")) { el.remove(); return; }
  document.body.classList.add("intro-open");
  if (title) {
    if (reduce) { title.textContent = txt; }
    else {
      var i = 0;
      (function tick() {
        title.textContent = txt.slice(0, i);
        if (i < txt.length) { i++; setTimeout(tick, 38); }
        else { var c = document.createElement("span"); c.className = "caret"; title.appendChild(c); }
      })();
    }
  }
  var start = document.getElementById("introStart");
  var skip = document.getElementById("introSkip");
  if (start) start.addEventListener("click", close);
  if (skip) skip.addEventListener("click", close);
  el.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  setTimeout(function () { if (!reduce && title) title.textContent = txt; }, 4000);
})();

/* test/print helper: ?nointro=1 skips the opening screen */
try{if(/[?&]nointro/.test(location.search)){var _i=document.querySelector('.intro');if(_i)_i.remove();document.body.classList.remove('intro-open');}}catch(e){}
