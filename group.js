/* أسماء المجموعة: المكان الوحيد لتعديل الأسماء.
   اكتب الاسم بين علامتي التنصيص لكل طالب، أو اتركه فارغًا واكتبه من الصفحة الرئيسية. */
(function () {
  var defaults = ["", "", "", "", ""];
  var key = "pbl-ai-names";
  var names = defaults.slice();

  try {
    var saved = JSON.parse(localStorage.getItem(key) || "[]");
    for (var i = 0; i < 5; i++) {
      if (typeof saved[i] === "string" && saved[i].trim() !== "") names[i] = saved[i];
    }
  } catch (e) {}

  function render() {
    var slots = document.querySelectorAll("[data-name-slot]");
    for (var s = 0; s < slots.length; s++) {
      var idx = parseInt(slots[s].getAttribute("data-name-slot"), 10) - 1;
      var value = names[idx] || "";
      slots[s].textContent = value;
      if (value) { slots[s].classList.remove("is-empty"); } else { slots[s].classList.add("is-empty"); }
    }
    var inputs = document.querySelectorAll("[data-name-input]");
    for (var k = 0; k < inputs.length; k++) {
      var j = parseInt(inputs[k].getAttribute("data-name-input"), 10) - 1;
      if (document.activeElement !== inputs[k]) inputs[k].value = names[j] || "";
    }
  }

  document.addEventListener("input", function (e) {
    var input = e.target.closest ? e.target.closest("[data-name-input]") : null;
    if (!input) return;
    var index = parseInt(input.getAttribute("data-name-input"), 10) - 1;
    names[index] = input.value;
    try { localStorage.setItem(key, JSON.stringify(names)); } catch (err) {}
    render();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
