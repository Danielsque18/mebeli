(function () {
  "use strict";

  var topEl = document.getElementById("top");
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var typeList = document.getElementById("typeList");
  var sizeHint = document.getElementById("sizeHint");
  var formType = document.getElementById("formType");
  var draftForm = document.getElementById("draftForm");
  var msgPreview = document.getElementById("msgPreview");
  var formW = document.getElementById("formW");
  var formH = document.getElementById("formH");
  var formD = document.getElementById("formD");
  var dimW = document.getElementById("dimW");
  var dimH = document.getElementById("dimH");
  var dimD = document.getElementById("dimD");
  var draftBox = document.getElementById("draftBox");
  var worksRail = document.getElementById("worksRail");
  var worksPrev = document.getElementById("worksPrev");
  var worksNext = document.getElementById("worksNext");
  var openStatus = document.getElementById("openStatus");

  function onScroll() {
    if (!topEl) return;
    topEl.classList.toggle("is-solid", window.scrollY > 40);
  }

  function closeNav() {
    document.body.classList.remove("nav-open");
    if (burger) burger.setAttribute("aria-expanded", "false");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = !document.body.classList.contains("nav-open");
      document.body.classList.toggle("nav-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeNav);
    });
  }

  function selectType(btn) {
    if (!btn) return;
    var formVal = btn.getAttribute("data-form") || "";
    var hint = btn.getAttribute("data-hint") || "";

    typeList.querySelectorAll(".type-card").forEach(function (el) {
      var on = el === btn;
      el.classList.toggle("is-on", on);
      el.setAttribute("aria-selected", on ? "true" : "false");
    });

    if (formType && formVal) formType.value = formVal;
    if (sizeHint && hint) sizeHint.textContent = hint;
    updatePreview();
    updateViz();
  }

  var finishList = document.getElementById("finishList");
  if (finishList) {
    finishList.addEventListener("click", function (e) {
      var btn = e.target.closest(".finish__opt");
      if (!btn) return;
      btn.classList.toggle("is-on");
      btn.setAttribute("aria-pressed", btn.classList.contains("is-on") ? "true" : "false");
      updatePreview();
    });
  }

  if (typeList) {
    typeList.addEventListener("click", function (e) {
      var btn = e.target.closest(".type-card");
      if (btn) selectType(btn);
    });
  }

  function num(el) {
    var v = el && el.value ? Number(el.value) : NaN;
    return Number.isFinite(v) && v > 0 ? Math.round(v) : null;
  }

  function buildMessage() {
    var type = formType ? formType.value : "";
    var name = (document.getElementById("formName").value || "").trim();
    var phone = (document.getElementById("formPhone").value || "").trim();
    var note = (document.getElementById("formNote").value || "").trim();
    var w = num(formW);
    var h = num(formH);
    var d = num(formD);

    var lines = ["Здравствуйте! Заявка с сайта Мебелити."];
    if (type) lines.push("Тип: " + type);

    var finishes = [];
    document.querySelectorAll(".finish__opt.is-on").forEach(function (el) {
      finishes.push(el.getAttribute("data-finish"));
    });
    if (finishes.length) lines.push("Отделка: " + finishes.join(", "));

    if (w || h || d) {
      var parts = [];
      if (w) parts.push("Ш " + w + " мм");
      if (h) parts.push("В " + h + " мм");
      if (d) parts.push("Г " + d + " мм");
      lines.push("Размеры: " + parts.join(" × "));
    } else {
      lines.push("Размеры: уточним на замере");
    }

    if (name) lines.push("Имя: " + name);
    if (phone) lines.push("Телефон: " + phone);
    if (note) lines.push("Комментарий: " + note);
    lines.push("Прошу рассчитать стоимость / записаться на замер.");
    return lines.join("\n");
  }

  function updatePreview() {
    if (msgPreview) msgPreview.textContent = buildMessage();
  }

  function updateViz() {
    var w = num(formW);
    var h = num(formH);
    var d = num(formD);

    if (dimW) dimW.textContent = w ? w + " мм" : "— мм";
    if (dimH) dimH.textContent = h ? h + " мм" : "— мм";
    if (dimD) {
      if (d) {
        dimD.hidden = false;
        dimD.textContent = "Г " + d + " мм";
      } else {
        dimD.hidden = true;
      }
    }

    if (draftBox && w && h) {
      var ratio = Math.min(2.2, Math.max(0.55, w / h));
      draftBox.style.aspectRatio = ratio + " / 1";
    }
  }

  ["formType", "formName", "formPhone", "formNote", "formW", "formH", "formD"].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", function () {
      updatePreview();
      updateViz();
    });
    el.addEventListener("change", function () {
      updatePreview();
      updateViz();
    });
  });

  if (draftForm) {
    draftForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("formName").value || "").trim();
      var phone = (document.getElementById("formPhone").value || "").trim();
      var w = num(formW);
      var h = num(formH);
      var out = document.getElementById("formNoteOut");
      var channel = (draftForm.querySelector('input[name="channel"]:checked') || {}).value || "vk";

      if (!name || !phone) {
        if (out) out.textContent = "Укажите имя и телефон.";
        return;
      }
      if (!w || !h) {
        if (out) out.textContent = "Укажите хотя бы ширину и высоту в мм — так заявка полезнее.";
        return;
      }

      var text = buildMessage();
      updatePreview();

      if (channel === "tg") {
        window.open("https://t.me/Maxim_Lyskin?text=" + encodeURIComponent(text), "_blank", "noopener");
        if (out) out.textContent = "Открыт Telegram с текстом. Отправьте сами — сайт заявку не шлёт.";
      } else {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(function () {});
        }
        window.open("https://vk.me/mebeliti", "_blank", "noopener");
        if (out) {
          out.textContent =
            "Открыт диалог ВК. Текст заявки скопирован в буфер (если браузер разрешил) — вставьте и отправьте.";
        }
      }
    });
  }

  /* —— projects rail: arrows + drag + wheel both ways —— */
  function cardStep() {
    if (!worksRail) return 280;
    var card = worksRail.querySelector(".works__card");
    if (!card) return 280;
    var styles = window.getComputedStyle(worksRail);
    var gap = parseFloat(styles.columnGap || styles.gap) || 16;
    return card.getBoundingClientRect().width + gap;
  }

  function syncRailInset() {
    if (!worksRail) return;
    var head = document.querySelector(".works__top");
    if (!head) return;
    var inset = Math.max(16, Math.round(head.getBoundingClientRect().left));
    worksRail.style.setProperty("--inset", inset + "px");
  }

  function updateRailButtons() {
    if (!worksRail || !worksPrev || !worksNext) return;
    var max = worksRail.scrollWidth - worksRail.clientWidth - 2;
    worksPrev.disabled = worksRail.scrollLeft <= 2;
    worksNext.disabled = worksRail.scrollLeft >= max;
  }

  function scrollRail(dir) {
    if (!worksRail) return;
    worksRail.scrollBy({ left: dir * cardStep(), behavior: "smooth" });
  }

  if (worksPrev) worksPrev.addEventListener("click", function () { scrollRail(-1); });
  if (worksNext) worksNext.addEventListener("click", function () { scrollRail(1); });

  if (worksRail) {
    worksRail.addEventListener("scroll", updateRailButtons, { passive: true });

    worksRail.addEventListener(
      "wheel",
      function (e) {
        if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
        if (worksRail.scrollWidth <= worksRail.clientWidth + 2) return;
        worksRail.scrollLeft += e.deltaY;
        e.preventDefault();
        updateRailButtons();
      },
      { passive: false }
    );

    var drag = { on: false, startX: 0, startLeft: 0, moved: false };

    worksRail.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      drag.on = true;
      drag.moved = false;
      drag.startX = e.clientX;
      drag.startLeft = worksRail.scrollLeft;
      worksRail.classList.add("is-dragging");
      try { worksRail.setPointerCapture(e.pointerId); } catch (err) {}
    });

    worksRail.addEventListener("pointermove", function (e) {
      if (!drag.on) return;
      var dx = e.clientX - drag.startX;
      if (Math.abs(dx) > 3) drag.moved = true;
      worksRail.scrollLeft = drag.startLeft - dx;
      updateRailButtons();
    });

    function endDrag(e) {
      if (!drag.on) return;
      drag.on = false;
      worksRail.classList.remove("is-dragging");
      try { worksRail.releasePointerCapture(e.pointerId); } catch (err) {}
    }

    worksRail.addEventListener("pointerup", endDrag);
    worksRail.addEventListener("pointercancel", endDrag);

    worksRail.addEventListener("click", function (e) {
      if (drag.moved) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    syncRailInset();
    updateRailButtons();
    window.addEventListener("resize", function () {
      syncRailInset();
      updateRailButtons();
    });
  }

  function updateOpenStatus() {
    if (!openStatus) return;
    var now = new Date();
    var utc = now.getTime() + now.getTimezoneOffset() * 60000;
    var krd = new Date(utc + 3 * 3600000);
    var day = krd.getDay();
    var mins = krd.getHours() * 60 + krd.getMinutes();
    var open = false;
    var label = "Сейчас закрыто · напишите — ответим в рабочие часы";

    if (day >= 1 && day <= 5 && mins >= 9 * 60 && mins < 19 * 60) {
      open = true;
      label = "Производство на связи · замер бесплатно";
    } else if (day === 6 && mins >= 9 * 60 && mins < 18 * 60) {
      open = true;
      label = "Суббота · мы на связи до 18:00";
    } else if (day === 0) {
      label = "Воскресенье — выходной · напишите, ответим в понедельник";
    }

    openStatus.classList.toggle("is-closed", !open);
    var span = openStatus.querySelector("span");
    if (span) span.textContent = label;
  }

  updatePreview();
  updateViz();
  updateOpenStatus();
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
