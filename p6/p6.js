/* =========================================================
   مشروع 6 — تفاعلات الصفحات
   سلسلة الشهادات · شريط العنوان · عدّادات · تدفّق TLS
   ========================================================= */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- سلسلة الشهادات: اختيار عقدة يشرحها ---------- */
  var chain = document.getElementById("chain");
  var detail = document.getElementById("chainDetail");
  if (chain && detail) {
    var nodes = Array.prototype.slice.call(chain.querySelectorAll(".ch-node"));
    function esc(s) { return String(s || ""); }
    function open(node) {
      nodes.forEach(function (n) {
        var on = n === node;
        n.classList.toggle("is-active", on);
        n.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (window.matchMedia("(max-width:860px)").matches) {
        if (detail.previousElementSibling !== node) {
          node.parentNode.insertBefore(detail, node.nextElementSibling);
        }
      }
      var title = node.getAttribute("data-title") || "";
      var body = node.getAttribute("data-body") || "";
      var list = node.getAttribute("data-list") || "";
      var html = '<p class="k">' + esc(node.getAttribute("data-k")) + "</p>";
      html += "<h3>" + esc(title) + "</h3>";
      html += "<p>" + esc(body) + "</p>";
      if (list) {
        html += "<ul>" + list.split("|").map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
      }
      detail.innerHTML = html;
    }
    nodes.forEach(function (n) {
      n.addEventListener("click", function () { open(n); });
      n.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(n); }
      });
    });
    var first = chain.querySelector(".ch-node.is-active") || nodes[0];
    if (first) open(first);
  }

  /* ---------- شريط العنوان: ثلاث حالات ---------- */
  var bar = document.getElementById("barDemo");
  var barNote = document.getElementById("barNote");
  if (bar && barNote) {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".bar-tab"));
    var states = {
      secure: {
        cls: "is-secure",
        url: "https://wikipedia.org",
        state: "اتصال آمن",
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4.5" y="10.5" width="15" height="9.5" rx="2.4"/><path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7"/></svg>',
        note: "<b>الحالة الأولى:</b> الشهادة سارية، ومُصدرها سلسلة توصل إلى جذر موثوق، والاسم في الشهادة يطابق النطاق اللي كتبته. المتصفح بيفتح القناة المشفّرة، لكنه مش بيدّعي إن الموقع أمين؛ هو بس بيثبت إنك بتتكلم مع صاحب المفتاح الخاص بالنطاق ده."
      },
      warn: {
        cls: "is-warn",
        url: "https://example.com",
        state: "الشهادة غير صالحة",
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 3.6 21 19.5H3L12 3.6Z"/><path d="M12 9.6v4.4M12 17h.01"/></svg>',
        note: "<b>الحالة الثانية:</b> شهادة منتهية أو موقّعة من جهة مش موثوقة أو الاسم فيها مش مطابق. المتصفح بيحذّرك قبل ما تكمّل، وممكن يمنعك تمامًا. ده اللي بيحصل لما الشهادة تنتهي، أو لما حد في نص الطريق يحاول يقرأ الاتصال."
      },
      bad: {
        cls: "is-bad",
        url: "http://example.com",
        state: "غير آمن",
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 3.6 21 19.5H3L12 3.6Z"/><path d="M8.6 8.6l6.8 6.8"/></svg>',
        note: "<b>الحالة الثالثة:</b> الموقع بيتكلم HTTP من غير تشفير خالص. مفيش شهادة ولا تحقق من هوية، وأي حد على الشبكة يقدر يقرأ أو يعدّل اللي بتبعته. المتصفحات الحديثة بتعلّم الاتصال ده كـ«غير آمن» صريح."
      }
    };
    function setState(key) {
      var s = states[key];
      if (!s) return;
      bar.className = "bar " + s.cls;
      bar.innerHTML = '<span class="bar-ic">' + s.icon + "</span>" +
        '<span class="bar-url">' + s.url + "</span>" +
        '<span class="bar-state">' + s.state + "</span>";
      barNote.innerHTML = s.note;
      tabs.forEach(function (t) { t.classList.toggle("is-on", t.getAttribute("data-state") === key); });
    }
    tabs.forEach(function (t) {
      t.addEventListener("click", function () { setState(t.getAttribute("data-state")); });
    });
    setState("secure");
  }

  /* ---------- عدّادات الأرقام ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  if (counters.length) {
    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var dec = (el.getAttribute("data-dec") || "0") | 0;
      var suffix = el.getAttribute("data-suffix") || "";
      if (reduce || isNaN(target)) { el.textContent = target + suffix; return; }
      var start = performance.now(), dur = 1100;
      function tick(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(dec) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          run(en.target);
          cio.unobserve(en.target);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { cio.observe(el); });
    } else {
      counters.forEach(run);
    }
  }

  /* ---------- تدفّق TLS: يضيء عند الظهور ---------- */
  document.querySelectorAll(".flow").forEach(function (f) {
    if (!("IntersectionObserver" in window)) { f.classList.add("in"); return; }
    var fio = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { f.classList.add("in"); fio.disconnect(); }
    }, { threshold: 0.3 });
    fio.observe(f);
  });

  /* ---------- شبكة الشهادة: خطوط تنبض ---------- */
  var net = document.querySelector(".netbox.pulse-net");
  if (net && !reduce && "IntersectionObserver" in window) {
    var nio = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      net.classList.add("is-live");
      nio.disconnect();
    }, { threshold: 0.3 });
    nio.observe(net);
  }
})();
