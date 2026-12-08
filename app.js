(function () {
  var root = document.documentElement;

  /* ---------- الوضع الليلي ---------- */
  var TKEY = 'pbl-theme';
  var toggles = document.querySelectorAll('[data-theme-toggle]');

  function paint(t) {
    root.setAttribute('data-theme', t);
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      toggles[i].setAttribute('aria-label', t === 'dark' ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي');
    }
  }

  for (var i = 0; i < toggles.length; i++) {
    toggles[i].addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      paint(next);
      try { localStorage.setItem(TKEY, next); } catch (e) {}
    });
  }
  paint(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  /* ---------- ظل الشريط العلوي ---------- */
  var bar = document.querySelector('.topbar');
  if (bar) {
    var onScroll = function () {
      if (window.scrollY > 8) { bar.classList.add('is-scrolled'); }
      else { bar.classList.remove('is-scrolled'); }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- ظهور العناصر مع التمرير ---------- */
  var items = document.querySelectorAll('[data-reveal]');
  var quiet = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (items.length) {
    if ('IntersectionObserver' in window && !quiet) {
      var io = new IntersectionObserver(function (entries) {
        for (var k = 0; k < entries.length; k++) {
          if (entries[k].isIntersecting) {
            entries[k].target.classList.add('is-in');
            io.unobserve(entries[k].target);
          }
        }
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
      for (var j = 0; j < items.length; j++) { io.observe(items[j]); }
    } else {
      for (var m = 0; m < items.length; m++) { items[m].classList.add('is-in'); }
    }
  }

  /* ---------- أسماء المجموعة ---------- */
  var NKEY = 'pbl-names';
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(NKEY) || '[]') || []; } catch (e) { saved = []; }
  var defaults = (window.GROUP && window.GROUP.names) || ['', '', '', '', ''];
  var names = [];
  for (var n = 0; n < 5; n++) {
    names[n] = String(saved[n] || defaults[n] || '').trim();
  }

  function renderNames() {
    var boxes = document.querySelectorAll('[data-names]');
    for (var b = 0; b < boxes.length; b++) {
      var box = boxes[b];
      box.innerHTML = '';
      for (var c = 0; c < 5; c++) {
        var chip = document.createElement('span');
        chip.className = 'name-chip' + (names[c] ? '' : ' is-empty');
        var badge = document.createElement('span');
        badge.className = 'n';
        badge.textContent = String(c + 1);
        chip.appendChild(badge);
        chip.appendChild(document.createTextNode(names[c] || ('الطالب ' + (c + 1))));
        box.appendChild(chip);
      }
    }
    var slots = document.querySelectorAll('[data-name-slot]');
    for (var s = 0; s < slots.length; s++) {
      var idx = parseInt(slots[s].getAttribute('data-name-slot'), 10) - 1;
      var val = names[idx] || '';
      slots[s].textContent = val ? '· ' + val : '';
      slots[s].hidden = !val;
    }
  }
  renderNames();

  var form = document.querySelector('[data-names-form]');
  var editBtn = document.querySelector('[data-names-edit]');
  if (form && editBtn) {
    editBtn.hidden = false;
    var inputs = form.querySelectorAll('input[data-name-input]');
    for (var q = 0; q < inputs.length; q++) {
      inputs[q].value = names[parseInt(inputs[q].getAttribute('data-name-input'), 10) - 1] || '';
    }
    editBtn.addEventListener('click', function () {
      form.hidden = !form.hidden;
      editBtn.textContent = form.hidden ? 'تعديل الأسماء' : 'إغلاق';
      if (!form.hidden) {
        var first = form.querySelector('input');
        if (first) { first.focus(); }
      }
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      for (var r = 0; r < inputs.length; r++) {
        var at = parseInt(inputs[r].getAttribute('data-name-input'), 10) - 1;
        names[at] = inputs[r].value.trim();
      }
      try { localStorage.setItem(NKEY, JSON.stringify(names)); } catch (e) {}
      renderNames();
      form.hidden = true;
      editBtn.textContent = 'تعديل الأسماء';
    });
    var reset = form.querySelector('[data-names-reset]');
    if (reset) {
      reset.addEventListener('click', function () {
        try { localStorage.removeItem(NKEY); } catch (e) {}
        for (var t = 0; t < 5; t++) { names[t] = String(defaults[t] || '').trim(); }
        for (var u = 0; u < inputs.length; u++) { inputs[u].value = ''; }
        renderNames();
      });
    }
  }
})();
